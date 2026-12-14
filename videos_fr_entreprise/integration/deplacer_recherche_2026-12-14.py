#!/usr/bin/env python3
"""14 décembre 2026 : « Mode Recherche de Metabase » passe de Débutant 26 à Intermédiaire 20, juste après Événements
(19) ; « Graphiques trompeurs » (20 → 21) reste la vidéo de clôture de la playlist.

Raison (relecture de l'enchaînement) : la vidéo s'appuie sur les métriques (Intermédiaire 08) et sur les événements
(Intermédiaire 19), et l'événement « Nouvelle grille tarifaire » qu'elle superpose est celui que la vidéo Événements crée
(« rien n'explique janvier ») : placée en Débutant, la réponse venait avant la question. Placée juste après Événements,
l'histoire se suit, et Metabot (l'IA la plus simple) reste en Débutant.

Ce que fait le script (racine du dépôt, `--appliquer` pour écrire ; sans lui, plan seulement) :
- vidéo : `--video` = la vidéo déjà rehabillée (pastille « Intermédiaire », 2 points : 2,5 premières secondes refaites,
  le reste réencodé à l'identique, son copié) remplace l'ancienne ; miniature `--miniature` (PNG 1280×720) ;
- git mv des vidéos et miniatures renumérotées (Débutant 27 → 29 deviennent 26 → 28, Intermédiaire 20 devient 21) ;
- playlists.json : rangs, fichiers, nombre par playlist, descriptions des playlists Débutant et Intermédiaire,
  prérequis de la vidéo déplacée (Métriques, Événements), renvois « « Titre » (Playlist, n° NN) » recalculés partout,
  lignes « À voir avant » / « Vidéo suivante conseillée » recalculées comme integrer.py ;
- pourquoi.json (Recherche, Metabot, Événements, Graphiques trompeurs), renommages.json (anciens chemins → nouveaux).
Ensuite : maj_durees.py, generer_docs.py, controles.py.
"""
import json, os, re, shutil, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
RACINE = os.path.abspath(os.path.join(DOS, '..'))
APPLIQUER = '--appliquer' in sys.argv
arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
SLUG = 'mode-recherche-ia-partager'
PL_ORDRE = ['Débutant', 'Intermédiaire', 'Avancé']
DOSSIER = {'Débutant': '1-debutant', 'Intermédiaire': '2-intermediaire', 'Avancé': '3-avance'}

p_pl = os.path.join(DOS, 'playlists.json')
d = json.load(open(p_pl, encoding='utf-8'))
vids = sorted(d['videos'], key=lambda v: (PL_ORDRE.index(v['playlist']), v['rang']))
assert any(v['slug'] == SLUG and v['playlist'] == 'Débutant' for v in vids), 'déjà déplacée ?'
par_slug = {v['slug']: v for v in vids}

# ---------------------------------------------------------------- nouvel ordre
ordre = {pl: [v['slug'] for v in vids if v['playlist'] == pl and v['slug'] != SLUG] for pl in PL_ORDRE}
inter = ordre['Intermédiaire']
inter.insert(inter.index('events-and-timelines') + 1, SLUG)
ancien = {v['slug']: (v['fichier'], v['rang'], v['playlist']) for v in vids}
nom = lambda titre, n, pl: f"{DOSSIER[pl]}/{n:02d} - {re.sub(r'\s*:\s*', ' - ', titre)}.mp4"
mini = lambda f, n: f"miniatures/{f.split('/')[0]}/{n:02d}.png"
seq = []
for pl in PL_ORDRE:
    for n, s in enumerate(ordre[pl], 1):
        v = par_slug[s]
        v['playlist'], v['rang'], v['fichier'] = pl, n, nom(v['titre'], n, pl)
        seq.append(v)
rec = par_slug[SLUG]
rec['prerequis'] = [par_slug['what-is-a-metric']['titre'], par_slug['events-and-timelines']['titre']]
ref = lambda v: f"« {v['titre']} » ({v['playlist']}, n° {v['rang']:02d})"
par_titre = {v['titre']: v for v in seq}

# ---------------------------------------------------------------- descriptions
for i, v in enumerate(seq):
    desc = re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé)(?:, n° \d+)?\)',
                  lambda m: ref(par_titre[m.group(1)]) if m.group(1) in par_titre else m.group(0), v['description'])
    pre = v.get('prerequis') or []
    if pre:
        avant = 'À voir avant : ' + ' ; '.join(ref(par_titre[t]) for t in pre)
    elif i == 0:
        avant = "À voir avant : rien, c'est le point de départ du parcours."
    else:
        avant = 'À voir avant : ' + ref(seq[i - 1])
    suiv = ('Vidéo suivante conseillée : ' + ref(seq[i + 1])) if i + 1 < len(seq) else 'Dernière vidéo du parcours.'
    lignes = [l for l in desc.split('\n') if not re.match(r'^(Vidéo suivante conseillée :|Dernière vidéo du parcours)', l)]
    k = next(j for j, l in enumerate(lignes) if l.startswith('À voir avant :'))
    lignes[k:k + 1] = [avant, suiv]
    v['description'] = '\n'.join(lignes)

DESC_PL = {
    'Débutant': ("documents, mode Recherche de l'IA et Metabot, puis trouver ses données.",
                 "documents, l'assistant IA Metabot, puis trouver ses données."),
    'Intermédiaire': ("événements, et esprit critique sur les graphiques.",
                      "événements, le mode Recherche de l'IA (qui s'appuie sur les métriques et les événements pour "
                      "expliquer une hausse), et esprit critique sur les graphiques."),
}
for p in d['playlists']:
    p['nombre'] = len(ordre[p['playlist']])
    if p['playlist'] in DESC_PL:
        a, b = DESC_PL[p['playlist']]
        assert p['description'].endswith(a), p['description']
        p['description'] = p['description'][:-len(a)] + b
d['videos'] = seq

# ---------------------------------------------------------------- pourquoi.json, renommages.json
p_pq = os.path.join(ICI, 'pourquoi.json')
pq = json.load(open(p_pq, encoding='utf-8'))
pq[SLUG] = ("Suit Événements : l'IA explore les métriques (n° 08) et superpose les événements (n° 19) pour expliquer "
            "le bond de janvier que la vidéo Événements vient d'annoter ; puis on partage le résultat. Déplacée de "
            "Débutant 26 le 14 décembre 2026 (en Débutant, elle s'appuyait sur des notions vues plus tard).")
pq['events-and-timelines'] = ("Du contexte sur les graphiques (événements, chronologies) pour expliquer un pic ou un creux ; "
                              "la vidéo suivante, le mode Recherche, part de l'événement posé ici.")
pq['metabot-debutant'] = ("Après les documents, l'IA pour débuter : Metabot prend le relais dès qu'on bloque (question, "
                          "filtre, regroupement, colonne, graphique), puis montre ses étapes dans l'éditeur.")
p_ren = os.path.join(ICI, 'renommages.json')
ren = json.load(open(p_ren, encoding='utf-8'))
bouges = {ancien[s][0]: par_slug[s]['fichier'] for s in ancien if ancien[s][0] != par_slug[s]['fichier']}
ren = {k: bouges.get(x, x) for k, x in ren.items()}
ren.update(bouges)

# ---------------------------------------------------------------- plan
for s, (f0, r0, pl0) in ancien.items():
    v = par_slug[s]
    if f0 != v['fichier']:
        print(f"{pl0} {r0:02d} → {v['playlist']} {v['rang']:02d}  {v['titre']}")
print('prérequis Recherche :', rec['prerequis'])
if not APPLIQUER:
    sys.exit(0)

# ---------------------------------------------------------------- fichiers (via des noms temporaires : pas de collision)
git = lambda *a: subprocess.run(['git', *a], cwd=RACINE, check=True)
tmp = []
for s, (f0, r0, pl0) in ancien.items():
    v = par_slug[s]
    if f0 == v['fichier']:
        continue
    for a, b in ((f0, v['fichier']), (mini(f0, r0), mini(v['fichier'], v['rang']))):
        t = a + '.deplacement'
        git('mv', os.path.join(DOS, a), os.path.join(DOS, t))
        tmp.append((t, b))
for t, b in tmp:
    git('mv', os.path.join(DOS, t), os.path.join(DOS, b))
if arg('--video'):
    shutil.copyfile(arg('--video'), os.path.join(DOS, rec['fichier']))
if arg('--miniature'):
    shutil.copyfile(arg('--miniature'), os.path.join(DOS, mini(rec['fichier'], rec['rang'])))
for p, obj in ((p_pl, d), (p_pq, pq), (p_ren, ren)):
    json.dump(obj, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(p, 'a').write('\n')
print('appliqué')
