# A2b — Audit de « Événements Metabase : expliquer un pic ou un creux sur vos graphiques » (R3)

Fichier livré : `videos_fr_entreprise/_refontes/events-and-timelines/video.mp4`, **251,83 → 265,03 s** (4:25),
1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, −16,2 LUFS.
Branche : `claude/audit-a2-r3-r4-r5` (session A2, coupée, puis reprise A2b), avec la fusion de
`claude/clever-brahmagupta-epk2hx`. La vidéo livrée par R3 reste dans l'historique git (commit 63f619e) : c'est
l'`entree` de `audit/spec.json`.

**Verdict : corrigé.** Le fond était bon : la vidéo répond à la demande (« limpide pour quelqu'un qui découvre les
événements »). Les corrections portent sur le **faux logo** des 5 cartes de section et sur la **lisibilité** :
15 trajets ralentis, 2 images figées dans la fenêtre « Nouvel événement », 4 trajets recomposés, dont un clic sur
« Sauvegarder » que le curseur n'atteignait pas.

## La demande, point par point
| Attendu | Où | Verdict |
|---|---|---|
| Le problème d'abord | 0:00-0:23 : tableau de bord des ventes, bond de janvier entouré, « Que s'est-il passé ce mois-là ? Aujourd'hui, l'équipe le sait. Dans six mois, qui s'en souviendra ? » | oui |
| Ce qu'est un événement et une chronologie | 0:24 plan en 5 points ; 0:37 carte « Un événement » (date, nom, description, icône, affichage sous l'axe) ; 0:50 « Où sont rangés les événements ? » (chronologie dans une collection, qui voit, qui modifie) | oui, avec schémas |
| La création pas à pas | 1:13 partie 2 : titre du graphique → icône calendrier → « Créer un événement » → nom, date, description, icône → « Créer » → l'événement apparaît sur le bond → enregistrer la question ; 2:26 partie 3 : depuis la collection, créer, modifier, archiver | oui, chaque champ nommé par la voix |
| L'affichage | 3:11 partie 4 : tableau de bord, menu « … » → « Événements », le tiret (« sur certains graphiques seulement »), menu d'une carte, choix non conservés au rechargement | oui |
| Des cas d'usage | 3:52 : lancement, promotion, incident, changement de prix ; une chronologie par sujet, descriptions courtes | oui |
| Récapitulatif | 4:07 : 5 puces | oui |

## Méthode
- **Vidéo regardée en entier** : planches à 2 images/s (15 planches), transcription Whisper `small` complète
  (`outils_audit/controler.py`), bandes à 10 et 30 images/s sur chaque passage douteux.
- **Règle 7** : `outils/analyse/vitesse_curseur.py` à 10 images/s sur toute la vidéo, à chaque rendu (4 rendus) ;
  trajets re-mesurés à 30 images/s (`outils_audit/remesurer.py`).
- **Correction** : `outils_audit/monter.py audit/spec.json`, une seule passe depuis la vidéo de R3 : vrai logo,
  ralentis (curseur redessiné sur l'image sans curseur), images figées, **trajets recomposés** (nouvelle opération
  `trajets`, ajoutée pour cet audit, voir plus bas). Le silence ajouté est posé dans une pause de la voix.
- **Logo** : détecteur `maj_debutant/qa-globale/logos.py` à 2 images/s, avant et après, et images à pleine résolution.

## Logo
Les 5 cartes de section (0:34, 1:11, 2:17, 2:59, 3:37 dans la vidéo de R3) portaient le faux motif en damier
(`..B../pBBBp/BBBpB/pBBBp/BBBBB/..p..`). Remplacé point par point (`logo_points.py`), opacité suivie pendant le fondu
d'entrée. Après : vrai motif `..o.. / xooox / xxoxx / xoxox / xooox / ..o..` sur les 5 cartes (image à 0:36 vérifiée).

## Règle 7 : passages relevés et décision
Instants « livrée » = vidéo de R3. Mesures à 30 i/s, après = vidéo livrée ici.

| Livrée (s) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 0,23 et 3,70 | ouverture : le curseur **saute** d'une image à l'autre (355 px), aller puis retour | 1 image | 2 trajets recomposés de 0,6 s | glissé continu |
| 76,5 | vers le titre du graphique | 1 378 px en 0,80 s (1 724 px/s) | ×1,92 | 1 323 px en 1,23 s |
| 83,2 | vers l'icône calendrier (zoom ×1,6) | 1 840 px en 0,53 s (3 450 px/s) | ×3,83 | 1 812 px en 1,73 s |
| 96,7 | vers le champ du nom | 1 002 px en 0,53 s | ×2,09 | 995 px en 0,97 s |
| 111,7-112,9 | icône : liste ouverte **0,45 s**, « Infos », puis « Créer » | 448 px en 0,23 s ; 548 px en 0,40 s ; aucun arrêt avant « Créer » | ×2,57, image figée 0,5 s sur « Infos » survolé, ×2,0, arrêt de 0,3 s sur « Créer » | liste ouverte ≈ 1,2 s ; 428 px en 0,47 s |
| 122,2 | vers l'icône de l'événement, avant le zoom | 409 px en 0,33 s | ×2,0 | 384 px en 0,53 s |
| 133,8 | vers « Sauvegarder » de l'en-tête | 1 168 px en 0,63 s (1 844 px/s) | ×2,8 | 1 050 px en 1,03 s |
| **136,3-136,6** | fenêtre « Enregistrer la question » : le curseur quitte « Remplacer la question d'origine » 0,23 s avant la fermeture et **n'atteint jamais « Sauvegarder »** : la fenêtre se ferme sans clic visible | — | **trajet recomposé** : glissé de 0,8 s jusqu'au bouton, main posée 0,4 s, puis fermeture | clic visible sur « Sauvegarder » (≈ 2:23) |
| 142,9 | vers l'icône calendrier de la collection (zoom) | 884 px en 0,50 s | ×1,96 | 852 px en 0,80 s |
| 146,5 | vers « Créer un événement » | 991 px en 0,70 s | ×1,57 | 895 px en 0,77 s |
| 151,4-154,1 | nom, date, description du 2ᵉ événement | 487 px en 0,37 s ; 587 px en 0,37 s ; 658 px en 0,47 s | ×2,2 ; ×1,78 ; ×2,2 | 296 px en 0,37 s ; 369 px en 0,43 s ; 554 px en 0,47 s |
| **186,9** | tableau de bord : le curseur **saute** du menu en haut à droite au graphique (700 px en 1 image) | 1 image | trajet recomposé de 0,8 s | glissé continu |
| 194,3 | vers le menu « … » du tableau de bord (zoom) | 1 855 px en 0,73 s (2 530 px/s) | ×2,81 | 1 813 px en 1,70 s |
| 204,6 | vers la carte du panier moyen | 1 027 px en 0,70 s | ×1,63 | 1 005 px en 1,00 s |

Dernier relevé à 10 i/s sur la sortie : 8 trajets à 1 000-1 200 px/s de moyenne, tous de 0,5 s à 1,7 s (pointes
d'accélération du curseur), laissés tels quels.

## Contrôles
- 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ; **−16,2 LUFS** ; fin 0,63 s après la dernière parole, sans carte de fin.
- Transcription complète : toutes les répliques, dans l'ordre ; aucun silence de plus de 4 s ; aucune mention de
  version, de nouveauté, de YouTube, d'URL, d'offre Cloud ; aucun « Merci d'avoir regardé ».
- Administration : aucune. La phrase « Pour en ajouter ou les modifier, il faut pouvoir la gérer » décrit un droit sur
  la collection, pas un réglage d'administration.
- Voix calée sur les gestes : chaque champ de la fenêtre « Nouvel événement » est nommé quand il est rempli ; la pause
  ajoutée la plus longue est de 1,4 s (« En bas à droite, … l'icône calendrier », pendant que le curseur y va).
- Aucune nouvelle réplique, donc pas de glossaire à refaire ; aucune génération ElevenLabs.

## Écarts connus
- Whisper entend « tirer » pour « tiret » et « Crayons » pour « Créons » (homophones ; réplique non régénérée).
- La fenêtre « Enregistrer la question » ne montre pas l'état de survol du bouton pendant le trajet recomposé (l'image
  de fond est tenue) ; la main est posée sur le bouton.
- Ceux de R3 restent valables (fiche).

## Pour RETEX
- Un **clic sans curseur sur la cible** (l'écran change avant que le curseur arrive, défaut de prise) se répare sans
  refaire la prise : `monter.py` `trajets` (`vers`) tient l'image d'avant le clic, sans curseur, fait glisser le curseur
  jusqu'au bouton et y pose la main, puis reprend à l'image du changement.
- Un **saut de curseur d'une image** (raccord de recalage) se répare de la même façon, avec la cible prise sur l'image
  d'arrivée (`trajets` sans `vers`, `tenue` 0).
- Une spec écrite sur 10 i/s peut viser le mauvais intervalle : relire chaque geste à 30 i/s avant de rendre
  (ici le « gel avant Sauvegarder » de la spec d'A2 tenait le curseur… sur l'option radio).
