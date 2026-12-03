#!/usr/bin/env python3
"""Rend lisible un geste trop rapide dans une vidéo DÉJÀ RENDUE, sans refaire la prise : image figée (le curseur s'arrête
avant un clic, un menu reste ouvert le temps d'être lu), ralenti d'un trajet du curseur, courte réplique ajoutée.
La voix d'origine n'est ni ralentie ni coupée : elle est découpée aux silences et chaque morceau commence au nouvel
instant de son premier mot (le temps ajouté devient un silence). Règle 7 de maj_debutant/CONSIGNE.md.

Usage : python3 ralentir.py spec.json [--essai]      (--essai : affiche le plan, la correspondance des instants, sans encoder)

spec.json = {
  "entree": "videos/X.mp4", "sortie": "videos/X_lent.mp4",
  "gels":     [{"t": 12.35, "duree": 0.5}],                 # l'image de l'instant t (vidéo d'entrée) tenue 0,5 s de plus
  "ralentis": [{"debut": 31.8, "fin": 32.1, "facteur": 2.5}],   # [debut, fin] joué 2,5 fois plus lentement (images répétées)
  "repliques": [{"t": 31.0, "clip": "nouvelle.mp3", "decalage": 0.2}],   # posée à M(t) + decalage (s de sortie)
  "voix": {"seuil_db": -45, "pause_min": 0.12},              # découpe de la voix d'origine aux silences
  "trajets": [{"t0": 36.3, "t1": 36.4, "duree": 0.7, "a": [1640, 360], "b": [585, 800]}],
       # le curseur SAUTE de a (image t0, dernière où il y est) à b (image t1, première où il y est, à 1/30 s près) :
       # l'intervalle [t0, t1] est remplacé par `duree` s où le vrai curseur (découpé sur l'image t0)
       # glisse de a à b sur l'image nettoyée (fond de t1 sous a, fond de t0 sous b), avec accélération et freinage ;
       # "fond": "t0" : le curseur glisse sur l'image t0 (seul le curseur de a en est effacé, par l'image t1) et l'écran
       # ne change qu'à l'arrivée (image t1) : à préférer quand l'écran change pendant le saut (menu qui s'ouvre, texte
       # saisi, survol) : le fond t1 montrerait l'effet avant le geste et laisserait des fantômes ;
       # "sprite": "curseur" : le curseur qui glisse ne garde que la forme du curseur (gabarit flèche / main de
       # outils/analyse/vitesse_curseur.py recalé sur l'image t0), et le curseur de a est gommé sur toute sa forme (par
       # l'image t1, ou par inpaint si le fond a changé autour) : sans cela, ce qui change aussi entre t0 et t1 près de a
       # (fond bleu d'un élément survolé, icônes d'une carte, voile qui s'assombrit) glisse avec le curseur ; à préférer dès
       # que l'écran autour du curseur bouge entre t0 et t1 (sans effet sur les specs existantes, qui ne le demandent pas)
       # "ref": 36.35 : (facultatif) image nette où le curseur a déjà quitté a, utilisée à la place de t1 pour découper le
       # curseur et nettoyer sa place (quand l'image t1 est floue ou change partout : début d'un zoom, défilement) ;
       # "masque": "curseur" : (facultatif) ne découpe que le curseur (noir / blanc, relié à la pointe a), pas un
       # élément voisin qui change d'aspect entre les deux images (interrupteur survolé, curseur de saisie)
  "ancres_fin": [33.0]     # (facultatif) le morceau de voix qui contient cet instant d'entrée est calé sur sa FIN
  "deplacer_voix": [{"debut": 40.1, "fin": 41.9, "vers": 47.0}]
       # (facultatif) la voix de [debut, fin] (instants d'entrée, une réplique entière) est posée à M(vers) : pour la
       # remettre sur son geste quand l'image a été allongée ou coupée (trajet dont t1 - t0 > duree) ; l'image ne change pas
}
Les instants (gels, ralentis, repliques) sont ceux de la vidéo d'entrée. Une réplique ajoutée est mise au niveau de la
parole voisine ; l'outil signale tout chevauchement avec la voix d'origine. Image : on répète des images (pas
d'interpolation, qui déforme le texte de l'interface). Sortie : libx264 medium crf 17 yuv420p 30 i/s, AAC 48 kHz, même
nombre de canaux et même niveau que l'entrée (une entrée stéréo reste stéréo : la découpe de la voix se fait sur le
mélange mono, mais chaque canal est recopié tel quel ; avant décembre 2026 la sortie était toujours mono, ≈ 3 dB plus
bas en LUFS pour une entrée stéréo).
"""
import json, os, subprocess, sys
import numpy as np

SR, FPS, W, H = 48000, 30, 1920, 1080


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True).stdout


def duree(p):
    return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p))


def canaux(p):
    o = sh('ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels', '-of', 'csv=p=0', p)
    return max(1, int(o.strip() or 1))


def audio(p, nc=1):
    """son de p à SR Hz : tableau (N,) si nc == 1, sinon (N, nc) (canaux d'origine, sans mélange)"""
    x = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', p, '-vn', '-ac', str(nc), '-ar', str(SR), '-f', 's16le', '-'),
                      np.int16).astype(np.float32) / 32768
    return x if nc == 1 else x.reshape(-1, nc)


def rms_db(a):
    h = int(0.02 * SR)
    e = np.array([np.mean(a[i:i + h] ** 2) for i in range(0, max(1, len(a) - h), h)]) + 1e-12
    e = np.sort(e)[len(e) // 2:]
    return 10 * np.log10(np.mean(e))


class Carte:
    """correspondance des instants : morceaux (entrée a→b, pente dt_sortie/dt_entrée ; gel = durée ajoutée en a)"""
    def __init__(self, gels, ralentis, dur, trajets=()):
        ev = []
        for g in gels:
            ev.append((float(g['t']), 'gel', float(g['duree'])))
        for g in trajets:      # [t0, t1] remplacé par `duree` s d'images recomposées (comme un ralenti)
            ev.append((float(g['t0']), 'r', (float(g['t1']), float(g['duree']) / (float(g['t1']) - float(g['t0'])))))
        for r in ralentis:
            ev.append((float(r['debut']), 'r', (float(r['fin']), float(r['facteur']))))
        ev.sort()
        self.pieces = []        # (in0, in1, out0, pente) ; pente 0 => gel (in0 == in1)
        t, o = 0.0, 0.0
        for (a, k, v) in ev:
            if a < t - 1e-6:
                raise SystemExit(f'gel / ralenti qui se chevauchent vers {a:.2f} s')
            if a > t:
                self.pieces.append((t, a, o, 1.0)); o += a - t; t = a
            if k == 'gel':
                self.pieces.append((a, a, o, 0.0)); o += v
            else:
                b, f = v
                self.pieces.append((a, b, o, f)); o += (b - a) * f; t = b
        self.pieces.append((t, dur, o, 1.0)); o += dur - t
        self.duree = o

    def M(self, t):
        """instant d'entrée -> instant de sortie (début de l'éventuel gel en t)"""
        for (a, b, o, p) in self.pieces:
            if p > 0 and a <= t <= b:
                return o + (t - a) * p
        return self.pieces[-1][2] + (t - self.pieces[-1][0])

    def inv(self, tau):
        """instant de sortie -> instant d'entrée"""
        for k, (a, b, o, p) in enumerate(self.pieces):
            fin = self.pieces[k + 1][2] if k + 1 < len(self.pieces) else self.duree
            if o <= tau < fin or k == len(self.pieces) - 1:
                return a if p == 0 else a + (tau - o) / p


def image_yuv(video, t):
    t = max(0.0, round(t * FPS) / FPS - 0.002)        # l'image n° round(t·30) exactement
    # recherche exacte (-ss après -i) : la recherche rapide tombe parfois une image à côté, ce qui fausse le découpage
    t0 = max(0.0, t - 1.0)      # recherche rapide jusqu'à 1 s avant, puis exacte
    raw = sh('ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-i', video, '-ss', f'{t - t0:.3f}', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-')
    y = np.frombuffer(raw[:W * H], np.uint8).reshape(H, W)
    u = np.frombuffer(raw[W * H:W * H * 5 // 4], np.uint8).reshape(H // 2, W // 2)
    v = np.frombuffer(raw[W * H * 5 // 4:], np.uint8).reshape(H // 2, W // 2)
    return [y.astype(np.float32), u.astype(np.float32), v.astype(np.float32)]


class Trajet:
    """curseur qui glisse de a à b : sprite découpé sur l'image t0 (là où il diffère de l'image t1), fond nettoyé"""
    def __init__(self, video, T):
        self.T = T
        F0, F1 = image_yuv(video, T['t0']), image_yuv(video, T['t1'])
        Fr = image_yuv(video, T['ref']) if T.get('ref') is not None else F1   # image nette où le curseur a quitté a
        ax, ay = (int(v) // 2 * 2 for v in T['a']); bx, by = (int(v) // 2 * 2 for v in T['b'])
        bw, bh = T.get('taille', [64, 76])
        def boite(x, y):
            return max(0, x - 14), max(0, y - 14), min(W, x + bw), min(H, y + bh)
        fond = [p.copy() for p in F1]                      # fond = image t1 (curseur en b) ...
        # ... où l'on remet l'image t0 autour de b, là où t0 et t1 diffèrent (curseur, survol du bouton)
        X0, Y0, X1, Y1 = max(0, bx - 260) // 2 * 2, max(0, by - 160) // 2 * 2, min(W, bx + 260) // 2 * 2, min(H, by + 160) // 2 * 2
        dif = np.abs(F0[0][Y0:Y1, X0:X1] - F1[0][Y0:Y1, X0:X1]) > 6
        ax0, ay0, ax1, ay1 = boite(ax, ay)                   # sauf le curseur de t0 en a
        dif[max(0, ay0 - Y0):max(0, ay1 - Y0), max(0, ax0 - X0):max(0, ax1 - X0)] = False
        try:
            import cv2
            dif = cv2.dilate(dif.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
        except ImportError:
            pass
        fond[0][Y0:Y1, X0:X1][dif] = F0[0][Y0:Y1, X0:X1][dif]
        d2 = dif[::2, ::2]
        for k in (1, 2):
            fond[k][Y0 // 2:Y1 // 2, X0 // 2:X1 // 2][d2] = F0[k][Y0 // 2:Y1 // 2, X0 // 2:X1 // 2][d2]
        x0, y0, x1, y1 = boite(ax, ay)
        d = np.abs(F0[0][y0:y1, x0:x1] - Fr[0][y0:y1, x0:x1])
        m = (d > 12).astype(np.float32)
        if T.get('sprite') == 'curseur':
            # forme exacte du curseur : gabarit (flèche ou main) de outils/analyse/vitesse_curseur.py recalé sur l'image t0
            import cv2
            sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'analyse'))
            import vitesse_curseur as vc
            G = vc.gabarits([round(s, 2) for s in np.arange(0.6, 3.45, 0.05)])
            g8 = np.clip(F0[0], 0, 255).astype(np.uint8)
            v_, (px, py, s_, nom) = vc.chercher(g8, G, [(max(0, ax - 50), max(0, ay - 50), min(W, ax + 90), min(H, ay + 100))])
            gab = next(g for g in G if g[0] == s_ and g[1] == nom)
            tw, th = gab[2].shape[1], gab[2].shape[0]
            gx, gy = int(round(px - gab[4][0])), int(round(py - gab[4][1]))      # coin du gabarit
            msq = gab[3] > 0
            if nom == 'main':           # contour + intérieur, sans les coins fermés par le bord du gabarit
                dk = np.pad((gab[2] < 110).astype(np.uint8), 1)
                ff = dk.copy(); cv2.floodFill(ff, np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8), (0, 0), 2)
                msq = (ff != 2)[1:-1, 1:-1]
            forme = np.zeros_like(m, dtype=np.uint8)
            X0g, Y0g = gx - x0, gy - y0
            sy0, sx0 = max(0, -Y0g), max(0, -X0g)
            sy1, sx1 = min(th, forme.shape[0] - Y0g), min(tw, forme.shape[1] - X0g)
            if sy1 > sy0 and sx1 > sx0:
                forme[Y0g + sy0:Y0g + sy1, X0g + sx0:X0g + sx1] = msq[sy0:sy1, sx0:sx1]
            forme = cv2.dilate(forme, np.ones((3, 3), np.uint8))
            print(f"  trajet {T['t0']} : curseur « {nom} » échelle {s_} (corrélation {v_:.2f}) en {px:.0f},{py:.0f}")
            m = m * forme
            # gommage du curseur de a (fond t0) : toute la forme, un peu élargie ; si le fond autour du curseur a changé
            # entre t0 et t1 (fondu d'un voile, survol), l'image t1 laisserait un rectangle : on bouche alors par inpaint
            efface = cv2.dilate(forme, np.ones((7, 7), np.uint8))
            anneau = (cv2.dilate(efface, np.ones((9, 9), np.uint8)) > 0) & (efface == 0)
            T['_efface'] = efface
            T['_inpaint'] = bool(np.abs(F0[0][y0:y1, x0:x1] - F1[0][y0:y1, x0:x1])[anneau].mean() > 2.5)
        elif T.get('masque') == 'curseur':
            # seulement le curseur : contour noir (neutre) de t0 le plus proche de la pointe a, rempli (flèche ou main) ;
            # un élément voisin qui change d'aspect (survol d'un interrupteur, curseur de saisie, bordure) n'est pas emporté
            import cv2
            Y = F0[0][y0:y1, x0:x1]
            U = np.repeat(np.repeat(F0[1][y0 // 2:(y1 + 1) // 2, x0 // 2:(x1 + 1) // 2], 2, 0), 2, 1)[:y1 - y0, :x1 - x0]
            V = np.repeat(np.repeat(F0[2][y0 // 2:(y1 + 1) // 2, x0 // 2:(x1 + 1) // 2], 2, 0), 2, 1)[:y1 - y0, :x1 - x0]
            noir = ((Y < 90) & (np.abs(U - 128) < 14) & (np.abs(V - 128) < 14) & (d > 12)).astype(np.uint8)
            n, lab = cv2.connectedComponents(cv2.dilate(noir, np.ones((3, 3), np.uint8)))
            px, py = ax - x0, ay - y0
            best, bd = 0, 1e9
            for k in range(1, n):
                yy, xx = np.nonzero(lab == k)
                dd = float(np.min((xx - px) ** 2 + (yy - py) ** 2))
                if xx.max() - xx.min() > 52 or yy.max() - yy.min() > 64:
                    continue                               # trop grand pour un curseur (infobulle noire, bouton)
                if dd < bd and len(xx) > 15:
                    best, bd = k, dd
            plein = np.zeros_like(noir)
            if best and bd < 20 ** 2:
                cs, _ = cv2.findContours((lab == best).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
                cv2.drawContours(plein, cs, -1, 1, -1)
            else:
                print(f"  ATTENTION trajet {T['t0']} : curseur noir introuvable près de a")
            m = plein.astype(np.float32)
        try:
            import cv2
            m = cv2.dilate(m, np.ones((3, 3), np.uint8)); m = cv2.GaussianBlur(m, (3, 3), 0)
        except ImportError:
            pass
        if T.get('fond') == 't0':                          # fond = image t0, curseur de a remplacé par l'image t1
            fond = [p.copy() for p in F0]
            m2 = m[::2, ::2]
            if '_efface' in T:
                import cv2
                ef = T['_efface']
                for k, q in ((0, 1), (1, 2), (2, 2)):
                    X0, Y0 = x0 // q, y0 // q
                    e = ef if q == 1 else cv2.dilate(ef, np.ones((3, 3), np.uint8))[::2, ::2]
                    h, w = e.shape
                    zone = fond[k][Y0:Y0 + h, X0:X0 + w]
                    e = e[:zone.shape[0], :zone.shape[1]]
                    if T['_inpaint']:
                        rep = cv2.inpaint(np.clip(zone, 0, 255).astype(np.uint8), e.astype(np.uint8), 5, cv2.INPAINT_TELEA).astype(np.float32)
                    else:
                        rep = F1[k][Y0:Y0 + zone.shape[0], X0:X0 + zone.shape[1]]
                    eb = cv2.GaussianBlur(e.astype(np.float32), (3, 3), 0)
                    zone[:] = zone * (1 - eb) + rep * eb
                print(f"  trajet {T['t0']} : curseur de a gommé ({'inpaint' if T['_inpaint'] else 'image t1'})")
            for k, q in ((0, 1), (1, 2), (2, 2)) if '_efface' not in T else ():
                mm = m if q == 1 else m2
                X0, Y0 = x0 // q, y0 // q
                h, w = mm.shape
                fond[k][Y0:Y0 + h, X0:X0 + w] = F0[k][Y0:Y0 + h, X0:X0 + w] * (1 - mm) + Fr[k][Y0:Y0 + h, X0:X0 + w] * mm
        self.sprite = [F0[0][y0:y1, x0:x1], F0[1][y0 // 2:y1 // 2, x0 // 2:x1 // 2], F0[2][y0 // 2:y1 // 2, x0 // 2:x1 // 2]]
        self.m = m; self.m2 = m[::2, ::2][:self.sprite[1].shape[0], :self.sprite[1].shape[1]]
        self.off = (x0 - ax, y0 - ay)
        if float(m.sum()) < 1:
            print(f"  ATTENTION trajet {T['t0']}-{T['t1']} : le curseur n'a pas quitté a entre les deux images (instant à recaler à l'image près)")
        self.a, self.b, self.fond = (ax, ay), (bx, by), fond
        # avant le départ et après l'arrivée : immobile 0,15 s (le temps de voir où il part et où il arrive)
    def image(self, u):
        u = min(1.0, max(0.0, (u - 0.12) / 0.76)); e = u * u * (3 - 2 * u)
        x = int(round(self.a[0] + (self.b[0] - self.a[0]) * e)) // 2 * 2
        y = int(round(self.a[1] + (self.b[1] - self.a[1]) * e)) // 2 * 2
        out = [p.copy() for p in self.fond]
        for k, (p, sp, m) in enumerate(zip(out, self.sprite, (self.m, self.m2, self.m2))):
            q = 1 if k == 0 else 2
            X, Y = (x + self.off[0]) // q, (y + self.off[1]) // q
            h, w = sp.shape
            X0, Y0, X1, Y1 = max(0, X), max(0, Y), min(p.shape[1], X + w), min(p.shape[0], Y + h)
            if X1 <= X0 or Y1 <= Y0:
                continue
            sl = (slice(Y0 - Y, Y1 - Y), slice(X0 - X, X1 - X))
            p[Y0:Y1, X0:X1] = p[Y0:Y1, X0:X1] * (1 - m[sl]) + sp[sl] * m[sl]
        return b''.join(np.clip(p, 0, 255).astype(np.uint8).tobytes() for p in out)


def morceaux_voix(a, seuil_db, pause_min):
    h = int(0.01 * SR)
    e = 10 * np.log10(np.array([np.mean(a[i:i + h] ** 2) for i in range(0, len(a) - h, h)]) + 1e-12)
    v = e > seuil_db
    out, i = [], 0
    while i < len(v):
        if v[i]:
            j = i
            while j < len(v) and (v[j] or (j + int(pause_min / 0.01) < len(v) and v[j:j + int(pause_min / 0.01)].any())):
                j += 1
            m = [max(0, i * 0.01 - 0.04), min(len(a) / SR, j * 0.01 + 0.06)]
            if out and (m[1] - m[0] < 0.25 or out[-1][1] - out[-1][0] < 0.25) and m[0] - out[-1][1] < 0.3:
                out[-1][1] = m[1]          # bout de mot ou souffle isolé : rattaché au morceau voisin, jamais déplacé seul
            else:
                out.append(m)
            i = j
        else:
            i += 1
    return out


def main():
    spec = json.load(open(sys.argv[1])); essai = '--essai' in sys.argv
    E, S = spec['entree'], spec['sortie']
    dur = duree(E)
    C = Carte(spec.get('gels', []), spec.get('ralentis', []), dur, spec.get('trajets', []))
    NC = canaux(E)                      # canaux d'entrée, conservés en sortie
    A = audio(E, NC)                    # son d'origine, tous canaux
    a = A if NC == 1 else A.mean(axis=1)   # mélange mono : découpe de la voix, niveaux
    vo = spec.get('voix', {})
    mx = morceaux_voix(a, vo.get('seuil_db', -45), vo.get('pause_min', 0.12))
    sortie = np.zeros((int((C.duree + 0.5) * SR),) + ((NC,) if NC > 1 else ()), np.float32)
    fin_prec = 0.0
    plan = []
    for (s0, s1) in mx:
        o = C.M(s0)
        dv = next((d for d in spec.get('deplacer_voix', []) if float(d['debut']) <= s0 < float(d['fin'])), None)
        if dv:
            o = C.M(float(dv['vers'])) + (s0 - float(dv['debut']))
        elif any(s0 <= t <= s1 for t in spec.get('ancres_fin', [])):
            o = C.M(s1) - (s1 - s0)
        o = max(o, fin_prec + 0.02)
        seg = A[int(s0 * SR):int(s1 * SR)]
        i0 = int(o * SR); sortie[i0:i0 + len(seg)] += seg
        fin_prec = o + len(seg) / SR
        plan.append((s0, s1, o))
    print(f"durée {dur:.2f} -> {C.duree:.2f} s ; {len(mx)} morceaux de voix")
    for (s0, s1, o) in plan:
        if abs(o - s0) > 0.01 or True:
            pass
    for g in spec.get('gels', []):
        print(f"  gel {g['t']:.2f} (+{g['duree']:.2f}) -> sortie {C.M(g['t']):.2f}")
    for r in spec.get('ralentis', []):
        print(f"  ralenti {r['debut']:.2f}-{r['fin']:.2f} ×{r['facteur']} -> sortie {C.M(r['debut']):.2f}-{C.M(r['fin']):.2f}")
    for (s0, s1, o) in plan:
        print(f"  voix {s0:6.2f}-{s1:6.2f} -> {o:6.2f}-{o + s1 - s0:6.2f}" + ("" if abs(o - s0) < 0.005 else f"  (+{o - s0:.2f})"))
    for r in spec.get('repliques', []):
        c = audio(r['clip']); t0 = C.M(float(r['t'])) + float(r.get('decalage', 0))
        voisin = a[int(max(0, r['t'] - 6) * SR):int(min(dur, r['t'] + 6) * SR)]
        g = rms_db(voisin) - rms_db(c) if r.get('gain_db') is None else float(r['gain_db'])
        t1 = t0 + len(c) / SR
        chev = [(o, o + s1 - s0) for (s0, s1, o) in plan if o < t1 and o + s1 - s0 > t0]
        print(f"  réplique {r['clip']} : sortie {t0:.2f}-{t1:.2f}, gain {g:+.1f} dB" +
              (f"  ATTENTION chevauche la voix {[(round(x, 2), round(y, 2)) for x, y in chev]}" if chev else ''))
        i0 = int(t0 * SR); c = c * 10 ** (g / 20)
        if NC > 1:
            c = np.repeat(c[:, None], NC, axis=1)      # réplique mono posée au même niveau sur chaque canal
        sortie[i0:i0 + len(c)] += c[:max(0, len(sortie) - i0)]
    if essai:
        return
    tmp = S + '.voix.wav'
    import wave
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(NC); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(sortie[:int(C.duree * SR)], -1, 1) * 32767).astype(np.int16).tobytes())
    os.makedirs(os.path.dirname(os.path.abspath(S)), exist_ok=True)
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', E, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}',
                            '-r', str(FPS), '-i', '-', '-i', tmp, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264',
                            '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'aac',
                            '-b:a', '192k', '-ar', str(SR), '-ac', str(NC), '-shortest', '-movflags', '+faststart', S],
                           stdin=subprocess.PIPE)
    taille = W * H * 3 // 2
    n_out = int(round(C.duree * FPS))
    i_lu, cour = -1, None
    trajs = [(C.M(float(T['t0'])), float(T['duree']), Trajet(E, T)) for T in spec.get('trajets', [])]
    for (o, d, tr) in trajs:
        print(f"  trajet {tr.a} -> {tr.b} : sortie {o:.2f}-{o + d:.2f}")
    for n in range(n_out):
        tau = (n + 0.5) / FPS
        tr_ = next(((o, d, tr) for (o, d, tr) in trajs if o <= tau < o + d), None)
        if tr_:
            enc.stdin.write(tr_[2].image((tau - tr_[0]) / tr_[1])); continue
        k = min(int(C.inv((n + 0.5) / FPS) * FPS + 1e-6), int(dur * FPS) - 1)
        while i_lu < k:
            buf = dec.stdout.read(taille)
            if len(buf) < taille:
                break
            cour = buf; i_lu += 1
        enc.stdin.write(cour)
    enc.stdin.close(); enc.wait(); dec.stdout.close(); dec.wait()
    os.remove(tmp)
    print(f"  -> {S} ({duree(S):.2f} s)")


if __name__ == '__main__':
    main()
