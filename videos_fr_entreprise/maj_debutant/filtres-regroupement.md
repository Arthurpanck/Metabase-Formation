# filtres-regroupement — la vidéo 16 « Regroupement temporel » devient une section de la 15 « Filtres de tableau de bord »

Demande : supprimer la vidéo Débutant 16 « Regroupement temporel Metabase : un filtre pour changer de période » et intégrer
ses informations dans la 15 « Filtres de tableau de bord Metabase : créer, relier et configurer », en ajoutant une
explication des types de filtres ; le reste de la 15 ne change pas.

Fichier livré : `videos_fr_entreprise/1-debutant/15 - Filtres de tableau de bord Metabase - créer, relier et configurer.mp4`
(344,55 s → **424,12 s**, 1920×1080, 30 i/s, H.264 yuv420p crf 17, AAC 48 kHz stéréo, −16,3 LUFS).
Supprimé : `1-debutant/16 - Regroupement temporel…mp4` et sa miniature ; les Débutant 17 → 26 deviennent 16 → 25.

## Où et pourquoi
La section est insérée à **233,5 s**, juste après la partie « filtre de date », qui se termine sur « Pensez au type de
filtre le plus utile… un filtre par trimestre est plus logique qu'un choix 7 derniers jours ». C'est l'endroit logique :
on vient de *choisir une période* (Sélecteur de date) ; la section oppose aussitôt *changer d'échelle* (Regroupement
temporel), fait le tour des 7 types de filtres, puis montre le regroupement temporel. À 233,5 s l'image de la 15 est fixe
et sans curseur, et la voix se tait (232,86 → 234,88) : coupe franche sans raccord visible.

| Instant (vidéo livrée) | Image | Réplique |
|---|---|---|
| 233,5 | coupe vers le tableau de bord « Ventes au fil du temps » (même cadre de fenêtre), infobulle « août 2027 » | « Autre besoin : non plus choisir une période, mais changer d'échelle. Ici, toutes les cartes sont regroupées par mois. » |
| 242,0 | — | « Pour voir le trimestre ou l'année, inutile de dupliquer les questions ou d'ajouter des colonnes personnalisées : un type de filtre est fait pour ça. » |
| 250,7 | crayon, entonnoir : menu « Ajouter un filtre ou un paramètre » | « Je modifie le tableau de bord, et j'ouvre la liste complète des types de filtres. » |
| 256,1-275,9 | survol de chaque ligne, au mot qui la nomme | « « Sélecteur de date » filtre une période ; « Regroupement temporel » change l'échelle des dates. » / « « Emplacement » filtre par pays ou par État ; « Texte ou catégorie », par valeur ou par mot ; » / « « Nombre », par seuil ; « Booléen », par vrai ou faux ; et « ID », par identifiant. » |
| 276,6 | clic « Regroupement temporel » | « Ici, c'est « Regroupement temporel » qu'il me faut. » |
| 280,3-288,4 | « Sélectionner… » → « Created At: Mois » → « Connexion automatique » → « Sauvegarder » | « Je choisis la date d'une carte : » / « « Connexion automatique » relie les autres. » / « Je sauvegarde. » |
| 289,9-305,1 | menu Jour… Année survolé, Trimestre, Année, défilement jusqu'au tableau croisé | « Les regroupements sont prêts : jour, semaine, mois, trimestre, année… » / « Je choisis « Trimestre » : toutes les cartes suivent. » / « Puis « Année » : barres, courbes, tableau croisé dynamique, tout change d'un coup. » |
| 306,2 | — | « Une seule question par indicateur, quelle que soit l'échelle de temps. » |
| 310,85-313,05 | **image figée** de la 15 (233,5 s) | « Revenons à notre tableau de bord. » |
| 313,05 → fin | suite de la 15 inchangée (« On peut aussi régler la logique du filtre. ») | — |

Contenu de l'ancienne 16 repris : avant (tout par mois, questions dupliquées ou colonnes personnalisées), le filtre,
les unités prêtes, toutes les cartes qui suivent (barres, courbes, tableau croisé), l'ajout (modifier, « Regroupement
temporel », date d'une carte, « Connexion automatique », sauvegarder), « une seule question par indicateur ». Non repris :
la collection « Ventes » avec les 4 copies (dit à l'oral) et « ou Semaine » (redondant avec le menu survolé).
Le tableau de bord s'appelle « Ventes au fil du temps » (pas « Aperçu e-commerce », nom du tableau de bord d'exemple du
début de la 15, différent).

## Comment
- **Nouvelle prise** de la section seule : Metabase **0.65.9.1** en français (image `mirror.gcr.io/metabase/metabase:latest`
  du jour ; la 15 a été filmée en 0.65.6.1 : aucun écart visible sur ces écrans), compte neuf + `--reset`, projet
  `projets/filtres-tableau-de-bord-section-regroupement/` (données et démonstration reprises du projet de la 16).
  `config.json` reprend la géométrie de la 15 (viewport 1440×836, fenêtre 1458 px, haut 114) : fenêtre, coins et ombre
  identiques au pixel près au raccord.
- **Voix d'abord** : 15 répliques Clémence (`i21CEl4V2LyRfaESBSjO`, `eleven_v4`, API REST), une génération par réplique,
  réplique 1 testée seule avant les autres ; `caler_T.py` place les répliques puis cale chaque geste sur le mot qui le nomme
  (mots horodatés par Whisper `small`). Glossaire (`i18n/metabase-v0.65.9.1`, extrait dans cette session) :
  `glossaire.py verifier … --ecran` à **0 bloquant** avant chaque génération.
- **Montage** : `rendu_parallele.py` (section, 77,8 s), puis `ffmpeg concat` : 15 [0 ; 233,5] + section [0 ; 77,35] +
  image de la 15 à 233,5 figée 2,2 s avec « Revenons… » (0,3 s après le début) + 15 [233,5 ; fin]. La miniature
  d'ouverture et la fin animée de la 15 sont conservées telles quelles. Trois images de chargement (squelettes, 1-2
  images après les clics « Sauvegarder », « Trimestre », « Année ») remplacées par l'image suivante (`freezeframes`).
- **Playlist** : `integration/fusion_15_16.py` (16 supprimée, 17-26 → 16-25, vidéos et miniatures, renvois
  « (Débutant, n° …) » des descriptions, description et « pourquoi » de la 15, `renommages.json`), puis `maj_durees.py`,
  `generer_docs.py`, `controles.py`.

## QA (sous-agent Opus, effort high) et corrections
Rapport complet de la 1ʳᵉ version : [filtres-regroupement-qa.md](filtres-regroupement-qa.md) (les images citées sont
dans `travail/`, non versionné). Aucun bloquant ; raccords, volume, synchronisation types / voix et terminologie
conformes. Corrigé dans une 2ᵉ prise (6 répliques régénérées : 1, 2, 3, 4, 13, 14 ; ≈ 530 caractères) :
- **M1-M4 gestes** : pause avant le clic et chargement comprimés dans 0,5 s (ancre posée après l'attente du rendu) →
  `clicCharge()` : ancre juste après le clic, attente du rendu complet (plus de squelette, chaque carte a son contenu),
  2ᵉ ancre 0,07 s plus loin ; trajets vers « Sauvegarder » (1,4 s), vers la puce (1,2 s), « Année » (0,9 s) ralentis ;
  repos final dans la marge droite, hors des cartes (plus d'infobulle traversée) ; défilement calé sur « barres ».
  Mesuré sur la 2ᵉ prise : arrêt de 0,4 s avant chaque clic, cartes rendues dès l'image suivant le clic.
- **M5** « colonnes personnalisées » remis (réplique 2) ; **M6** distinction période / échelle annoncée dès la réplique 1 ;
  **m1** infobulle du mois gardée jusqu'à la fin de « …par mois » ; **m2** crayon et 1er type ralentis ; **m3** « filtre
  une période » ; **m4** « quelle que soit l'échelle de temps » ; **m5** « la liste complète des types de filtres » ;
  **m6** « tableau croisé dynamique ».
- Non retenu : **m7** (valeur par défaut, options de regroupement) : pas nécessaire au débutant, la section est déjà longue.

## Contrôles (version livrée)
- Images vérifiées aux 3 raccords (233,5 / 310,85 / 313,05 s : écart d'image nul à la reprise), sur toute la section à
  2 i/s, et à 10-30 i/s autour de « Sauvegarder », « Trimestre », « Année ».
- Transcription Whisper `small` 228-318 s : les 15 répliques reconnues dans l'ordre (« Boulet 1 » = « Booléen », « idée »
  = « I.D. » : prononciation correcte, notée par la QA).
- Volume : −16,3 LUFS sur la vidéo entière et sur la section seule.
- `integration/controles.py` : voir [../integration/controles.md](../integration/controles.md).

## Écarts connus
- La section est en Metabase 0.65.9.1, le reste de la 15 en 0.65.6.1 (écrans identiques ici).
- Après « Sauvegarder », l'infobulle « Discuter avec Metabot (Ctrl+B) » reste ≈ 0,5 s sous le curseur avant qu'il ne
  s'écarte.
- Le tour des types de filtres aurait aussi pu se placer vers 1:33 (premier menu des types) ; placé après la partie date
  pour ne pas toucher à la partie déjà validée et pour enchaîner sur la distinction période / échelle.
- Les rapports et transcriptions datés (`maj_debutant/`, `qa-globale-2026-12/`, `integration/transcriptions/`) gardent
  l'ancienne numérotation ; seuls `playlists.json`, `PLAYLISTS.md`, `README.md`, `RETOUCHES.md` suivent la nouvelle.
