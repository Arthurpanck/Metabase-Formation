#!/usr/bin/env python3
"""Contrôles par script de l'intégration (PLAN_INTEGRATION.md §5), sur toutes les vidéos des trois playlists.

Usage : python3 videos_fr_entreprise/integration/controles.py [--rapide] [-j 4]
        → videos_fr_entreprise/integration/controles.md (+ controles.json, mesures brutes)
--rapide : sans la sonie (LUFS) ni la fin de parole (lecture complète du son), pour un contrôle des fichiers seuls.

Contrôles :
  fichiers     nombre de .mp4 par dossier = entrées de playlists.json ; chaque fichier existe ; rien d'autre (_tmp, double) ;
               aucun .mp4 resté dans _refontes/ ; nom = « NN - Titre.mp4 » (« : » → « - ») ; une miniature PNG
               1280×720 par vidéo (miniatures/<dossier>/<NN>.png), aucune en trop
  doublons     titres, fichiers, slugs uniques ; empreinte du contenu (début + fin du fichier) unique
  titres       ≤ 70 caractères
  format       1920×1080, 30 i/s, H.264 yuv420p ; AAC 48 kHz stéréo (2 canaux)
  sonie        −16 LUFS ± 1 (ebur128 intégré sur tout le fichier)
  miniature    l'image à 1,0 s ressemble à la miniature PNG de la vidéo (écart moyen < 12 niveaux, 96×54 gris)
  fin animée   (depuis la fusion du 3 décembre 2026) les 3,2 dernières secondes sont le clip commun
               outils/montage/fin/fin_logo_metabase.mp4 (fond uni puis logo Metabase animé, posé par
               `ajouter_fin.py --depuis-carte`) : chaque image des 2,8 dernières secondes ressemble à l'image du clip au
               même instant avant la fin (écart < 6), et la dernière image à la sienne
  fin          parole finie avant le fondu vers le clip de fin (fondu à D − 3,2 s), avec ≥ 0,1 s de marge ;
               fin du fichier 3,3 à 4,2 s après la dernière parole (enveloppe du son, seuil = niveau de parole − 38 dB,
               comme habiller.py)
  liens        liens Markdown relatifs des documents de videos_fr_entreprise/ (racine, integration/, _refontes/*.md)
               et de docs/RETEX.md : la cible existe
  prérequis    chaque prérequis est une vidéo existante placée avant ; « À voir avant » et « Vidéo suivante
               conseillée » des descriptions citent le bon titre au bon rang ; renvois « « Titre » (Playlist, n° NN) »
               justes partout
"""
import argparse, glob, hashlib, json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import unquote
import numpy as np
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
RACINE = os.path.abspath(os.path.join(DOS, '..'))
CLIP_FIN = os.path.join(RACINE, 'outils/montage/fin/fin_logo_metabase.mp4')
DUREE_CLIP, FONDU_CLIP = 3.2, 0.4


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True).stdout


def probe(p):
    j = json.loads(sh('ffprobe', '-v', 'error', '-show_entries',
                      'stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,channels,sample_rate:format=duration',
                      '-of', 'json', p))
    v = next(s for s in j['streams'] if s['codec_type'] == 'video')
    a = next((s for s in j['streams'] if s['codec_type'] == 'audio'), {})
    return dict(w=v['width'], h=v['height'], fps=v['r_frame_rate'], vcodec=v['codec_name'], pix=v.get('pix_fmt'),
                acodec=a.get('codec_name'), canaux=a.get('channels'), sr=a.get('sample_rate'),
                duree=float(j['format']['duration']))


def gris(img):
    return np.asarray(img.convert('L').resize((96, 54), Image.BILINEAR), float)


def image_a(p, t):
    raw = sh('ffmpeg', '-v', 'error', '-ss', f'{max(0, t):.3f}', '-i', p, '-frames:v', '1', '-vf', 'scale=96:54,format=gray',
             '-f', 'rawvideo', '-')
    return np.frombuffer(raw, np.uint8)[:96 * 54].reshape(54, 96).astype(float)


def lufs(p):
    e = subprocess.run(['ffmpeg', '-v', 'info', '-i', p, '-vn', '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', e)
    return float(m[-1]) if m else None


def fin_parole(p, D):
    """dernière parole (s) : enveloppe 20 ms sur les 30 dernières s, seuil = 95e centile − 38 dB (habiller.py)"""
    t0 = max(0.0, D - 30)
    a = np.frombuffer(sh('ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-i', p, '-vn', '-ac', '1', '-ar', '16000',
                         '-f', 's16le', '-'), np.int16).astype(np.float32) / 32768
    n = len(a) // 320
    rms = 20 * np.log10(np.sqrt((a[:n * 320].reshape(n, 320) ** 2).mean(1)) + 1e-9)
    act = np.where(rms > np.percentile(rms, 95) - 38)[0]
    return t0 + (act[-1] + 1) * 0.02 if len(act) else None


def empreinte(p):
    h = hashlib.sha1()
    with open(p, 'rb') as f:
        h.update(f.read(1 << 20)); f.seek(max(0, os.path.getsize(p) - (1 << 20))); h.update(f.read())
    return h.hexdigest()


def nom_fichier(rang, titre):
    return f'{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


def mesurer(v, rapide, carte):
    p = os.path.join(DOS, v['fichier'])
    m = dict(fichier=v['fichier'])
    if not os.path.exists(p):
        m['absent'] = True
        return m
    m.update(probe(p))
    m['empreinte'] = empreinte(p)
    D = m['duree']
    mini = os.path.join(DOS, 'miniatures', v['fichier'].split('/')[0], f"{v['rang']:02d}.png")
    if os.path.exists(mini):
        mi = Image.open(mini)
        m['mini_taille'] = list(mi.size)
        m['ecart_miniature'] = round(float(np.abs(image_a(p, 1.0) - gris(mi)).mean()), 2)
    # fin animée : image de la vidéo à D − x comparée à l'image du clip de fin à 3,2 − x
    ecarts = [float(np.abs(image_a(p, D - x) - carte[round(x, 1)]).mean()) for x in sorted(carte)]
    m['ecart_carte_fin'] = round(ecarts[0], 2)                    # dernière image
    m['ecart_clip_max'] = round(max(ecarts), 2)
    m['duree_carte'] = round(sum(0.1 for e in ecarts if e < 6), 1)  # secondes conformes au clip (attendu 2,8)
    if not rapide:
        m['lufs'] = lufs(p)
        fp = fin_parole(p, D)
        m['fin_parole'] = round(fp, 2) if fp else None
        m['fin_apres_parole'] = round(D - fp, 2) if fp else None
        # parole finie avant le fondu vers le clip de fin, qui commence à D − 3,2 s
        m['parole_avant_carte'] = round(D - DUREE_CLIP - fp, 2) if fp else None
    return m


def liens_md():
    fichiers = (glob.glob(os.path.join(DOS, '*.md')) + glob.glob(os.path.join(ICI, '*.md')) +
                glob.glob(os.path.join(DOS, '_refontes', '*.md')) + [os.path.join(RACINE, 'docs/RETEX.md')])
    casses, n = [], 0
    for f in fichiers:
        txt = open(f, encoding='utf-8').read()
        for m in re.finditer(r'\[[^\]]*\]\(([^)\s]+)\)', txt):
            c = m.group(1)
            if re.match(r'^(https?:|mailto:|#)', c):
                continue
            c = unquote(c.split('#')[0])
            if not c:
                continue
            n += 1
            if not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(f), c))):
                casses.append((os.path.relpath(f, RACINE), c))
    return n, casses


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--rapide', action='store_true'); ap.add_argument('-j', type=int, default=4)
    A = ap.parse_args()
    d = json.load(open(os.path.join(DOS, 'playlists.json'), encoding='utf-8'))
    vids = d['videos']
    pb = []                       # (contrôle, vidéo, détail)
    ok = {}
    # ---------------------------------------------------------------- fichiers
    for p in d['playlists']:
        vs = [v for v in vids if v['playlist'] == p['playlist']]
        mp4 = sorted(os.path.basename(x) for x in glob.glob(os.path.join(DOS, p['dossier'], '*.mp4')))
        attendus = sorted(os.path.basename(v['fichier']) for v in vs)
        if mp4 != attendus:
            pb.append(('fichiers', p['dossier'], f'en trop {sorted(set(mp4) - set(attendus))}, manquants {sorted(set(attendus) - set(mp4))}'))
        if p['nombre'] != len(vs):
            pb.append(('fichiers', p['dossier'], f"nombre {p['nombre']} ≠ {len(vs)} entrées"))
        if sorted(v['rang'] for v in vs) != list(range(1, len(vs) + 1)):
            pb.append(('fichiers', p['dossier'], 'rangs non consécutifs'))
        pngs = sorted(os.path.basename(x) for x in glob.glob(os.path.join(DOS, 'miniatures', p['dossier'], '*.png')))
        if pngs != [f'{v["rang"]:02d}.png' for v in sorted(vs, key=lambda v: v['rang'])]:
            pb.append(('fichiers', 'miniatures/' + p['dossier'], f'{len(pngs)} PNG pour {len(vs)} vidéos'))
        ok[p['dossier']] = (len(mp4), len(vs), len(pngs))
    restes = glob.glob(os.path.join(DOS, '_refontes', '**', '*.mp4'), recursive=True)
    if restes:
        pb.append(('fichiers', '_refontes', f'{len(restes)} .mp4 restés'))
    for v in vids:
        if os.path.basename(v['fichier']) != nom_fichier(v['rang'], v['titre']):
            pb.append(('fichiers', v['fichier'], 'nom ≠ rang + titre'))
    # ---------------------------------------------------------------- doublons, titres
    for cle in ('titre', 'fichier', 'slug'):
        vus = [v[cle] for v in vids]
        for x in set(vus):
            if vus.count(x) > 1:
                pb.append(('doublons', x, f'{cle} répété'))
    for v in vids:
        if len(v['titre']) > 70:
            pb.append(('titres', v['fichier'], f"{len(v['titre'])} caractères"))
    # ---------------------------------------------------------------- mesures
    # images de référence du clip de fin : instant x avant la fin, de 0,1 à 2,8 s
    carte = {round(x, 1): image_a(CLIP_FIN, DUREE_CLIP - x) for x in np.arange(0.1, DUREE_CLIP - FONDU_CLIP + 0.01, 0.1)}
    with ThreadPoolExecutor(A.j) as ex:
        mes = list(ex.map(lambda v: mesurer(v, A.rapide, carte), vids))
    par = {m['fichier']: m for m in mes}
    emp = [m.get('empreinte') for m in mes]
    for m in mes:
        f = m['fichier']
        if m.get('absent'):
            pb.append(('fichiers', f, 'absent')); continue
        if emp.count(m['empreinte']) > 1:
            pb.append(('doublons', f, 'même contenu qu\'une autre vidéo'))
        if (m['w'], m['h'], m['fps'], m['vcodec'], m['pix']) != (1920, 1080, '30/1', 'h264', 'yuv420p'):
            pb.append(('format', f, f"{m['w']}×{m['h']} {m['fps']} {m['vcodec']} {m['pix']}"))
        if (m['acodec'], m['canaux'], m['sr']) != ('aac', 2, '48000'):
            pb.append(('format', f, f"son {m['acodec']} {m['canaux']} canal(aux) {m['sr']} Hz"))
        if m.get('mini_taille') != [1280, 720]:
            pb.append(('miniature', f, f"PNG {m.get('mini_taille')}"))
        if m.get('ecart_miniature') is None or m['ecart_miniature'] >= 12:
            pb.append(('miniature', f, f"image à 1 s ≠ miniature (écart {m.get('ecart_miniature')})"))
        if m['ecart_carte_fin'] >= 6 or m['ecart_clip_max'] >= 6:
            pb.append(('fin animée', f, f"écart dernière image {m['ecart_carte_fin']}, max {m['ecart_clip_max']} "
                                        f"({m['duree_carte']} s conformes au clip sur 2,8)"))
        if not A.rapide:
            if m['lufs'] is None or abs(m['lufs'] + 16) > 1:
                pb.append(('sonie', f, f"{m['lufs']} LUFS"))
            if m['fin_apres_parole'] is None or not (3.3 <= m['fin_apres_parole'] <= 4.2):
                pb.append(('fin', f, f"{m['fin_apres_parole']} s après la dernière parole"))
            if m.get('parole_avant_carte') is None or m['parole_avant_carte'] < 0.1:
                pb.append(('fin', f, f"parole finie {m.get('parole_avant_carte')} s avant le fondu vers le clip de fin"))
    # ---------------------------------------------------------------- liens
    nl, casses = liens_md()
    for f, c in casses:
        pb.append(('liens', f, c))
    # ---------------------------------------------------------------- prérequis et renvois des descriptions
    ordre = [(v['playlist'], v['rang']) for v in vids]
    rangs = {('Débutant', 0): 0}
    glob_i = {v['titre']: i for i, v in enumerate(sorted(vids, key=lambda v: (['Débutant', 'Intermédiaire', 'Avancé'].index(v['playlist']), v['rang'])))}
    par_titre = {v['titre']: v for v in vids}
    seq = sorted(vids, key=lambda v: glob_i[v['titre']])
    for i, v in enumerate(seq):
        for p in v.get('prerequis', []):
            if p not in par_titre:
                pb.append(('prérequis', v['fichier'], f'« {p} » n\'existe pas'))
            elif glob_i[p] >= i:
                pb.append(('prérequis', v['fichier'], f'« {p} » vient après'))
        for m in re.finditer(r'« ([^»]+) » \((Débutant|Intermédiaire|Avancé), n° (\d+)\)', v['description']):
            t, pl, n = m.group(1), m.group(2), int(m.group(3))
            c = par_titre.get(t)
            if not c or c['playlist'] != pl or c['rang'] != n:
                pb.append(('renvois', v['fichier'], f'« {t} » ({pl}, n° {n:02d}) ne correspond à aucune vidéo'))
        av = re.search(r'^À voir avant : (.*)$', v['description'], re.M)
        su = re.search(r'^(Vidéo suivante conseillée : (.*)|Dernière vidéo du parcours\.)$', v['description'], re.M)
        if not av or not su:
            pb.append(('renvois', v['fichier'], 'ligne « À voir avant » ou « Vidéo suivante » absente'))
            continue
        cites = re.findall(r'« ([^»]+) »', av.group(1))
        attendu = v.get('prerequis') or ([seq[i - 1]['titre']] if i else [])
        if cites != attendu:
            pb.append(('renvois', v['fichier'], f'« À voir avant » {cites} ≠ {attendu}'))
        nxt = re.findall(r'« ([^»]+) »', su.group(0))
        if (i + 1 < len(seq) and nxt != [seq[i + 1]['titre']]) or (i + 1 == len(seq) and nxt):
            pb.append(('renvois', v['fichier'], f'« Vidéo suivante » {nxt}'))
    # ---------------------------------------------------------------- rapport
    json.dump(mes, open(os.path.join(ICI, 'controles.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    noms = ['fichiers', 'doublons', 'titres', 'format', 'sonie', 'miniature', 'fin animée', 'fin', 'liens', 'prérequis',
            'renvois']
    L = ['# Contrôles de l\'intégration (refonte de décembre 2026)', '',
         f'Produit par [`controles.py`](controles.py){" (mode rapide : sans sonie ni fin de parole)" if A.rapide else ""} '
         f'sur les {len(vids)} vidéos de `playlists.json`. Mesures brutes : [`controles.json`](controles.json).', '',
         '| Contrôle | Résultat |', '| --- | --- |']
    for n in noms:
        k = [x for x in pb if x[0] == n]
        if A.rapide and n in ('sonie', 'fin'):
            L.append(f'| {n} | non mesuré (mode rapide) |'); continue
        L.append(f"| {n} | {'**' + str(len(k)) + ' écart(s)**' if k else 'OK'} |")
    L += ['', f"Dossiers (fichiers .mp4 / entrées JSON / miniatures) : " +
          ', '.join(f'`{k}` {a}/{b}/{c}' for k, (a, b, c) in ok.items()) + f". Liens Markdown vérifiés : {nl}.", '']
    if pb:
        L += ['## Écarts', '', '| Contrôle | Où | Détail |', '| --- | --- | --- |']
        L += [f'| {a} | {b} | {c} |' for a, b, c in pb]
        L.append('')
    L += ['## Mesures par vidéo', '',
          '| Fichier | Durée | Format | Son | LUFS | Fin après parole | Miniature (écart) | Fin animée (écart dernière image / max, s conformes) |',
          '| --- | --- | --- | --- | --- | --- | --- | --- |']
    for v in seq:
        m = par[v['fichier']]
        if m.get('absent'):
            L.append(f"| {v['fichier']} | absent |  |  |  |  |  |  |"); continue
        L.append(f"| {v['fichier']} | {m['duree']:.2f} | {m['w']}×{m['h']} {m['fps'].split('/')[0]} i/s | "
                 f"{m['acodec']} {m['canaux']} can. | {m.get('lufs', '—')} | {m.get('fin_apres_parole', '—')} | "
                 f"{m.get('ecart_miniature')} | {m['ecart_carte_fin']} / {m['ecart_clip_max']}, {m['duree_carte']} s |")
    open(os.path.join(ICI, 'controles.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'{len(pb)} écart(s)')
    for x in pb:
        print(' ', x)
    sys.exit(1 if pb else 0)


if __name__ == '__main__':
    main()
