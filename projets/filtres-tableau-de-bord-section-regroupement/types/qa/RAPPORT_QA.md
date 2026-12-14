# QA : « Filtres de tableau de bord Metabase - les 7 types, créer et relier » (version longue)

Vidéo contrôlée : `projets/filtres-tableau-de-bord-section-regroupement/types/Filtres de tableau de bord Metabase - les 7 types, créer et relier.mp4`
(513,27 s, 1920×1080, 30 i/s). Référence : `videos_fr_entreprise/1-debutant/19 - … créer, relier et configurer.mp4` (424,12 s).
Les instants sont ceux de la vidéo livrée.

## Repérage (mesuré)
| Partie | Vidéo livrée | Vidéo d'avant | Preuve |
|---|---|---|---|
| Miniature d'ouverture (remplacée) | 0 – 2,5 s (fondu jusqu'à 2,6 s) | 0 – 2,5 s | `img/ouverture_new.png` / `ouverture_old.png` |
| Avant, inchangé | 2,5 – 310,83 s | identique | écart d'image moyen ≤ 0,13/255 (96×54, chaque image) ; audio : différence −54 à −59 dB (bruit de réencodage), décalage 0 échantillon |
| **Partie nouvelle** : prise 4 types | **310,87 – ≈ 390,3 s** | (absente) | planches `planches/p2_*.png` |
| **Diapositive récapitulative** | **≈ 390,3 – 400,0 s** (fondus 0,4 s) | (absente) | `planches/p2_11.png`, `p2_12.png` |
| Après, inchangé (« Revenons à notre tableau de bord »… fin) | 400,03 – 513,27 s | 310,87 – 424,12 s (+ 89,167 s) | écart ≤ 0,10/255 dès 400,43 s (les 0,4 s avant = fondu depuis la diapositive) ; audio −54 à −69 dB de différence |

Rien n'est coupé de l'ancienne vidéo : 2,5 → 310,867 s et 310,867 → 424,121 s se retrouvent en entier. Fin de vidéo identique.

## Points conformes (vérifiés)
- **Ouverture** : nouvelle miniature « Les 7 types de filtres de tableau de bord » (Débutant, capture du menu des 7 types), 0-2,5 s, même fondu que l'ancienne ; aucune seconde carte de titre (pas de double habillage). Audio 0-2,5 s : silence dans les deux versions.
- **Raccord 1 (310,83 → 310,87 s)** : invisible. Image pleine résolution : écart max 25/255 sur 5 pixels (compression), même cadrage, même tableau de bord « Ventes au fil du temps » en vue Année, curseur au même point (1652, 548). `img/r1_310.833.png`, `img/r1_310.867.png`.
- **Raccord 2 (prise → diapositive → « Revenons »)** : fondus de 0,4 s, la voix « Revenons… » arrive à 400,36 s, après le fondu.
- **Démos réelles** des 4 types, chacune : ajouter (crayon, entonnoir, type), relier (« Sélectionner... », colonne, « Connexion automatique »), sauvegarder, choisir une valeur, effet sur les cartes :
  Emplacement/State/TX (256,520.85 → 19,642.96 ; $1,365.19 → $131.07, 327,5 s) ; Nombre « Supérieur ou égal à » 100 sur Total (144,826.64 ; $472.81, 348,7 s) ; Booléen « Active Subscription » sur « Comptes par offre », les autres cartes « Aucun champ valide » (2,378/31/86 → 445/9/10, 367,4 s) ; ID sur « User ID », 2298 → pastille « ID: Antoinette Mertz - 2298 », 446.64 / $3.74 / 2-11-8 commandes (386,4 s). Chaque effet reste lisible ≥ 2,4 s.
- **Gestes** (`vitesse_curseur.py`, 10 et 30 i/s, 40 clics relevés sur la vidéo) : arrêt avant clic 0,46 à 0,75 s (≥ 0,4 s partout), écart entre clics ≥ 1,09 s, aucune marque TRAVERSÉE / RAPIDE / ARRÊT / ENCHAÎNÉ. Exemple vérifié image par image : crayon, arrivée 312,47 s, clic 312,93 s (`img/crayon1_30.png`).
- **Rechargements** : « Sauvegarder » ×4, « Effacer » ×2, « Ajouter un filtre » Emplacement/Nombre/ID : passage direct à l'état final, sans squelette ni image blanche (planches 30 i/s `clics/*.png`). Recherche automatique d'« éclairs » (images transitoires) sur toute la partie : aucun en dehors de l'animation native du toast « Connexion automatique » (320,17 s).
- **Voix** : même voix (ElevenLabs `i21CEl4V2LyRfaESBSjO`, Clémence, `eleven_v4`, comme les projets parents). Transcription Whisper `medium` (`wh_section.json`), texte dans l'ordre et conforme à `script_fr.json` / `recap_fr.json` (« relis » = « relie », « Boulé 1 » = « Booléen » [bu.le.ɛ̃], « est ce que » = « et ce que » : homophones). Premiers mots reconnus (transcription réplique par réplique) : Voyons 0,92, Emplacement 0,82, Je 0,97, Nombre 0,86, Au 0,98, Avec 0,85, Vrai 0,62, Enfin 0,90, Son 0,98, En 0,99. Clips : attaque ≥ 10 ms avant la voix, fin à −58/−70 dB, aucun claquement (recherche des transitoires > 3 kHz : seulement des sifflantes dans les mots). Silences = zéro numérique comme dans le reste de la vidéo. Répliques jamais collées (écart ≥ 1,3 s).
- **Synchronisation voix / écran** (mot Whisper → clic) : « Emplacement » 315,72 / clic 315,90 ; « State » 317,60 / liste 317,38, clic 318,53 ; « TX » 326,08 / coche 326,38 ; « cartes » 327,48 / « Ajouter un filtre » 327,47 ; « Nombre » 333,70 / 334,05 ; « Supérieur ou égal à » 335,3-336,9 / 335,62-336,77 ; « 100 dollars » 347,56 / saisie ; « disparaissent » 349,62 / effet 348,7 ; « Booléen » 355,33 / 355,55 ; « Vrai » 366,13 / ouverture 366,14 ; « reste » 367,37 / effet 367,4 ; « ID » 376,69 / 376,42 ; « User ID » 378,1-378,5 / 378,89 ; « Son nom s'affiche » 387,03 / pastille 386,4.
- **Terminologie** : tous les libellés cités sont ceux de l'écran (PLAN.md, vus dans les images) : « Emplacement », « State », « TX », « Nombre », « Supérieur ou égal à », « Total », « Booléen », « Comptes par offre », « Vrai », « ID », « User ID ».
- **Exactitude** : chiffres et effets annoncés conformes à l'écran. « Les quatre autres types » : Texte ou catégorie, Sélecteur de date et Regroupement temporel sont bien démontrés avant.
- **Diapositive** : 7 lignes type → ce qu'il filtre → exemple, sans faute ; libellés de type = libellés du menu ; exemples vérifiés dans la vidéo : « Créé le : T2 2027 » (filtre « Créé le », « Trimestre et année », valeur T2 2027 vers 131-145 s), « Mois, Trimestre, Année » (section regroupement), State : TX, Total : au moins 100, Active Subscription : Vrai, User ID : 2298. Gros caractères (≥ 30 px), affichée ≈ 9,7 s (voix 4,1 s, puis 5,2 s de lecture). Style de la série (fond bleu #4F9CE2, panneau blanc, Lato, comme `types-de-colonnes`).
- **Volume global** : −16,4 LUFS (référence −16,3 LUFS).

## Constats

### 1. Partie nouvelle ≈ 1,5 LU moins forte que le reste : **à corriger**
- Instants : 311,2 – 395,2 s (les 10 répliques).
- Preuve (EBU R128, réplique par réplique) : nouvelles répliques −17,1 à −17,6 LUFS (R1 −17,4, R2 −17,4, R3 −17,5, R4 −17,6, R5 −17,5, R6 −17,2, R7 −17,1, R8 −17,2, R9 −17,3, R10 −17,4) ; partie nouvelle −17,4 LUFS ; répliques de l'ancienne vidéo : médiane −15,9 LUFS (74 répliques, −18,4 à −13,8). Juste avant : « Une seule question par indicateur… » −16,2 LUFS ; juste après : « Revenons… » −13,9 LUFS. Le reste de la vidéo : −16,4 (avant) / −16,0 (après).
- Correction : remonter les clips `travail/types/clips_utiles/01-10.wav` de +1,5 dB (cible ≈ −15,9 LUFS par réplique, comme la médiane de l'ancienne vidéo) et refaire le mixage de la partie 310,87-400,0 s ; crête max des clips −2,6 dBFS (clip 08), donc +1,5 dB reste sous 0 dBFS ; vérifier le vrai pic après coup.

### 2. Image de chargement sur « Comptes par offre » après « Ajouter un filtre » (Booléen) : **à corriger**
- Instant : 367,26 – 367,36 s (3 images de squelette gris en barres, puis 1 image de carte vide, avant le résultat 445/9/10 à 367,40 s).
- Preuve : `img/aj3_367.296.png` (barres grises dans la carte « Comptes par offre »), `clics/ajout3.png`. La demande dit : pas d'image de chargement. C'est le seul rechargement qui en montre une (les 9 autres passent directement à l'état final).
- Correction : au montage, remplacer les images 367,26-367,36 s (images 11 018 à 11 021 de la vidéo, soit l'équivalent dans `prise_lente.mp4`) par l'image du popover juste avant le clic (367,23 s), en gardant la durée, puis passer directement à 367,40 s. Ou bien, dans `scenes.js`, une ancre après le rendu de la carte (comme pour les 3 autres « Ajouter un filtre »).

### 3. Survol parasite du titre d'une carte après « Ajouter un filtre » (Booléen) : **mineur**
- Instant : 367,26 – 369,6 s.
- Preuve : `img/aj3_367.296.png`, `img/k_368.0.png` : le curseur s'arrête sur le titre de « Chiffre d'affaires par catégorie dans le temps » ; le titre passe en bleu (lien survolé) jusqu'à ≈ 367,83 s et le menu « … » de la carte reste affiché ≈ 2,4 s. Pour Emplacement et Nombre, le curseur se pose dans la bande du titre et seul le « … » apparaît (`img/hovers.png`), ce qui est discret.
- Correction : si l'on refait la prise, envoyer le curseur dans la marge droite (x ≈ 1 760) après ce clic, comme pour l'ID. Sinon, laisser.

### 4. Infobulles qui répètent le libellé de la cible : **mineur**
- Instants : « Sélectionner... » à 316,9-317,7 s, 339,5-340,1 s, 359,0-359,7 s, 377,5-378,1 s (elle cache en partie « Colonne à filtrer » et reste ≈ 0,3 s sur la liste ouverte) ; « Nombre » 346,5-347,1 s ; « Booléen » 365,6-366,1 s (et « Emplacement », « ID » de la même façon).
- Preuve : `img/tt_select1.png`, `img/tt_selects.png`, `img/tt_pastilles.png`. Ce ne sont pas des infobulles de chemin : elles apparaissent pendant l'arrêt de 0,4-0,6 s sur la cible, comme « Modifier le tableau de bord », « Ajouter un filtre ou un paramètre » et « Effacer », que le PLAN accepte déjà.
- Correction (facultative) : masquer les infobulles `Sélectionner...` et celles des pastilles par CSS dans `scenes.js` (comme celle de l'entonnoir), à la prochaine prise seulement.

### 5. Silences longs et démos plus longues que les 10-15 s demandées : **mineur**
- Instants (aucune voix) : 319,26-325,45 (6,2 s), **339,03-347,07 (8,0 s)**, 359,54-366,11 (6,6 s), 369,12-375,77 (6,7 s), 381,33-386,92 (5,6 s), 395,15-400,36 (5,2 s, diapositive fixe). Durée des démos : Emplacement ≈ 17 s, Nombre ≈ 21 s, Booléen ≈ 21 s, ID ≈ 18 s.
- Preuve : `silencedetect` (−45 dB, 0,25 s). Dans l'ancienne vidéo, les silences dépassent rarement 4,7 s (un seul de 10,9 s, à 326-337 s de l'ancienne). Pendant ces silences, les gestes sont lisibles et déjà expliqués plus tôt dans la vidéo (« Sélectionner... », « Connexion automatique », « Sauvegarder »). Le PLAN montre que chaque démo enchaîne 10-12 clics à ≥ 1,14 s chacun : 10-15 s n'est pas tenable avec les règles de lisibilité.
- Correction (facultative, sans crédit voix) : raccourcir le temps mort autour de « Sauvegarder » → pastille, surtout dans la démo Nombre (339-347 s, ralentis de 2,46 dans `ralentis.json` vers 23,7-24,6 s de la prise). Sinon, accepter.

### 6. La diapositive cite deux exemples qui ne sont montrés qu'après elle : **mineur**
- Instant : 390,3-400,0 s, ligne « Texte ou catégorie : Gizmo ; titre contenant « shoes » ».
- Preuve : avant la diapositive, la vidéo montre « Catégorie : Doohickey » puis « 2 sélections » (≈ 172-196 s) ; « shoes » (« Contient ») et Gizmo (valeur par défaut du filtre obligatoire) n'arrivent qu'après « Revenons à notre tableau de bord » (≈ 404 s et suivantes). Les autres exemples ont tous été vus avant.
- Correction (facultative) : « Doohickey ; titre contenant « shoes » » ou « Catégorie : Doohickey » (`recap.py`, ligne LIGNES[3]) ; sinon accepter : la diapositive annonce la suite.

### 7. Gestes un peu vifs sur quelques trajets : **mineur**
- Instants : 337,05-339,35 s (pointe 1 848 px/s), 345,85-346,55 s (659 px en 0,70 s, pointe 1 895 px/s : un peu sous la durée minimale de 0,73 s), 360,85-362,45 s (1 857), 380,55-382,05 s (1 976), 320,45-321,85 s (1 775).
- Preuve : `vitesse_qa10.log` (pointes mesurées sur 1/10 s, au-dessus de la règle des 1 600 px/s). Vitesses moyennes 380-940 px/s, aucune marque de l'outil, arrêt avant chaque clic ≥ 0,46 s : les gestes restent lisibles.
- Correction : aucune nécessaire ; à refaire (ralentis facteur ≈ 1,2) seulement si l'on remonte la prise.

### 8. Hors vidéo : **mineur**
- `script_fr.json` + `recap_fr.json` : 629 caractères en `len(texte)` (633 avec `texte_oral`) pour un budget annoncé de 620 « en len de texte comme en texte lu » ; 589 caractères envoyés à la synthèse (sans « »). Mettre la note `_doc` à jour.
- `fiche.json` : `duree_s` et `duree` sont `null` → 513,27 s, « 8:33 ».
- `PLAN.md`, tableau « Répliques » : textes d'une version antérieure (p. ex. R5 « Dès 100 dollars : presque tout est en 2027. ») ; la voix suit `script_fr.json`. Mettre le tableau à jour.

## Verdict
**Pas de bloquant.** Le reste de la vidéo est strictement inchangé, image et son (ouverture remplacée, fin identique). Les raccords sont invisibles, les 4 démos sont réelles, exactes et synchronisées avec la voix, la terminologie est celle de l'écran et la diapositive est juste et lisible.
**Deux corrections avant livraison** : (1) remonter la voix de la partie nouvelle de +1,5 dB (−17,4 → ≈ −15,9 LUFS par réplique, comme le reste) ; (2) supprimer les 4 images de chargement de « Comptes par offre » à 367,26-367,36 s. Les deux se font au montage seul, sans nouvelle prise ni crédit voix. Les constats 3 à 8 sont facultatifs.

Fichiers de preuve : `travail/types/qa/` (`planches/`, `clics/`, `img/`, `wh_section.json`, `vitesse_qa10.log`, `suivi_qa10.json`).
