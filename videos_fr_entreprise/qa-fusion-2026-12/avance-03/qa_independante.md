# QA indépendante : « Comprendre une requête SQL » (video.mp4, 6:53,8)

Méthode :
- planches à 1 i/s sur toute la durée ;
- tuiles à 7-30 i/s sur chaque passage douteux ;
- images pleine résolution pour lire les textes ;
- différences image à image sur toute la vidéo (coupes, zooms, flashs) ;
- suivi du curseur par corrélation de gabarit (10 i/s sur toute la vidéo, 30 i/s sur les passages rapides) ;
- transcription faster-whisper medium complète (`transcription.txt` / `.json`), puis nouvelle transcription des mots douteux, isolés ;
- ebur128 et ffprobe.

## Constats

| Instant | Gravité | Constat | Vérification |
|---|---|---|---|
| 2:25,7 – 2:26,0 | **moyen** | Le curseur se fige puis saute par paliers de 3 images : 142 px, puis 681 px, 435 px et 357 px. Il traverse ainsi ≈ 1 450 px (75 % de la largeur) en 0,3 s, de la ligne 1 de l'éditeur vers la droite. C'est le seul passage où le curseur n'est pas fluide. | Suivi du curseur à 30 i/s (pas de 0 0 681 0 0 435…) et tuile 145,6-146,1 s à 30 i/s. |
| 2:23,97 – 2:24,2 | **moyen** | Zoom avant très brusque, en 0,25 s, avec un fort flou de mouvement. On passe de la fenêtre entière à l'éditeur vide grossi. | Tuile 143,8-144,2 s à 30 i/s. |
| 4:55,43 – 4:55,6 | **moyen** | Même zoom brusque (0,2 s, image floue), 0,5 s seulement après l'apparition de l'éditeur. | Tuile 294,85-295,65 s. |
| 6:19,27 – 6:19,57 | **moyen** | Même zoom brusque (0,3 s). Les autres zooms durent 0,4 à 0,47 s, ce qui reste rapide : 0:29,0, 0:44,0, 3:48,4, 5:45,3, 6:09,7 et 6:30,1. | Durées tirées des différences image à image. Tuiles 28,95-29,45 s, 228,4-228,85 s et 369,6-370,1 s. |
| 6:04,1 – 6:05,2 | **moyen** | La voix dit « le bouton de mise en forme réindente tout » (6:01,2-6:05,5), mais ce bouton n'est jamais visible : la barre d'outils de l'éditeur est hors du cadre zoomé. Le curseur monte en haut à droite (1790,130), disparaît 1,2 s, et le code est reformaté à 6:04,9 sans clic visible. Le curseur réapparaît ailleurs, en (1826,444). | Suivi du curseur à 10 i/s. Tuiles 361,5-365,25 s et 363,95-365,35 s (moitié droite). |
| 6:10,9 | **moyen** | Raccord visible : on passe d'un coup de la requête CTE (« Nouvelle question ») à la question enregistrée « Dépenses par client », sans action à l'écran. Le curseur reste immobile. | Tuile 370,0-371,2 s. |
| 6:18,9 | **moyen** | Même raccord : on passe de « Dépenses par client » à une « Nouvelle question » vide. Le curseur saute en même temps, du titre (~300,200) au centre (~1270,470). | Tuile 377,6-379,5 s. |
| 5:45,3 – 5:45,7, puis 5:45,8 – 5:52,5 | **moyen** | Déplacement rapide du cadre zoomé vers le bas à droite (0,4 s). Le curseur disparaît pendant ce déplacement. Le plan qui suit montre le code coupé en plein mot (« nne FROM moyenne) », « mandes, depenses.depense »). Du tableau, il ne montre que la colonne « depense » : les noms, villes et commandes sont hors cadre. Il cible « Affichage de 752 lignes » pendant que la voix dit « 752 clients… ». On croit voir un cadrage raté. | Images pleine résolution à 347,5 s et 352,0 s, tuile 345,5-346,1 s. |
| 5:18,3 – 5:21,9 | mineur | Le zoom sur « Affichage de 1 746 lignes » montre une grande zone blanche : les lignes de résultat sont hors cadre, à gauche. Le nombre dit par la voix (« 1746 clients ») est bien lisible. | Image pleine résolution à 319,5 s. |
| 3:59,5 – 4:00,3 | **moyen** | La 3e étape « Les clients au-dessus » n'apparaît qu'à 3:59,5 (la voix dit « puis comparer » à 3:59,3). Elle n'est entièrement visible que ≈ 0,5 s avant que la diapositive soit coupée net, à 4:00,3. | Tuile 239,2-240,4 s (pas de 0,1 s). |
| 4:07,3 – 4:08,0 | **moyen** | La mention « ×2 Le même calcul écrit deux fois » apparaît 1,6 s après le début de la phrase correspondante (4:05,7). Elle n'est visible que 0,7 s avant la coupe. | Activité de pixels dans la zone de la mention, de 244 à 248 s. Tuile 247,8-248,9 s. |
| 4:00,3 ; 4:08,0 ; 4:17,7 ; 4:41,6 | mineur | Les changements de diapositive se font par coupe sèche vers le fond vide (aucun fondu de sortie), puis la nouvelle diapositive se construit. | Pics isolés de différence image à image (6 à 9) ; tuiles 240,0-241,4 s et 247,8-248,9 s. |
| 4:08,2 – 4:13,5 | mineur | Diapositive « CTE : une étape nommée » presque vide pendant ≈ 5 s (titre, puis « « Common Table Expression » » seul), alors que la voix parle. Le schéma WITH n'arrive qu'à 4:14. | Planche 4:00-4:19 et tuile 247,8-248,9 s. |
| 2:21,35 – 2:22,37 | mineur | Le menu « Nouveau » reste ouvert 1,0 s. Le curseur ne survole « Requête SQL » que ≈ 0,1 s avant le clic. L'éditeur s'ouvre (2:22,37) avant que la voix ait dit « Requête SQL » (≈ 2:22,6-2:23,7). | Tuile 140,6-142,5 s (pas de 0,15 s) et horodatage des mots. |
| 6:19,7 – 6:20,4 | mineur | Traversée rapide du curseur : ≈ 1 400 px en 0,7 s dans la vue zoomée. Quatre autres déplacements sont fluides mais rapides (≈ 1 000-1 100 px en 0,6 s) : 2:37,1, 3:26,3, 4:56,7 et 6:02,9. | Suivi du curseur à 10 et 30 i/s (accélération et décélération régulières, pas de saut). |
| 0:44,3 – 0:52,4 | mineur | La voix dit que « convertir cette question en SQL ouvre cette requête dans l'éditeur SQL ». Le lien est survolé (0:46-0:50), mais jamais cliqué : l'éditeur ouvert n'est pas montré. | Images pleine résolution à 46, 48, 50 et 56 s, puis planche jusqu'à la coupe de 0:59,5. |
| 6:24 | mineur | La voix dit « avec un dièse et son numéro ». On tape `{{#57}}`, mais le numéro 57 de « Dépenses par client » n'est visible nulle part avant. | Image pleine résolution à 385,5 s. |

## Points conformes
- **Technique** : 1920×1080, 30 i/s, H.264 High yuv420p, AAC LC 48 kHz stéréo. Sonie intégrée −16,4 LUFS (dans la tolérance de ± 1), true peak −4,3 dBFS, LRA 4,3 LU.
- **Logo** : le motif est correct (`..o..`/`xooox`/`xxoxx`/`xoxox`/`xooox`/`..o..`) sur la miniature (0:00,5), la carte de titre (0:08), l'en-tête Metabase (0:20, 2:20) et l'animation finale (6:53,7).
- **Image** :
  - aucune double image, aucun curseur double : les 4 candidats détectés (3:48,5, 6:09,7, 6:09,8 et 6:19,3) sont des zooms avec un seul curseur ;
  - aucun flash, aucune page blanche, aucun écran d'administration ;
  - aucune bulle d'URL en bas de fenêtre (vérifié pendant les survols de lien à 0:46-0:50, 2:20-2:22 et 6:16-6:18) ;
  - aucun saut de couleur.
- **Voix** :
  - aucun « Merci » ;
  - aucune mention de version, de YouTube, d'URL, de Cloud ou de Pro / Enterprise (recherche dans la transcription) ;
  - aucun blanc de plus de 5 s : le plus long fait 4,4 s (5:41,8-5:46,2), pendant la saisie à l'écran ;
  - les mots douteux de la transcription complète ont été retranscrits isolément : « Erreur » (3:12) et « Requête SQL » (2:22) sont bien dits en français ; « Close par close » se prononce comme « clause » ;
  - la voix est synchrone avec la saisie dans les deux démonstrations (SELECT, JOIN, WHERE, COUNT, SUM, GROUP BY, HAVING, ORDER BY, CTE).
- **Exactitude** :
  - les nombres dits correspondent à l'écran : 18 760 et 10 525 commandes, 4 groupes puis 3 catégories, 2 colonnes, 1 746 lignes, 865,19, 752 lignes. Le HAVING > 200 000 élimine bien Doohickey (177 373,92) et garde Gadget, Widget et Gizmo ;
  - l'erreur « column "chiffre_affaires" does not exist » correspond à l'explication sur l'alias dans WHERE ;
  - l'ordre d'écriture et l'ordre d'exécution des diapositives sont justes (FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT) ;
  - la sous-requête et la CTE montrées sont syntaxiquement et logiquement correctes ;
  - la règle « alias inconnu dans WHERE, connu dans ORDER BY » est juste.
- **Fin** :
  - la parole se termine à 6:50,2 ;
  - le fondu du résumé va de 6:50,6 à 6:51,0, puis le fond reste uni de 6:51,0 à 6:51,7 avant l'animation du logo ;
  - il ne reste ni carte « Merci d'avoir regardé ! » ni couleur parasite.
