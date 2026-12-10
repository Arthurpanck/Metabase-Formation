# QA : vidéo 15 fusionnée (section « Types de filtres et regroupement temporel »)

Fichier contrôlé : `travail/rg15/v15_fusion.mp4` (417,15 s, 1920×1080, 30 i/s, H.264 yuv420p, AAC 48 kHz stéréo).
Instants = vidéo fusionnée (section = fusion − 233,5 s ; entre parenthèses : instant dans la section / `timing.json`).

Preuves (toutes dans `travail/rg15/qa/`) :
- `j_planche_233.5.png`, `j_planche_303.9.png`, `j_planche_306.1.png` : raccords à 30 i/s ; `coins_233.png` : cadre avant/après la coupe ;
- `p2/p_01…10.png` : toute la section à 2 i/s ; `p10/*.png` : passages de gestes à 10 et 30 i/s (`sauve`, `sauve_crop`, `trim`, `trim_crop`, `annee`, `infobulle`, `auto_crop`) ;
- `curseur10.log` / `curseur10.json` (10 i/s, toute la section) et `c30_*.json` (30 i/s : 11-15,6 s, 37-45,6 s, 46,5-51,2 s, 55,8-61,8 s) : `outils/analyse/vitesse_curseur.py` ;
- `mots_fusion.json` / `stt.log` : faster-whisper small, fr, mots horodatés, 220 → 330 s ; `glossaire.md` : `glossaire.py verifier … --ecran travail/rg15/ecran`.

## Bilan
Aucun écart **bloquant**. Les raccords, le volume, la terminologie et la synchronisation voix / menu sont bons. Les
défauts tiennent à **une même cause dans `scenes.js`** : l'ancre posée **après** l'attente du rendu (`anchor(T.x + 0.5/0.6)`
après `cartesPretes()`) comprime dans 0,5-0,6 s la pause avant le clic, le clic **et** le chargement. Résultat : arrêt
de 0,16 s avant « Sauvegarder » et « Année », squelettes gris visibles. S'y ajoutent trois trajets longs trop rapides et
deux manques pédagogiques (colonnes calculées, différence entre filtrer sur un trimestre et regrouper par trimestre).

## Majeur

### M1 : « Sauvegarder » : trajet trop rapide, pas d'arrêt avant le clic, 0,9 s de chargement visible (281,0 → 282,7 s ; 47,5 → 49,2)
- **Constat.** Le curseur part du toast (en bas à gauche) vers « Sauvegarder » (en haut à droite) : **1 004 px en 0,67 s,
  pointe ≈ 4 100 px/s** (`c30_46.5.json` : 47,33 → 48,00). Il arrive sur le bouton à 281,50, le bouton passe à
  « Enregistrement… » à 281,66 : **0,16 s d'arrêt**. Le curseur repart aussitôt (saut de 166 px en 0,1 s, 281,67-281,77).
  Ensuite on voit le squelette gris complet à 281,77-281,9 et les **deux cartes du bas vides** (titre et légende seuls)
  de 282,0 à 282,7 (`p10/sauve.png`, `p10/sauve_crop.png`).
- **Cause.** `clickAt(T.sauvegarder)` est suivi de `moveTo(1250,150,0.4)`, de l'attente, puis de `anchor(T.sauvegarder + 0.5)`.
  Tout ce temps réel (pause de 0,4 s, clic, déplacement, sauvegarde, rechargement) est donc comprimé dans 0,5 s. De plus,
  `cartesPretes()` ne voit pas les cartes encore vides : il ne teste que `loading-indicator`.
- **Correction** (`scenes.js`, `ajout()`) :
  1. `clickAt(T.sauvegarder, sv, { dur: 1.4 })`, soit ≥ 1 004/900 s ;
  2. juste après le clic, `anchor(T.sauvegarder + 0.47)` (la pause réelle de 0,4 s est gardée), puis attendre le rendu
     complet, puis `anchor(T.sauvegarder + 0.54)`. L'écart entre ancres doit rester ≥ 0,06 s : `config.json` n'a pas
     `ecart_ancres_min`, donc le défaut de 0,05 s s'applique (PIÈGES l. 128/166/876) ;
  3. renforcer `cartesPretes()` : chaque `[data-testid="dashcard"]` doit contenir un `svg text` (libellé d'axe) ou une
     valeur scalaire, et la page ne doit plus avoir d'élément `[class*="Skeleton"]` (PIÈGES l. 723) ;
  4. supprimer le saut `moveTo(1250,150,0.4)`, ou le faire **après** `anchor(+0.54)` avec `dur ≥ 0.6` et une ancre de fin.

### M2 : puce « Regroupement temporel » : traversée trop rapide (283,2 → 283,9 s ; 49,7 → 50,4)
- **Constat.** **870 px en 0,5 s, pointe ≈ 3 400 px/s** (`c30_46.5.json` : 49,73 → 50,23). Le curseur traverse tout
  l'en-tête de droite à gauche.
- **Correction.** `clickAt(T.puce1, puce(), { dur: 1.2 })` (le mouvement part alors à 49,0 : il faut que l'ancre de fin
  de M1 soit ≤ 48,9, ce qui est le cas avec `+0.54` = 48,52). Garder T.puce1 = 50,2 : la voix « Les regroupements sont
  prêts » commence à 50,38.

### M3 : « Trimestre » et « Année » : squelettes gris ; « Année » sans arrêt avant le clic (290,5-290,9 s et 293,6-294,4 s)
- **Constat.**
  - Trimestre : bon trajet (Année → Trimestre, arrêt 0,4 s), mais après le clic (290,56) on voit le squelette du
    graphique du haut, des barres grises en bas et un indicateur vide jusqu'à ≈ 290,85 (`p10/trim.png`, `p10/trim_crop.png`).
  - Année : **251 px en 0,27 s** (pointe 1 800 px/s, `c30_55.8.json` : 60,03 → 60,30), arrivée à 293,83 puis clic
    ≈ 294,0, soit **≈ 0,17 s d'arrêt**. Ensuite, squelettes et graphique du haut vide de 294,0 à 294,35 (`p10/annee.png`).
- **Cause.** Même cause qu'en M1 : `anchor(T.trimestre + 0.6)` et `anchor(T.annee + 0.6)` sont posées après `cartesPretes()`.
- **Correction.** Après chaque `clickAt` : `anchor(T + 0.47)`, `cartesPretes()` renforcé, `anchor(T + 0.54)`. Pour
  Année : `puce2` 59,2 → **58,9** et `clickAt(T.annee, option('Année'), { dur: 0.9 })`. Le clic reste à T.annee + 0,4 =
  60,66, dans le mot « année » de la voix (60,40-60,88 dans la section).

### M4 : déplacement de repos après « Année » : traversée qui fait clignoter une infobulle (294,6 → 295,2 s ; 61,1 → 61,7)
- **Constat.** `moveTo(1300, 520, 0.6)` : **1 000 px en 0,4 s, pointe ≈ 4 900 px/s**. Le curseur passe sur le graphique du
  haut : infobulle « 2026 … » et survol de la carte « $1,365.19 » pendant ≈ 0,1 s à 294,9-295,0 (`p10/annee.png`, images
  2949-2950).
- **Correction.** `moveTo(…, 1.2)` vers un point de repos **dans la marge droite, hors des cartes** (ou un trajet en deux
  temps : vers la droite au-dessus des cartes, puis vers le bas), et `defil` 61,5 → **61,9**. Le défilement finit alors à
  62,8 : le tableau croisé est à l'écran quand la voix dit « tableau croisé » (62,82).

### M5 : pédagogie : les colonnes calculées de l'ancienne 16 ont disparu
- **Constat.** L'ancienne 16 disait « il faudrait dupliquer chaque question, **ou ajouter des colonnes personnalisées** ».
  La consigne S7 (`maj_debutant/CONSIGNE.md`) demandait explicitement « sans se casser la tête avec des colonnes
  calculées supplémentaires ni dupliquer les questions ». La section ne garde que « inutile de dupliquer les questions ».
- **Correction.** Réplique 2 (t 5,7) : « Pour voir le trimestre ou l'année, inutile de dupliquer les questions ou
  d'ajouter des colonnes calculées : un type de filtre est fait pour ça. » Cela ajoute ≈ +1,3 s : dans `caler_T.py`,
  décaler `DEBUT` 3 → 14 de +1,3, régénérer **le seul clip 02**, puis relancer `caler_T.py` (timing.json) et la prise.

### M6 : pédagogie : « trimestre » désigne deux choses à 2 s d'écart (233,5 s)
- **Constat.** Juste avant la coupe, la 15 conclut : « Pour un rapport trimestriel, un filtre par trimestre est plus
  logique qu'un choix 7 derniers jours » (un **sélecteur de date** réglé sur des trimestres : on *choisit* T2 2027).
  La section enchaîne : « Pour voir le trimestre ou l'année… un type de filtre est fait pour ça » (un **regroupement** :
  on *change l'échelle*). Un débutant peut croire qu'on lui montre la même chose autrement, ou que le premier filtre ne
  suffisait pas. La distinction n'arrive qu'à 250 s (« Sélecteur de date garde une période ; Regroupement temporel change
  l'échelle des dates »).
- **Correction.** Annoncer la distinction dès la réplique 1 (t 0,5), par exemple : « Autre besoin : non plus choisir une
  période, mais changer d'échelle. Sur ce tableau de bord, toutes les cartes sont regroupées par mois. » (≈ +1,5 s ;
  « Prenons un autre tableau de bord » devient inutile, la coupe le montre). Recaler comme en M5. M5 et M6 se font en une
  seule passe : clips 01 et 02, `DEBUT` 2 → 14 décalé d'≈ +2,8 s.

## Mineur

- **m1 : infobulle du mois trop brève (236,3 → 237,3 s ; 2,8 → 3,8).** L'infobulle « août 2027 » (puis « septembre 2027 »)
  reste ≈ 1 s et disparaît avant « …regroupées par **mois** » (237,9-238,3). Le mois y est écrit en gris sur fond sombre
  (`f_236.6_crop.png`). Correction : dans `par_mois()`, `await at(T.survol_barre + 1.8)` avant `moveTo(1300,300,0.9)` :
  l'infobulle reste à l'écran jusqu'à ≈ 238,1.
- **m2 : crayon et premier type un peu vifs.** Crayon : 329 px en 0,5 s (245,3-245,8 ; `c30_11.json`) ; entonnoir →
  « Sélecteur de date » : 335 px en 0,5 s (250,0-250,5). C'est à la limite de la règle 7 (≥ 0,6 s). Correction :
  `dur 0.9 → 1.1` pour le crayon ; dans la boucle des types, `dur 0.9` pour le seul `t_date`. Les autres types sont à
  une ligne d'écart (≈ 30 px en 0,2-0,3 s) : ils sont lisibles.
- **m3 : « Sélecteur de date garde une période ».** « Garde » est ambigu pour un débutant. Proposition : « « Sélecteur de
  date » filtre une période ; « Regroupement temporel » change l'échelle des dates. » (même longueur ; clip 04).
- **m4 : conclusion.** « Une seule question par indicateur, quelle que soit la période » : après avoir opposé période et
  échelle, mieux vaut « …quelle que soit l'échelle de temps » (clip 14, à faire seulement si M6 est retenu).
- **m5 : place du tour des types.** Le spectateur a déjà ouvert ce menu à 1:30 (« Texte ou catégorie ») et à 3:00
  (« Sélecteur de date »). Pour le relier à ces passages, réplique 3 : « …et j'ouvre la liste complète des types de
  filtres. » À terme, ce tour aurait davantage sa place vers 1:33 (« Le type de filtre détermine les champs
  connectables… »), mais cela toucherait la partie déjà validée.
- **m6 : « tableau croisé ».** Le glossaire officiel dit « Tableau croisé dynamique » (titre de la vidéo 11). Ce n'est pas
  bloquant (`glossaire.md` : 0 bloquant, reformulation acceptée) ; à harmoniser si le clip 13 est régénéré pour une autre
  raison.
- **m7 : option non montrée.** Ni la section ni l'ancienne 16 ne parlent de « Valeur par défaut » ou de « Options de
  regroupement temporel », visibles dans le panneau (272,5-281 s). Ce n'est pas nécessaire ; une demi-phrase est possible
  si M5/M6 décalent déjà le calage.

## Contrôles conformes

- **Raccord à 233,5 s** : coupe franche dans un silence (la voix de la 15 finit à 232,86, « Prenons… » commence à 233,88).
  Fenêtre au même endroit, même taille, mêmes coins arrondis et ombre (`coins_233.png`). Fond : 1 niveau sur 255 d'écart
  (232,8/238,8/241,8 → 233,8/239,8/242,8), invisible. Son : silence numérique des deux côtés, aucun clic (saut
  d'échantillon nul).
- **Raccord à 303,9 s** : coupe franche dans un silence (la voix de la section finit à 302,48), « Revenons à notre tableau
  de bord » à 304,04 sur l'image figée de la 15 (Tableau de bord formidable, Catégorie et « Créé le: T2 2027 »), sans
  curseur. Elle est identique à l'image de la 15 à 233,5.
- **Raccord à 306,1 s** : aucune différence d'image (écart nul entre images). « On peut aussi régler la logique du filtre »
  tombe à 307,46, comme attendu (234,88 + 72,6). Silences entre répliques : 1,56 s et 1,78 s, naturels.
- **Volume** (loudnorm) : vidéo entière −16,3 LUFS ; 0-233,5 : −16,4 ; **section : −16,5** ; 306,1-fin : −16,1 ; vraie
  crête max −3,9 dBTP. Répliques isolées : section −13,9 à −15,9 LUFS, 15 voisine −14,3 à −16,7. La réplique
  « Revenons… » (−13,4) est au niveau des répliques de la 15 qui la suivent (−14,3 / −14,5). Même voix (Clémence,
  `eleven_v4`, `config.json`).
- **Synchronisation types / voix** (arrivée du curseur sur la ligne, mesurée → début du mot) : Sélecteur de date
  250,5 → 250,26 ; Regroupement temporel 252,8 → 253,06 ; Emplacement 256,6 → 256,68 ; Texte ou catégorie 259,6 → 259,82 ;
  Nombre 263,7 → 263,62 ; Booléen 265,4 → 265,62 ; ID 267,9 → 267,96. Partout ≤ 0,25 s, la ligne survolée est
  surlignée, le menu reste ouvert 249,0 → 272,0 et se lit en 1080p (`f_253.5.png`). Unités du menu : Jour 285,4 / 285,50,
  Semaine 286,2 / 286,18, Mois 287,0 / 286,96, Trimestre 287,7 / 287,62, Année 288,5 / 288,50.
- **Clics sur la voix** : « Trimestre » cliqué à 290,53, mot « trimestre » 290,38-291,08 ; « Année » cliqué
  ≈ 294,0, mot « année » 293,90-294,38 ; « Connexion automatique » : arrivée 278,26, clic ≈ 278,7, voix 277,92-279,28 ;
  « Je sauvegarde » 281,38, clic 281,66.
- **Autres gestes** (30 i/s) : « Regroupement temporel » dans le menu 184 px / 0,43 s, arrêt ≈ 0,35 s ; « Sélectionner… »
  477 px / 0,63 s ; « Created At: Mois » 66 px ; « Connexion automatique » 394 px / 0,57 s, arrêt ≥ 0,5 s. Les infobulles
  « Modifier le tableau de bord » et « Ajouter un filtre ou un paramètre » restent ≈ 0,5 s. Les toasts s'enchaînent
  proprement (279,0).
  Le « saut de 517 px à 0,1 s » du relevé à 10 i/s est un faux positif : l'écart entre images est nul de 0 à 0,4 s.
- **Transcription** (Whisper small) : les 15 répliques sont présentes, entières, dans l'ordre. « Boulet 1 » = « Booléen »
  et « idée » = « I.D. » : la prononciation est correcte ([bu.le.ɛ̃], [i.de]). « relit » = « relie » (homophone).
- **Contenu de l'ancienne 16** : présent, sauf les colonnes personnalisées (M5) et « ou semaine » (inutile).
- **Terminologie** : `glossaire.py verifier … --ecran` donne **0 bloquant** ; tous les libellés cités sont ceux de l'écran
  (Sélecteur de date, Regroupement temporel, Emplacement, Texte ou catégorie, Nombre, Booléen, ID, Connexion automatique,
  Jour/Semaine/Mois/Trimestre/Année).

## Note pour l'intégration
`videos_fr_entreprise/1-debutant/16 - Regroupement temporel…mp4` est toujours présent ; renumérotation, `PLAYLISTS.md`,
`playlists.json` et `README.md` restent à faire. La description YouTube de la 15 doit mentionner la nouvelle section
(types de filtres, regroupement temporel).
