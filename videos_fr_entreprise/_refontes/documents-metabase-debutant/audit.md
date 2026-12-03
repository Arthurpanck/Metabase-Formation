# A2b — Audit de « Documents Metabase : créer, enrichir et partager un rapport » (R5)

Fichier livré : `videos_fr_entreprise/_refontes/documents-metabase-debutant/video.mp4`, **221,03 → 214,27 s** (3:34),
1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, −16,1 LUFS.
Branche : `claude/audit-a2-r3-r4-r5` (session A2, coupée, puis reprise A2b), avec la fusion de
`claude/clever-brahmagupta-epk2hx`. La vidéo livrée par R5 reste dans l'historique git (commit 63f619e) : c'est
l'`entree` de `audit/spec.json`.

**Verdict : corrigé.** Le document est créé dès 0:44 (après un exemple de 28 s), la vidéo dit clairement à quoi il sert
et ce qui n'existe pas (« On ne s'abonne pas à un document »), le lien public (réservé à un administrateur) est retiré,
le vrai logo remplace le faux sur la carte d'ouverture, et 19 trajets de curseur et 3 menus trop brefs sont ralentis
ou tenus.

## Plan de la vidéo livrée (demande de l'utilisateur : créer tôt, dire à quoi ça sert, sections nettes)
| Instant | Section | Contenu |
|---|---|---|
| 0:00 | ouverture | « Un document Metabase, c'est un rapport : du texte et de vrais graphiques, sur une page. » + plan en 4 parties |
| 0:15 | 1. À quoi sert un document ? | rapport trimestriel d'exemple : titres, texte, vrais graphiques (questions recalculées) ; « bilan, étude, compte rendu, que l'équipe lit et commente » |
| 0:44 | 2. Créer un document | « Nouveau » → « Document », titre, texte, « / » → « Graphique », sauvegarde dans une collection |
| 1:27 | 3. Enrichir le document | « Titre 1 », graphique créé sur place (« Nouveau graphique » → « Nouvelle Question »), menu du graphique, texte d'accompagnement |
| 2:12 | 4. Partager et utiliser | collection, commentaire avec mention @, « Imprimer le document » (papier ou PDF) |
| 2:51 | Document ou tableau de bord ? | diapositive comparative : le tableau de bord suit des chiffres (filtres, abonnement par e-mail), le document les explique (commentaires, impression ou PDF, partage par collection) |
| 3:05 | Et l'abonnement ? | « On ne s'abonne pas à un document » : abonnement à un tableau de bord ou alerte sur une question |
| 3:17 | En résumé | rôle, créer, enrichir, partager (collection, commentaires, impression) |

## Méthode
- **Vidéo regardée en entier** : planches à 2 images/s (12 planches), transcription Whisper `small` complète
  (`outils_audit/controler.py`), bandes à 10 et 30 images/s sur chaque passage douteux.
- **Règle 7** : `outils/analyse/vitesse_curseur.py` à 10 images/s sur toute la vidéo, après chaque passe ;
  chaque trajet relevé est re-mesuré à 30 images/s et son facteur calculé par `outils_audit/affiner.py`
  (≤ 900 px/s de moyenne, ≥ 0,6 s pour 400 px ou plus) ; menus repérés image par image.
- **Correction**, trois passes, sans nouvelle prise :
  1. `outils_audit/remonter.py audit/spec.json` : coupes, déplacement de la diapositive, images figées aux raccords,
     patchs des cartes, nouvelle réplique (205,93 s) ;
  2. `outils_audit/monter.py audit/spec_ralentis.json` : 12 ralentis (curseur redessiné sur l'image sans curseur,
     silence placé dans une pause de la voix) (211,50 s) ;
  3. `outils_audit/monter.py audit/spec_passe3.json` : 7 ralentis et 3 images figées relevés sur la sortie de la
     passe 2 (214,27 s).
- **Logo** : détecteur `maj_debutant/qa-globale/logos.py` à 2 images/s, avant et après.

## Contenu
| Constat (vidéo de R5) | Décision | Résultat |
|---|---|---|
| 2:56-3:12 : « Un administrateur peut aussi Créer un lien public… », vue publique : élément d'administration et lien public | **coupé** (image 175,77-191,67 s, son 175,5-191,0 s, coupe dans le silence) | plus aucun lien public, ni à l'image ni dans la voix |
| 0:43-0:58 : diapositive « Document ou tableau de bord ? » avant la création : on ne crée le document qu'à 0:58 | **déplacée** après l'impression, juste avant « Et l'abonnement ? » | création à 0:44 ; la comparaison et l'abonnement forment un seul passage « ce que fait un document, et ce qu'il ne fait pas » |
| Diapositive : « Partage : collection, lien » | patch « Partage : collection » (calque régénéré par `cartes.py`), fondu compris | sans lien |
| Récapitulatif : « Partager : collection, commentaires, impression, lien public » + réplique identique | patch de la 4ᵉ puce ; **nouvelle réplique** « Pour le partager : collection, commentaires, impression. » | Whisper : « Pour le partager, collection, commentaire, impression. » |
| Carte d'ouverture : faux logo à points (`..B../pBBBp/BBBpB/…`) | patch du calque `plan_fond.png` régénéré (vrai motif), avec le fondu de sortie | vrai motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..` (vérifié à l'image et au détecteur) |

Nouvelle réplique : Clémence, `eleven_v4`, API REST, **1 génération** (session A2, 56 caractères), réutilisée ici sans
nouvelle génération (`audit/clips/01.mp3`). Glossaire : `glossaire.py verifier audit/nouvelle_replique.json
audit/nouvelle_replique_pivot.json` → **0 bloquant** (aucun libellé d'interface cité).

## Règle 7 : passages relevés et décision
Instants « livrée » = vidéo de R5 ; instants « sortie » = vidéo livrée ici. Mesures à 30 i/s (`remesurer.py`).

| Livrée (s) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 66,3 | vers le titre du document | 995 px en 0,40 s (2 485 px/s) | ×2,76 | 975 px en 0,87 s |
| 95,7 | choix de la collection | 584 px en 0,50 s | ×1,3 | 555 px en 0,53 s |
| 96,7 | vers « Sélectionner » | 1 008 px en 0,60 s (1 679 px/s) | ×1,87 | ≈ 1,1 s |
| 115,5-117,3 | éditeur de question : table, « Moyenne de » | 511 px en 0,23 s ; 628 px en 0,43 s ; 465 px en 0,40 s | ×2,57 / ×1,61 / ×1,5 puis ×2,62 (×2) | 550 px en 0,47 s ; 379 px en 0,37 s |
| 116-118 (sortie 1:43-1:48) | menus « Fonctions de base » (0,6 s), colonnes (0,3 s), « regrouper par » (0,4 s) | ouverts 0,3-0,6 s | **3 images figées** (0,4 / 0,4 / 0,5 s), élément survolé visible | ouverts 0,7-1,0 s |
| 119,0 | vers « Enregistrer et utiliser » | 995 px en 0,33 s (2 985 px/s) | ×3,32 | ≈ 1,1 s (non suivi par l'outil : bouton dans une fenêtre) |
| 151,0-151,8 | vers la section à commenter | 589 px en 0,23 s ; 443 px en 0,33 s | ×2,8 puis ×1,31 ; ×1,8 | 270 px en 0,33 s ; 433 px en 0,47 s |
| 157,7 | mention @ | 448 px en 0,17 s (2 693 px/s) | ×3,61 | 435 px en 0,37 s, puis ×1,5 |
| 158,9 | vers « Envoyer » | 692 px en 0,33 s | ×2,31 | 666 px en 0,57 s |
| 165,7 | vers le menu « … » du document | 498 px en 0,20 s (2 498 px/s) | ×3,01 puis ×1,38 | 488 px en 0,57 s (860 px/s) |
| 27,8 / 32,8 | survol du rapport d'exemple | 735 px en 0,53 s ; 475 px en 0,47 s | ×1,53 ; ×1,29 | ≈ 0,8 s ; ≈ 0,6 s |

Laissés tels quels (lisibles à 30 i/s, ou déjà décrits par la voix) : 70,7 s, 97,3 s et 148,3 s de la sortie de
passe 2 (≈ 400 px en 0,5 s, 725-890 px/s) ; 82,3 s, 104,1 s et 106,3 s (`affiner.py` : < 1 100 px/s sur ≥ 0,4 s).
Les deux sauts relevés pendant les zooms (1:30, 1:55) sont des transitions de zoom, pas des gestes.

## Contrôles
- 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ; **−16,1 LUFS** ; fin 0,78 s après la dernière parole, sans carte de fin.
- Transcription Whisper complète : toutes les répliques, dans l'ordre du plan ; aucune mention de version, de nouveauté,
  de YouTube, d'URL, d'offre Cloud, d'administration ni de lien public ; aucun « Merci d'avoir regardé ».
- Silences de plus de 4 s : 1:22,7-1:26,8 (4,2 s : sauvegarde puis carte « Partie 3 ») et 1:41,3-1:45,9 (4,6 s :
  choix de la table et de « Moyenne de », gestes visibles). Aucun de plus de 6 s.
- Logo : seule grille de points de la vidéo, la carte d'ouverture (0-15 s), au vrai motif.
- Renvois : aucun renvoi vers une autre vidéo dans la voix ; la fiche renvoie à « Poser une question » (Débutant 03),
  qui existe.

## Écarts connus
- 1:41-1:46 : 4,6 s sans voix pendant le début de l'éditeur de question (les images figées ajoutées y ont décalé la voix
  d'≈ 1 s ; « moyen de paiement » reste dit au choix de la colonne).
- La diapositive « Document ou tableau de bord ? » arrive par une coupe franche après la boîte d'impression (le fondu
  d'origine partait de la carte « Partie 1 »), avec une image tenue 0,6 s avant.
- Trois passes d'encodage successives (crf 17) : pas de perte visible sur les planches.

## Pour RETEX
- Un passage d'administration se retire d'une vidéo rendue en coupant l'image et le son séparément (`couper.py` /
  `remonter.py`), la coupe du son posée dans le silence qui précède le changement d'image.
- Après chaque passe de ralentis, re-mesurer **toute** la vidéo : les ralentis décalent les instants, et des trajets
  laissés de côté à 10 i/s apparaissent rapides à 30 i/s.
- Un menu ouvert moins de 0,6 s se corrige par une image figée posée sur l'image où l'élément choisi est survolé
  (repérée à 30 i/s), pas sur l'image du clic.
