#!/usr/bin/env python3
"""Version allégée de « Relier un filtre de tableau de bord à une question SQL » (Avancé 07) : remontage de la vidéo
livrée (Avancé 08 de décembre 2026, 6:39, habillée) + section « Regroupement temporel » filmée à part (regroupement/).

  python3 monter.py extraire   # clips de voix prêts (bords de parole détectés, sans claquement final) -> travail/c3/prets
  python3 monter.py specs      # écrit montage.json (minutage : python3 outils/montage/remonter.py montage.json --essai)
  python3 monter.py rendre     # remonter.py -> travail/c3/remonte.mp4 (non habillée)

Source : la vidéo livrée, copiée dans travail/c3/livree.mp4 (miniature 0-2,5 s et fin animée à partir de 395,6 s : ni
l'une ni l'autre ne sont reprises ; l'habillage est refait par habiller.py --mode contenu).
Toutes les bornes sont des instants de la vidéo livrée (s), mesurées image par image (10 et 30 i/s) et au silencedetect.
"""
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../../..'))
T = os.path.join(RACINE, 'travail/c3')
SRC = 'travail/c3/livree.mp4'
CLIPS = os.path.join(HERE, 'voix')          # répliques nouvelles ElevenLabs (01.mp3 … 15.mp3, ordre de script_nouveau.json)
PRETS = os.path.join(T, 'prets')
CARTE = 'travail/c3/carte_titre.mp4'          # source 43,6-55,6 avec l'incrustation du titre (monter.py extraire)
REL = lambda p: os.path.relpath(p, RACINE)
sh = lambda *a: subprocess.run(a, check=True, capture_output=True).stdout


def utile(p):
    """(début, fin) de la parole : fenêtres de 10 ms au-dessus de −50 dB, bruits isolés de moins de 40 ms ignorés
    (claquement dans les derniers échantillons de certains clips ElevenLabs, RETEX §94)"""
    x = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'), np.float32)
    n = 480; k = len(x) // n
    e = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9) > -50
    runs, i0 = [], None
    for i, v in enumerate(list(e) + [False]):
        if v and i0 is None: i0 = i
        if not v and i0 is not None:
            if i - i0 >= 4: runs.append((i0, i))
            i0 = None
    return runs[0][0] * 0.01, runs[-1][1] * 0.01


IDS = [r['id'] for r in json.load(open(os.path.join(HERE, 'script_nouveau.json')))['repliques']]


def extraire():
    os.makedirs(PRETS, exist_ok=True); bords = {}
    # carte animée d'origine (43,6-55,6) avec le titre « Deux façons de filtrer en SQL » incrusté (diapos.py)
    sh('ffmpeg', '-v', 'error', '-y', '-ss', '43.6', '-i', os.path.join(RACINE, SRC), '-t', '12.0', '-loop', '1', '-i',
       os.path.join(HERE, 'diapos/c_titre_ouverture_incrust.png'), '-filter_complex', '[0:v][1:v]overlay=0:0:shortest=1,format=yuv420p[v]',
       '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-r', '30', os.path.join(RACINE, CARTE))
    for i, k in enumerate(IDS, 1):
        src = os.path.join(CLIPS, f'{i:02d}.mp3'); a, b = utile(src)
        a = max(0.0, a - 0.03); b = b + 0.04
        sh('ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-i', src, '-t', f'{b - a:.3f}', '-ac', '1', '-ar', '48000',
           '-af', 'afade=t=in:d=0.01,areverse,afade=t=in:d=0.02,areverse', os.path.join(PRETS, f'{k}.wav'))
        bords[k] = [round(a, 3), round(b, 3)]; print(k, f'{a:.2f} → {b:.2f}')
    # « À bientôt ! » de la voix d'origine (394,50-395,15), pour la poser après la réplique finale nouvelle
    # i2 sans son début « Deux types. » (0-1,0 s ; « Le filtre » à 1,2 s) : remplacé par f1 « Deux façons : »
    sh('ffmpeg', '-v', 'error', '-y', '-ss', '1.12', '-i', os.path.join(PRETS, 'i2.wav'), '-af', 'afade=t=in:d=0.01',
       os.path.join(PRETS, 'i2b.wav'))
    # « Place alors aux paramètres SQL simples. » (source 207,82-210,97) : reposée 0,4 s plus tôt (blanc de 4,07 s sinon,
    # après la coupe « sur une CTE ou une union »)
    sh('ffmpeg', '-v', 'error', '-y', '-ss', '207.82', '-i', os.path.join(RACINE, SRC), '-t', '3.15', '-vn', '-ac', '1', '-ar', '48000',
       '-af', 'afade=t=in:d=0.01,areverse,afade=t=in:d=0.02,areverse', os.path.join(PRETS, 'place_alors.wav'))
    json.dump(bords, open(os.path.join(PRETS, 'bords.json'), 'w'), indent=1)


def dur(k):
    return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(PRETS, f'{k}.wav')))


# démo gardée : de la requête 1 terminée (101,55 : variables réglées, juste avant « Je sauvegarde la question… ») à
# « Voilà deux façons de filtrer les questions SQL. » (352,95). Retirés : l'écriture des deux requêtes et le réglage de
# leurs variables, déjà vus dans les vidéos 05 et 06 (58,4-101,55 et 210,6-259,5 ; 210,65 : début du dézoom de la source ; demande de la session parente,
# raccords r1 et r2), et 5 temps morts où l'image ET le son sont figés (aucun pixel modifié hors caret, mesuré à
# 30 i/s ; ≥ 0,6 s de silence gardé de part et d'autre de chaque coupe)
DEMO = [(101.55, 195.8), (198.2, 210.6), (259.5, 294.1), (296.9, 331.0), (333.9, 340.1), (342.0, 352.95)]
# raccords : n° de passage -> (réplique, début de la parole d'origine qui suit, en s de la source). La 1re image du passage
# (requête terminée) est tenue pendant la réplique ; la parole d'origine reprend 0,55 s après sa fin.
RACCORDS = {0: ('r1', 102.0, 0.3, 0.55), 2: ('r2', 261.75, 0.85, 2.5)}
# + instant de la réplique dans le passage, délai avant la reprise de la parole d'origine (r2 : 2,5 s, sinon le curseur
# partait vers « Sauvegarder » pendant la réplique : le geste commence 2,25 s avant « Je la sauvegarde », QA3)


def specs():
    bords = json.load(open(os.path.join(PRETS, 'bords.json')))
    segs, voix = [], []
    # 1. ouverture : carte animée d'origine « Deux types de variables SQL » (titre seul 43,6-46,6, puis les deux cartes
    #    apparaissent à 46,7 et 47,8). i1 sur le titre (tenu), i2 commence 1,2 s avant l'apparition des cartes :
    #    « le filtre de champ » ≈ 1re carte, « le paramètre simple » ≈ 2e carte.
    t_i1 = 0.5; fin_i1 = t_i1 + dur('i1'); t_i2 = fin_i1 + 0.55
    av = 1.2 - 0.0   # avance de i2 sur le début du segment des cartes
    len_a = t_i2 + av
    # source : carte d'origine avec le titre « Deux façons de filtrer en SQL » déjà incrusté (carte_titre.mp4, voir
    # extraire) ; une superposition posée après le fondu vers la démo laissait voir l'ancien titre en fantôme (QA2)
    segs.append({"id": "titre", "source": CARTE, "debut": 0.0, "fin": 3.0, "geler_apres": round(len_a - 3.0, 3)})
    # « Deux types : » est faux (la vidéo montre aussi le regroupement temporel ; Metabase a d'autres types de variables) :
    # f1 « Deux façons : » à la place, puis i2 à partir de « Le filtre de champ » (i2b) ; titre de la carte remplacé de même
    voix += [{"clip": REL(os.path.join(PRETS, 'i1.wav')), "segment": "titre", "t": t_i1},
             {"clip": REL(os.path.join(PRETS, 'f1.wav')), "segment": "titre", "t": round(t_i2, 3)},
             {"clip": REL(os.path.join(PRETS, 'i2b.wav')), "segment": "titre", "t": round(t_i2 + dur('f1') + 0.25, 3)}]
    fin_i2_local = -av + dur('f1') + 0.25 + dur('i2b')
    segs.append({"id": "cartes", "source": CARTE, "debut": 3.0, "fin": round(3.0 + fin_i2_local + 0.75, 3)})
    sup = []
    # 2. démonstrations d'origine, avec leur son
    gel = {}
    for j, (a, b) in enumerate(DEMO):
        segs.append({"id": f"demo{j + 1}", "source": SRC, "debut": a, "fin": b, "son": True,
                     "fondu": 0.3 if j in RACCORDS else 0})
        if j in RACCORDS:
            k, reprise, t_r, delai = RACCORDS[j]
            gel[j] = round(t_r + dur(k) + delai - (reprise - a), 3)
            segs[-1]["geler_avant"] = gel[j]
            voix.append({"clip": REL(os.path.join(PRETS, f'{k}.wav')), "segment": f"demo{j + 1}", "t": t_r})
        # « Par exemple sur une CTE ou une union. » : « sur une CTE ou une union » retiré (203,83-205,95, creux à −56 dB
        # après « exemple ») ; un filtre de champ fonctionne aussi dans une CTE avec « Alias de table et de champ » (vidéo 05,
        # session C1). Reste « …une colonne précise, par exemple : » sur l'UNION de questions enregistrées montrée.
        if j == len(DEMO) - 1:
            segs[-1]["geler_apres"] = 0.7   # respiration avant la partie nouvelle (QA 1 : 0,15 s seulement avant s1)
        if a <= 203.83 < b:
            segs[-1]["muet"] = [[round(203.83 - a, 2), round(205.95 - a, 2)], [round(207.82 - a, 2), round(210.97 - a, 2)]]
            voix.append({"clip": REL(os.path.join(PRETS, 'place_alors.wav')), "segment": f"demo{j + 1}",
                         "t": round(207.82 - 0.4 - a + gel.get(j, 0), 3)})
    # répliques courtes dans 4 blancs de 5 à 6 s hérités (gestes continus sans voix), instants de la source :
    # g4 liste « Sélectionner une collection ou un tableau de bord » (107,0-108,5) ; g1 « Sauvegarder » (161,9) puis
    # ouverture du filtre de date ; g2 carte déconnectée par le changement d'opérateur, reliée (180,4), sauvegarde
    # (181,9) ; g3 seconde carte reliée (317,2-318,2), sauvegarde (319,2)
    for k, t_src in (('g4', 107.5), ('g1', 161.95), ('g2', 178.95), ('g3', 316.0)):
        j = next(j for j, (a, b) in enumerate(DEMO) if a <= t_src < b)
        voix.append({"clip": REL(os.path.join(PRETS, f'{k}.wav')), "segment": f"demo{j + 1}",
                     "t": round(t_src - DEMO[j][0] + gel.get(j, 0), 3)})
    # 3. diapositive « Changer l'échelle de temps » (titre, puis carte sur « c'est le regroupement temporel »)
    t_s1 = 0.55
    s1_cest = 3.7 - (bords['s1'][0])          # « C'est » dans le clip (Whisper medium), recalé sur le clip prêt
    da = round(t_s1 + s1_cest - 0.05 + 0.35, 2)
    segs.append({"id": "diapo_titre", "image": REL(os.path.join(HERE, 'diapos/a_titre.png')), "duree": da, "fondu": 0.4})
    db = round(t_s1 + dur('s1') + 0.85 - (da - 0.35), 2)
    segs.append({"id": "diapo_carte", "image": REL(os.path.join(HERE, 'diapos/b_carte.png')), "duree": db, "fondu": 0.35})
    voix.append({"clip": REL(os.path.join(PRETS, 's1.wav')), "segment": "diapo_titre", "t": t_s1})
    # 4. section filmée (regroupement/, prise sur Metabase v0.65.9.4, rendue dans travail/c3/section.mp4)
    pl = json.load(open(os.path.join(HERE, 'regroupement/placement.json')))
    # debut 0,3 + geler_avant 0,3 : le curseur n'est posé au repos qu'à 0,25 s (QA 3 : saut pendant le fondu) ; instants
    # inchangés. geler_apres 0,7 : le résultat « Année » reste visible avant le récapitulatif (QA 8)
    segs.append({"id": "section", "source": "travail/c3/section.mp4", "debut": 0.3, "fin": 39.5, "geler_avant": 0.3,
                 "geler_apres": 0.7, "fondu": 0.4})
    for k, v in pl.items():   # t du clip brut ; le clip prêt commence bords[k][0] plus tard
        voix.append({"clip": REL(os.path.join(PRETS, f'{k}.wav')), "segment": "section", "t": round(v['t'] + bords[k][0], 3)})
    # 5. récapitulatif animé d'origine (355,62 : coupe vers le fond vide) ; « En résumé » commence à 354,55 dans la
    #    source, sur le tableau de bord : son pris 1,1 s avant l'image (son_avant), posé sur la fin de la section
    rec_fin = 390.9
    t_e1 = round(390.04 - 355.62 + 0.9, 3)
    fin_e1 = t_e1 + dur('e1')
    len_r = fin_e1 + 0.65 - (394.50 - 393.9)
    segs.append({"id": "recap", "source": SRC, "debut": 355.62, "fin": rec_fin, "son": True, "son_avant": 1.1, "fondu": 0.4,
                 "geler_apres": round(len_r - (rec_fin - 355.62), 3)})
    voix.append({"clip": REL(os.path.join(PRETS, 'e1.wav')), "segment": "recap", "t": t_e1})
    # pendant e1 (regroupement temporel), la carte « Regroupement temporel » en fondu par-dessus le récapitulatif, jusqu'à
    # la fin (image figée de l'habillage comprise) : le récapitulatif d'origine ne montre que deux cartes (QA 2)
    sup.append({"image": REL(os.path.join(HERE, 'diapos/b_carte.png')), "segment": "recap", "debut": round(t_e1 - 0.45, 3),
                "fin": round(len_r + 30, 3), "fondu": 0.4})
    # « Deux types de variables. » (source 363,15-364,32, entre deux silences) remplacé par f1 « Deux façons : »
    segs[-1]["muet"] = [[round(363.12 - 355.62, 2), round(364.45 - 355.62, 2)]]   # 364,45 : plus rien de « variables » (QA2)
    voix.append({"clip": REL(os.path.join(PRETS, 'f1.wav')), "segment": "recap", "t": round(363.15 - 355.62, 3)})
    # 6. « À bientôt ! » d'origine, sur la même carte (image identique : coupe invisible)
    segs.append({"id": "bientot", "source": SRC, "debut": 393.9, "fin": 395.4, "son": True})
    S = {"sortie": "travail/c3/remonte.mp4", "segments": segs, "voix": voix, "superpositions": sup}
    json.dump(S, open(os.path.join(HERE, 'montage.json'), 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(S, ensure_ascii=False)[:300], '…')


if __name__ == '__main__':
    etape = sys.argv[1] if len(sys.argv) > 1 else ''
    if etape == 'extraire': extraire()
    elif etape == 'specs': specs()
    elif etape == 'rendre':
        subprocess.run(['python3', os.path.join(RACINE, 'outils/montage/remonter.py'), os.path.join(HERE, 'montage.json')], check=True)
    else: print(__doc__)
