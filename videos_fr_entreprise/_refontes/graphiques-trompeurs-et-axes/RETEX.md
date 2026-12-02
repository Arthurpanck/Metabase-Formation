# RETEX — refonte L2 « Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase »

Source : `videos_fr_entreprise/2-intermediaire/20 - Graphiques trompeurs - 6 pièges à éviter dans vos analyses Metabase.mp4`
(508 s, projet `projets/how-do-charts-mislead/`, jugée excellente). Livrable : `video.mp4` (≈548 s).
Projet du passage ajouté : `projets/graphiques-trompeurs-axes/` (preparer_donnees.py, scenes.js, minutage.json,
script_fr.json, config.json, montage.json).

## Remontage léger
- Vidéo d'origine gardée intacte jusqu'au récapitulatif des remèdes (0 → 484,6 s, son compris).
- **Passage ajouté (≈55 s), interface réelle en Metabase 0.65.8**, plein cadre comme le reste de la vidéo, inséré
  juste après les remèdes (« séparer les doubles axes… ») : c'est l'endroit où le spectateur veut savoir comment
  faire. Question « Commandes et chiffre d'affaires par mois » (nombre + somme de Total, 2027, courbes) : Metabase
  y place seul la somme sur un **second axe Y à droite**, et les deux courbes semblent évoluer ensemble — exactement
  le piège n° 1 de la vidéo.
  1. Réglages du graphique > « Axes » > « Séparer l'axe des ordonnées si nécessaire » désactivé : un seul axe, le
     nombre de commandes s'écrase en bas ; puis réactivé (le second axe revient).
  2. « Données » > « … » de la série « Nombre » : « Type d'affichage » barres, couleur (palette), « Position de l'axe
     des ordonnées » (Auto / Gauche / Droite) survolée.
  3. Barres et courbe : deux mesures, deux axes, sans confusion possible.
- Reprise de la conclusion d'origine (« Cherchez-les… avant que les graphiques ne vous trompent ») sur le
  récapitulatif, en fondu ; fond vide de fin (≈10 s) retiré.
- Zooms (remonter.py) sur le panneau des réglages pendant l'interrupteur et sur le menu de la série.

## Pièges
| Symptôme | Solution |
|---|---|
| `getByRole('switch', …).click()` échoue (input masqué) | clic aux coordonnées de la bascule visuelle, au bout de la ligne de son libellé |
| Le premier clic sur un réglage transforme la question enregistrée en question modifiée (titre « Nombre et Somme de Total par Created At: Mois », « Démarré depuis… ») | comportement normal de Metabase, gardé (aucun enregistrement filmé) |
| Fin du rendu de la prise : image vide après la dernière ancre (54,4 s) | couper le segment à la dernière image utile et `geler_apres` + `son_gel` |
| Menu de la série : après le passage en barres, il ne propose plus que « Type d'affichage » et « Position de l'axe » | normal (options de courbe masquées) ; pas de défilement nécessaire |

## Chiffres
ElevenLabs : 9 répliques, 816 caractères, une génération chacune. 1 prise. Modèles : chef d'orchestre Opus 5.5 ;
répliques écrites en voyant les captures `--explore` (glossaire 0 bloquant).
