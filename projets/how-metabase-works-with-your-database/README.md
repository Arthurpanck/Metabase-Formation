# 062 « How Metabase works with your database » (7 min 19) rejouée en français

Livrée : `videos_fr/Comment Metabase travaille avec votre base de données - FR (doublage Clémence).mp4`, voix Clémence, sans sous-titres.

## L'original
Vidéo « tableau lumineux » : une présentatrice face caméra dessine au feutre lumineux un schéma (METABASE + graphique,
Your DB, Query / Results, QB & SQL, App DB, META DATA, CACHE, MODELS) pendant ~80 % de la durée, entrecoupé de 7 passages
Metabase (fenêtre 1518×844 en (201, 118) sur fond `#ECF5FA`), de 3 incrustations Metabase et d'une vignette de tableau de bord ;
carte de fin YouTube « Subscribe ».

## Ce que fait la version FR
- **Schéma animé** (`anim/anim.html`, textes `anim/textes_fr.json`) à la place de la présentatrice : même composition,
  chaque élément tracé « à la main » à l'instant où elle le trace (`storyboard.json > schema.elements`, 4 i/s) ; ses gestes
  qui désignent un élément deviennent une surbrillance (`montrer:`), et des points lumineux suivent la requête, les
  résultats, les métadonnées et le cache quand la voix les décrit (`flux:`). Servi sur l'origine de Metabase (`page.route`),
  filmé dans la même prise, plein cadre au montage (zoom ×1080/844 autour du centre de la fenêtre).
- **Passages Metabase** réellement rejoués (`scenes_mb.js`, notes `NOTES_MB.md`) ; les incrustations deviennent des coupes
  vers la fenêtre avec zoom ; la mascotte « boîte noire » posée sur le code SQL (72,8 s) est un SVG injecté.
- **Vignette** 291-302 s : capture réelle du tableau de bord d'exemple FR, prise pendant la mise en place.
- **Fin** : logo Metabase animé sur le fond clair de la carte, sans « Subscribe ».

## Fichiers
| Fichier | Rôle |
|---|---|
| `scenes.js` | fusionne `scenes_anim.js` (schéma) et `scenes_mb.js` (Metabase) dans l'ordre de la vidéo |
| `commun.js` | `coupe()` / `grille()` : coupes franches calées sur la grille 30 i/s |
| `construire_montage.py` | écrit `config.json > montage.zooms` (paliers plein cadre du schéma + `zooms_mb.json`) et la fin |
| `preparer_donnees.py` | rien à créer (base et contenu d'exemple) ; `--reset` supprime les questions d'une prise précédente |
| `anchors_reference.json`, `raw_reference.t0` | ancres et t0 corrigé (+0,27 s de latence de peinture) de la prise retenue |

## Refaire
```bash
python3 projets/how-metabase-works-with-your-database/preparer_donnees.py --reset
(cd outils/metabase && python3 nouvel_utilisateur.py ../../projets/how-metabase-works-with-your-database)
Xvfb :99 -screen 0 2400x1600x24 &      # capture 2400×1334 + 130 px de barre
DISPLAY=:99 node outils/enregistrement/moteur.js projets/how-metabase-works-with-your-database --record travail/<slug>/raw.mkv
python3 -c "print(float(open('travail/<slug>/raw.mkv.t0').read()) + 0.27)" > travail/<slug>/raw.t0corr
python3 outils/montage/rendu_parallele.py --projet projets/how-metabase-works-with-your-database --raw travail/<slug>/raw.mkv \
  --t0 travail/<slug>/raw.t0corr --audio travail/<slug>/voix_fr.wav --sortie videos_fr/….mp4
```
