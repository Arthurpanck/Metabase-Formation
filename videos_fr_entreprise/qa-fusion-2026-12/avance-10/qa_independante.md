# QA indépendante : Avancé 10, « Metabot et SQL dans Metabase : générer, corriger, expliquer »

Vidéo relue : `travail/qa-avance-10/final.mp4` (213,07 s, 6 392 images). Pièces et mesures : `travail/qa-avance-10/qa_agent/`.
Méthode : planches à 2 i/s de toute la vidéo (`p2_0.png` … `p2_7.png`), bandes de 5 à 30 i/s en pleine résolution sur les passages douteux,
suivi du curseur à 10 i/s (`curseur.json`, `curseur.log`), différence et netteté image par image à 30 i/s (`metriques.json`),
transcription Whisper `medium` en français (`transcription.json`, `transcription.log`), `silencedetect` (`silences.txt`), `ebur128` (`ebur.log`),
détecteur de logos (`logos.log`), comparaison image par image avec le clip de fin (`cmp_fin.py`, `cmp_fin2.py`).

## Constats

| Instant (s) | Gravité | Contrôle | Description | Preuve |
|---|---|---|---|---|
| 70,5–73,0 ; 83,5–85,0 ; 89,0–90,1 ; 103,5–105,5 ; 108,5–110,5 ; 117,0–117,5 ; 153,0–154,5 ; 156,5–157,0 ; 162,5–163,0 ; 169,0–169,5 ; 185,0–186,2 | **moyen** | 1 (à-coups) | Pendant les déplacements du curseur, l'image entière ne change qu'une fois toutes les 3 à 6 images (environ 5 à 8 i/s), alors que la vidéo est à 30 i/s. Le curseur avance donc par bonds de 100 à 250 px au lieu de glisser. Vers 89,3 et 72,4, une seule mise à jour toutes les 0,4 s. Sur les 76 fenêtres de 0,5 s où le curseur bouge de plus de 80 px, 25 ont au plus 5 images changées sur 15. Le suivi du curseur signale aussi des TRAVERSÉE/RAPIDE à 71,0–71,8 et 104,0–104,5 : ce sont des morceaux de trajets plus longs (70,6→73,2 et 103,5→105,3), découpés par les bonds. | `b_saccade71.png` (curseur immobile 3 à 4 images, puis bond), `b_saccade89.png`, `metriques.json` (différence = 0,00 entre les bonds) ; sortie du script de détection dans ce rapport |
| 185,4–186,6 | **moyen** | 1 | Le curseur traverse l'écran vers « Accepter » (≈ 1 180 px en 0,8 s, dont 919 px en 0,4 s, pointe à 2 591 px/s), par bonds, **pendant** le dézoom (186,3–186,6). Il arrive vers 186,6 et clique vers 186,95 : l'arrêt avant le clic dure environ 0,3 s. | `curseur.log` (185,80–186,20 TRAVERSÉE RAPIDE), `clic_187.png` |
| 63,1 ; 69,6 ; 75,8 ; 81,1 ; 87,0 ; 102,2 ; 122,1 ; 130,3 ; 141,1 ; 145,2 ; 171,5 ; 177,3 ; 180,9 ; 186,3 (et 44,4, 59,3) | **moyen** | 1 (zooms) | Chaque zoom avant ou arrière (facteur ≈ 1,7 à 2) se fait en 8 à 11 images (0,27 à 0,37 s), avec un fort flou de mouvement (la netteté tombe à 5 à 15 % de la normale). Exemple : zoom de 63,07 à 63,40. C'est brusque, et cela revient environ 16 fois. | `b_zoom63.png`, `b_zoom122.png` ; « flou » dans la sortie de détection (durée de chaque passage) |
| 149,3–151,8 | **moyen** | 1, 3, 4 | Geste non commenté : la liste « Type de variable » s'ouvre (≈ 149,97), puis on choisit « Nombre » (≈ 150,9). Ce sont deux clics à moins d'une seconde d'écart, dans un silence (149,29–151,77). La liste des 7 types reste ouverte environ 0,9 s, trop peu pour la lire. La voix n'explique pas pourquoi on passe de Texte à Nombre (seul le texte du chat le dit). | `var_150_5.png`, `b_146.png`, `silences.txt` |
| 103,64–106,68 | **moyen** | 3 (synchro) | La voix est en avance sur les gestes. « J'accepte » (103,64–104,72) est dit pendant que le curseur traverse encore l'écran, alors que le clic sur Accepter n'arrive que vers 106,2. « Et j'exécute » (105,86–106,68) tombe sur le clic Accepter, et le clic Exécuter n'arrive que vers 107,5 (nouvelle colonne à 107,6). L'écart est de 1,5 à 2,5 s. | `b_103.png`, `metriques.json` (changements à 106,23 et 107,57) |
| 209,87–210,27 | **moyen** (conformité) | 6 | Les 3,2 dernières secondes ne sont pas le clip commun image par image. Les 12 premières images (0,40 s) sont un fondu entre la carte « En résumé » et le clip : écart moyen de 8,6 à 1,2 niveaux de gris. Les 84 images suivantes sont identiques au clip (écart ≤ 0,01). | `cmp_fin2.py` (sortie : écart de 8,61 à 209,867 qui décroît jusqu'à 0,00 à 210,267), `logo_resume_sortie.png` |
| 2,13–2,50 | **moyen** (conformité) | 6 | La miniature n'est fixe que pendant 2,13 s (images 0 à 63). Un fondu vers la carte titre commence à l'image 64 et finit à l'image 75. La voix ne commence qu'à 3,03, donc l'impact est faible. | `cmp_fin.py` (écart avec l'image 0 : 0,0 jusqu'à 63, puis 0,9 → 14,3 de 64 à 75) |
| 151,82 ; 155,18 ; 145,60 | mineur | 3 (synchro) | Voix un peu en avance. « J'y saisis 2027 » environ 2 s avant la frappe (le curseur rejoint le champ entre 152,8 et 153,9). « J'exécute » environ 1,2 s avant le clic (chargement visible vers 157,0). « J'accepte » environ 0,9 s avant le clic (≈ 146,5). | `b_146.png`, `clic_145.png`, `metriques.json` |
| 42,90 | mineur | 3 | « Je tape arôbase… » commence pendant une image figée (40,10–44,07). Le « @Comm » et sa liste n'apparaissent qu'à 44,07, soit environ 1,2 s plus tard. | sortie « image figée 40,10–44,07 », planche `p2_1.png` |
| 33,6–36,2 | mineur | 1, 3 | Gestes non commentés après l'ouverture de l'éditeur. Le panneau « Référence des données » s'affiche, passe tout seul sur « Sample Database » (34,2), puis le curseur va fermer le panneau avec l'icône livre (arrêt d'environ 0,4 s, fermeture à 36,17). Il n'y a pas de voix entre 35,14 et 36,84. | `clic_34.png`, `b_31.png` |
| 73,1–73,45 | mineur | 1 | Arrêt d'environ 0,3 s seulement avant le clic « Accepter » (premier SQL). La voix « J'accepte » est synchrone. | `clic_73.png` |
| 45,6–46,1 ; 77,0–77,5 ; 92,1–92,6 ; 93,6–94,1 ; 158,8–159,3 | mineur | 1 | Courts trajets signalés TRAVERSÉE (330 à 460 px en 0,5 s), tous en vue zoomée (curseur agrandi environ 1,7 fois). Aucun ne finit sur un clic sans arrêt. | `curseur.log` |
| 63–69, 87–101, 141–145, 181–186 | mineur | 5 | En vue zoomée, le titre « Nouvelle question » est coupé à moitié par le bord haut. | `sql_genere.png`, `diff_variable.png`, `correction.png` |
| 122,5–130,3 | mineur | 2 | Pendant la lecture de l'explication zoomée, le curseur est posé sur le texte et cache des mots (« dans le catalogue »). La dernière partie (« Deux points à garder en tête : ») est coupée par le bas de l'écran et n'est jamais montrée. | `explication.png` |
| 171,9–176,0 | mineur | 2 | Pendant l'affichage de l'erreur, l'infobulle « Exécuter la requête (Ctrl + entrée) » reste ouverte environ 4 s (le curseur est arrêté sur le bouton). Elle ne masque pas le message d'erreur. | `erreur.png` |
| 0–2,13 | mineur | 5 | Miniature : la capture d'écran à droite montre le curseur posé sur le texte (« Doohicky »). Sa moitié gauche est vide. | `miniature.png` |

Aucun constat bloquant.

## Contrôles passés sans constat (avec la mesure)

- **Format** : H.264, yuv420p, 1920×1080, 30/1 i/s (6 392 images) ; AAC 48 000 Hz, 2 canaux. Les canaux ne sont pas strictement identiques : L−R atteint au plus −20,4 dB. (`ffprobe`)
- **Sonie** : intégrée **−16,2 LUFS**, LRA 6,9 LU (`ebur.log`).
- **Début** : silence de 0 à 3,03 s, la voix commence après la miniature (`silences.txt`).
- **Fin** : la parole se termine à 209,48 s, avant le début du fondu vers le clip (209,87 s). La piste est silencieuse ensuite (−91 dB), comme le clip commun. Les 84 dernières images sont identiques au clip (écart ≤ 0,01) ; le motif du logo animé est celui du clip (`logos.log` à 211,0–212,5).
- **Logos** : le motif officiel `..o../xooox/xxoxx/xoxox/xooox/..o..` se lit sur la miniature (`logo_miniature_zoom.png`), sur la carte « En résumé » fixe (192,0–209,5, `logo_resume_fixe.png`, `logos.log`), pendant son fondu d'entrée (191,3–192,6, `logo_resume_entree.png`) et pendant son fondu de sortie (209,3–210,3, `logo_resume_sortie.png`). Aucun faux logo n'a été vu.
- **Flash, page blanche, double image, raccord** : aucun saut de luminosité anormal. Les seuls sauts supérieurs à 3 sont des changements d'écran normaux : 33,57 (ouverture de l'éditeur), 62,7 (arrivée du SQL), 73,47 (acceptation), 164,3 (remplacement de la requête). Aucune différence entre images consécutives ne dépasse 12 (pas de coupe sèche). Le raccord entre les cartes d'intro et Metabase est un fondu propre (28,8–29,1, `b_raccord29.png`).
- **Images figées** : la plus longue dure 4,5 s (164,47–168,93), et la voix parle pendant ce temps. Les blancs de voix de plus de 5 s se limitent à 89,6–95,8 (6,2 s), et l'écran vit pendant ce blanc : frappe de « ajoute le panier moyen », envoi, puis « Arrêter la génération ».
- **Bulle d'URL du navigateur, administration** : le coin bas gauche ne change qu'aux changements d'écran et aux zooms (détection à 5 i/s). Aucun écran d'administration n'apparaît.
- **Lisibilité du contenu** : SQL généré visible environ 10,7 s (62,7–73,45, dont 6,2 s zoomé). Différences rouge/vert du panier moyen visibles environ 10 s (95,4–106,2). Explication visible 8 s zoomée (122,4–130,3), puis encore dans le chat. Différences de la variable visibles environ 6 s (≈ 140–146,5). Message d'erreur visible environ 8 s (171,9–180), dont 5,4 s zoomé. Correction visible environ 7 s (180,0–186,95). Tout est lisible en pleine résolution (`sql_genere.png`, `diff_panier.png`, `explication.png`, `diff_variable.png`, `erreur.png`, `correction.png`).
- **Menus** : menu « Nouveau » ouvert environ 1,6 s (31,9–33,5) ; liste « @Comm » environ 2,3 s (44,5–46,8). Arrêts avant clic d'environ 0,4 s ou plus pour Requête SQL (≈ 0,45 s), Commandes (0,7 s), Exécuter (0,6 s), Envoyer (≈ 0,5 s), Accepter de la variable (≈ 0,6 s), Accepter du panier (0,8 s).
- **Voix, mentions interdites** : la transcription intégrale (325 mots) ne contient ni « Merci », ni « version », ni YouTube, URL, Cloud, Pro ou Enterprise. Toutes les phrases sont complètes.
- **Exactitude** :
  - « Ctrl-Shift-I » correspond au texte de l'éditeur (« appuyez sur Ctrl + Shift + i pour faire générer du SQL ») et aux cartes.
  - « Ctrl-E » pour le chat correspond à l'infobulle « Discuter avec Metabot (Ctrl+E) » (`infobulle_chat.png`).
  - « Laissez Metabot le corriger » est bien le libellé du bouton.
  - « Nouveau, puis Requête SQL » correspond au menu.
  - « Quatre catégories » : 4 lignes. « Une colonne de plus » : la colonne Panier moyen apparaît. « en rouge ce qui part, en vert ce qui arrive » : c'est bien ce que montrent les différences.
  - « Metabot ajoute la jointure qui manquait » : INNER JOIN ajouté en vert. « Un champ apparaît au-dessus de la requête » : champ « Annee » à côté de Sample Database.
  - Les quatre lignes de la carte « En résumé » arrivent en même temps que la voix (193,0 / 198,0 / 202,5 / 207,5).
  - Aucune fonction inventée n'a été relevée.
- **Curseur** : aucun curseur fantôme ou en double, et aucun morceau d'interface ne glisse avec le curseur, sur les planches et les bandes examinées. Le curseur est trouvé sur 1 515 des 2 131 images analysées ; les autres sont des cartes, des fondus ou des zooms flous.

## Ce que je n'ai pas pu vérifier

- **Intonations et prononciation** : je n'ai pas écouté la voix. Ce contrôle repose sur la transcription Whisper, qui comprend tout sans faute de sens, et sur l'énergie du signal. « en verre » et « Reliser » sont des homophones de « en vert » et « Relisez », ce n'est pas une preuve de mauvaise prononciation. Une écoute humaine reste nécessaire pour juger le naturel.
- **Instants de clic** : ils sont estimés d'après le premier changement d'écran pendant l'arrêt du curseur, à ±0,1 s près. L'arrêt avant le clic « Laissez Metabot le corriger » (≈ 177,0 → après 177,6, pendant un dézoom) n'a pas pu être mesuré précisément.
- **Bulle d'URL en vue zoomée** : le coin bas gauche du navigateur est hors cadre quand l'image est zoomée, donc je n'ai pas pu y chercher la bulle.
