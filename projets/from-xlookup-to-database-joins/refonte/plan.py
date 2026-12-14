#!/usr/bin/env python3
"""Minutage de toute la refonte : la VOIX donne le tempo.
Blocs (temps de la vidéo finale non habillée, 0 = 1re image) :
  A  motion design 1 : ouverture o1-o6, concept c1-c5, clé k1-k3 (voix nouvelles)
  B  démonstration Metabase d1-d7 (prise nouvelle, voix nouvelles ; d2, d5, d6 coupés en deux au creux entre deux mots
     pour laisser le temps aux gestes, sans crédit)
  C  motion design 2 : types de jointure, voix reprise de la vidéo livrée (192,40-266,367 s, « notre left join » retiré)
  D  démonstration des 4 types, reprise (image + voix, 266,367-315,433 s de la vidéo livrée)
  E  carte « Pour aller plus loin » (t1, motion) puis prise de l'Intermédiaire 6 remontée sans « 1 = 1 » (image + voix)
  F  conclusion f1-f2 (motion)
Sorties : temps.json (débuts de parole, gestes G de la démo, blocs, morceaux de voix), mots.json (mots en temps final,
pour anim.html), montage.json (remonter.py).   python3 plan.py [--voir]"""
import json, os, re, subprocess, sys, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.abspath(os.path.join(ICI, '../../..'))
TR = 'travail/jr'
MV = json.load(open(os.path.join(ICI, 'mots_voix.json')))
LIVREE = f'{TR}/actuelle.mp4'           # vidéo livrée habillée (5:38), contenu après 2,50 s
I6 = f'{TR}/i6_sansconst.mp4'           # 048 remontée sans la démo « 1 = 1 » (branche main, 52,2 s)
norm = lambda s: re.sub(r"[^a-z0-9' ]", '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())

# ---- coupes de clips (au creux entre deux mots) : id -> mot (regex) qui commence la 2e partie
COUPES = {'d2': r'^et$', 'd5': r'^dans$', 'd6': r'^par$'}
# ---- silences après chaque morceau (s) ; les gestes peuvent les allonger (bloc B)
APRES = {'o1': .6, 'o2': .7, 'o3': .5, 'o4': .6, 'o5': .7, 'o6': 1.1, 'c1': .6, 'c2': .7, 'c3': .6, 'c4': 1.0, 'c5': 1.0,
         'k1': .6, 'k2': .7, 'k3': .6}

def morceaux(i):
    """[(id_morceau, début dans le clip, fin dans le clip, mots relatifs au début du morceau)]"""
    c = MV[i]; d0, d1 = c['debut'], c['fin']; mots = c['mots']
    if i not in COUPES: return [(i, d0, d1, mots)]
    k = next(j for j, w in enumerate(mots) if j > 0 and re.search(COUPES[i], norm(w[0])))
    # creux : milieu entre la fin du mot précédent et le début du mot coupé (relatif au début de parole)
    a, b = mots[k - 1][2], mots[k][1]
    cut = (a + b) / 2
    m1 = mots[:k]; m2 = [[w, s - cut, e - cut] for w, s, e in mots[k:]]
    return [(i + 'a', d0, d0 + cut, m1), (i + 'b', d0 + cut, d1, m2)]

def W(mots, re_, k=0):
    m = [w for w in mots if re.search(re_, norm(w[0]))]
    return m[k][1] if m else None

T = {}        # début de parole (temps final) de chaque morceau
PARTS = []    # morceaux posés : {id, clip, de, a, t (début de parole), bloc}
MOTS = []     # [mot, début, fin] en temps final
def poser(mid, clip, de, a, mots, t, bloc):
    T[mid] = round(t, 3); PARTS.append({'id': mid, 'clip': clip, 'de': round(de, 3), 'a': round(a, 3), 't': round(t, 3), 'bloc': bloc})
    MOTS.extend([[w, round(t + s, 3), round(t + e, 3)] for w, s, e in mots])
    return t + (a - de)

B = {}
# ================= A : motion 1
t = 0.5
B['A'] = [0, None]
for i in ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'c1', 'c2', 'c3', 'c4', 'c5', 'k1', 'k2', 'k3']:
    if i not in MV: t += 6; T[i] = t; continue          # réplique pas encore générée : 6 s estimées
    (mid, de, a, mots), = morceaux(i)
    t = poser(mid, i, de, a, mots, t, 'A') + APRES[i]
B['A'][1] = round(t + 0.2, 3)

# ================= B : démonstration Metabase (gestes calés sur les mots, silences allongés si besoin)
# geste : (nom, morceau, regex du mot | None = début du morceau, décalage, type) ; position d'arrivée (px CSS, relevée
# en --debug) ; durée du trajet = distance à l'écran (zoom compris) / 700 px/s, entre 0,6 et 1,6 s (courbe sinus,
# config.json > ease_curseur) ; écart minimal avec le geste précédent = trajet + arrêt de 0,55 s avant un clic + 0,15 s
GESTES = [('survol_total', 'd1', 'montants', 0.0, 's'), ('survol_vide', 'd1', 'aucune', 0.1, 's'),
          ('editeur', 'd2a', 'editeur', 0.0, 'c'), ('joindre', 'd2a', 'joindre', 0.0, 'c'),
          ('sample', 'd2b', None, -0.35, 'c'), ('produits', 'd2b', 'produit', 0.0, 'c'),
          ('cle_g', 'd3', 'idee|^id', 0.05, 'c'), ('cle_d', 'd3', 'deux', 0.0, 'c'),
          ('visualiser', 'd4', 'visualiser', -0.1, 'c'), ('survol_cols', 'd4', 'droite', -0.2, 's'),
          ('survol_cat', 'd4', 'categorie', 0.0, 's'),
          ('editeur2', 'd5a', 'editeur', 0.0, 'c'), ('resumer', 'd5b', 'resume', 0.0, 'c'), ('somme', 'd5b', 'prend', 0.0, 'c'),
          ('total', 'd5b', 'total', 0.0, 'c'),
          ('regrouper', 'd6a', 'regroupe', 0.0, 'c'), ('section_produits', 'd6b', None, -0.4, 'c'), ('categorie', 'd6b', 'categorie', 0.0, 'c'),
          ('visualiser2', 'd7', None, -1.2, 'c'), ('barre_bas', 'd7', 'impossible', 0.0, 's'), ('survol_barre', 'd7', 'seule', 0.0, 's'),
          ('fin', 'd7', None, 6.2, 'f')]
# temps de chargement à laisser avant le trajet qui suit un clic qui change d'écran (QA AC-2)
ATTENTE = {'survol_cols': 0.9, 'barre_bas': 1.0}
POS = {"depart": [1180, 640], "survol_total": [296, 210], "survol_vide": [900, 138], "editeur": [1336, 86], "joindre": [327, 305], "sample": [333, 386],
       "produits": [349, 661], "cle_g": [895, 570], "cle_d": [1064, 500], "visualiser": [142, 517], "survol_cols": [929, 246],
       "survol_cat": [1144, 246], "editeur2": [1336, 86], "resumer": [186, 431], "somme": [197, 172], "total": [197, 296],
       "regrouper": [809, 504], "section_produits": [740, 465], "categorie": [815, 300], "visualiser2": [142, 683],
       "barre_bas": [1300, 838], "survol_barre": [1394, 520]}
ARRET = 0.55
def zooms(G):   # zooms de la démo, calés sur les gestes : éditeur de jointure, puis résumé
    return [[G['editeur'] + 0.45, G['editeur'] + 1.25, G['visualiser'] + 0.1, G['visualiser'] + 0.8, 700, 480, 1.2],
            [G['editeur2'] + 0.45, G['editeur2'] + 1.25, G['visualiser2'] + 0.1, G['visualiser2'] + 0.8, 640, 385, 1.2]]   # cy 385 : menu « regrouper par » ouvert vers le haut (QA M-8)
def facteur(t, Z):
    return max([z[6] for z in Z if z[0] <= t <= z[3]] or [1.0])
ORDRE_B = []
for i in ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7']: ORDRE_B += morceaux(i)
PAUSE_B = {m[0]: 0.6 for m in ORDRE_B}
PAUSE_B.update({'d1': 0.8, 'd2b': 0.5, 'd3': 0.4, 'd4': 0.6, 'd6b': 0.3, 'd7': 0.8})   # silence AVANT le morceau
tB0 = B['A'][1]
G = {}; Z = []
for _ in range(60):
    t = tB0 + 0.4; tt = {}; mm = {}
    for mid, de, a, mots in ORDRE_B:
        t += PAUSE_B[mid]; tt[mid] = t; mm[mid] = mots; t += a - de
    if 'visualiser2' in G: Z = zooms(G)
    G = {}; DUR = {}; prev = None; pprev = 'depart'; change = False; derm = None
    for nom, mid, rx, dec, ty in GESTES:
        base = tt[mid] + ((W(mm[mid], rx) or 0) if rx else 0) + dec
        if ty != 'f':
            p0, p1 = POS[pprev], POS[nom]
            dist = ((p1[0] - p0[0]) ** 2 + (p1[1] - p0[1]) ** 2) ** 0.5 * 1.2 * facteur(base, Z)
            DUR[nom] = round(min(2.2, max(0.6, dist / 700)), 2) if dist > 60 else 0.4
            if nom == 'barre_bas': DUR[nom] = 2.8   # sous l'axe, ≈ 600 px/s (QA AC-2)
            ecart = DUR[nom] + (ARRET if ty == 'c' else 0) + 0.15 + ATTENTE.get(nom, 0)
        else: ecart = 0.5
        if prev is not None and base < prev + ecart:
            manque = prev + ecart - base
            if derm != mid: PAUSE_B[mid] += manque + 0.02; change = True; break
            base = prev + ecart
        G[nom] = round(base, 3); prev = base; derm = mid
        if ty != 'f': pprev = nom
    if not change: break
for mid, de, a, mots in ORDRE_B:
    poser(mid, mid[:2], de, a, mots, tt[mid], 'B')
B['B'] = [round(tB0, 3), round(G['fin'] + 0.3, 3)]

# ================= C : types (voix reprise)
C0, C1, CUT = 192.40, 266.367, (209.62, 211.14)
tC0 = B['B'][1]
mt = json.load(open(os.path.join(RAC, TR, 'mots_types.json')))
def versC(x): return tC0 + (x - C0 if x < CUT[0] else x - C0 - (CUT[1] - CUT[0]))
for w, s, e in mt:
    if C0 <= s < C1 and not (CUT[0] <= s < CUT[1]): MOTS.append([w, round(versC(s), 3), round(versC(e), 3)])
# débuts des répliques reprises (premier mot)
REP = {'p01': 192.98, 'p02': 197.82, 'p03': 202.22, 'p04': 207.78, 'p05': 214.54, 'p06': 221.06, 'p07': 227.88, 'p08': 233.82,
       'p09': 241.94, 'p10': 248.58, 'p11': 255.56, 'p12': 261.86}
for k, v in REP.items(): T[k] = round(versC(v), 3)
B['C'] = [round(tC0, 3), round(versC(C1), 3)]
# ================= D : démo des 4 types (reprise)
D0, D1 = 266.367, 315.433
B['D'] = [B['C'][1], round(B['C'][1] + D1 - D0, 3)]
for w, s, e in mt:
    if D0 <= s < D1: MOTS.append([w, round(B['D'][0] + s - D0, 3), round(B['D'][0] + e - D0, 3)])
# ================= E : carte t1 + Intermédiaire 6 (sans « 1 = 1 »)
t = B['D'][1] + 0.5
B['E1'] = [B['D'][1], None]
if 't1' in MV:
    (mid, de, a, mots), = morceaux('t1'); t = poser(mid, 't1', de, a, mots, t, 'E1') + 0.7
else: T['t1'] = t; t += 6.3
B['E1'][1] = round(t, 3)
I0, I1 = 7.30, 38.70        # accueil cadré, net (le zoom flou commence à 7,9 ; son coupé jusqu'à 7,9 : fin de « Je vous montre ») … « La jointure marche. » (fin 38,6)
B['E2'] = [B['E1'][1], round(B['E1'][1] + I1 - I0, 3)]
for w, s, e in json.load(open(os.path.join(RAC, TR, 'mots_i6b.json'))):
    if I0 <= s < I1 - 0.05: MOTS.append([w, round(B['E2'][0] + s - I0, 3), round(B['E2'][0] + e - I0, 3)])
# ================= F : conclusion
t = B['E2'][1] + 0.6
B['F'] = [B['E2'][1], None]
for i, ap in [('f1', 0.7), ('f2', 1.2)]:
    (mid, de, a, mots), = morceaux(i); t = poser(mid, i, de, a, mots, t, 'F') + ap
B['F'][1] = round(t, 3)
DUREE = B['F'][1]

json.dump({'_doc': 'écrit par plan.py', 'duree': DUREE, 'blocs': B, 'T': T, 'G': G, 'DUR': DUR, 'ZOOMS': zooms(G), 'morceaux': PARTS,
           'reprises': {'C': [C0, C1, list(CUT)], 'D': [D0, D1], 'E2': [I0, I1]}}, open(os.path.join(ICI, 'temps.json'), 'w'), indent=1, ensure_ascii=False)
json.dump(sorted(MOTS, key=lambda m: m[1]), open(os.path.join(ICI, 'mots.json'), 'w'), ensure_ascii=False)
if '--voir' in sys.argv:
    for k, v in B.items(): print(k, v, round(v[1] - v[0], 2))
    print('durée', DUREE); print('G', G); print('pauses B', {k: round(v, 2) for k, v in PAUSE_B.items()})
