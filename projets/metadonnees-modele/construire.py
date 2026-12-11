#!/usr/bin/env python3
"""Écrit ce qui dépend de la voix (temps.json, mots.json) :
  - anim/timeline.json : débuts des répliques + instants des mots-clés (lus par anim/anim.html) ;
  - config.json > montage.plans_originaux : les deux segments de motion design (ouverture, fin) posés plein cadre
    par-dessus la prise Metabase, fondus enchaînés de 0,5 s avec la démonstration ;
  - config.json > montage.zooms : zooms à point fixe calés sur les mots (mêmes instants que scenes.js).
Usage : python3 construire.py [--rendre]   (--rendre : rend aussi les deux segments travail/metadonnees/anim_*.mp4)
"""
import json, os, re, subprocess, sys, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__))
RAC = os.path.normpath(os.path.join(ICI, '../..'))
J = lambda f: json.load(open(os.path.join(ICI, f)))
SB = J('storyboard.json'); TEMPS = J('temps.json'); MOTS = J('mots.json')
ORDRE = [p['id'] for p in SB['phrases']]
cfg = J('config.json'); DUREE = cfg['montage']['duree']
nrm = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower().strip('.,;:!?…«» ')


def T(n, d=0.0): return round(TEMPS[n] + d, 3)


def fin(n):
    k = ORDRE.index(n); return TEMPS[ORDRE[k + 1]] if k + 1 < len(ORDRE) else DUREE


def W(n, motif, d=0.0, k=0):
    a, b = T(n) - 0.3, fin(n) + 0.3
    m = [s for w, s, e in MOTS if a <= s <= b and re.search(motif, nrm(w))]
    if len(m) > k: return round(m[k], 3)
    print(f'  mot {motif} absent de {n} : début + {d}')
    return T(n, d)


# ---------------------------------------------------------------- timeline du motion design
CLES = {  # clé: (réplique, motif, k)
    'o1_donnee': ('o1', r'^donnee', 1), 'o2_dire': ('o2', r'lesquels|codes', 0),
    'o3_nom': ('o3', r'^nom', 0), 'o3_description': ('o3', r'^description', 0), 'o3_type': ('o3', r'^type', 0),
    'o4_afficher': ('o4', r'^mise|forme|affich', 0), 'o4_vues': ('o4', r'visibilite|^vue', 0),
    'p1_comprennent': ('p1', r'comprenn|collegue', 0), 'p1_description': ('p1', r'^colonne', 0),
    'p2_montant': ('p2', r'montant|dollar', 0), 'p2_fiche': ('p2', r'^fiche|detail', 0), 'p2_lien': ('p2', r'^lien', 0),
    'p3_voit': ('p3', r'^filtre|voit', 0), 'p3_sens': ('p3', r'^sens', 0),
    'p4_question': ('p4', r'question', 0), 'p4_herite': ('p4', r'herit', 0),
    'r1_admin': ('r1', r'administrateur', 0), 'r1_gerer': ('r1', r'^gerer', 0), 'r1_sql': ('r1', r'^sql|requete', 0),
    'r1_tables': ('r1', r'^tables?', 0),
    'k1_nommez': ('k1', r'^nomm', 0), 'k1_decrivez': ('k1', r'^decri', 0), 'k1_typez': ('k1', r'^typ', 0),
}
tl = {n: T(n) for n in ORDRE}
for k, (n, motif, i) in CLES.items():
    a, b = T(n) - 0.3, fin(n) + 0.3
    m = [s for w, s, e in MOTS if a <= s <= b and re.search(motif, nrm(w))]
    if len(m) > i: tl[k] = round(m[i], 3)
    else: print(f'  clé {k} : mot {motif} absent de {n} (repli de anim.html)')
tl['fin'] = DUREE
json.dump(tl, open(os.path.join(ICI, 'anim/timeline.json'), 'w'), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- segments de motion design
A_FIN = round(T('d1') - 0.25, 3)          # l'ouverture couvre [0, A_FIN] puis fondu de 0,5 s vers la page du modèle
B_DEB = round(T('r1') - 0.35, 3)          # la fin couvre [B_DEB, durée], fondu de 0,5 s depuis la démonstration
SEG = os.path.join(RAC, 'travail/metadonnees')
segA = {'de': 0.0, 'a': round(A_FIN + 0.6, 3), 'fichier': os.path.join(SEG, 'anim_debut.mp4')}
segB = {'de': round(B_DEB - 0.6, 3), 'a': round(DUREE + 0.05, 3), 'fichier': os.path.join(SEG, 'anim_fin.mp4')}
cfg['montage']['plans_originaux'] = [
    {'debut': 0, 'fin': A_FIN, 'source': os.path.relpath(segA['fichier'], RAC), 'decalage': 0, 'fondu_entree': 0, 'fondu': 0.5},
    {'debut': B_DEB, 'fin': DUREE, 'source': os.path.relpath(segB['fichier'], RAC), 'decalage': -segB['de'], 'fondu_entree': 0.5, 'fondu': 0},
]

# ---------------------------------------------------------------- zooms (points fixes, px CSS du viewport 1600×900)
def zoom(a, c, cx, cy, f, entree=0.5, sortie=0.5, pan=None):
    z = [round(a - entree, 2), round(a, 2), round(c, 2), round(c + sortie, 2), cx, cy, f]
    if pan: z.append({'pan': pan})
    return z


Z = []
# menu « … » (en haut à droite)
# (le menu, en haut à droite, reste dans le cadre du zoom de l'éditeur : un seul zoom du menu à la 1re colonne)
# panneau de l'éditeur : un zoom par colonne (le clic sur l'en-tête, à gauche, se fait hors zoom)
ed = W('d2', r'modifier', 1.6) + 0.9
c4, c5, c6 = W('d4', r'colonne|devient', 0.2), W('d5', r'total', 0.2), W('d6', r'crm', 0.2)   # clics d'en-tête (scenes.js)
sv = W('d7', r'enregistre', 0.2)
Z.append(zoom(W('d2', r'menu', 0.2) - 0.1, c4 - 0.8, 1600, 49, 1.4, entree=0.5, sortie=0.45))
Z.append(zoom(c4 + 0.8, c5 - 0.8, 1600, 49, 1.4, sortie=0.45))
Z.append(zoom(c5 + 0.8, c6 - 0.8, 1600, 49, 1.4, sortie=0.45))
Z.append(zoom(c6 + 0.8, sv - 1.0, 1600, 300, 1.25, sortie=0.45))   # sort avant le trajet vers « Enregistrer… » (en haut)
# infobulle de l'en-tête « Segment client »
Z.append(zoom(W('d8', r'survol', 3.6) + 0.2, W('d8', r'survol', 3.6) + 2.4, 0, 100, 1.5))
# vue détaillée (à droite)
Z.append(zoom(W('d9', r'clic', 0.6) + 0.45, T('d10') - 0.55, 1600, 60, 1.4))
# liste « Filtre »
Z.append(zoom(W('d10', r'question|filtre', 0.8) + 0.35, min(T('r1') - 0.6, W('d10', r'^description', 4.0) + 1.6), 1600, 100, 1.5))
# pas de chevauchement : chaque zoom finit avant le suivant
Z.sort(key=lambda z: z[0])
for i in range(len(Z) - 1):
    if Z[i][3] > Z[i + 1][0] - 0.05:
        print(f'  zooms {i} et {i + 1} se chevauchent : sortie avancée')
        d = Z[i][3] - (Z[i + 1][0] - 0.05); Z[i][2] -= d; Z[i][3] -= d
cfg['montage']['zooms'] = Z
json.dump(cfg, open(os.path.join(ICI, 'config.json'), 'w'), ensure_ascii=False, indent=1)
print('timeline', len(tl), 'clés ; plans', cfg['montage']['plans_originaux'], '; zooms', len(Z))

if '--rendre' in sys.argv:
    os.makedirs(SEG, exist_ok=True)
    tlf = os.path.join(ICI, 'anim/timeline.json')
    procs = [subprocess.Popen(['node', os.path.join(ICI, 'anim/rendu.js'), tlf, s['fichier'], '--de', str(s['de']), '--a', str(s['a'])])
             for s in (segA, segB)]
    for p in procs: p.wait()
