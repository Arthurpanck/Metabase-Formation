# A1 — Audit de « Tableaux de bord interactifs Metabase : explorer, filtrer, naviguer » (R2)

Fichier livré : `videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/video.mp4`, **428,30 → 476,73 s** (7:57),
1920×1080, 30 i/s, H.264 yuv420p (`libx264 -preset medium -crf 17`), AAC 48 kHz mono, −16,2 LUFS.
Branche : `claude/audit-a1-r1-r2`, à partir de `claude/clever-brahmagupta-epk2hx` (0ba4be7), avec la fusion de
`claude/refonte-r2-interactivite`. Les instants « livrée » sont ceux de la vidéo de R2 (428,3 s), les instants « sortie »
ceux de la vidéo corrigée.

**Verdict : corrigé.** La demande est remplie : six fonctions séparées, chacune avec sa diapositive (à quoi ça sert,
quand l'utiliser, où, bon à savoir), puis réglée et testée à l'écran. Le contenu de l'ancienne 22 est repris (partie 2 :
un clic sur une barre filtre tout le tableau de bord, un second clic retire le filtre). Plan et récapitulatif sont
présents. Les gestes trop rapides sont corrigés, ainsi qu'un plan trompeur (le filtre « TX » conservé après la carte de
lien) et une page de chargement blanche. Le faux logo de `cartes.py` est corrigé ; il n'apparaissait pas dans la vidéo.

## Méthode
Même méthode que pour R1 (voir `../expressions-personnalisees/audit.md`) :
- **Vidéo regardée en entier** :
  - planches à 2 images/s (43 planches) ;
  - transcription Whisper `medium` complète, avant et après.
- **QA indépendante** : un sous-agent Opus 5.5 (`high`) a fait la QA sans connaître mes constats
  ([`audit/qa_independante.md`](audit/qa_independante.md)).
- **Mesure du curseur (règle 7)** :
  - suivi à 10 images/s, puis 30 images/s sur les sauts ;
  - gestes du scénario relevés par le moteur factice (51 clics). La scène « explorer » (0:41-1:37) n'a pas pu être
    rejouée par le moteur factice : ses trajets ont été pris sur la vidéo seule ;
  - propositions `proposer_ralentis.py --recomposer`, hors transitions des 9 zooms, vérifiées une à une.
- **Correction en trois passes** (specs dans [`audit/`](audit/)) :
  - `spec.json` : ralentis, images figées, trajets recomposés, nouvelle réplique ;
  - `spec_passe2.json` et `spec_passe3.json` : quatre sauts depuis la position de repos, relevés à 30 i/s après la
    passe 1 ;
  - remplacement d'images par `ffmpeg freezeframes`.

## Passages relevés et décision
Tableau complet, geste par geste, avant et après la passe 1 :
[`audit/mesures_avant_apres.md`](audit/mesures_avant_apres.md).

Bilan : **22 ralentis** (×1,3 à ×3), **23 trajets recomposés** (19 + 4), **22 images figées** de 0,22 à 0,3 s avant un
clic, plus **1 image figée de 7,9 s** pour la nouvelle réplique.

| Passage (livrée) | Geste | Avant | Décision | Après |
|---|---|---|---|---|
| 0:42,8 ; 3:19 ; 4:28 ; 6:07 | à la sortie d'une diapositive, le curseur **saute** de sa position de repos (coin bas droit) à sa première cible | 804 à 1 795 px **en une image** (jusqu'à 17 950 px/s) | trajets recomposés de 0,8-0,9 s, avec accélération et freinage (passes 2 et 3 ; le ralenti par images répétées de la passe 1 ne pouvait pas adoucir un saut d'une image) | glissé continu ; 0:43 vérifié à 10 i/s |
| 1:10 → 1:37 (scène « explorer ») | allers et retours vers la flèche « Retour » et le menu d'exploration | 959 à 1 679 px en 0,4-0,8 s (pointe 3 000-6 200) | 5 trajets recomposés (1,07-1,72 s), 1 ralenti ×1,7 | 952-1 671 px en 0,8-1,3 s (pointe ≤ 1 910) |
| 2:09-2:27 | réglage du comportement au clic : carte, icône, « Mettre à jour un filtre… », filtre, colonne, « Terminé », « Sauvegarder » | 1 508 px en 0,5 s ; 758 px en 0,3 s ; 348 px en 0,2 s | 3 trajets recomposés, 1 ralenti ×2,3, 4 images figées | 1 504 px en 1,2 s ; 357 px en 0,5 s |
| 2:36-2:44 | test du filtrage croisé, puis traversée vers le graphique | 1 152 px en 0,5 s ; 1 437 px en 1,1 s (pointe 3 050) | ralentis ×2,4 et ×1,9 | 1 325 px en 1,4 s ; 1 176 px en 1,3 s |
| 3:19-3:43 | filtres liés : « Ville », mode édition, onglet « Filtres liés », interrupteur « État », « Terminé », « Sauvegarder », clic sur le Texas | 1 602 px en 0,9 s (pointe 11 650, saut) ; 1 196 px en 0,6 s ; 420 px en 0,2 s ; 339 px en 0,1 s | 3 ralentis, 3 trajets recomposés, 5 images figées | 1 193 px en 1,5 s ; 1 412 px en 1,2 s |
| 4:28-5:11 | destination personnalisée : crayon, icône, colonne, « Aller vers une destination personnalisée », tableau de bord, onglet, filtres transmis, « Terminé », « Sauvegarder » | 938 px en 0,7 s (saut de 1 795 px) ; 687 px en 0,3 s ; 767 px en 0,4 s | 5 ralentis, 4 trajets recomposés, 6 images figées | 848 px en 0,7 s ; 759 px en 0,5 s ; 300 px en 0,6 s |
| 5:54-6:07 | carte de lien : crayon, « Ajouter un lien… », « Lien », champ, « Pilotage commercial », « Sauvegarder » | 1 319 px en 0,6 s ; 788 px en 0,3 s ; 1 621 px en 1,0 s (pointe 4 400) ; 1 736 px en 0,2 s | 3 trajets recomposés, 1 ralenti ×2,75, 3 images figées | 1 308 px en 1,1 s ; 1 607 px en 2,3 s |
| 6:27-6:50 | application des filtres : menu « … », « Modifier les paramètres », interrupteur, « Catégorie », « Widget », « Ajouter un filtre », « Appliquer » | 1 255 px en 0,5 s ; 1 764 px en 0,9 s (pointe 5 600) | ralentis ×3, 2 images figées, 1 trajet recomposé (fin) | 1 485 px en 1,5 s ; 1 749 px en 2,1 s |

**Laissés tels quels :**
- les **allers vers la position de repos** juste avant une diapositive (2:59,9 ; 4:08 ; 5:30 livrée) : le curseur part
  d'un saut vers le coin et la diapositive arrive aussitôt. Ce n'est pas un geste à suivre, et les recomposer aurait
  ajouté une seconde de curseur qui erre ;
- vers 5:30 livrée, un aller-retour éclair (0,4 s) du curseur au coin, juste avant la diapositive 5 : ses images sont
  remplacées par la précédente ;
- trajets pendant les zooms (curseur agrandi ×1,5-1,7).

**Seconde passe du proposeur** sur la sortie : il propose encore 32 ralentis légers. Ce sont surtout des pointes
mesurées sur une seule image, sur des trajets de 1,0 à 2,3 s (effet des images répétées). Je ne les ai pas faits.

## Corrections de contenu (constats de la QA indépendante)
| Constat | Décision | Résultat |
|---|---|---|
| **6:05-6:10 livrée : filtre trompeur.** Après un clic sur la carte de lien, « Pilotage commercial » se rouvre avec **« État : TX »**, juste après que la voix et la diapositive ont dit qu'une carte de lien ne transmet pas de filtre (5:41). C'est un comportement normal de Metabase (il retient les dernières valeurs de filtre de l'utilisateur), mais le spectateur croira que la carte a transmis le Texas. | **nouvelle réplique**, sur l'image du tableau de bord tenue 7,9 s à 369,6 s livrée : **« Le Texas est resté choisi : Metabase retient vos derniers filtres. La carte de lien, elle, n'a rien transmis. »** | sortie ≈ 6:45,8-6:53,3 ; Whisper : « Le Texas est resté choisi. Metabase retient vos derniers filtres. La carte de lien, elle, n'a rien transmis. » ; 1,8 s de silence avant, 1,1 s après |
| 6:01,2 livrée : page blanche « Chargement » après « Sauvegarder » (images 10835-10843, 0,3 s) | images remplacées par la 1ʳᵉ image complète (10844) | plus d'éclair blanc |
| Faux logo (damier `ooxoo / oxooo…`) dans `projets/interactive-dashboards-in-depth/cartes.py`, utilisé par `cartes/titre.png`. Cette image **n'est pas montée** dans la vidéo (le titre viendra de la miniature commune). | motif corrigé dans `cartes.py` (`..o.. / xooox / xxoxx / xoxox / xooox / ..o..`, sans damier) ; logo de `titre.png` redessiné au même endroit, aux mêmes couleurs | vérifié à l'image ; le détecteur `logos.py` ne trouve **aucune grille de points** dans la vidéo (les diapositives de R2 n'ont pas de logo) |

Nouvelle réplique : Clémence (`i21CEl4V2LyRfaESBSjO`), `eleven_v4`, API REST, **1 génération, 109 caractères**, aucune
relance. Clip : [`audit/clips/54b_texas.mp3`](audit/clips/54b_texas.mp3). Glossaire : `glossaire.py verifier` à
**0 bloquant**. La réplique ne cite aucun libellé d'interface. L'affirmation a été vérifiée à l'image : « État : TX »
est affiché à la réouverture, et la partie 3 a réglé ce filtre sur ce même tableau de bord.

## Contrôles
- **Demande, point par point** (vérifiée aussi par la QA indépendante) :
  - six fonctions, chacune avec diapositive, réglage et test, séparées par des diapositives numérotées 1-6 : **oui** ;
  - approfondies, avec une partie « Bon à savoir » chacune : **oui** ;
  - contenu de l'ancienne 22 : **oui**. Le réglage de la carte des États est dit « réglé de la même façon » ; le geste
    complet est montré sur le graphique par catégorie, et le clic sur le Texas est testé ;
  - durée ≈ 8 min : **7:57**.
- **Exactitude** : aucune erreur de fait (options du menu d'exploration, panneau « Comportement au clic », « Filtres
  liés », destinations, onglet cible, carte de lien, « Appliquer automatiquement les filtres »).
- **Mentions** :
  - aucune adresse web, version, nouveauté, YouTube ou offre Cloud ;
  - « URL » et « adresse web » sont dits comme des notions (choix « URL » du panneau) ;
  - « il faut le droit de créer des requêtes » est une information, sans écran de permissions ;
  - « Modifier les paramètres » désigne les paramètres du tableau de bord, pas l'administration ;
  - aucun « Merci d'avoir regardé ».
- **Voix** :
  - aucun blanc de plus de 4 s dans la sortie (Whisper mot à mot) ;
  - calage voix / gestes : 53 gestes sur 54 entre +0,03 et +0,2 s après leur mot (mesure de R2, gardée par
    `figer_ralentir.py`, qui recale chaque morceau de voix sur son geste) ;
  - aucun « tic » (`clics.py` : 0).
- **Début et fin** :
  - la vidéo s'ouvre sur le plan « Au programme ». Il n'y a pas de diapositive de titre, c'est voulu : la miniature
    d'ouverture commune viendra à l'habillage ;
  - fin **0,6 s** après « Rendez vos tableaux de bord interactifs. » (dernier son au-dessus de −45 dB à 476,10 s, fin à
    476,73 s).
- **Format** :
  - 1920×1080, 30 i/s, yuv420p, AAC 48 kHz mono ;
  - pistes image 476,733 s et son 476,759 s ;
  - **−16,2 LUFS** intégrés.
- **Transcription** de la sortie : 1 013 mots (925 avant, plus la nouvelle réplique et la phrase « Quatrième fonction,
  la destination personnalisée », bien dite mais que Whisper avait sautée sur la vidéo livrée).

## Écarts restants (mineurs)
1. Avec État = TX et Ville = Abilene, la carte des États colore aussi le Kansas : il existe une Abilene au Kansas, et la
   carte est reliée au filtre Ville. Rien ne l'explique (3:56-4:00 livrée).
2. 4:04-4:09 livrée : « Une condition : des colonnes reliées dans les données, ici la table des clients » passe sur un
   plan qui n'illustre rien.
3. La liste « Sélectionner un onglet » n'est pas ouverte : « Avis » n'apparaît qu'au test.
4. Le zoom du menu « Ventiler par… » reste actif ≈ 0,5 s sur la nouvelle question (1:03-1:04 livrée). Les transitions de
   zoom sont floues ≈ 0,3-0,5 s.
5. Vers 6:00 (sortie), l'onglet repasse à « Ventes » 0,4 s avant la diapositive de la partie 5. C'était déjà dans la
   prise : préparation de l'écran suivant.
6. Diapositives :
   - apostrophes droites ;
   - « Où : Aucun réglage : … » (double deux-points) ;
   - fond `fond.png` avec des barres très pâles, reste de la vidéo kpi-cards.
7. Ralentis par images répétées : quelques trajets restent à 0,5-0,7 s, avec une pointe de 1 600-2 000 px/s. Ils sont
   jugés lisibles.
8. Durée +48,4 s, à reporter à l'intégration (`fiche.json` : `duree_s` 476,73).

## ElevenLabs
1 génération (109 caractères). Le compteur du compte partagé indiquait 104 626 juste après, sur 131 000.
