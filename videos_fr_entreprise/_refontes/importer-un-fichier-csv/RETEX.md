# RETEX — refonte L2 « Importer un fichier Excel ou CSV dans Metabase » (débutant)

Source : `videos_fr_entreprise/2-intermediaire/11 - Importer un fichier CSV dans Metabase - préparer, charger, compléter.mp4`
(229,4 s, projet `projets/how-to-work-with-csvs-in-metabase/`, Metabase 0.65.6.1). Livrable : `video.mp4` (≈195 s).
Projet de la refonte : `projets/importer-un-csv-debutant/` (montage.json, cartes.py, nouvelles_repliques.json, tableur/).

## Ce qui a été fait
- **Remontage, pas de nouvelle prise Metabase** : les passages utiles de la vidéo entreprise sont repris tels quels
  (check-list de préparation, import, ce que Metabase crée, métadonnées, ajout de lignes). Coupés : toute
  l'administration (activation des imports, choix de la base de stockage, Metabase Storage, bases compatibles
  PostgreSQL / MySQL / Redshift / ClickHouse, base d'exemple, autorisations du groupe « Importeurs CSV ») et la fin
  « Merci d'avoir regardé ».
- **Nouvelle prise réelle hors Metabase : LibreOffice Calc 24.2 en français** dans un écran virtuel (Xvfb :98
  2560×1440, openbox, plugin GTK3, `GDK_SCALE=2`, réduit en 1080p : texte net), pilotée par `xdotool`
  (`tableur/lancer.sh`, `tableur/prise.py`) : classeur `Exemple-commandes.xlsx` (mêmes données que le CSV importé ensuite),
  « Fichier » → « Enregistrer sous… » → type « Texte CSV (.csv) » → « Utiliser le format Texte CSV » → options
  d'export (« Unicode (UTF-8) », séparateur « , ») → « OK ». Le fichier produit est identique au CSV de la vidéo
  (`"157,32"` entre guillemets : virgule décimale française + séparateur virgule).
- Cartes (`cartes.py`, même style que la vidéo d'origine) : « Au programme », puce « Classeur Excel ? Enregistrez-le en
  CSV », « En résumé ». 9 nouvelles répliques (Clémence, eleven_v4), 862 caractères, une génération chacune.

## Outil générique ajouté : `outils/montage/remonter.py`
Remonte une vidéo à partir de passages de vidéos déjà rendues (avec ou sans leur son), de nouvelles prises, de cartes
PNG et de nouvelles répliques posées à un instant local d'un segment. Fondus enchaînés (xfade), gels de première /
dernière image (`geler_avant`, `geler_apres`, `son_gel` pour finir une phrase sur l'image figée), plages muettes,
zooms par image (cv2, centre borné), superpositions PNG, masques (`masques` : notification effacée en recopiant une
ligne de fond ; `bulle_url` : bulle d'URL de Chrome détectée par sa couleur, ±4 images, remplacée par la dernière
image sans bulle), niveau des nouvelles répliques calé sur la parole conservée, limiteur doux. `--essai` affiche le
minutage sans encoder.

## Pièges rencontrés
| Symptôme | Cause | Solution |
|---|---|---|
| LibreOffice : boîte d'erreur « D??mo CSV … n'existe pas » | locale `fr_FR.UTF-8` absente | `locale-gen fr_FR.UTF-8` |
| Interface LibreOffice grise façon Windows 95 | plugin VCL `gen` | `libreoffice-gtk3` + `SAL_USE_VCLPLUGIN=gtk3`, thème Adwaita |
| Boîte « Enregistrer » en anglais (« Name », « Home ») | traductions GTK absentes | `language-pack-gnome-fr-base` |
| Dossier du projet en signet de la boîte de dialogue, chemin « root » | `HOME=/root`, lancé depuis le dépôt | `HOME=/home/camille`, lancement depuis `$HOME` |
| Boîte « Enregistrer » plein écran (règles openbox et taille GTK ignorées) | LibreOffice impose la taille | redimensionnée par `xdotool` dès son ouverture ; les 2 images plein écran sont retirées au montage |
| Liste des types de fichier : « Texte CSV » hors de vue | menu GTK centré sur l'élément courant | 14 crans de molette avant le clic |
| « l'heure » entendu deux fois au raccord (QA) | un segment repartait 0,25 s avant la fin du précédent | `muet` sur le début du segment suivant |
| Carte « 5 Définir les bonnes autorisations » visible en fin (QA) | elle commence en fondu 0,3 s avant la fin de phrase | couper l'image plus tôt et finir la phrase sur l'image figée (`son_gel`) ; vérifier que l'image figée est nette (pas au milieu d'un mouvement de caméra de l'original) |
| Toast « Uploads activés » et URL `localhost:3000/…` en bas à gauche | traces de la partie admin coupée, survols de liens | `masques` + `bulle_url` (QA 2 : un masque par seuil laissait passer les images de fondu ; détection élargie ±4 images et remplissage par la dernière image propre) |
| Page « Bases de données » (PostgreSQL, Sample Database, « Ajouter une base ») pendant « une table dans la base connectée » | vue de l'original | carte « 3 Ce que Metabase crée » prolongée par une superposition jusqu'à la liste des tables |

## Choix et interprétations
- « Ne pas parler des autres types de données » : compris comme la liste Metabase Storage / bases compatibles / base
  d'exemple (dans la partie admin, donc coupée). La puce « Types de données cohérents » de la check-list est gardée.
- Le bouton d'import n'apparaît que si un administrateur a activé les imports : dit dans la description, pas dans la vidéo.
- Restent visibles, venant de la prise d'origine : « Collections personnelles des autres utilisateurs » et « Ajoutez
  vos données » dans la barre latérale (compte administrateur), mot « upload » dans deux libellés officiels de Metabase.

## Chiffres
ElevenLabs : 9 générations, 862 caractères (aucune régénération). QA : 2 passes (Opus, effort `high`), 4 bloquants
puis 0. Modèles : chef d'orchestre Opus 5.5 ; QA Opus 5.5 `high` ; répliques écrites par le chef d'orchestre en voyant
l'écran (captures LibreOffice, libellés relevés dans `ecran_tableur/`, glossaire à 0 bloquant).
