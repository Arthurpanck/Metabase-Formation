#!/usr/bin/env python3
"""Place les répliques (script_fr.json, t) et cale les gestes de scenes.js (timing.json) sur les mots des clips.

Entrée : travail/types/mots.json = mots horodatés de chaque clip (Whisper), au format
  {"travail/types/clips/01.mp3": {"duree": 2.9, "mots": [[0.08, 0.41, "Voyons"], ...]}, ...}
Usage : python3 caler_T.py             # clips réels -> timing.json, t de script_fr.json et storyboard.json
        python3 caler_T.py --estimer   # sans clips : voix estimée à 14 car./s (T par défaut de scenes.js, imprimés),
                                       # t de script_fr.json et storyboard.json mis à jour, timing.json NON écrit

Principe (une seule passe, dans l'ordre des gestes) :
  - chaque geste a un ÉCART MINIMAL après le geste précédent (trajet ≥ 0,6 s à 700 px/s + arrêt 0,4 s + chargement
    comprimé 0,14 s), mesuré en --debug (ecarts.debug.json, colonne plus_tot - T du geste précédent), arrondi au-dessus ;
  - un geste « accroché » tombe sur le mot qui le nomme : T = début du mot + décalage, jamais avant son instant le plus tôt
    (s'il ne peut pas suivre la voix, il est en retard : signalé au-delà de 0,6 s) ;
  - DEBUT (instant de départ de chaque réplique dans la prise) n'est pas saisi à la main : la réplique démarre pour que le
    mot de son geste « ancre » tombe sur l'instant le plus tôt de ce geste, jamais avant la fin de la réplique
    précédente + 0,3 s ;
  - les gestes qui défont un effet (× « Effacer », retour en haut, repos final) attendent la fin de la réplique qui le
    commente (+ 0,2 s), et l'image finale reste fixe ≥ 1,2 s (≥ 1 s après la fin de la voix).
Instants de scenes.js = instant du CLIC (anchor(t) juste avant le clic) ; défilements et frappe = instant de départ.
"""
import json, os, re, sys, unicodedata
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.normpath(os.path.join(H, '../../../travail/types'))
ESTIMER = '--estimer' in sys.argv
CPS = 14.0          # caractères par seconde (estimation sans clips)
GAP_R = 0.3         # silence minimal entre deux répliques
DEBUT_1 = 0.3       # première réplique : juste après la coupe
script = json.load(open(os.path.join(H, 'script_fr.json')))
REP = script['repliques']
n = lambda s: unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode().strip(" ,.;:!?'’«»\"()…-")

def parle(r):
    """texte réellement lu (comme generer_voix_api.py : texte_oral sinon texte, sans « »)"""
    t = r.get('texte_oral', r['texte']).replace('«', '').replace('»', '')
    return re.sub(r'\s+', ' ', re.sub(r'\s*(\.\.\.|…)\s*', ' ', t)).strip()

if ESTIMER:   # mots répartis au prorata des caractères, 14 car./s, 0,1 s d'attaque
    M = {}
    for i, r in enumerate(REP, 1):
        t, mots, c = parle(r), [], 0
        for w in t.split(' '):
            mots.append([round(0.1 + c / CPS, 2), round(0.1 + (c + len(w)) / CPS, 2), w]); c += len(w) + 1
        M[f'travail/types/clips/{i:02d}.mp3'] = {'duree': round(0.2 + len(t) / CPS, 2), 'mots': mots}
else:
    M = json.load(open(os.path.join(R, 'mots.json')))
clip = lambda i: M[f'travail/types/clips/{i:02d}.mp3']
duree = lambda i: clip(i)['duree']

def off(i, prefixes, k=0):
    """instant (dans le clip i) du k-ième mot qui commence par l'un des préfixes ; à défaut (mot mal transcrit),
    estimation au prorata des caractères du texte lu (signalée)"""
    prefixes = (prefixes,) if isinstance(prefixes, str) else prefixes
    if isinstance(prefixes[0], int): return clip(i)['mots'][prefixes[0]][0]       # (0,) = premier mot du clip
    trouves = [w for w in clip(i)['mots'] if any(n(w[2]).startswith(n(p)) for p in prefixes)]
    if len(trouves) > k: return trouves[k][0]
    t = parle(REP[i - 1]); pos = [m.start() for m in re.finditer(r'\w+', t) if any(n(m.group()).startswith(n(p)) for p in prefixes)]
    est = (pos[k] if len(pos) > k else 0) / max(1, len(t)) * duree(i)
    print(f'  ! réplique {i} : mot {prefixes} introuvable dans la transcription, estimé à {est:.2f} s du début du clip')
    return est

# ------------------------------------------------------------------ gestes, dans l'ordre de scenes.js
# (nom, écart minimal après le geste précédent en s, contrainte) ; contrainte :
#   ('ancre', i, préfixes, déc.) -> LE geste qui place la réplique i : DEBUT[i] = instant le plus tôt du geste - instant du
#                                   mot dans le clip - déc. (sans chevaucher la réplique précédente), et T = mot + déc. ;
#                                   une seule ancre par réplique, choisie là où la synchronisation compte le plus
#   ('mot', i, préfixes, déc.)   -> geste nommé plus loin dans la même réplique : T = mot + déc., ou plus tard si le geste
#                                   ne peut pas suivre la voix (retard signalé au-delà de 0,6 s) ; ignoré avant l'ancre
#   ('apres', i, marge)          -> T ≥ fin de la réplique i + marge (l'effet commenté reste visible jusque-là)
#   None                         -> au plus tôt (enchaînement)
# préfixes : début(s) du mot dans la transcription (sans accents) ; (0,) = premier mot de la réplique.
G = [
    # 1. Emplacement — R1 « Voyons les quatre autres types en action. » ; R2 « « Emplacement », relié à « State »,
    #    l'État du client. » ; R3 « Je choisis « TX » : les cartes ne montrent plus que le Texas. »
    ('crayon1',    1.60, None),                              # crayon pendant R1, par la marge droite (1320, 128)
    ('entonnoir1', 1.50, None),                              # entonnoir : menu des types ouvert avant R2
    ('type1',      1.15, ('ancre', 2, (0,), -0.1)),          # « Emplacement » (1er mot de R2)
    ('select1',    1.25, ('mot', 2, 'reli', -0.1)),          # « relié » : « Sélectionner... » de la 1re carte
    ('col1',       1.15, ('mot', 2, ('state', 'stat', 'stait', 'stet'), -0.1)),   # « State »
    ('auto1',      1.15, None),                              # « Connexion automatique » (déjà expliquée dans la section)
    ('sauver1',    2.05, None),                              # « Sauvegarder »
    ('pastille1',  1.95, ('mot', 3, (0,), -0.1)),            # pastille « Emplacement » (« Je choisis… »)
    ('saisie1',    0.30, ('mot', 3, ('tx', 'te', 't'), 0.0)),  # « TX » tapé dans « Recherche dans la liste »
    ('coche1',     1.20, None),                              # case « TX »
    ('ajout1',     1.00, ('ancre', 3, 'cartes', -0.3)),      # « Ajouter un filtre » : l'effet arrive sur « les cartes… »
    # 2. Nombre — R4 « « Nombre », réglé sur « Supérieur ou égal à », puis relié à « Total ». » ;
    #    R5 « Dès 100 dollars : presque tout est en 2027. »
    ('efface1',    1.75, ('apres', 3, 0.2)),                 # × « Effacer » de « Emplacement: TX », après R3
                                                             # (écart : le curseur quitte d'abord la carte, 0,6 s)
    ('crayon2',    1.15, None),
    ('entonnoir2', 1.50, None),
    ('type2',      1.15, ('mot', 4, (0,), -0.1)),            # « Nombre » (avant l'ancre : au plus tôt, le mot suit)
    ('operateur2', 1.20, None),                              # liste « Opérateur de filtre » (« Égal à »)
    ('sup2',       1.15, ('ancre', 4, ('egal', 'egaux'), 0.1)),  # option « Supérieur ou égal à » sur « …égal à »
    ('select2',    1.80, ('mot', 4, 'reli', -0.1)),          # « relié » : « Sélectionner... »
    ('col2',       1.15, ('mot', 4, 'total', -0.1)),         # « Total »
    ('auto2',      1.15, None),
    ('sauver2',    2.05, None),
    ('pastille2',  1.75, ('mot', 5, (0,), -0.1)),            # pastille « Nombre » (« Dès 100 dollars… »)
    ('saisie2',    0.30, ('mot', 5, ('100', 'cent'), 0.0)),  # « 100 » tapé
    ('ajout2',     1.30, ('ancre', 5, ('petite', 'petit'), -0.3)),   # effet sur « les petites commandes disparaissent »
    # 3. Booléen — R6 « « Booléen » : seule « Comptes par offre » a une colonne vrai ou faux. » ;
    #    R7 « « Vrai » : il ne reste que les abonnements actifs. »
    ('efface2',    1.75, ('apres', 5, 0.2)),                 # × « Effacer » de « Nombre: 100 », après R5
    ('crayon3',    1.15, None),
    ('entonnoir3', 1.50, None),
    ('type3',      1.15, ('ancre', 6, ('bool', 'boul', 'boo'), -0.1)),          # « Booléen » : « Aucun champ valide » sur les 8 cartes
    ('defil3',     0.25, ('mot', 6, 'seule', -0.2)),         # défilement (1 s) : « Comptes par offre » apparaît sur « seule… »
    ('select3',    2.60, ('mot', 6, 'colonne', -0.1)),       # « Sélectionner... » de « Comptes par offre »
    ('col3',       1.15, ('mot', 6, ('vrai', 'vrais'), 0.0)),   # « Active Subscription » sur « vrai ou faux »
    ('sauver3',    2.25, None),                              # (pas de connexion automatique : aucune autre carte)
    ('defil3b',    0.50, None),                              # redescendre en lecture (la sauvegarde remonte en haut)
    ('pastille3',  2.20, None),                              # pastille « Booléen » (collée en haut) : « Vrai » coché
    ('ajout3',     1.15, ('ancre', 7, 'reste', -0.2)),       # « Ajouter un filtre » : effet sur « il ne reste que… »
    ('remonte3',   0.90, ('apres', 7, 0.2)),                 # retour en haut (1 s) après R7, depuis la marge droite
    # 4. ID — R8 « « ID », relié à « User ID », retrouve un client par son identifiant. » ;
    #    R9 « Son nom s'affiche, et seules ses commandes restent. »
    ('crayon4',    2.80, None),                              # par la marge droite (point de passage 1320, 128)
    ('entonnoir4', 1.50, None),
    ('type4',      1.25, ('mot', 8, ('id', 'i'), -0.1)),     # « ID » (avant l'ancre : au plus tôt, le mot suit)
    ('select4',    1.15, ('ancre', 8, 'reli', -0.1)),        # « relié » : « Sélectionner... »
    ('col4',       1.15, ('mot', 8, ('user', 'youz', 'use', 'usr'), -0.1)),   # « User ID »
    ('auto4',      1.15, None),
    ('sauver4',    2.05, None),
    ('pastille4',  1.40, None),                              # pastille « ID »
    ('saisie4',    0.30, None),                              # « 2298 » tapé
    ('ajout4',     1.45, ('ancre', 9, (0,), -0.4)),          # « ID: Antoinette Mertz - 2298 » sur « Son nom s'affiche »
    ('repos',      0.15, None),                              # curseur au repos dans la marge droite (trajet 0,6 s)
]
FIN_FIXE = 0.6 + 1.2   # repos -> fin : trajet 0,6 s + image fixe ≥ 1,2 s (et ≥ 1 s après la fin de la voix)

T, DEBUT, tg, avant_ancre = {}, {1: DEBUT_1}, 0.0, []
fin = lambda i: DEBUT[i] + duree(i)
for nom, ecart, c in G:
    plus_tot = tg + ecart
    t = plus_tot
    if c and c[0] == 'ancre':
        _, i, pre, dec = c
        assert i not in DEBUT and i - 1 in DEBUT, f'{nom} : ancre de la réplique {i} hors d\'ordre'
        o = off(i, pre)
        DEBUT[i] = round(max(fin(i - 1) + GAP_R, plus_tot - o - dec), 2)
        t = max(plus_tot, DEBUT[i] + o + dec)
    elif c and c[0] == 'mot' and c[1] in DEBUT:
        _, i, pre, dec = c
        voulu = DEBUT[i] + off(i, pre) + dec
        t = max(plus_tot, voulu)
        if t - voulu > 0.6: print(f'  ! {nom} en retard de {t - voulu:.2f} s sur son mot (réplique {i}, {pre})')
    elif c and c[0] == 'mot':
        avant_ancre.append(nom)       # réplique pas encore placée (le geste précède l'ancre) : au plus tôt
    elif c and c[0] == 'apres':
        t = max(plus_tot, fin(c[1]) + c[2])
    T[nom] = tg = round(t, 2)
# gestes placés au plus tôt AVANT l'ancre de leur réplique : écart avec leur mot, pour information
for nom, ecart, c in G:
    if nom in avant_ancre:
        voulu = DEBUT[c[1]] + off(c[1], c[2]) + c[3]
        if abs(T[nom] - voulu) > 0.6: print(f'  ~ {nom} : {T[nom] - voulu:+.2f} s par rapport à son mot (réplique {c[1]}, {c[2]})')
T['fin'] = round(max(T['repos'] + FIN_FIXE, fin(len(REP)) + 1.0), 2)
manque = [i for i in range(1, len(REP) + 1) if i not in DEBUT]
assert not manque, f'répliques sans geste accroché : {manque}'

for i in sorted(DEBUT): print(f'R{i}: {DEBUT[i]:6.2f} -> {fin(i):6.2f}  {REP[i - 1]["texte"]}')
print('durée de la prise :', T['fin'], 's')
for i, r in enumerate(REP, 1): r['t'] = DEBUT[i]
json.dump(script, open(os.path.join(H, 'script_fr.json'), 'w'), ensure_ascii=False, indent=1)
# storyboard.json (intention anglaise, pour glossaire.py verifier) : mêmes instants, sinon les termes sont comparés à la
# mauvaise réplique (PIÈGES v71)
b = json.load(open(os.path.join(H, 'storyboard.json')))
for r, ph in zip(REP, b['phrases']): ph['t'] = r['t']; ph['fin'] = round(r['t'] + duree(REP.index(r) + 1), 2)
json.dump(b, open(os.path.join(H, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
if ESTIMER:
    print('T par défaut (scenes.js) :')
    print('{ ' + ', '.join(f'{k}: {v}' for k, v in T.items()) + ' }')
else:
    json.dump(T, open(os.path.join(H, 'timing.json'), 'w'), indent=1)
    print('timing.json écrit')
