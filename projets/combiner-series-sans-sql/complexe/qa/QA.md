# QA indépendante : « Graphique complexe dans Metabase : au-delà du graphique combiné »

Fichier contrôlé : `projets/combiner-series-sans-sql/complexe/Graphique complexe dans Metabase - au-delà du graphique combiné.mp4`
(275,27 s, 1080p30, AAC 48 kHz). Les instants sont donnés **dans la vidéo habillée** (H). La miniature occupe 0–2,5 s.

Correspondance H ↔ version non habillée d'origine (nh, temps de `script_fr.json`), déduite de `montage.json` et contrôlée
avec Whisper (réplique 5 attendue à 60,50, entendue à 60,66 ; réplique 9 attendue à 75,90, entendue à 75,92) :
ouverture 2,50–44,86 · tableau de bord (tdb) nh = H − 46,26 · éditeur nh = H − 37,95 · suite nh = H − 32,35 · suite2 nh = H − 31,55.

## Verdict : À CORRIGER

Un défaut bloquant (un bout de phrase de l'ancienne voix reste audible à une coupe), une erreur factuelle à l'écran, et une
vidéo livrée qui ne correspond plus à sa source (`anim.html` a été modifié après le rendu). Les corrections sont simples
et ne demandent ni nouvelle prise ni nouvelle voix.

---

## BLOQUANT

### B1. 56,7–57,6 s : fragment « J'aimerais les… » collé à « Ouvrons cette question… »
- **Constat** : la coupe tdb → éditeur garde le début de la réplique 3 retirée. Whisper (medium, fr) sur la vidéo finale :
  `56.72 J' · 57.06 'aimerais · 57.40 les... · 57.56 Ouvrons cette question pour voir le blocage de près.`
  Le segment `tdb` se termine à nh 11,3 alors que la réplique 3 commence à nh 10,7 (`script_fr.json`) ; la fin de
  « …toutes catégories confondues » est à nh 10,46. La réplique nouvelle n4 commence à 57,46 s, pendant le fondu de 0,3 s
  qui joue encore « les » : les deux voix se **chevauchent** d'environ 0,1 s, sans aucune pause (sonie 0,215 RMS juste
  avant 57,26 s).
- **Correction** : dans `construire.py`, terminer `tdb` à `NH + 10.6` (au lieu de `NH + 11.3`), relancer `construire.py`
  et le montage. Vérifier à l'oreille et par Whisper qu'on entend « …confondues. » → pause → « Ouvrons… ».

## À CORRIGER

### C1. 13,9–14,9 s : renvoi faux et illisible « Vu dans « Personnaliser un graphique » (Débutant, n° 12) »
- **Constat** : « Personnaliser un graphique Metabase : formats, séries, axes, couleurs » est le **n° 11** de la playlist
  Débutant (`videos_fr_entreprise/PLAYLISTS.md`, lignes 41, 306, 344) ; le n° 12 est « Tableaux et graphiques lisibles… ».
  Le texte n'est en outre pleinement visible que ≈ 0,7 s (apparition à 13,9 s, disparition à 14,8 s, images `rap_00.jpg` et
  `rap_01.jpg`) : deux lignes de 22 px en gris, impossibles à lire en si peu de temps.
- **Constat lié** : `complexe/anim/anim.html` (modifié à 19:52) affiche déjà « (playlist Débutant) », mais `ouverture.mp4`
  (19:27) et la vidéo livrée (19:46) ont été rendus **avant**. La vidéo livrée ne correspond donc plus à sa source.
- **Correction** : écrire « (Débutant, n° 11) » ou garder « (playlist Débutant) », laisser le texte affiché ≥ 2,5 s
  (par exemple de `o2_reglage` jusqu'à la fin de o3, en bas à droite, sans gêner le panneau 2), puis refaire le rendu de
  `ouverture.mp4`, le montage et l'habillage.

### C2. Miniature : ce n'est pas une nouvelle miniature
- **Constat** : `complexe/miniature.png` reprend l'ancienne `miniature.png` à l'identique, seul le titre change. Écart de
  pixels sur la moitié droite : au plus 9/255, ce qui n'est que de la compression. La capture montre le graphique final
  (barres empilées + courbe), mais rien n'y oppose « combiné » et « complexe », alors que c'était le but de la demande.
  Ses couleurs (jaune, vert, rouge, indigo) ne sont pas non plus celles de l'ouverture (vert, jaune, violet, orange).
- **Correction** : composer la miniature à partir des images de l'animation, par exemple les deux panneaux côte à côte de
  23,8 s (combiné « Même découpage » à gauche, complexe « Deux découpages » à droite), avec le titre actuel. Le titre de la
  miniature est déjà bon.

### C3. 57,26–57,56 s : saut de curseur à la coupe tdb → éditeur
- **Constat** : avant la coupe, le curseur est sur le titre « Clients par mois » ; après, il est au milieu du graphique de
  droite, environ 400 px plus bas (images 10 i/s `c1_00.jpg`, 57,2 → 57,4 s). Le fondu de 0,3 s laisse voir les deux
  curseurs en même temps.
- **Correction** : avec la correction B1 (fin à nh 10,6, curseur toujours sur le titre), porter le fondu à 0,5 s ou
  reprendre l'éditeur un peu plus tôt (nh ≈ 12,5, quand le curseur quitte le titre) en coupant le son jusqu'à n4.

## MINEUR

- **M1. 85,8–88,0 s, redite de l'ouverture** : « Voici deux façons de s'en passer. » répète o6 (« Voici deux méthodes
  sans SQL »). L'image est fixe de 84 à 87,9 s, et le passage au tableau de bord se fait à 88,0 s (`redite_00.jpg`).
  Correction : couper nh ≈ 53,4–55,6 pour enchaîner « …une fausse catégorie. » → « Première façon… ».
- **M2. 72,1–74,5 s** : « Mais le regroupement vaut pour toutes les métriques. » redit o4. C'est acceptable, parce que
  l'image le montre dans l'éditeur. La phrase est coupée sur une intonation de deux-points (gel de 0,4 s) : à écouter, et
  si elle reste en suspens, couper juste avant « Mais » plutôt.
- **M3. 28–35 s, cohérence interne de l'animation** : (a) la légende du graphique de gauche montre toujours « - - Clients »
  en tirets alors que quatre courbes pleines par catégorie sont tracées ; (b) la pastille « Deux découpages » reste
  affichée alors que les deux lignes de « Découpage » montrent désormais le même découpage (« par mois » + « par
  catégorie ») ; (c) dans « Clients de décembre 2026 », l'empilement 114/109/92/90 met l'orange (Widget) en haut, alors
  qu'il est en bas dans le graphique principal. Correction : légende « Clients par catégorie », pastille « Clients
  comptés par catégorie », même ordre d'empilement.
- **M4. 26–35 s, titre du panneau « Une question, une étape « Résumer » »** : c'est inexact, car Metabase permet de
  résumer à nouveau dans une seconde étape (doc summarizing-and-grouping : « you can then summarize _again_ »). La voix
  est juste (dans une étape, toutes les métriques partagent le regroupement). Correction : « Une étape « Résumer » : un seul
  regroupement ».
- **M5. Couleurs de catégories** : l'ouverture (#88BF4D, #F9D45C, #A989C5, #F2A86F) reprend la carte du tableau de bord
  et le résultat SumIf, mais le résultat de la méthode 1 (vers 150 s, et la miniature) est en jaune, vert, rouge et indigo.
  Cela vient de la réattribution des couleurs par Metabase, déjà connue (README). On peut l'accepter, ou le signaler d'une
  phrase.
- **M6. Durée de l'ouverture** : 42,4 s (2,5 → 44,86), soit un peu plus que la cible ≈ 20-40 s. La démonstration commence
  à 44,9 s. On peut l'accepter. Pour gagner 2 s : réduire les écarts entre répliques (0,5–0,65 s) et la marge de fin (0,9 s).
- **M7. Voix o4** : le texte dit « toutes **ses** métriques », la voix dit « toutes **les** métriques » (Whisper sur le clip
  et sur la vidéo finale). Le sens est le même, et cela donne même la même formulation que la réplique 7. Mettre à jour
  `script_nouveau.json` / les sous-titres.
- **M8. 44,4–44,9 s** : le fondu ouverture → tableau de bord superpose deux graphiques empilés chargés pendant 0,5 s
  (`c0_00.jpg`). C'est lisible, et « Voyons-le dans Metabase. » fait la transition à l'oral. Un fondu par le fond clair
  serait plus net.
- **M9. 9–14 s** : dans le graphique combiné, les points de la courbe « Commandes » tombent presque sur le haut des barres,
  et dans deux bleus voisins (CA 24 730 / 418 commandes : c'est exact, la proportion est réelle). Pour montrer deux séries
  distinctes, une courbe d'une autre teinte ou décalée serait plus parlante.

---

## Vérifié et correct

- **Titre** : « Graphique complexe dans Metabase : au-delà du graphique combiné » = **63 caractères** (Python), mot-clé
  au début, « Metabase » présent. Le nom de fichier remplace « : » par « - ». La miniature et la pastille « Intermédiaire »
  sont cohérentes.
- **Contenu de l'ouverture conforme à la demande** : graphique combiné (CA en barres + commandes en courbe sur l'axe droit,
  « Même découpage », « Un réglage d'affichage ») → graphique complexe (empilé par catégorie + courbe en tirets des clients
  distincts, « par catégorie » / « Deux découpages ») → les deux raisons du blocage (même regroupement pour toutes les
  métriques, avec les pastilles mises en évidence ; 405 ≠ 360, « Un client, deux catégories : compté deux fois ») → les deux
  méthodes (« Visualiser autrement » puis « Ajouter plus de données » ; SumIf, une métrique par catégorie, « Sans SQL »).
- **Style** : fond clair, Lato (déclarée dans `anim.html`), bleu #509EE3, panneaux blancs ombrés, vrais graphiques animés.
  Aucun chevauchement de texte ni élément coupé en régime établi (images 2 i/s `ouv_00…07.jpg` + images pleine
  résolution `hr/`). Aucune faute d'orthographe relevée.
- **Synchronisation animation / voix** (instants des mots tirés de `timeline.json` + 2,5 s, comparés aux images) : « découpés »
  6,76 → pastilles 7,0 ; « réglage » 13,24 → pastille 13,5 ; « réparti » 18,74 → « par catégorie » 19,0 ; « globale » 21,9
  → courbe 21,5–22 ; « regroupement » 27,6 → mise en évidence 28,0 ; « deux fois » 34,7 → « compté deux fois » 35,0 ;
  « réunir » 38,7 → carte 1 à 38,5 ; « SumIf » 41,8 → carte 2 à 41,5.
- **Chiffres contre `donnees_2026.json`** : CA de décembre 24 730 (haut de barre ≈ 24 700) ; 418 commandes ; 360 clients
  distincts ; clients par catégorie en décembre 90 + 92 + 109 + 114 = 405 ; janvier 185 clients ; Widget décembre 7 764.
  Tous concordent avec les graphiques (mesures en pixels) et avec la démonstration (360 clients, infobulle).
- **Libellés contre l'interface réelle** (`ecran2/*.aria.yml`) : « Résumer », « Somme de Total », « Valeurs distinctes de
  Client », « Date de commande: Mois », « Produit → Catégorie », « Visualiser autrement », « Ajouter plus de données ».
  Les couleurs de catégories et la courbe en tirets bleue correspondent à la carte du tableau de bord.
- **Affirmations contre la documentation** : un graphique combiné est un réglage d'affichage (« Combo charts let you
  combine bars and lines », « set the display type for each series », « Y-axis position: … Right ») ; les métriques d'une
  étape partagent le regroupement ; superposer des questions sur une carte de tableau de bord (« Add more data », « share
  the same datetime dimension »). La phrase du renvoi Débutant (customize-your-charts : « Affichons-la en courbe, sur l'axe
  de droite : c'est un graphique combiné ») existe bien.
- **Transcription** (Whisper medium, `whisper_final.json`) : toutes les répliques nouvelles sont entendues en entier, avec
  leurs premiers mots (« Le graphique combiné », « Chiffre d'affaires », « Un graphique complexe », « Les séries », « Et ce
  total », « Voici », « Voyons-le », « Ouvrons »). SumIf est prononcé « some if », comme dans la démonstration. Le reste
  correspond à `script_fr.json`, y compris « Onglet « Axes » » après la coupe de 137,69 s (contrôle Whisper ciblé sur
  136–143 s).
- **Son** : sonie globale **−16,3 LUFS** (cible −16), crête vraie −1,4 dBFS. Voix nouvelles o1–o6, t1, n4 entre −16,3 et
  −17,0 LUFS ; voix reprise entre −16,0 et −16,7 LUFS (écart < 1 LU). Aucun claquement aux 17 jonctions contrôlées
  (pic de dérivée seconde ≤ 0,19, contre 0,4–0,55 sur les sifflantes ordinaires). Silence le plus long : 3,42 s
  (136,25–139,67), aucun > 4 s. Silence numérique entre répliques, comme dans la voix d'origine.
- **Montage** : aucune démonstration perdue. Les passages retirés (nh 11,3–19,3 : survols du tableau de bord pendant les
  répliques 3-4 ; nh 36,2–42,2 : curseur entre deux pastilles pendant « compté deux fois » ; nh 105,34–106,14 : image fixe)
  ne contiennent aucune action (`orA_*.jpg`, `orB_00.jpg`). Toutes les images viennent de la vidéo d'origine (pas de
  nouvelle prise). Coupes 74,55 s et 137,69 s sans saut d'image ni de curseur (`c2_00.jpg`, `c3_00.jpg`). La transition
  ouverture → démonstration est claire à l'oral (« Voyons-le dans Metabase. » sur image du tableau de bord tenue 1,9 s).
  Fin animée du logo correcte (272–275 s).

## Fichiers de travail (dans ce dossier)
`whisper_final.json` / `whisper.log` (transcription), `ouv_*.jpg` (ouverture à 2 i/s), `c0…c3_00.jpg` (coupes à 10 i/s),
`rap_*.jpg` (renvoi Débutant), `orA/orB_*.jpg` (passages retirés de l'original), `redite_00.jpg`, `fin_00.jpg`,
`hr/` (images pleine résolution), `planche.py`, `whisper.py`, `wsmall.py`.
