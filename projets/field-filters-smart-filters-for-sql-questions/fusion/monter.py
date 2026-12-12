#!/usr/bin/env python3
"""Fusion ex-06 « Filtres de champ » + ex-07 « Regroupement temporel » -> Avancé 05, par remontage (aucune nouvelle prise).

Sources (vidéos livrées, habillées : contenu à partir de 2,50 s ; lecture seule) :
  FF = videos_fr_entreprise/3-avance/06 - Filtres de champ Metabase - des filtres intelligents pour le SQL.mp4 (425,41 s)
  TG = ex-07 « Regroupement temporel… » (64,63 s), fond bleu recoloré par recolorer.py -> travail/c1/tg_clair.mp4
Voix nouvelles : travail/c1/clips/01-07.mp3 (script_nouveau.json) ; voix d'origine : son des passages repris.

  python3 monter.py [--essai]     -> travail/c1/voix/*.wav, montage.json, travail/c1/video.mp4 (non habillée)
Instants de mots des clips nouveaux : travail/c1/clips/mots.json (Whisper medium), recopiés ci-dessous (MOTS).
"""
import json, os, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../../..'))
TRAV = os.path.join(RACINE, 'travail/c1')
FF = 'videos_fr_entreprise/3-avance/06 - Filtres de champ Metabase - des filtres intelligents pour le SQL.mp4'
TG = 'travail/c1/tg_clair.mp4'
SR = 48000
C = 'projets/field-filters-smart-filters-for-sql-questions/fusion/cartes/'


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True).stdout


def lire(p, t0=None, t1=None):
    a = ['ffmpeg', '-v', 'error'] + (['-ss', f'{t0:.3f}'] if t0 is not None else []) + ['-i', os.path.join(RACINE, p)]
    if t1 is not None: a += ['-t', f'{t1 - t0:.3f}']
    return np.frombuffer(sh(*a, '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'), np.float32).copy()


def utile(x, seuil_db=-45):
    """bornes de la parole : fenêtres de 10 ms au-dessus du seuil, en ignorant les bruits isolés de moins de 40 ms
    (claquement des derniers échantillons des fichiers ElevenLabs, RETEX §94)"""
    n = SR // 100; k = len(x) // n
    e = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9) > seuil_db
    runs, s = [], None
    for i, v in enumerate(list(e) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= 4: runs.append((s, i))
            s = None
    return runs[0][0] * n, runs[-1][1] * n


def ecrire(x, nom):
    p = os.path.join(TRAV, 'voix', nom); os.makedirs(os.path.dirname(p), exist_ok=True)
    import wave
    with wave.open(p, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    return os.path.relpath(p, RACINE), len(x) / SR


def clip_nouveau(i):
    """clip ElevenLabs rogné : 50 ms avant la parole, 120 ms après, fondus de 20 ms ; renvoie (chemin, durée, avance)"""
    x = lire(f'travail/c1/clips/{i:02d}.mp3')
    a, b = utile(x); a = max(0, a - int(0.05 * SR)); b = min(len(x), b + int(0.12 * SR))
    y = x[a:b].copy(); r = int(0.02 * SR)
    y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
    p, d = ecrire(y, f'n{i:02d}.wav')
    return p, d, a / SR       # avance : secondes retirées au début (les instants MOTS sont décalés d'autant)


def clip_origine(t0, t1, nom):
    x = lire(FF, t0, t1); a, b = utile(x); a = max(0, a - int(0.05 * SR)); b = min(len(x), b + int(0.15 * SR))
    y = x[a:b].copy(); r = int(0.02 * SR); y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
    return ecrire(y, nom)


# instants de mots (s, depuis le début du fichier ElevenLabs), Whisper medium
MOTS = {4: {'Indiquez': 7.22}, 5: {'jour': 7.88}, 6: {'SELECT': 5.18, 'GROUP': 6.70, 'période': 8.34}, 7: {'paramètre': 5.36}}

N = {i: clip_nouveau(i) for i in range(1, 9)}
mot = lambda i, m: MOTS[i][m] - N[i][2]               # instant du mot dans le clip rogné
DOC = clip_origine(408.40, 412.10, 'o_documentation.wav')   # « La documentation détaille toutes ces limites. »

segs, voix, sup = [], [], []

# Blancs hérités de l'ex-06 de plus de 4 s (silencedetect −45 dB) raccourcis par des coupes franches dans les
# passages où l'image est FIXE (écart image à image < 0,05 niveau à 10 i/s) : coupes invisibles, gestes intacts.
# Instants de la source FF.
COUPES_FF = [(25.79, 26.99), (39.33, 40.53), (67.93, 69.13), (86.33, 87.23), (183.70, 184.90),
             (207.07, 208.77), (213.70, 216.70), (248.77, 250.47), (282.27, 283.57), (317.47, 318.87)]
# (213,70-216,70 : écran d'erreur fixe libéré par la réplique de correction n_condition, plus courte que l'original.)
# Le blanc de 366,7-373,2 s (enregistrement « Valeurs par défaut », réouverture) n'a pas d'image fixe : la frappe et la
# navigation y bougent sans cesse (deux coupes essayées : lettres qui apparaissent d'un coup, saut de curseur de 600 px,
# QA indépendante). Il est ACCÉLÉRÉ ×1,75 (image seule, aucune parole dedans) : 6,25 s -> 3,57 s.
ACCEL = (366.80, 373.05, 1.75)
ACC = 'travail/c1/ff_acc.mp4'
if not os.path.exists(os.path.join(RACINE, ACC)):
    a, b, k = ACCEL
    sh('ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-i', os.path.join(RACINE, FF), '-t', f'{b - a:.3f}', '-an',
       '-vf', f'setpts=PTS/{k},fps=30', '-sws_flags', 'accurate_rnd+full_chroma_int', '-c:v', 'libx264', '-crf', '12',
       '-preset', 'veryfast', '-pix_fmt', 'yuv420p', os.path.join(RACINE, ACC))
GAIN = 1.12   # +1 dB sur les répliques nouvelles (QA : ≈ 1 LU sous la voix d'origine après le calage de remonter.py)


def passage(nom, debut, fin, **k):
    """segment FF découpé autour de COUPES_FF ; renvoie [(id, début source, fin source)] ; muet en instants SOURCE"""
    bornes, t = [], debut
    for a, b in COUPES_FF:
        if debut < a < fin: bornes.append((t, a)); t = b
    bornes.append((t, fin)); out = []
    for j, (x, y) in enumerate(bornes):
        sg = {'id': f'{nom}{j}' if len(bornes) > 1 else nom, 'source': FF, 'debut': x, 'fin': y, 'son': True}
        if j == 0 and 'fondu' in k: sg['fondu'] = k['fondu']
        if j == len(bornes) - 1 and 'geler_apres' in k: sg['geler_apres'] = k['geler_apres']
        m = [[max(p, x) - x, min(q, y) - x] for p, q in k.get('muet', []) if p < y and q > x]
        if m: sg['muet'] = m
        segs.append(sg); out.append((sg['id'], x, y))
    return out


def poser(parts, t_src, clip):
    """pose un clip à l'instant SOURCE t_src (peut tomber dans le gel final du dernier morceau)"""
    for j, (i, x, y) in enumerate(parts):
        if x <= t_src < y or j == len(parts) - 1:
            voix.append({'clip': clip, 'segment': i, 't': round(t_src - x, 3), 'gain': GAIN}); return




def bloc(nom, images, changements, duree, fondu_entree=0.4):
    """images cumulatives : images[k] commence (début du fondu) à changements[k] (s depuis le début du bloc,
    changements[0] = 0) ; le bloc dure `duree` ; fondus de 0,3 s entre images"""
    fo = 0.3
    for k, im in enumerate(images):
        fin = changements[k + 1] + fo if k + 1 < len(images) else duree
        segs.append({'id': f'{nom}{k}', 'image': C + im, 'duree': round(fin - changements[k], 3),
                     'fondu': fondu_entree if k == 0 else fo})
    return f'{nom}0'


# 1. ouverture de l'ex-06 ; nouvelle carte de titre posée sur l'ancienne (2,50-5,80 s, coupe sèche vers la démo à 5,80)
segs.append({'id': 'ff_a', 'source': FF, 'debut': 2.50, 'fin': 10.50, 'son': True, 'geler_apres': 3.70})
sup.append({'image': C + 'titre.png', 'segment': 'ff_a', 'debut': 0.0, 'fin': 3.30, 'fondu': 0.034})   # opaque dès l'image 0 (remonter.py : pas de fondu d'entrée à 0)
voix.append({'clip': N[1][0], 'segment': 'ff_a', 't': 8.00 + 0.30, 'gain': GAIN})          # « En fin de vidéo… » sur l'image figée
# 2. jusqu'à « Ce n'est qu'un nom, il est libre. » (fin 107,41) ; image fixe 106-110 s
pb = passage('ff_b', 10.50, 108.20, geler_apres=3.60)
poser(pb, 108.20 + 0.25, N[3][0])                                            # « Ce bloc… c'est une variable. »
# encadré « une variable » sur l'image figée (QA : {{category_filter}} ne faisait que ≈ 10 px à l'écran)
l0 = 108.20 - pb[-1][1]
sup.append({'image': C + 'variable.png', 'segment': pb[-1][0], 'debut': round(l0 + 0.10, 3), 'fin': round(l0 + 3.45, 3), 'fondu': 0.25})
# 3. jusqu'aux limites ; « Si vous connaissez déjà les variables SQL de Metabase, » (184,45-187,67) retiré du son,
#    « Par réflexe, » greffé devant « vous écririez sans doute… » (187,90)
#    « En effet… Metabase insère une sous-requête… D'où l'erreur de syntaxe, on obtient category = sous-requête. »
#    (198,72-217,54) est FAUX (Metabase insère une condition complète) : retiré, remplacé par n_condition
pc = passage('ff_c', 108.20, ACCEL[0], muet=[[184.35, 187.80], [198.50, 217.45]])
poser(pc, round(187.90 - 0.22 - N[2][1], 3), N[2][0])
poser(pc, 198.60, N[8][0])
segs.append({'id': 'ff_acc', 'source': ACC, 'debut': 0.0, 'fin': round((ACCEL[1] - ACCEL[0]) / ACCEL[2] - 0.02, 3)})
passage('ff_e', ACCEL[1], 405.95)
# 4. carte « alias de table » (captures réelles 0.65.9.4), puis « La documentation détaille toutes ces limites. »
t_ind = 0.6 + mot(4, 'Indiquez') - 0.35
fin_alias = 0.6 + N[4][1]
fin_doc = fin_alias + 0.55 + DOC[1]
bloc('alias', ['alias_0.png', 'alias_1.png'], [0, t_ind], fin_doc + 1.10)
voix.append({'clip': N[4][0], 'segment': 'alias0', 't': 0.6, 'gain': GAIN})
voix.append({'clip': DOC[0], 'segment': 'alias0', 't': round(fin_alias + 0.55, 3)})
# 5. (« Et comme je le disais… tableau de bord. », 414,95-422,15, retiré : retour de 7 s sur la démo entre deux cartes,
#    et le lien avec le tableau de bord est déjà dit en ouverture et dans la conclusion — QA)
# 6. section « Regroupement temporel »
s0 = 1.0
t_jour = s0 + mot(5, 'jour') - 0.30
bloc('section', ['section_0.png', 'section_1.png'], [0, t_jour], s0 + N[5][1] + 1.30)
voix.append({'clip': N[5][0], 'segment': 'section0', 't': s0, 'gain': GAIN})
# 7. démo de l'ex-07 (recolorée) : Nouveau -> Requête SQL -> requête collée (« …deux fois la variable date. »)
segs.append({'id': 'tg_a', 'source': TG, 'debut': 9.75, 'fin': 20.30, 'son': True, 'fondu': 0.4, 'geler_avant': 0.6})
# 8. « Pourquoi deux fois ? »
d0 = 0.5
bloc('deux', ['deux_0.png', 'deux_1.png', 'deux_2.png', 'deux_3.png'],
     [0, d0 + mot(6, 'SELECT') - 0.25, d0 + mot(6, 'GROUP') - 0.25, d0 + mot(6, 'période') - 0.10], d0 + N[6][1] + 4.0)   # dernier état ≈ 5 s à l'écran (QA), blanc < 4 s
voix.append({'clip': N[6][0], 'segment': 'deux0', 't': d0, 'gain': GAIN})
# 9. suite de la démo : type « Regroupement temporel », Products -> Created At, Année, Trimestre, Mois
segs.append({'id': 'tg_b', 'source': TG, 'debut': 20.30, 'fin': 61.40, 'son': True, 'fondu': 0.4})
# 10. résumé et « À suivre »
f0 = 1.6
bloc('fin', ['fin_1.png', 'fin_2.png'], [0, f0 + mot(7, 'paramètre') - 0.6], f0 + N[7][1] + 1.2)
voix.append({'clip': N[7][0], 'segment': 'fin0', 't': f0, 'gain': GAIN})

M = {'sortie': 'travail/c1/video.mp4', 'segments': segs, 'voix': voix, 'superpositions': sup}
json.dump(M, open(os.path.join(HERE, 'montage.json'), 'w'), ensure_ascii=False, indent=1)
args = [sys.executable, os.path.join(RACINE, 'outils/montage/remonter.py'), os.path.join(HERE, 'montage.json')]
if '--essai' in sys.argv: args.append('--essai')
subprocess.run(args, check=True, cwd=RACINE)
