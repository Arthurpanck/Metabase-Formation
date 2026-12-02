#!/usr/bin/env python3
"""Ralenti de lisibilité (playlist Débutant, règle 7 de videos_fr_entreprise/maj_debutant/CONSIGNE.md).

Les scènes gardent les instants de la vidéo d'ORIGINE ; ce fichier définit la carte de temps origine -> vidéo livrée
(fonction affine par morceaux), écrite dans etirement.json et appliquée par scenes.js (at, anchor, clickAt, hoverAt…).
Dans un passage étiré, les déplacements du curseur sont allongés (≥ 0,6 s) et chaque clic est précédé d'une pause.

  python3 etirement.py carte                      # écrit etirement.json + config.json (zooms, titres, durée recalés)
  python3 etirement.py voix AUDIO_ACTUEL.wav voix_ralenti/ SORTIE.wav
        # AUDIO_ACTUEL = piste son de la version précédente de la vidéo, avant le ralenti :
        #   git show 3be95f1:"videos_fr_entreprise/1-debutant/03 - Concepts clés de Metabase - questions, tableaux de bord et collections.mp4" > avant.mp4
        #   ffmpeg -i avant.mp4 -vn -ac 1 -ar 48000 audio_actuel.wav
        # etirement_segments.json : début et fin de parole de chaque réplique dans cette piste (silencedetect -42 dB, 0,12 s)
        # reprend chaque réplique de la voix déjà livrée (piste son de la vidéo actuelle), la place à son nouvel instant,
        # ajoute les nouvelles répliques (N1.mp3…), et écrit script_fr.json (instants de la vidéo livrée)
"""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))

# (début, fin, secondes ajoutées) en temps d'origine : étirement uniforme du passage
FENETRES = [
    (51.0, 56.4, 2.0),     # filtre « Catégorie de produit » : Tout sélectionner, Gadget, Gizmo, Mettre à jour
    (64.5, 67.0, 1.0),     # défilement puis clic sur le titre de la carte
    (83.8, 86.0, 1.0),     # survol des barres puis « Nouveau »
    (105.5, 111.2, 3.5),   # éditeur : Nombre de lignes, regrouper par Created At, + Product → Category
    (112.75, 118.0, 3.0),  # Visualisation → Barres → réglages → Empiler
    (121.0, 123.6, 6.0),   # fenêtre d'enregistrement : 5 clics en 2,2 s dans l'original
    (124.0, 127.6, 1.5),   # Sauvegarder le tableau de bord, Nouveau → Requête SQL
    (176.5, 179.0, 1.5),   # Résumer → Moyenne de → Age
    (219.5, 223.0, 1.5),   # regrouper par Account → Plan
    (262.0, 275.6, 8.0),   # collection personnelle : couleur, filtre glissé, « Enregistrer en tant que nouvelle question »
]
# passage 2:33-2:47 de la version précédente (153,2 -> 167,2 s d'origine) : instant d'origine -> secondes après le début
DETAIL_DEBUT = 153.2
DETAIL = [(153.2, 0), (153.4, 0.8), (154.1, 2.2), (155.35, 3.7), (156.0, 5.1), (156.55, 6.4), (157.25, 7.4), (157.4, 7.9),
          (157.45, 7.95), (157.6, 9.4), (158.1, 10.8), (158.25, 11.2), (158.85, 12.4), (159.65, 13.8), (160.9, 15.6),
          (161.4, 17.0), (161.75, 18.2), (162.05, 19.3), (162.4, 20.5), (162.75, 21.7), (163.0, 22.9), (163.9, 24.0),
          (164.45, 24.6), (164.95, 25.9), (165.3, 27.1), (165.55, 27.8), (165.85, 28.6), (166.4, 30.1), (166.95, 31.6),
          (167.2, 32.8)]
FIN_ORIGINE = 291.0   # dernière ancre de la prise (scenes_c.js)


def points():
    """points de contrôle [origine, livrée], croissants"""
    ev = sorted([(a, b, e) for a, b, e in FENETRES] + [(DETAIL_DEBUT, DETAIL[-1][0], None)])
    pts, dec = [(0.0, 0.0)], 0.0
    for a, b, e in ev:
        pts.append((a, a + dec))
        if e is None:
            base = a + dec
            for o, r in DETAIL[1:]: pts.append((o, base + r))
            dec = base + DETAIL[-1][1] - b
        else:
            dec += e; pts.append((b, b + dec))
    pts.append((400.0, 400.0 + dec))
    return pts


PTS = points()
def f(t):
    o, n = zip(*PTS); return float(np.interp(t, o, n))


# --- voix ---
# répliques reprises de la voix livrée (n° de script_fr.json d'origine) : décalage particulier ou instant imposé (origine)
DECALAGE = {9: 0.8}                    # « …Gadget et Gizmo » au plus près des clics étirés
INSTANT = {19: ('o', 111.2, -0.1),     # « Cliquez sur « Visualiser » » au moment du clic
           26: ('r', 0.3), 27: ('r', 23.2),
           46: ('o', 276.0, 0.3),      # « L'original reste intact » : une fois revenu au tableau de bord
           47: ('apres', 0.7), 48: ('apres', 0.6)}
NOUVELLES = [  # (après la réplique n°, placement, texte)
    (20, ('o', 121.1, 0.45), "Je choisis où l'enregistrer : ma collection personnelle, puis le « Superbe tableau de bord »."),
    (26, ('r', 7.95), "Ici, le nombre de commandes par mois. Je clique sur « Visualiser », puis je choisis « Barres »."),
    (26, ('r', 15.9), "Et je l'enregistre dans le même tableau de bord."),
    (45, ('o', 269.5, -1.1), "Je choisis « Enregistrer en tant que nouvelle question », dans ma collection personnelle."),
]
FIN_APRES_DERNIER_MOT = 1.0


def main():
    if sys.argv[1] == 'carte':
        cfgp = os.path.join(HERE, 'config.json'); cfg = json.load(open(cfgp))
        orig = json.load(open(os.path.join(HERE, 'etirement_montage_origine.json')))
        m = cfg['montage']
        m['zooms'] = [[round(f(z[0]), 2), round(f(z[1]), 2), round(f(z[2]), 2), round(f(z[3]), 2), *z[4:]] for z in orig['zooms']]
        m['titres'] = [[round(f(a), 2), round(f(b), 2), t] for a, b, t in orig['titres']]
        json.dump(cfg, open(cfgp, 'w'), ensure_ascii=False, indent=1)
        json.dump({'_doc': "carte de temps origine -> vidéo livrée (générée par etirement.py, lue par scenes.js)",
                   'points': [[round(a, 3), round(b, 3)] for a, b in PTS]}, open(os.path.join(HERE, 'etirement.json'), 'w'), indent=0)
        print('points', len(PTS), 'f(167.2)=', f(167.2), 'f(291)=', f(291.0))
        return
    if sys.argv[1] == 'voix':
        src, clips, out = sys.argv[2:5]
        sr = 48000
        a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                                         capture_output=True, check=True).stdout, np.float32)
        R = json.load(open(os.path.join(HERE, 'etirement_script_origine.json')))['repliques']
        seg = json.load(open(os.path.join(HERE, 'etirement_segments.json')))   # [debut, fin] de parole de chaque réplique livrée
        N0 = f(DETAIL_DEBUT)
        def place(p, fin_prec):
            if p[0] == 'o': return f(p[1]) + p[2]
            if p[0] == 'r': return N0 + p[1]
            return fin_prec + p[1]
        items, fin = [], 0.0          # fin = fin (temps livré) de la dernière réplique placée
        for i, r in enumerate(R, 1):
            s, e = seg[str(i)]
            clip = a[int((s - 0.06) * sr):int((e + 0.12) * sr)]
            t = place(INSTANT[i], fin) if i in INSTANT else f(s) + DECALAGE.get(i, 0.0)
            texte = r['texte'] if i != 48 else 'À vos tableaux de bord !'   # « Davantage de ressources… » retiré (retouche 001)
            items.append([t - 0.06, clip, texte, f'reprise {i}']); fin = t - 0.06 + len(clip) / sr
            for k, (apres, p, tx) in enumerate(NOUVELLES, 1):
                if apres == i:
                    c = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(clips, f'N{k}.mp3'), '-ac', '1', '-ar', str(sr),
                                                      '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
                    items.append([place(p, fin), c, tx, f'nouvelle N{k}'])
        items.sort(key=lambda x: x[0])
        # niveau des nouvelles répliques = niveau de parole des répliques reprises (moyenne des 20 % de fenêtres de 20 ms les plus fortes)
        def niveau(x):
            w = x[:len(x) // 960 * 960].reshape(-1, 960); r = np.sqrt((w ** 2).mean(1)); r = np.sort(r)[::-1]
            return r[:max(1, len(r) // 5)].mean()
        ref = np.median([niveau(c) for t, c, tx, q in items if q.startswith('reprise')])
        for it in items:
            if it[3].startswith('nouvelle'): it[1] = it[1] * (ref / niveau(it[1]))
        total = items[-1][0] + len(items[-1][1]) / sr + FIN_APRES_DERNIER_MOT
        y = np.zeros(int(total * sr) + 1, np.float32); prev_end = 0
        rep = []
        for t, c, tx, q in items:
            i0 = int(round(t * sr))
            if i0 < prev_end: print('CHEVAUCHEMENT', q, round(t, 2), round(prev_end / sr, 2))
            y[i0:i0 + len(c)] += c; prev_end = i0 + len(c)
            rep.append({'t': round(t + 0.06, 2), 'texte': tx, 'origine': q})
            print(f'{t + 0.06:7.2f} -> {(i0 + len(c)) / sr:7.2f}  {q:12s} {tx[:60]}')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', out], input=y.tobytes(), check=True)
        sp = os.path.join(HERE, 'script_fr.json'); d = json.load(open(sp))
        d['repliques'] = rep
        d['_doc_etirement'] = ("Instants de la vidéo livrée (version ralentie, etirement.py). Répliques « reprise n » : voix déjà livrée, "
                               "recalée ; « nouvelle Nk » : générées pour le ralenti. Version précédente : etirement_script_origine.json.")
        json.dump(d, open(sp, 'w'), ensure_ascii=False, indent=1)
        print('durée', round(total, 2))


if __name__ == '__main__':
    main()
