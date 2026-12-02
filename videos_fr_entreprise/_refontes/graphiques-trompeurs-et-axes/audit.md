# A3b — Audit de « Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase » (L2)

Fichier livré : `videos_fr_entreprise/_refontes/graphiques-trompeurs-et-axes/video.mp4`, **548,50 → 552,23 s** (9:12),
1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, **−16,2 LUFS** (crête −1,2 dBFS).
Branche `claude/audit-a3-l2-f2`. Instants « livrée » = vidéo L2 (548,50 s) ; instants « sortie » = vidéo corrigée
(identiques jusqu'à 499 s).

**Verdict : corrigé.** Le passage ajouté (8:04-9:03) répond à la demande et se refait seul : chaque réglage est nommé
par son libellé à l'écran. Mais cinq clics partaient sans que le curseur s'arrête (roue dentée, deux fois
l'interrupteur, barres, pastille de couleur) : images figées et ralentis ajoutés (+3,7 s). Dans la partie d'origine, un
**écran vide de 6,6 s** (6:15-6:21, sous « C'est le cas du boss final… le paradoxe de Simpson ») est couvert par la
carte récapitulative de la vidéo, avec « 5-6 · Creuser les données » mis en avant. Rien d'autre n'est touché. Ni nouvelle
prise ni nouvelle voix.

## Méthode
- **Vidéo regardée en entier** :
  - planches à 1 image / 3 s de la partie d'origine (0-484 s) ;
  - planches à 2 i/s du passage ajouté et de ses deux raccords (478-548,5 s) ;
  - bandes à 10 i/s sur chaque geste, recadrages pleine résolution (onglet « Axes » dans le zoom, roue dentée).
- **Transcription** Whisper `small` de toute la vidéo et `medium` de 470 s → fin, mots horodatés.
- **Règle 7** :
  - `outils/analyse/vitesse_curseur.py` à 10 i/s sur le passage ajouté, avec les clics du scénario
    (`projets/graphiques-trompeurs-axes/minutage.json`, + 484,1 s) ;
  - chaque clic vérifié à l'image : arrivée du curseur, survol, effet.
- **Écrans vides** : écart-type de l'image à 2 i/s sur toute la vidéo ; un seul passage vide de plus d'1,5 s.
- **Correction** :
  1. incrustation (`ffmpeg overlay`, fondus 0,4 s) de la carte « Comment les graphiques nous trompent » sur 374,6-381,35 s.
     L'image est prise dans la vidéo elle-même, à 320 s : même carte, même fond, même logo, aucun logo dessus ;
  2. `outils/montage/figer_ralentir.py`, spec [`audit/spec.json`](audit/spec.json) : 6 images figées, 4 ralentis ;
  3. volume +3,0 dB : la sortie de l'outil est mono, −19,2 → −16,2 LUFS. L'image est copiée sans réencodage.
- **Logo** : `maj_debutant/qa-globale/logos.py` à 2 i/s, logo de la barre de navigation agrandi.

## Passages relevés et décision
| Passage (livrée) | Geste | Avant | Décision | Après (sortie) |
|---|---|---|---|---|
| 374,7-381,3 (6:15-6:21) | aucun : **écran vide** (fond uni). Voix : « C'est le cas du boss final… le paradoxe de Simpson. » puis 2 s de silence | 6,6 s sans rien à l'écran | carte récapitulative incrustée, fondus 0,4 s ; voix inchangée | la carte montre « 6 · Paradoxe de Simpson — le gagnant global perd dans chaque segment » pendant qu'on l'annonce |
| 499,1-499,8 | de l'axe de gauche à la **roue dentée** des réglages (à côté de « Visualisation », en bas à gauche), clic | 667 px en 0,6 s (pointe 2 240 px/s), clic à l'arrivée, sans arrêt | ralenti ×1,6, image figée 0,5 s sur le bouton survolé | 499,2-500,1 : 713 px en 0,9 s (pointe 1 640) ; arrêt de 0,5 s avant le clic |
| 501,2-501,9 | onglet « Axes » (dans le zoom ×1,6) | curseur posé 0,5 s sur l'onglet avant le clic, onglet visible en haut du zoom | rien (lisible) | — |
| 504,45-505,0 | de l'onglet « Axes » à l'interrupteur « Séparer l'axe des ordonnées si nécessaire », clic | 672 px (zoomé) en 0,4 s (pointe 3 120), arrêt 0,2 s | ralenti ×2, image figée 0,4 s sur l'interrupteur | 505,2-506,0 en 0,8 s (pointe 2 410) ; arrêt de 0,7 s avant le clic |
| 514,85-515,25 | retour sur l'interrupteur pour le réactiver | dernier trajet de 300 px en 0,2 s, clic sans arrêt | ralenti ×2, image figée 0,4 s | 516,1-517,2 : 800 px en 1,1 s ; arrêt de 0,4 s |
| 525,45-526,0 | « Type d'affichage » → icône des barres | ≈ 350 px (zoomé) en 0,35 s, en survolant « Forme de la ligne » ; arrêt 0,25 s | ralenti ×1,8, image figée 0,3 s | 527,8-529,0 ; arrêt de 0,55 s sur l'icône |
| 527,2-528,6 | pastille de couleur de la série (clic), palette, rouge (clic) | arrêt 0,1 s avant la pastille ; palette ouverte 1,0 s | images figées 0,4 s sur la pastille et 0,4 s sur la couleur, palette ouverte | palette lisible 1,4 s (530,9-532,3) |

**Voix** : découpée aux silences, jamais ralentie. Chaque phrase garde son geste :
- « Dans les réglages du graphique » est dite pendant le trajet vers la roue dentée ;
- « onglet Axes » arrive au clic sur l'onglet ;
- « Séparer l'axe des ordonnées si nécessaire » finit pendant l'arrêt sur l'interrupteur ;
- « passez le nombre de commandes en barres » tombe au clic sur l'icône des barres ;
- « Changez sa couleur » est dite pendant l'ouverture de la palette.

**Laissés tels quels** :
- les deux survols des axes (493,6-496,8 s : 958 px en 0,8 s, puis 1 751 px en 0,9 s). Ce ne sont pas des clics : le
  curseur montre l'axe de droite, puis celui de gauche, pendant que la voix les nomme ;
- le trajet de « Mise en forme » à la pastille (≈ 190 px en 0,25 s), suivi maintenant de 0,4 s d'arrêt ;
- les survols Gauche / Droite / Auto, 0,8 s chacun, dits mot à mot.

## Logo
- Aucune grille de points hors de l'interface relevée par le détecteur : la vidéo n'a ni carte de titre ni carte de fin.
- Le logo de la barre de navigation de Metabase, dans le passage ajouté, a le vrai motif
  `..o.. / xooox / xxoxx / xoxox / xooox / ..o..`.
- La carte incrustée ne porte pas de logo.

## Contrôles
- **Demande d'origine (REFONTE §2, ligne 20)** : un court passage dans l'interface réelle, pour pouvoir reproduire :
  - **retirer / ajouter un axe** : oui. La voix dit : réglages du graphique → onglet « Axes » → « Séparer l'axe des
    ordonnées si nécessaire » désactivé (un seul axe, le nombre de commandes s'écrase en bas), puis « réactivez
    l'option » ;
  - **modifier l'aspect d'une série** : oui. La voix dit : onglet « Données » → « les trois points à côté de la série »
    → « Type d'affichage » barres, couleur, puis position de l'axe : Gauche / Droite / Auto ;
  - **reproductible par un débutant** : oui. Les libellés dits sont ceux de l'écran (« Axes », « Données », « Séparer
    l'axe des ordonnées si nécessaire », « Type d'affichage », Auto / Gauche / Droite). Chaque clic est maintenant
    précédé d'un arrêt. Deux limites, notées en écarts : la roue dentée n'est pas nommée, et la position de l'axe est
    seulement survolée.
- **Raccords** :
  - fondu 0,5 s du récapitulatif des remèdes vers la question (8:04) ;
  - fondu 0,5 s de la question vers le récapitulatif d'origine (9:02,6), avec « Cherchez-les, ils sont fréquents… » ;
  - même voix (Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4` dans les deux projets) et même niveau : −16,5 LUFS sur
    430-484 s, −16,4 sur le passage, −16,1 sur la conclusion.
- **Transcription** (`small`, toute la vidéo) : toutes les répliques sont dans l'ordre. « désactiver / réactiver /
  passer » est la graphie Whisper des impératifs, homophones. Aucune mention de version, de nouveauté, de YouTube,
  d'URL ou d'offre Cloud (« la bonne version » à 3:03 désigne le bon graphique). Aucune administration, aucun « Merci
  d'avoir regardé ».
- **Silences** (−45 dB, > 4 s) : aucun. **Tics** (`clics.py`) : 0.
- **Glossaire** : aucune réplique nouvelle, aucune génération.
- **Format** : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono, 552,23 s.
- **Début** : première image utile, voix à 0,0 s.
- **Fin** : 0,37 s après « …ne vous trompent. » (dernier mot à 551,86 s), sur le récapitulatif, sans carte de fin.

## Prise à refaire
Aucune n'est indispensable : le passage se refait seul. Si une prise est refaite un jour (projet
`projets/graphiques-trompeurs-axes/`, instants du passage), corriger :
1. **après la désactivation (20,6 s)** : le panneau se réorganise et le curseur se retrouve sur « Plage automatique de
   l'axe des ordonnées » pendant ≈ 2 s. Écarter le curseur vers le graphique (`hoverAt(T.couper_axe + 0.6, null,
   {xy: {x: 900, y: 500}, dur: 0.6})`) avant de montrer la courbe écrasée ;
2. **position de l'axe (46,2-47,8 s)** : la voix dit « choisissez son axe », mais rien n'est choisi. Cliquer
   « Gauche » (la série reste sur l'axe de gauche, le graphique ne bouge pas), ou dire « réglez-la au besoin : à gauche,
   à droite, ou automatique » ;
3. **roue dentée** : faire dire « la roue dentée, en bas à gauche, à côté de « Visualisation » » ;
4. **fin** : montrer « Terminé » et « Sauvegarder », pour que le réglage soit gardé.

## Écarts restants
- Les écarts de la livraison L2 restent (voir `fiche.json`) :
  - nombres au format anglais sur les axes ;
  - titre « Nombre et Somme de Total par Created At: Mois » après le premier réglage ;
  - curseur posé sur l'interrupteur voisin ;
  - position de l'axe seulement survolée.
- La carte incrustée de 6:15-6:21 reprend la carte de la vidéo. Elle n'a pas d'animation propre et reste fixe 6,6 s
  pendant l'annonce du paradoxe de Simpson.
- Durée +3,7 s (`fiche.json` : `duree_s` 552,23).

## ElevenLabs
Aucune génération (0 caractère).
