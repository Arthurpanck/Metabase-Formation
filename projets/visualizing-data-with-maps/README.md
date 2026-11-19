# Visualiser des données sur une carte (025)

Original : *Visualizing data with maps | Metabase tutorial* (`videos_en/025_…`, 3 min 11, 1280×720, Metabase ~0.44-0.46).
Version FR : `videos_fr/Visualiser des données sur une carte - FR (doublage Clémence).mp4`, Metabase **0.65.6.1** (fr), doublage Clémence.

## Fichiers
| Fichier | Rôle |
|---|---|
| `storyboard.json` | phrases, 114 actions relevées à 4 i/s, données des infobulles de l'original (sous-agent Analyse) |
| `scenes.js` | scénario en 8 scènes (accueil, table, carte, filtre, régions, histogramme, grille, chaleur) |
| `geo.js` | `ecran(page, lat, lon)` : position à l'écran d'un point géographique sur une carte Leaflet, d'après une tuile du niveau affiché |
| `preparer_donnees.py` | rien à créer (table People de la base d'exemple) ; `--reset` supprime les questions éventuellement sauvegardées |
| `script_fr.json` | 29 répliques (traducteur voyant) |
| `config.json` | viewport 1600×900 à dpr 1,5, plein cadre 1920×1080 sans fenêtre ni fond, `proxy_navigateur: true` |

## Prérequis réseau (tuiles OpenStreetMap)
Les cartes à points et en grille affichent des tuiles `tile.openstreetmap.org`. Il faut :
1. l'hôte `tile.openstreetmap.org` autorisé dans l'environnement (ajouté à l'environnement `metabase-formation`) ;
2. `"proxy_navigateur": true` dans `config.json` : `moteur.js` lance Chromium avec `HTTPS_PROXY` et sert les sous-domaines
   `a./b./c.tile.openstreetmap.org` demandés par Leaflet depuis `tile.openstreetmap.org`.
La carte des États (SVG) n'en a pas besoin. Sans tuiles, les cartes s'affichent sur fond gris.

## Viser sur une carte
- Points, rectangle de filtre, cases de la grille : par **latitude / longitude** (`geo.js`). Le rectangle de l'original
  (« Latitude inside 40.3346 −102.2796 36.3448 −93.3440 ») est retracé aux mêmes coordonnées : 97 lignes en test, 98 en prise
  (arrondi des pixels à dpr 1,5). Les points survolés sont ceux de l'original (ID 2419, 262, 2196, 48, 2149, 273).
- Carte des États : index du chemin SVG de chaque État (`ETAT` dans `scenes.js`, relevé en survolant chaque chemin), point
  intérieur cherché en spirale par `elementFromPoint`.
- Histogramme : milieu de deux graduations de l'axe des x (« 80° W » / « 70° W »).
- Molette : −60 px = un niveau de zoom Leaflet (test et prise).

## Écarts de version (0.65)
Voir la ligne de `videos_fr/README.md` et `docs/RETEX.md` §30.
