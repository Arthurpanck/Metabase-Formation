# Audit A3b (F2) — n° 07 « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données »

Fichier : `videos_fr_entreprise/_refontes/from-xlookup-to-database-joins-retouche/video.mp4`.
Durée : **201,03 s (F2, commit 772f835) → 204,80 s** (3:21 → 3:25). Format : 1920×1080, 30 i/s, H.264 yuv420p
(`libx264 -preset medium -crf 17`), AAC 48 kHz mono, **−16,3 LUFS**. Sans miniature ni carte de fin (habillage à
l'intégration). Les instants « F2 » sont ceux du fichier de F2, les instants « livrée » ceux du fichier livré.

**Verdict : conforme.** La vidéo livrée est celle de la première passe A3 (commit 6821610, « NON VÉRIFIÉ »). Je l'ai
vérifiée image par image contre la version F2, et elle est **gardée telle quelle** : elle est entière, la coupe et la
nouvelle réplique de 0:34 sont propres, et le passage dans l'éditeur (2:01-2:22) est ralenti sans fantôme ni saut.
Ce rapport remplace celui, inachevé, de la première passe (ses fichiers de travail `travail/a3/f2b/` sont perdus) ;
chaque affirmation a été remesurée.

## Méthode
- **Intégrité** : alignement image par image (DTW sur vignettes 96×54) de la vidéo livrée sur la version F2. Résultat :
  progression monotone, **aucun retour en arrière** (rien de dupliqué), **aucune image de F2 perdue** hors de l'intervalle
  remplacé par un trajet recomposé (1 image), coût médian 0,15 (identique hors des retouches). Son : transcription
  Whisper `medium` complète des deux versions, mot à mot : même texte, même ordre (seules différences : homophones et
  ponctuation de Whisper, « totaux » / « Toto », « idée produit » / « id Produit »).
- **Vidéo regardée en entier** : planches à 2 images/s (12 planches) ; recadrages à 15-30 i/s de chaque passage retouché.
- **Règle 7** : curseur suivi à 10 puis 30 i/s (`outils/analyse/vitesse_curseur.py`) sur 115-185 s ; gestes du scénario.
- **Logo** : `maj_debutant/qa-globale/logos.py` à 2 i/s ; **tics** : `qa-globale/clics.py`.

## Demande d'origine (REFONTE §2) et vérification

| Demande | Vérification | Résultat |
|---|---|---|
| 0:34 « bot par commande ? » incompréhensible : réécrire / reprononcer | Whisper `medium` : « On veut le total de chaque commande. » (34,36-36,84 s). Rien de l'ancienne prise : silence numérique de 33,40 à 34,24 s et de 36,35 à 36,95 s (enveloppe à 5 ms). Raccord : « …en quantité variable. » finit à 33,35 s, « Le résultat ? » commence à 37,04 s. Niveau : réplique −16,9 LUFS, voisines −16,9 (30-33,4 s) et −16,2 LUFS (37-40,2 s). À l'image, feuilles Commandes et Produits ; la feuille des totaux arrive sur « Le résultat ? Une autre feuille, comme celle-ci. » | conforme |
| renommer « Comprendre ce qu'est une jointure » | `fiche.json` : « Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données » (70 car.). La vidéo n'affiche aucun titre. | conforme |
| couper dès 3:21 | Dernière parole « …dans Excel ou Google Sheets. », fin du son à 204,23 s (200,47 s chez F2). Fin du fichier 0,57 s plus tard, sur l'animation « RECHERCHEV ≈ JOINTURE », sans fondu ni écran YouTube. Whisper n'entend rien de la suite (« Pour aller plus loin… », « Merci d'avoir regardé… »). | conforme |

## Passages relevés (règle 7) et décision

Retouches de la première passe A3, reconstituées par l'alignement (instants F2 → livrée) et vérifiées à 15-30 i/s :

| Passage (F2) | Geste | Retouche relevée | Contrôle |
|---|---|---|---|
| 122,6 s | « Produits » dans le sélecteur de tables (deux clics à 0,5 s) | image figée +0,5 s, liste Commandes / Produits ouverte | liste lisible ≈ 0,9 s |
| 125,8-126,3 s | vers « ID produit » (Commandes), 748 px en 0,57 s | trajet recomposé (livrée 126,8-127,3) + arrêt avant le clic | un seul curseur, glissé continu, survol bleu à l'arrivée seulement |
| 131,2 s | vers « Colonne personnalisée », 756 px en 0,3 s | trajet recomposé (livrée 132,3-132,8) | clic pendant « colonne personnalisée » (133,0-134,4 s) |
| 133,2-133,5 s | autocomplétion « Produits → ID produit → Prix » | ralenti ×2,1 (images répétées) | 504 px en 0,7 s |
| 137,4-138,3 s | vers « Terminé » puis « Visualiser », clic 0,7 s après « Terminé » | trajets recomposés (livrée 139,8-140,2 et 140,8-141,4) + gels 0,4 et 0,6 s | « Visualiser » dit à 142,26 s, clic à ≈ 142,3 s (le bouton foncé du survol tient pendant l'arrêt) |

Total ajouté : +3,77 s. Aucune voix ralentie : elle est découpée aux silences et reposée (même texte, mêmes durées).

**Laissés tels quels** (relevé à 30 i/s sur la livrée) : 138,4 s (286 px en 0,27 s, le curseur quitte le champ de nom
après la saisie de « Total », sans clic) ; 142,5 s (saut de 229 px au changement de page après le clic sur
« Visualiser » : pas un geste) ; « Joindre des données » (curseur posé 1,2 s avant le clic) ; partie SQL (surlignages
animés, sans curseur). Les trajets recomposés restent à 1 100-1 200 px/s de moyenne, pointe ≈ 1 700 px/s, avec
accélération et freinage : lisibles.

## Logo
`logos.py` (2 i/s) ne trouve aucune grille de points sur toute la vidéo : ni carte de titre ni carte récapitulative
(animations RECHERCHEV / RECHERCHEX), et Metabase y est filmé en plan serré, sans le logo dans le champ. Rien à corriger.

## Contrôles
- **Transcription** : complète et identique à celle de F2 (voir Méthode). Extrait 120-147 s : « À gauche, les deux
  tables à joindre. Commande et produit. À droite, la condition. On compare leur colonne id Produit. Puis une colonne
  personnalisée, le prix fois la quantité, nommée Total. On clique sur Visualiser. Même résultat… ».
- **Mentions interdites** : aucune version, « nouveau », YouTube, URL (ni dite ni montrée), offre Cloud ou administration ;
  aucun renvoi vers une autre vidéo (celui vers le site de Metabase est parti avec la coupe F2) ; aucun « Merci d'avoir regardé ».
- **Silences** : plus long blanc 3,6 s (91,6-95,2 s, animation des tables vers le schéma de jointure) ; aucun > 6 s.
- **Tics** (`clics.py`) : 0.
- **Format** : 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ; pistes image 204,77 s, son 204,80 s ; −16,3 LUFS.
- **Début / fin** : voix dès 0,6 s sur l'apparition des icônes ; fin 0,57 s après la dernière parole.
- **Terminologie** : aucune nouvelle voix ; les libellés dits (« Joindre des données », « Colonne personnalisée »,
  « Visualiser », « ID produit ») sont à l'écran.

## Écarts restants
- **Prérequis de la fiche** : « Colonnes personnalisées Metabase : texte, dates, calculs, conditions » (n° 03) disparaît
  avec la fusion 02 + 03 (R1) : à recalculer à l'intégration avec le titre de R1.
- Détail : la base filmée s'appelle « test » (fil d'Ariane « test / Commandes ») ; la voix ne la cite pas.
- Détail : les trajets recomposés sont droits (le trajet d'origine l'était presque).

## ElevenLabs
0 caractère (aucune génération ; la réplique de 0:34 est celle de F2, 36 caractères).
