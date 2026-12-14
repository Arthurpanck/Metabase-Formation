# QA : Intermédiaire 05 « Comprendre ce qu'est une jointure », section « retirer les colonnes inutiles »

Fichier contrôlé : `travail/col/apres2.mp4` (375,033 s, 11 251 images). Référence : `travail/col/avant.mp4` (337,6 s).
Section : `travail/col/section2.mp4`, insérée à l'image 9463 ; elle occupe 315,433-352,866 s dans apres2.
Projet : `projets/from-xlookup-to-database-joins/colonnes/`. Tous les instants ci-dessous sont ceux de **apres2.mp4**.
QA en lecture seule : aucun fichier du dépôt n'a été modifié et aucune voix n'a été générée.

## Verdict : **livrable**, avec 5 réserves mineures

Il n'y a aucun écart bloquant et aucun écart majeur. Les raccords sont invisibles et inaudibles. Les parties communes
sont identiques à la vidéo livrée. Chaque geste tombe sur le mot qui le décrit, et la règle 7 est respectée : tous les
trajets durent 0,6 s ou plus, il y a 0,43 s ou plus d'arrêt avant chaque clic, et 1,69 s ou plus entre deux clics. Le
texte entendu est complet. Le niveau sonore est de −16,3 LUFS sur la section et de −16,4 LUFS sur l'ensemble. La
section répond à la demande, ce qu'elle affirme est juste, et elle s'enchaîne bien avec la suite de la vidéo.

## 1. Format et raccords

| Contrôle | Résultat | Preuve |
|---|---|---|
| Format | 1920×1080, 30 i/s, H.264 High yuv420p, SAR 1:1. AAC LC 48 kHz stéréo. Vidéo et audio de même durée : 375,033 s. | ffprobe |
| Début [0, 9463) identique à avant.mp4 | PSNR minimal 48,1 dB, moyen 68 dB, sur les 9 463 images (seule différence : le réencodage). La miniature d'ouverture est comprise. | `psnr_debut.log` |
| Fin : apres2 [10586, fin) contre avant [9463, fin) | PSNR minimal 58,2 dB sur 665 images (motion design RECHERCHEX, récapitulatif, carte de fin et logo). Alignement exact : à ±16 échantillons de décalage, l'écart audio remonte de −51 à −22 dB. | `psnr_fin.log`, `audio_mesures.txt` |
| Section dans apres2 contre section2.mp4 | PSNR minimal 53 dB, moyen 59 dB. Les 2 images ajoutées en fin (tpad, pour couvrir la voix de 37,43 s) sont des copies de la dernière image et ne se voient pas. | `psnr_section.log` |
| Raccord 1 (315,433 s) | Pas de saut. L'écart entre deux images voisines vaut 0,09 sur 255, avec 25 px qui changent. On retrouve le même tableau de 13 lignes et 7 colonnes, le même zoom ×1,5 et le curseur au même endroit. | `raccord1_315.4.png` |
| Raccord 2 (352,866 s) | Coupe franche du tableau à 5 colonnes, zoomé, vers le motion design (fond gris, puis le tableau Excel apparaît en fondu). C'est la même coupe que dans l'original. Aucune image parasite. | `raccord2_352.9.png`, `raccord_avant_9462.png` |
| Images parasites dans la section | Aucune image isolée : les plus grands écarts entre images voisines sont dus aux zooms (316,4 s, 330,7 s, 342,6 s), à l'ouverture de l'éditeur (326,93 s) et à l'affichage du résultat (344,93 s). | `diff_section.txt` |

## 2. La section, image par image

Planches à 2 i/s dans `planche/p0.png` à `p6.png`. Gros plans à 30 i/s : `clic_donnees_339.3.png`,
`clic_visualiser_344.7.png`, `zoom2_330.9-341.4.png`, `zoom3_348.3.png` et `dezoom_316.png`. Les instants de chaque mot
ont été relevés avec Whisper medium (`mots_section.txt`).

| Instant | Voix (mot repère) | Image |
|---|---|---|
| 315,43-316,93 | — | Départ identique à la fin de la démonstration précédente, puis dézoom en douceur de 316,13 à 316,93 s. |
| 318,7-321,3 | « toutes les colonnes de la table jointe » (320,0) | Le curseur arrive à 319,97 s sur « Produits → ID produit », ligne 1, en vue complète. On voit les 7 colonnes. |
| 323,0-323,9 | « s'allonge vers la droite » | Le curseur glisse jusqu'à « Produits → Prix » (29,46) entre 322,8 et 323,6 s. |
| 326,24-326,48 | « Dans l'éditeur » | Clic sur « Éditeur » à 326,54 s, l'éditeur s'ouvre à 326,93 s. |
| 327,5-329,5 | « la flèche à côté de « Produits » liste ses colonnes » | Trajet jusqu'à la flèche, avec l'infobulle « Choisir des colonnes ». Clic à 329,98 s, sur « colonnes ». |
| 330,3-331,1 | « La case « Tout sélectionner » » | La liste s'ouvre (Tout sélectionner / ID produit / Nom / Prix) et le zoom ×1,5 se fait. La liste est bien cadrée. |
| 332,44 | « décoche » | Clic à 332,40 s, et tout est décoché à 332,9 s. |
| 334,70 / 335,68 | « Nom » / « Prix » | Clics à 334,78 et 336,47 s. La case « Tout sélectionner » passe à l'état partiel. |
| 337,6-339,6 | « Même sélecteur pour « Commandes », dans le bloc « Données » » | Trajet jusqu'à la flèche de « Commandes », sous le libellé « Données » visible, avec l'infobulle « Choisir des colonnes ». Clic à 339,34 s. En un seul clic, la liste « Produits » se ferme et celle de « Commandes » s'ouvre (339,83 s) : il n'y a pas eu de second clic. |
| 340,26-341,12 | « l'« ID produit » a servi » | Clic à 341,20 s : « ID produit » est décoché, « ID commande » et « Quantité » restent cochés. |
| 342,2-343,0 | « Inutile de l'afficher » | Dézoom. La liste reste ouverte et lisible. |
| 344,82 | « Visualiser » | Clic à 344,72 s : la liste se ferme et la requête part en un seul clic. Pendant 0,5 s, l'ancien tableau à 7 colonnes apparaît en grisé sous « On fait de la science… » (comportement normal de Metabase), puis le tableau à 5 colonnes s'affiche à 345,5 s. |
| 346,24-347,34 | « cinq colonnes au lieu de sept » | Zoom de 346,36 à 347,16 s, et le curseur balaie ID commande → Total → Prix de 346,9 à 348,1 s. En-têtes : ID commande, Quantité, Total, Produits → Nom, Produits → Prix. Il y a toujours 13 lignes, et les produits 1, 3 et 10 sont toujours là sans commande : le résultat reste cohérent avec la jointure externe droite. |
| 348,7-351,2 | « Et une colonne retirée revient en la recochant » | Image fixe (voir m2). |

- Tous les libellés que la voix prononce sont lisibles à l'écran : « Éditeur », « Produits », « Tout sélectionner »,
  « Nom », « Prix », « Commandes », « Données », « ID produit » et « Visualiser ».
- Les zooms ne coupent rien d'utile. Pendant le zoom 2, on voit les blocs « Données » et « Joindre des données », la
  condition de jointure et les deux listes en entier. Pendant le zoom 3, on voit les 5 en-têtes et les 13 lignes.
- L'état de l'écran est cohérent avec ce qui précède (même question, même zoom, même curseur).
- Aucune fonction montrée n'est inexistante : il s'agit des sélecteurs de colonnes réels de l'éditeur de Metabase
  0.65.6.1.

## 3. Règle 7 (`vitesse_curseur.py` à 30 i/s, résultats dans `vitesse_qa.json`)

| Clic | Arrêt avant le clic | Écart avec le clic précédent |
|---|---|---|
| Éditeur 326,54 | 0,57 s | — |
| Flèche « Produits » 329,98 | 0,78 s | 3,44 s |
| Tout sélectionner 332,40 | 0,60 s | 2,42 s |
| Nom 334,78 | 0,51 s | 2,38 s |
| Prix 336,47 | 0,60 s | 1,69 s |
| Flèche « Commandes » 339,34 | 0,61 s | 2,87 s |
| ID produit 341,20 | 0,43 s | 1,86 s |
| Visualiser 344,72 | 0,62 s | 3,52 s |

- Aucun passage n'est marqué TRAVERSÉE, RAPIDE, ARRÊT ou ENCHAÎNÉ. Tous les trajets durent 0,6 s ou plus, et chaque
  clic est décrit par la voix.
- Temps de lecture des listes : la liste « Produits » reste ouverte environ 9 s (330,3 → 339,8 s), celle de
  « Commandes » environ 5 s (339,8 → 344,8 s).
- Réserve m1 ci-dessous : plusieurs trajets dépassent 700 px/s de moyenne.

## 4. Son

- **Transcription** (Whisper medium, 75-375 s, texte complet dans `whisper_medium_75-375.txt`). Les 4 répliques sont
  entières, dans l'ordre, et aucun mot n'est coupé. Les seules différences avec le script sont des homophones, qui ne
  comptent pas comme erreurs : « Tout sélectionné », « Non », « Donner », « idée produit », « pour commande » (le s
  final ne se prononce pas). La suite, de « Au fond, RECHERCHEX… » à « …Google Sheets », est intacte, et l'ancienne fin
  est seulement décalée de 37,43 s.
- **Niveaux** (EBU R128, `lufs.txt`) :

  | Passage | Niveau intégré | Crête |
  |---|---|---|
  | Ensemble | −16,4 LUFS | −2,2 dBFS |
  | Section | −16,3 LUFS | −4,4 dBFS |
  | Avant la section | −16,4 LUFS | — |
  | Après la section | −16,2 LUFS | — |

  La valeur d'ensemble est la même qu'avant l'insertion (−16,4 LUFS). Les deux canaux sont équilibrés.
- **Raccords** : les deux jonctions tombent en plein silence numérique (échantillons à 0, saut maximal 0), donc il n'y
  a ni clic ni coupure.
- **Silences** : 1,36 s avant la section (314,69 → 316,05 s) et 1,47 s après (351,77 → 353,24 s). Les autres pauses de
  la fin de vidéo durent 1,43 et 1,44 s : le rythme est donc le même. Il n'y a aucun blanc anormal.

## 5. Pédagogie

- **La section répond à la demande.** Elle dit pourquoi retirer des colonnes : la jointure les ajoute toutes et le
  tableau s'allonge vers la droite. Elle montre comment le faire dans l'éditeur visuel, avec les deux sélecteurs (celui
  de la table jointe et celui de la table de départ). Elle montre aussi le résultat, plus étroit (5 colonnes au lieu de
  7), et dit que ce retrait se défait facilement.
- **Ce qu'elle affirme est juste et se vérifie à l'écran.**
  - La jointure ajoute toutes les colonnes de la table jointe : c'est le réglage par défaut, et on voit les 3 colonnes
    « Produits → … ».
  - Le résultat est réellement plus étroit : on retire « ID produit » des deux côtés.
  - La jointure fonctionne toujours sans afficher « ID produit » : la condition reste affichée dans l'éditeur, et on a
    toujours 13 lignes.
  - « Total » reste juste, puisque « Prix » est gardé.
- **Elle s'enchaîne bien.** « Dernier conseil, pour tous les types » suit naturellement la démonstration des types de
  jointure, et « Au fond, RECHERCHEX se comporte comme une jointure externe gauche » reste une conclusion logique. Rien
  dans la suite ne renvoie à l'ancien tableau à 7 colonnes.
- **Le ton est celui d'une formation en entreprise** : pas de mention de version, pas d'URL.

## Écarts

### Bloquants
Aucun.

### Majeurs
Aucun.

### Mineurs

**m1. Plusieurs trajets du curseur dépassent 700 px/s de moyenne.**
- Instants : 319,0-320,0 s (713 px/s) ; 325,2-326,0 s (779 px/s) ; 327,6-329,3 s, de « Éditeur » à la flèche
  « Produits » (812 px/s, pointe à 1 460 px/s) ; 337,8-338,6 s, vers la flèche « Commandes » (823 px/s) ; 343,6-344,1 s
  (732 px/s) ; 345,7-346,4 s (715 px/s) ; 346,9-348,1 s (761 px/s).
- Constat : scenes.js vise 500 px/s (`VMAX`). La vitesse mesurée sur la partie en mouvement est 1,4 à 1,6 fois plus
  élevée, parce que l'accélération et la décélération concentrent le déplacement au milieu du trajet. Aucun trajet
  n'atteint le seuil RAPIDE (1 000 px/s), et tous durent 0,6 s ou plus. La QA de la section « types de jointure »
  (QA_passe2 r2) avait accepté ce même défaut en mineur.
- Preuve : `vitesse_qa.json`.
- Correction proposée (facultative) : lors d'une prochaine prise, régler `VMAX` sur environ 330 px CSS/s, ou appliquer
  `dur × 1,4` aux deux grands trajets (327,6 et 337,8 s). Le temps ne manque pas : la flèche « Produits » est cliquée
  0,46 s après le mot « colonnes ».

**m2. La dernière phrase n'est pas illustrée.**
- Instant : 348,7-351,2 s, « Et une colonne retirée revient en la recochant ».
- Constat : l'image reste fixe sur le tableau à 5 colonnes, curseur immobile, pendant 4,5 s (348,3 → 352,87 s).
- Preuve : `planche/p5.png` et `p6.png`.
- Correction proposée (facultative) : garder tel quel (l'affirmation est vraie et évidente), ou rouvrir brièvement le
  sélecteur en fin de prise. Cette seconde option demande une nouvelle prise ; la voix ne change pas.

**m3. L'effet « table à rallonge » reste modeste.**
- Instants : 316-324 s et 346-348 s.
- Constat : avec ces tables de démonstration, on passe de 7 à 5 colonnes, et la table jointe n'a que 3 colonnes. Le
  tableau de 7 colonnes n'occupe qu'un tiers de la largeur de l'écran en vue complète, donc on ne voit pas vraiment une
  table « à rallonge ». La démonstration reste juste et claire, mais elle convainc moins qu'un cas réel, où une table
  jointe compte souvent des dizaines de colonnes.
- Preuve : `planche/p0.png` et `p1.png`.
- Correction proposée (facultative, coûte une génération ElevenLabs) : ajouter à c01 quelques mots comme « …et sur une
  vraie base, ce sont souvent des dizaines de colonnes ». Sinon, garder tel quel.

**m4. La main cache en partie les libellés qu'on clique.**
- Instants : 332,1-332,9 s (« Tout sé|lectionner »), 336,6-337,8 s (« Prix ») et 341,0-342,2 s (« ID p|roduit »).
- Constat : le clic vise le centre de l'option, donc la main recouvre le milieu du mot. Chaque libellé était pourtant
  dégagé au moment où la voix le prononce, et il reste lisible.
- Preuve : `zoom2_330.9-341.4.png`.
- Correction proposée (facultative) : dans `cliquer()`, viser la case à cocher, à gauche de l'option, plutôt que son
  centre.

**m5. Les documents de la playlist ne sont pas à jour.** Cet écart ne concerne pas la vidéo elle-même.
- Constat : `videos_fr_entreprise/playlists.json` (lignes 741-742) indique encore `duree_s` 337,6 et « 5:38 », au lieu
  de 375,03 et « 6:15 ». `PLAYLISTS.md` (ligne 69 pour la durée, ligne 709 pour la description) n'a pas la nouvelle
  description, qui figure déjà dans playlists.json. `README.md` (ligne 91) dit « 3:30 → 5:38 ». Les durées totales de
  la playlist Intermédiaire sont aussi à recalculer.
- Correction proposée : à faire à l'intégration, en même temps que le remplacement de
  `videos_fr_entreprise/2-intermediaire/05 - …mp4`, qui est encore la version d'avant (même taille qu'avant.mp4).
