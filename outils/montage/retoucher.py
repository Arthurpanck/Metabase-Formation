#!/usr/bin/env python3
"""Retouche légère d'une vidéo FR DÉJÀ RENDUE, sans refaire la prise : couper un passage, remplacer une réplique par
une nouvelle prise de voix, masquer une zone (delogo) ou incruster une image (carte corrigée). L'original n'est jamais
modifié : on écrit une copie.

Usage : python3 retoucher.py spec.json            (spec : voir plus bas)
        python3 retoucher.py spec.json --essai     (localise les passages et affiche le plan, sans encoder)

spec.json = {
  "entree": "videos_fr/X.mp4", "sortie": "videos_fr_entreprise/X.mp4",
  "script": "projets/<slug>/script_fr.json",          # facultatif : instant approximatif de chaque passage
  "ops": [
    {"type": "couper",    "texte": "phrase exacte dite dans la vidéo"},          # retire image + son
    {"type": "remplacer", "texte": "phrase dite", "clip": "nouvelle.mp3"},       # son remplacé, image inchangée
         # "avance": 0.4 -> la prise commence 0,4 s plus tôt, dans la pause qui précède (garde ≥ 0,25 s après le mot d'avant)
    {"type": "ajouter", "t": 0.3, "clip": "accroche.mp3"},   # réplique posée sur une image sans voix (pas de localisation)
         # "gain": 6.2 -> gain imposé en dB (sinon : niveau de la parole des 10 s suivantes, faux si elles sont surtout muettes)
    {"type": "figer", "t": 302.1, "duree": 0.7},   # image tenue 0,7 s à l'instant t + 0,7 s de silence inséré (geste trop
         # rapide : laisser voir l'écran avant un clic) ; t dans une pause de la voix, le reste de la vidéo est décalé d'autant
    {"type": "couper_jusqu_a_la_fin", "texte": "début du passage", "clip": "conclusion.mp3", "couper_des": 226.0}
         # retire tout à partir du passage ; conclusion dite sur l'image figée précédente, puis fondu au noir doux
  ],
  "intervalles": [[0.0, 2.5], [301.2, "fin"]],   # coupes explicites (s, vidéo d'entrée) : image + son ; "fin" = jusqu'au bout
  "prolonger_fin": 0.9,      # tient la dernière image 0,9 s en silence (coupe juste après le dernier mot)
  "masques": [{"x": 245, "y": 692, "w": 340, "h": 106, "debut": 104.4, "fin": 999}],   # ffmpeg delogo
  "incrustations": [{"image": "patch.png", "debut": 0, "fin": 7.5, "fondu_entree": 0, "fondu_sortie": 0.3}],  # PNG 1920×1080 RGBA
         # incrustations posées dans l'ordre (la suivante par-dessus) ; instants de la vidéo d'entrée
         # "reference": {"image": "ancienne_carte.png", "t": 38.0} -> couleurs de la vidéo rendue reproduites : la
         #   transformation (affine 3×3 + décalage, RGB) qui mène de l'ancienne image à l'image de la vidéo en t est
         #   appliquée à la nouvelle (vidéo ré-encodée avec une autre matrice de couleurs : blanc à 245, bleu décalé)
  "fin_parole": 59.40, "marge_fin": 0.5    # facultatif : la vidéo s'arrête marge_fin s après cet instant (fin de la
                                           # dernière réplique, temps de l'entrée) et le son est coupé dès cet instant :
                                           # tout ce qui suit (phrase de trop, carte de fin) disparaît
}
Localisation : Whisper (faster-whisper, mots horodatés) sur une fenêtre autour de l'instant du script, puis
recherche floue de la phrase. Coupe : du 1er mot du passage au 1er mot qui suit (la pause qui précédait reste).
Remplacement : la nouvelle prise est calée sur le 1er mot, au même volume ; si elle est plus courte de plus de
0,8 s et que l'image ne bouge pas, l'excédent est retiré (sinon un court silence reste). Plus longue : un « figer »
placé entre la réplique et la suivante donne la place qui manque (la prise continue sur l'image tenue).
Les prises (remplacer, ajouter) sont mixées APRÈS les coupes et les images tenues, à leur instant recalé : une coupe ou
un « figer » qui tombe pendant une prise ne la coupe pas ; leurs crêtes sont limitées à celle de l'entrée. Le son de
sortie garde le nombre de canaux de l'entrée.
"""
import json, os, re, subprocess, sys, tempfile, unicodedata, difflib
import numpy as np

SR = 48000


def sh(*a, **k):
    return subprocess.run(a, check=True, capture_output=True, **k)


def duree(p):
    return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p).stdout)


def audio(p, sr):
    raw = sh('ffmpeg', '-v', 'error', '-i', p, '-vn', '-ac', '1', '-ar', str(sr), '-f', 's16le', '-').stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def norm(s):
    s = unicodedata.normalize('NFKD', s.lower().replace('’', "'"))
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.findall(r"[a-z0-9]+", s)


_MODELE = None


def mots(a16, t0, t1):
    global _MODELE
    if _MODELE is None:
        from faster_whisper import WhisperModel
        _MODELE = WhisperModel(os.environ.get('WHISPER_MODELE', 'small'), device='cpu', compute_type='int8')
    seg = a16[int(t0 * 16000):int(t1 * 16000)]
    s, _ = _MODELE.transcribe(seg, language='fr', word_timestamps=True)
    out = []
    for x in s:
        for w in x.words:
            for tok in norm(w.word) or ['']:
                if tok:
                    out.append((t0 + w.start, t0 + w.end, tok))
    return out


def localiser(op, a16, dur, t_approx):
    cible = norm(op['texte'])
    t0, t1 = max(0, t_approx - 6), min(dur, t_approx + 10 + 0.45 * len(cible))
    w = mots(a16, t0, t1)
    toks = [x[2] for x in w]
    # comparaison au niveau des lettres : « d avantage » = « davantage », « preferes » ≈ « preferees »
    cs = ' '.join(cible)
    sc = lambda a, b: difflib.SequenceMatcher(None, ' '.join(toks[a:b]), cs).ratio()
    best = (0, None)
    n = len(cible)
    for L in range(max(1, n - 3), n + 4):
        for i in range(0, max(0, len(toks) - L) + 1):
            r = sc(i, i + L)
            if r > best[0] or (r == best[0] and best[1] and L > best[1][1] - best[1][0]):
                best = (r, (i, i + L))
    if not best[1] or best[0] < 0.6:
        raise SystemExit(f"passage introuvable ({best[0]:.2f}) : {op['texte']!r} autour de {t_approx:.1f} s ; entendu : {' '.join(toks)}")
    i, j = best[1]
    debut, fin = w[i][0], w[j - 1][1]
    suivant = w[j][0] if j < len(w) else None
    precedent = w[i - 1][1] if i > 0 else None
    return dict(score=round(best[0], 2), debut=debut, fin=fin, suivant=suivant, precedent=precedent,
                entendu=' '.join(toks[i:j]))


def caler(a48, t, sens, max_s=0.15):
    """déplace t vers le creux d'énergie le plus proche (fenêtres de 10 ms) dans le sens donné"""
    h = int(0.01 * SR)
    pts = [t + sens * k * 0.01 for k in range(int(max_s / 0.01) + 1)]
    e = [float(np.sqrt(np.mean(a48[max(0, int(p * SR) - h):int(p * SR) + h] ** 2) + 1e-12)) for p in pts]
    return pts[int(np.argmin(e))]


def rms_db(a):
    """niveau de la parole seule : moyenne des fenêtres de 20 ms les plus fortes (la moitié), silences ignorés"""
    h = int(0.02 * SR)
    e = np.array([np.mean(a[i:i + h] ** 2) for i in range(0, max(1, len(a) - h), h)]) + 1e-12
    e = np.sort(e)[len(e) // 2:]
    return 10 * np.log10(np.mean(e))


def _gris(entree, t):
    raw = sh('ffmpeg', '-v', 'error', '-ss', f'{max(0, t):.3f}', '-i', entree, '-frames:v', '1', '-vf', 'scale=480:270',
             '-f', 'rawvideo', '-pix_fmt', 'gray', '-').stdout
    return np.frombuffer(raw, np.uint8).astype(int) if len(raw) == 480 * 270 else None


def sans_saut(entree, a, b, seuil=1.5):
    """vrai si l'image en a et l'image en b sont presque identiques : une coupe a-b ne se verra pas"""
    x, y = _gris(entree, a), _gris(entree, b)
    return x is not None and y is not None and float(np.mean(np.abs(x - y))) < seuil


def calage_couleur(entree, image, ref):
    """nouvelle image aux couleurs de la vidéo rendue : affine RGB ajustée entre ref['image'] et l'image de la vidéo en
    ref['t'] (mêmes pixels hors codage), appliquée à image ; alpha conservé ; PNG temporaire"""
    from PIL import Image
    w, h = Image.open(ref['image']).size
    raw = sh('ffmpeg', '-v', 'error', '-ss', f"{float(ref['t']):.3f}", '-i', entree, '-frames:v', '1', '-vf', f'scale={w}:{h}',
             '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-').stdout
    y = np.frombuffer(raw, np.uint8).reshape(-1, 3).astype(np.float64)
    x = np.asarray(Image.open(ref['image']).convert('RGB'), np.float64).reshape(-1, 3)
    k = np.random.default_rng(0).choice(len(x), min(len(x), 400000), replace=False)
    M = np.linalg.lstsq(np.hstack([x[k], np.ones((len(k), 1))]), y[k], rcond=None)[0]
    # second passage : l'image corrigée passe par yuv420p comme dans le rendu ; l'écart moyen restant (≈ 1 niveau,
    # arrondis de la conversion) est retiré du décalage
    xr = np.clip(np.hstack([x, np.ones((len(x), 1))]) @ M, 0, 255).round().astype(np.uint8).reshape(h, w, 3)
    sim = sh('ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-i', '-', '-vf', 'format=yuv420p,format=rgb24',
             '-f', 'rawvideo', '-', input=xr.tobytes()).stdout
    sim = np.frombuffer(sim, np.uint8).reshape(-1, 3).astype(np.float64)
    biais = (y - sim).mean(axis=0)
    M[3] += biais
    ecart = float(np.abs(sim + biais - y).mean())     # écart attendu dans la vidéo (codage compris)
    im = Image.open(image).convert('RGBA'); a = np.asarray(im, np.float64)
    rgb = np.clip(np.hstack([a[..., :3].reshape(-1, 3), np.ones((a.size // 4, 1))]) @ M, 0, 255).reshape(a.shape[:2] + (3,))
    out = np.dstack([rgb, a[..., 3:]]).round().astype(np.uint8)
    f = tempfile.NamedTemporaryFile(suffix='.png', delete=False).name
    Image.fromarray(out, 'RGBA').save(f)
    print(f"  couleurs de {os.path.basename(image)} calées sur la vidéo ({os.path.basename(ref['image'])} à {ref['t']} s, "
          f"écart résiduel {ecart:.2f})")
    return f


def main():
    spec = json.load(open(sys.argv[1]))
    essai = '--essai' in sys.argv
    E, S = spec['entree'], spec['sortie']
    dur = duree(E)
    a16, a48 = audio(E, 16000), audio(E, SR)
    reps = json.load(open(spec['script']))['repliques'] if spec.get('script') else []
    coupes, sons, gel = [], [], None      # coupes : [(a, b)] ; sons : [(t, clip, gain_db)] ; gel : (t, durée, clip, gain)
    muets = []
    for a, b in spec.get('intervalles', []):   # coupes à des instants connus (blanc de début, fin trop longue…)
        b = dur if b == 'fin' else min(dur, float(b))
        coupes.append((max(0.0, float(a)), b)); print(f"  [instant] couper {float(a):.2f}-{b:.2f}")
    for op in [o for o in spec.get('ops', []) if o['type'] == 'ajouter']:
        # réplique ajoutée sur une image sans voix (accroche) : posée à l'instant t, au niveau de la parole des 10 s suivantes
        clip = audio(op['clip'], SR); t0 = float(op['t']); lc = len(clip) / SR
        g = rms_db(a48[int(t0 * SR):int(min(dur, t0 + 10) * SR)]) - rms_db(clip)
        if op.get('gain') is not None:   # gain imposé (dB) : les 10 s suivantes sont presque muettes, référence faussée
            g = float(op['gain'])
        voix = rms_db(a48[int(t0 * SR):int((t0 + lc) * SR)]) - rms_db(a48[int(t0 * SR):int(min(dur, t0 + 10) * SR)])
        sons.append((t0, op['clip'], g))
        print(f"  [ajout] {op['clip']} à {t0:.2f} s ({lc:.2f} s, gain {g:+.1f} dB)"
              + (" ATTENTION : de la voix existe déjà à cet endroit" if voix > -15 else ''))
    figer = sorted((float(o['t']), float(o['duree'])) for o in spec.get('ops', []) if o['type'] == 'figer')
    for t0, d0 in figer:
        print(f"  [figer] image tenue {d0:.2f} s à {t0:.2f} s (+ silence)")
    for op in [o for o in spec.get('ops', []) if o['type'] not in ('ajouter', 'figer')]:
        t_app = op.get('t')
        if t_app is None:
            cn = ' '.join(norm(op['texte']))
            t_app = next((r['t'] for r in reps if cn in ' '.join(norm(r['texte']))), None)
            if t_app is None:
                raise SystemExit(f"instant inconnu pour {op['texte']!r} (ajouter \"t\")")
        L = localiser(op, a16, dur, t_app)
        a = max(0.0, caler(a48, L['debut'] - 0.02, -1))
        if op['type'] == 'couper':
            b = caler(a48, L['suivant'] - 0.02, -1) if L['suivant'] else min(dur, L['fin'] + 0.35)
            if b >= dur - 0.05 or sans_saut(E, a, b) or op.get('forcer'):
                coupes.append((a, b)); plan = f"couper {a:.2f}-{b:.2f}"
            else:   # l'image bouge : on retire seulement la voix (un court silence reste)
                fin_mot = caler(a48, L['fin'] + 0.02, +1)
                muets.append((a, fin_mot)); plan = f"son coupé {a:.2f}-{fin_mot:.2f} (image en mouvement, gardée)"
        elif op['type'] == 'remplacer':
            clip = audio(op['clip'], SR)
            lc = len(clip) / SR
            # 0,3 s : la fin d'une sifflante (« métriques ») décroît au-delà de 0,15 s ; le creux suivant est le vrai silence
            fin_orig = caler(a48, L['fin'] + 0.02, +1, 0.3)
            if op.get('avance'):     # prise un peu plus longue : elle commence plus tôt, dans la pause qui précède
                a = max(a - float(op['avance']), (L['precedent'] or 0) + 0.25)
            dispo = (L['suivant'] - 0.12 if L['suivant'] else dur) - a
            # image tenue entre la prise et la réplique suivante : autant de place en plus
            dispo += sum(d0 for t0, d0 in figer if a < t0 < (L['suivant'] or dur))
            g = rms_db(a48[int(a * SR):max(int(fin_orig * SR), int(a * SR) + SR // 2)]) - rms_db(clip)
            if lc > dispo + 0.05:
                raise SystemExit(f"nouvelle prise trop longue ({lc:.2f} s > {dispo:.2f} s) : {op['texte']!r}")
            muets.append((a, fin_orig))
            sons.append((a, op['clip'], g))
            plan = f"remplacer {a:.2f}-{fin_orig:.2f} ({fin_orig - a:.2f} s) par {lc:.2f} s, gain {g:+.1f} dB"
            reste = (fin_orig - a) - lc
            if reste > 0.8:
                c0, c1 = a + lc + 0.3, fin_orig
                if sans_saut(E, c0, c1):
                    coupes.append((c0, c1)); plan += f" ; resserré {c0:.2f}-{c1:.2f}"
                else:
                    plan += f" ; {reste:.2f} s de silence (image en mouvement)"
        elif op['type'] == 'couper_jusqu_a_la_fin':
            if op.get('couper_des'):          # coupe avancée (ex. une carte de section apparaît avant la phrase)
                a = min(a, float(op['couper_des']))
            clip = audio(op['clip'], SR)
            g = rms_db(a48[int(max(0, a - 4) * SR):int(a * SR)]) - rms_db(clip)
            gel = (a, len(clip) / SR + 1.2, op['clip'], g)
            coupes.append((a, dur))
            plan = f"fin coupée à {a:.2f} ; conclusion {len(clip) / SR:.2f} s sur image figée"
        print(f"  [{L['score']}] « {L['entendu']} » -> {plan}")
    if essai:
        return
    # segments conservés
    coupes.sort()
    garde, t = [], 0.0
    for a, b in coupes:
        if a > t + 0.01:
            garde.append((t, a))
        t = max(t, b)
    if t < dur - 0.01:
        garde.append((t, dur))
    if spec.get('fin_parole') is not None:     # fin de la dernière réplique (instant de l'entrée) : son coupé après,
        fp = float(spec['fin_parole'])         # image arrêtée « marge_fin » s plus tard (0,5 s : REFONTE_2026-12 §1.7)
        t_fin = min(dur, fp + float(spec.get('marge_fin', 0.5)))
        muets.append((fp, dur))
        garde = [(a, min(b, t_fin)) for a, b in garde if a < t_fin - 0.01]
        print(f"  fin : parole jusqu'à {fp:.2f} s, image jusqu'à {t_fin:.2f} s (tout le reste est retiré)")
    tenue = {}      # fin de segment -> durée de l'image tenue
    for t0, d0 in figer:
        for i, (a, b) in enumerate(garde):
            if a + 0.05 < t0 < b - 0.05:
                garde[i:i + 1] = [(a, t0), (t0, b)]; tenue[t0] = d0; break
        else:
            raise SystemExit(f"figer : {t0:.2f} s n'est pas dans une partie gardée de la vidéo")
    # graphe ffmpeg
    entrees = ['-i', E]
    fv = '[0:v]'
    chain = []
    k = 1
    for m in spec.get('masques', []):
        chain.append(f"{fv}delogo=x={m['x']}:y={m['y']}:w={m['w']}:h={m['h']}:enable='between(t,{m['debut']},{m.get('fin', 1e6)})'[v{k}]")
        fv = f'[v{k}]'; k += 1
    for inc in spec.get('incrustations', []):
        d_inc = inc['fin'] - inc['debut']
        image = calage_couleur(E, inc['image'], inc['reference']) if inc.get('reference') else inc['image']
        entrees += ['-loop', '1', '-framerate', '30', '-t', f"{d_inc + 0.05:.3f}", '-i', image]
        idx = sum(1 for x in entrees if x == '-i') - 1
        fo = inc.get('fondu_sortie', 0)
        img = f"[{idx}:v]format=rgba"
        fi = inc.get('fondu_entree', 0)
        if fi > 0:
            img += f",fade=in:st=0:d={fi}:alpha=1"
        if fo > 0:
            img += f",fade=out:st={d_inc - fo:.3f}:d={fo}:alpha=1"
        img += f",setpts=PTS+{inc['debut']}/TB[i{k}]"
        chain.append(img)
        chain.append(f"{fv}[i{k}]overlay=0:0:eof_action=pass:enable='between(t,{inc['debut']},{inc['fin']})'[v{k}]")
        fv = f'[v{k}]'; k += 1
    nc = int(sh('ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', E).stdout or 1)
    # stéréo -> mono par la moyenne des canaux, comme audio() (-ac 1) ; la conversion implicite d'aformat ajoute ≈ +3 dB
    fa = ('[0:a]pan=mono|c0=0.5*c0+0.5*c1,' if nc >= 2 else '[0:a]') + 'aformat=sample_rates=48000:channel_layouts=mono'
    for a, b in muets:
        fa += f",volume=enable='between(t,{a:.3f},{b:.3f})':volume=0"
    fa += '[a0]'
    chain.append(fa)
    am = '[a0]'
    nv = len(garde) + (1 if gel else 0)
    chain.append(f"{fv}split={len(garde)}" + ''.join(f'[vs{i}]' for i in range(len(garde))))
    chain.append(f"{am}asplit={len(garde)}" + ''.join(f'[as{i}]' for i in range(len(garde))))
    parts = []
    for i, (a, b) in enumerate(garde):
        f = 0.012
        x = tenue.get(b, 0)
        chain.append(f"[vs{i}]trim=start={a:.6f}:end={b:.6f},setpts=PTS-STARTPTS"
                     + (f",tpad=stop_mode=clone:stop_duration={x:.3f}" if x else '') + f"[gv{i}]")
        chain.append(f"[as{i}]atrim=start={a:.6f}:end={b:.6f},asetpts=PTS-STARTPTS,afade=t=in:d={f},"
                     f"afade=t=out:st={max(0, b - a - f):.6f}:d={f}" + (f",apad=pad_dur={x:.3f}" if x else '') + f"[ga{i}]")
        parts.append(f'[gv{i}][ga{i}]')
    if gel:
        tg, dg, clip, g = gel
        entrees += ['-ss', f'{max(0, tg - 0.05):.3f}', '-i', E]
        iv = sum(1 for x in entrees if x == '-i') - 1
        entrees += ['-i', clip]
        ic = iv + 1
        chain.append(f"[{iv}:v]trim=end_frame=1,loop=loop=-1:size=1,trim=duration={dg:.3f},setpts=PTS-STARTPTS,"
                     f"fps=30,format=yuv420p,fade=out:st={dg - 0.6:.3f}:d=0.6[gelv]")
        chain.append(f"[{ic}:a]aformat=sample_rates=48000:channel_layouts=mono,volume={g:.2f}dB,adelay=300,"
                     f"apad,atrim=duration={dg:.3f}[gela]")
        parts.append('[gelv][gela]')
    chain.append(''.join(parts) + f"concat=n={nv}:v=1:a=1[vc0][ac0]")
    vout, aout = '[vc0]', '[ac0]'

    def sortie(t):      # instant de l'entrée -> instant de la sortie (coupes retirées, images tenues ajoutées)
        acc = 0.0
        for a, b in garde:
            if a - 0.01 <= t < b:
                return acc + max(0.0, t - a)
            acc += (b - a) + tenue.get(b, 0)
        return acc
    mix = [aout]
    crete = min(1.0, float(np.abs(a48).max()) * 1.02)
    for t0, clip, g in sons:     # prises mixées après montage : une coupe ou une image tenue ne les coupe pas
        entrees += ['-i', clip]
        idx = sum(1 for x in entrees if x == '-i') - 1
        to = sortie(t0)
        # crêtes de la prise limitées à la crête de la vidéo d'entrée (le gain de niveau de parole peut les pousser vers 0 dBFS)
        chain.append(f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=mono,volume={g:.2f}dB,"
                     f"alimiter=limit={crete:.4f}:attack=5:release=50:level=0,adelay={int(round(to * 1000))}[s{idx}]")
        mix.append(f'[s{idx}]')
        print(f"  prise {os.path.basename(clip)} : {t0:.2f} s (entrée) -> {to:.2f} s (sortie)")
    if len(mix) > 1:
        chain.append(''.join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first[am]")
        aout = '[am]'
    if spec.get('prolonger_fin'):   # dernière image tenue X s, en silence (coupe juste avant une carte de fin en fondu)
        x = float(spec['prolonger_fin'])
        chain.append(f"{vout}tpad=stop_mode=clone:stop_duration={x:.3f}[vp]")
        chain.append(f"{aout}apad=pad_dur={x:.3f}[ap]")
        vout, aout = '[vp]', '[ap]'
    if nc >= 2:     # entrée stéréo : même son sur les deux canaux (une sortie mono perdrait ≈ 3 dB en LUFS)
        chain.append(f"{aout}pan=stereo|c0=c0|c1=c0[ast]")
        aout = '[ast]'
    os.makedirs(os.path.dirname(os.path.abspath(S)), exist_ok=True)
    cmd = ['ffmpeg', '-v', 'error', '-y'] + entrees + ['-filter_complex', ';'.join(chain), '-map', vout, '-map', aout,
           '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30',
           '-c:a', 'aac', '-b:a', '192k', '-ac', str(2 if nc >= 2 else 1), '-movflags', '+faststart', S]
    subprocess.run(cmd, check=True)
    print(f"  -> {S} ({duree(S):.2f} s, original {dur:.2f} s)")


if __name__ == '__main__':
    main()
