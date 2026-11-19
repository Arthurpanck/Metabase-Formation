# Partie C — 209,7 → 309,4 s (« How to create a dashboard », Metabase 0.65.6.1 FR)

Scénario : `scenes_c.js` (via `travail/how-to-create-a-dashboard/scen_c/scenes.js`). Instance http://localhost:3003, écran :103.
Fondu de sortie (309,4 → 309,9) et logo de fin (309,9 → 315,4) : montage. La dernière action est à 296,7 ; `c_fin` tient l'image
jusqu'à `anchor(309.4)`.
Conversion des positions de l'original : px CSS = (px 1920 − (270, 112)) × 1440/1380.

## 1. Scènes et instants (original relevé à 4 i/s, ±0,25 s ; t = arrivée du curseur)
| Scène | Plage | Gestes |
|---|---|---|
| `c_amorce` | sans tempo | `visiterRecents(M)` de scenes_a.js ; tableau de bord créé par API (état de départ ci-dessous), ouvert, crayon → édition, clic « Onglet 2 », curseur en (472, 347) sur le camembert « Offre » (= NOTES_b.md) ; `M.recaler(209.7)`. **À SUPPRIMER à la fusion.** |
| `c_couleur` | 209,7 → 223,8 | anchor(209,7) ; 212,0 case vide sous « Offre » (690, 505) ; 212,75 / 214,25 sur la carte « Commandes par mois » (bas droite) ; 214,75 vers sa barre d'icônes ; 215,5 survol **« Visualiser autrement »** (infobulle) ; **clic 216,1** → Visualiseur (anchor 216,3) ; **clic « Paramètres » 216,75** (étape en plus) ; 217,4 survol onglet « Axes » (sans clic, comme l'original) ; 218,9 survol de la pastille verte « #88BF4D » (série « Somme de Total ») ; **clic 219,2** (palette 9 × 3) ; **clic 220,1 sur #EF8C8C** (rouge saumon, 4ᵉ pastille de la 1ʳᵉ ligne, comme l'original) → courbe rouge ; **clic « Sauvegarder » 221,35** (au lieu de « Done ») → onglet 2, courbe rouge (anchor 221,5) ; 223,25 survol « Onglet 1 » ; **clic 223,5** ; anchor(223,75) quand les 7 cartes sont rendues. |
| `c_texte` | 223,8 → 233,6 | 224,5 sur la carte texte ; 225,6 vers sa barre d'icônes ; 226,5 survol **« Options de visualisation »** (infobulle ; zoom de montage ×2 224,7-229,1) ; **clic 227,65** → fenêtre (anchor 227,9) ; 229,0 survol « Afficher l'arrière-plan » ; **clic 229,9** (désactivé) ; 230,75 survol « Alignement horizontal » ; **clic 230,9** (liste Gauche / Centrer / Droite) ; **clic 231,85** sur le même champ (liste refermée sans choix, comme l'original ≈ 231,9) ; **clic 232,2 « Alignement vertical »** (liste Haut / Milieu / Bas) ; **clic « Terminé » 233,4** (un seul clic referme liste et fenêtre) ; anchor(233,6) : carte texte sans fond. |
| `c_remplacer` | 233,6 → 248,5 | 235,0 sur la carte « Nombre de comptes » ; 236,0 survol **« Remplacer »** (infobulle jusqu'à 240,0) ; **clic 240,1** → fenêtre « Choisissez par quoi vous voulez remplacer ceci » (anchor 240,4) ; 240,5 survol « Commandes par mois » ; **clic 241,1** → carte remplacée, notification « Question remplacée » (anchor 241,5) ; 242,5 sur la carte ; 243,0 survol **« Dupliquer »** ; **clic 243,2** → copie en bas à droite (col 12, rangée 16), la vue défile vers elle (anchor 243,3) ; 244,25 / 245,75 sur la copie ; 246,7 (+ pause « GARDE » de 0,3 s) molette vers le haut (attend la fin du défilement, anchor 247,0) ; 247,75 survol **« Sauvegarder »** ; **clic 248,05**, puis le curseur quitte aussitôt la place du bouton (248,4 → (1290, 330) : en lecture c'est le bouton Metabot, son infobulle apparaissait) → lecture (anchor 248,5). Pas d'enregistrement à 233,6 (« let's save it ») : l'original non plus. |
| `c_export` | 248,5 → 264,0 | 248,85 curseur à droite (1300, 560) ; 248,9 molette vers le bas (3ᵉ rangée ; fin du défilement attendue + 0,3 s, puis anchor 249,4) ; 250,2 (+ pause « GARDE » de 0,5 s) molette vers le haut (anchor 250,5) ; 251,6 (1290, 600) ; 252,25 survol du bouton de partage (infobulle « Part ») ; **clic 252,6** (menu de partage, anchor 252,75) ; 253,25 survol **« Exporter l'onglet en PDF »** ; **clic 254,4** ; le PDF est capté dans la page (voir §4), notification « Terminé ! / Téléchargement terminé » en bas à droite pendant 254,5-257,4 (à la place de l'animation macOS) ; 256,0 curseur hors des graphiques ; **257,4 aperçu du PDF** (voile, fenêtre blanche (161, 92)-(1283, 780) px CSS, barre de titre « Metabase - Tableau de bord d'exemple.pdf », page 1 du PDF), la notification est fermée sous le voile ; curseur 258,0 → 262,2 vers la droite ; **263,4 aperçu retiré** (anchor). |
| `c_menus` | 264,0 → 280,5 | 264,25 survol **« … »** (infobulle « Déplacer, mettre à la corbeille, et plus… ») ; **clic 264,4** (menu, anchor 264,5) ; 265,6 survol **« Dupliquer »** (la voix décrit la duplication) ; 269,0 survol **« Déplacer »** (la voix : déplacer vers une autre collection) ; 271,5 retour sur « … » ; **clic 275,4** (menu fermé) ; 276,25 survol du bouton de partage ; **clic 276,6** (menu de partage, anchor 276,75) ; 277,9 survol **« Intégrer »** ; **clic 280,4 sur le fond** (1340, 330) → menu fermé (anchor 280,5). |
| `c_question` | 280,5 → 296,8 | 281,0 coin haut droit de « Commandes par mois » (haut gauche) ; 282,2 survol de son « … » (« Plus d'options ») ; **clic 282,4** (menu de carte, anchor 282,5) ; 283,0 survol **« Modifier la question »** ; **clic 283,55** → éditeur (anchor 284,0) ; curseur immobile (650, 420) jusqu'à 288,8 ; **288,9 retour arrière du navigateur** (sans clic, comme l'original) → tableau de bord rechargé (anchor 289,8) ; 290,5 survol du crayon (infobulle « Modifier le tableau de bord ») ; **clic 290,9** → édition (anchor 291,0) ; survols de cartes 291,75 / 292,75 / 293,5 / 294,1 (sans la sélection de texte parasite de l'original) ; 294,75 survol « Sauvegarder » ; **clic 294,9**, curseur aussitôt écarté (295,2, même raison qu'à 248,4) → lecture (anchor 295,3) ; 295,6 / 296,2 sur « Chiffre d'affaires et commandes dans le temps » ; **clic 296,7 sur son « … »** → menu de carte (anchor 296,8). |
| `c_fin` | 296,8 → 309,4 | rien ne bouge : menu de carte ouvert, curseur sur l'icône « … » ; `anchor(309.4)`. |

## 2. ÉTAT EXACT DE FIN à 309,4 s
- URL : `http://localhost:300N/dashboard/<id>?tab=<id onglet 1>-onglet-1` (ids variables), **mode lecture**, onglet « Onglet 1 » actif,
  page en haut (pas de défilement).
- Onglet 1 (enregistré) : titre « Analyse des ventes » (col 0, rangée 0, 24×1) ; carte texte « # titre 1 / Ce tableau de bord porte
  sur les ventes » (0, 1, 24×3, **sans fond** : `dashcard.background: false`, alignements Haut / Gauche) ; **Commandes par mois**
  (0, 4, 12×6, remplace « Nombre de comptes ») ; Chiffre d'affaires et commandes dans le temps (12, 4, 12×6) ; Somme du total par
  catégorie (0, 10, 12×6) ; Nombre cumulé de comptes (12, 10, 12×6) ; Nombre cumulé de comptes (0, 16, 12×5) ; **Commandes par mois
  (copie, 12, 16, 12×6)**.
- Onglet 2 : « Saisissez votre titre ici », Offre (0, 1, 12×5), Nombre de comptes (12, 1, 12×5), **Commandes par mois en rouge**
  (#EF8C8C, réglage du Visualiseur) (12, 6, 12×5).
- **Menu de carte ouvert** sur « Chiffre d'affaires et commandes dans le temps » : « Modifier la question », « Événements »,
  « Télécharger les résultats ». Curseur (main) sur l'icône « … » de cette carte ≈ (1215, 387) px CSS.
- Questions de la collection inchangées (l'éditeur est ouvert puis quitté sans enregistrer).

## 2 bis. État de départ supposé (amorce, = fin de la partie B)
« Tableau de bord d'exemple » (collection 5), largeur fixe, onglets **« Onglet 1 » / « Onglet 2 »** (noms par défaut vus à l'écran),
**en édition**, Onglet 2 actif. Onglet 1 : titre « Analyse des ventes » 24×1 ; texte « # titre 1\nCe tableau de bord porte sur les
ventes » 24×3 (fond affiché) ; Nombre de comptes (0,4) 12×6 ; Chiffre d'affaires… (12,4) 12×6 ; Somme du total… (0,10) 12×6 ;
Nombre cumulé… (12,10) 12×6 ; Nombre cumulé… (0,16) 12×5. Onglet 2 : titre « Saisissez votre titre ici » 24×1 ; Offre (0,1) 12×5 ;
Nombre de comptes (12,1) 12×5 ; Commandes par mois (12,6) 12×5 (verte) ; case vide en bas à gauche. Curseur (472, 347).
**Relu avec NOTES_b.md (état de fin de la partie B) : identique** (positions, tailles, noms, fond du texte par défaut, onglet 2
actif en édition, curseur). Seules différences non reconstruites : modifications non enregistrées et ids d'onglet temporaires
côté B (sans effet : la partie C enregistre à 248,05), notification « Carte déplacée » encore visible jusqu'à ≈ 213 côté B.
Ce que la partie C suppose réellement : les noms de cartes et d'onglets ci-dessus, le mode édition, l'onglet 2 actif ; les positions
exactes ne changent que le trajet du curseur (toutes les cibles sont trouvées par sélecteur). La copie créée par « Dupliquer » se
place à côté de la carte « Nombre cumulé de comptes » de la rangée 16 : si la partie B laisse cette carte ailleurs, la copie suit.

## 3. LIBELLÉS FR EXACTS vus à l'écran (pour le traducteur)
- Bandeau d'édition : « Vous êtes en train d'éditer ce tableau de bord. », boutons « Annuler », « Sauvegarder ». Onglets « Onglet 1 »,
  « Onglet 2 ».
- Barre d'icônes d'une carte graphique en édition (survol) : déplacer vers l'onglet, « Ajouter un filtre », **« Visualiser
  autrement »**, « Comportement au clic », **« Remplacer »**, **« Dupliquer »**, « Supprimer ». Carte nombre : en plus « Options de
  visualisation ». Carte texte : déplacer vers l'onglet, **« Options de visualisation »**, « Dupliquer », « Supprimer ».
- Visualiseur (« Visualiser autrement ») : à gauche « Gérer les données », « Ajouter plus de données », « Commandes par mois »,
  « Created At: Mois », « Somme de Total » ; en haut le titre « Commandes par mois », boutons annuler/rétablir, **« Sauvegarder »**,
  fermer ; en bas les types de graphique et le bouton **« Paramètres »**. Panneau des paramètres : onglets **« Affichage »** /
  **« Axes »** ; « Description », « Masquer cette carte s'il n'y a pas de résultats », « Ligne d'objectif », « Courbe de tendance »,
  « Afficher les valeurs sur les points de données », « Mise en forme automatique » (Auto / Compact / Complet), pastille de couleur +
  champ « Somme de Total », « Type d'affichage », « Forme de la ligne », « Style de ligne », « Taille de la ligne »… Palette de
  27 couleurs (9 × 3).
- Fenêtre de la carte texte : **« Alignement vertical »** [Haut] (Haut / Milieu / Bas), **« Alignement horizontal »** [Gauche]
  (Gauche / Centrer / Droite), **« Afficher l'arrière-plan »** (interrupteur), aperçu, « Annuler », **« Terminé »**.
- Remplacer : fenêtre **« Choisissez par quoi vous voulez remplacer ceci »**, champ « Rechercher… », colonnes « Éléments récents »,
  « Nos analyses », « Toutes les collections personnelles » › « Collection de tableaux de bord », « E-commerce » › liste alphabétique
  (… « Commandes par mois » …, « Nombre de comptes » surlignée). Notification **« Question remplacée »** + « Annuler ».
- Lecture : infobulles du crayon **« Modifier le tableau de bord »**, du bouton de partage **« Part »** (sic, traduction 0.65 de
  « Share » : **ne pas citer**, dire « le bouton de partage »), de « … » **« Déplacer, mettre à la corbeille, et plus… »**.
- Menu de partage : **« Copier le lien »**, **« Intégrer »**, « Inviter quelqu'un à afficher ceci », **« Exporter l'onglet en PDF »**,
  **« Créer un lien public »**. Après l'export : notification « Terminé ! » / « Metabase - Tableau de bord d'exemple.pdf » /
  « Téléchargement terminé ». Nom du fichier dans l'aperçu : « Metabase - Tableau de bord d'exemple.pdf ».
- Menu « … » : « Passer en plein écran », « Actualisation auto », « Événements », « Modifier les paramètres », **« Déplacer »**,
  **« Dupliquer »**, « Déplacer vers la corbeille ».
- Menu de carte (« … », aria « Plus d'options ») : **« Modifier la question »**, « Événements », « Télécharger les résultats ».
- Éditeur : « Commandes par mois », « Sample Database / Orders », « Données » [Orders], « Résumer » [Somme de Total] par
  [Created At: Mois], boutons « Filtre », « Résumer », « Joindre des données », « Trier », « Limite de lignes », « Colonne
  personnalisée », **« Visualiser »** ; en haut à droite « Visualisation » ; flèche « Retour à Tableau de bord d'exemple » (non cliquée).
- Données : axes « Somme de Total », « Created At: Mois » (janvier 2026 → janvier 2029), « Chiffre d'affaires », « Date des
  commandes » (janvier 2026, juillet 2026), « Nombre cumulé », « Created At: Trimestre » (Q1 2022 → Q1 2030), « Product → Category ».
  Nombres au format anglais (2,495).

## 4. Écarts avec l'original et choix (PROCEDURE §3 bis)
- **Réglages de la courbe** : en 0.65, une carte graphique n'a plus l'icône « Visualization options » ; « Visualiser autrement » ouvre
  le Visualiseur, dont les réglages s'ouvrent par « Paramètres » (clic en plus à 216,75, rapide). Même geste ensuite (survol
  « Axes », pastille, rouge), puis « Sauvegarder » au lieu de « Done ». La carte devient une carte du Visualiseur (titre inchangé).
- **Export PDF** : en 0.65 il est dans le menu de partage (pas dans « … ») ; survol / clics aux instants de l'original. Le PDF
  (jsPDF, lien `<a download>` sur un blob) est **capté dans la page** (`installerCapturePdf`) au lieu d'être téléchargé : un vrai
  téléchargement fait apparaître en `--record` la bulle de téléchargement de Chrome **par-dessus la page** (« Anyone using this
  device can see downloaded files », en anglais ; vu sur :103). Le PDF est écrit dans `os.tmpdir()/mb-pdf-012/` (écrasé à chaque prise), la page 1 convertie
  (`pdftoppm -r 80`) puis montrée dans un **aperçu neutre** 257,4 → 263,4 (voile 58 %, fenêtre blanche arrondie, ombre, barre de
  titre avec le nom du fichier ; pas d'imitation de macOS ni de « Open in Preview »). Repli si le PDF n'arrive pas en 25 s : capture
  de la page. L'animation macOS 255,4-257,3 est remplacée par la notification « Terminé ! » de Metabase (bas droite).
- **Menu « … »** : pas d'« Export tab as PDF » ni d'« Usage insights » (Pro) ; il y a « Actualisation auto », « Événements »,
  « Modifier les paramètres ». Le curseur survole « Dupliquer » puis « Déplacer » pendant que la voix les décrit (l'original laisse
  le curseur sur l'icône, ferme et rouvre le menu par erreur à 270,6 / 271,9 : non rejoué).
- **Partage** : menu « Copier le lien / Intégrer / Inviter… / Exporter l'onglet en PDF / Créer un lien public » (l'original : Create a
  public link / Embed) ; survol de « Intégrer » à 277,9 (la voix parle d'intégration).
- **Menu de carte** : 3 entrées (« Événements » en plus).
- **Fenêtre « Remplacer »** : s'ouvre sur « Nos analyses › Collection de tableaux de bord » (liste alphabétique) au lieu de
  « Recents » ; « Commandes par mois » est la 4ᵉ ligne (l'original : 2ᵉ).
- **Listes d'alignement** : la liste horizontale est refermée par un 2ᵉ clic sur son champ à 231,85 (sinon les deux listes se
  superposent) ; un seul clic sur « Terminé » ferme liste et fenêtre (comme l'original).
- Sélection de texte parasite de l'original (292,5-293,75) non rejouée : simples survols de cartes.
- Défilements : molette en crans ; la fonction attend la fin du défilement lissé de Chrome, puis une courte pause avant l'anchor
  (« GARDE », voir §6) ; sans cela, en `--record`, la 3ᵉ rangée (248,9-250,2) n'était visible que 0,3 s (essai2, essai3).
- Après chaque « Sauvegarder » (248,05 et 294,9), le curseur quitte aussitôt la place du bouton : en lecture, c'est celle du bouton
  **Metabot** (infobulle « Discuter avec Metabot (Ctrl+E) » vue dans essai2) ; nouveauté à ne pas montrer.
- Données décalées (+3 ans, base d'exemple 0.65.6) : « Commandes par mois » de 2025 à 2029, « Chiffre d'affaires et commandes… »
  sur 2026 ; la voix n'en cite aucune date dans cette partie.

## 5. Résultats des contrôles
Dossiers dans `travail/how-to-create-a-dashboard/scen_c/` ; chaque essai après `--reset` + compte neuf (`essai.sh dN`).
| Essai | Résultat |
|---|---|
| x1-x6 | exploration (barres d'icônes et infobulles, Visualiseur et palette, fenêtre texte, Remplacer / Dupliquer, menus « … », partage, menu de carte, éditeur, export PDF ; découverte du PDF vide pour la carte 42 et de la bulle de téléchargement de Chrome) |
| d1 | ÉCHEC à 264,5 (noms accessibles des entrées de menu « clone icon Dupliquer ») → regex corrigées ; listes d'alignement superposées → 2ᵉ clic à 231,85 |
| d2, d3 | TERMINÉ |
| essai.mkv (`--record`, :103) | TERMINÉ, RETARD max 2,19 s (223,8, rendu de l'onglet 1) ; défaut vu : 3ᵉ rangée visible 0,3 s seulement (défilement lissé) |
| d4-d6 | TERMINÉ (attente de fin de défilement) |
| essai2.mkv | TERMINÉ, RETARD max 1,99 s ; défauts vus : infobulle **« Discuter avec Metabot »** après « Sauvegarder », 3ᵉ rangée figée sur le retour en haut |
| essai3.mkv | TERMINÉ (machine chargée : RETARD max 3,36 s à 223,8) ; 3ᵉ rangée encore perdue → « GARDE » avant l'anchor 250,2 |
| d7-d10 | TERMINÉ (versions intermédiaires) |
| **essai4.mkv** (code final) | **TERMINÉ** (132,0 s), RETARD max **1,56 s** ; plus aucune image figée sauf 254,5 → 254,8 (sans effet) ; 46 images vérifiées à l'œil avec la correspondance de `composer.py` (`essai4_img/planche_0..2.jpg`) : départ onglet 2 en édition, infobulle « Visualiser autrement », Visualiseur + « Paramètres », palette, courbe rouge, onglet 1, infobulle « Options de visualisation », fenêtre texte, interrupteur, listes, carte sans fond, « Remplacer », fenêtre de choix, « Question remplacée », copie, défilement, lecture sans infobulle Metabot, 3ᵉ rangée 249,2-250,0, menu de partage, notification « Terminé ! », aperçu du PDF 257,6-260,0, menus « … » / partage, menu de carte, éditeur, retour, édition, lecture, menu de carte ouvert jusqu'à 309,3 |
| **d11, d12** (code final, `--debug --explore`) | **TERMINÉ ×2** (110,9 s et 111,0 s ; scènes : amorce ≈ 35 s, c_couleur 15 s, c_texte 12,5 s, c_remplacer 13,5 s, c_export 8 s, c_menus 8,5 s, c_question 17 s : pas d'attente `.catch()` de 15-20 s) |
| **d13, d14** (code final : seul le curseur de `c_amorce` aligné sur NOTES_b.md, (472, 347)) | **TERMINÉ ×2** (112,5 s et 116,5 s) |
État vérifié par l'API après d12 (tableau de bord 26) : identique au §2 (copie de « Commandes par mois » en (12, 16) 12×6, texte
`dashcard.background: false`, courbe de l'onglet 2 en Visualiseur `color #EF8C8C`).

## 6. À signaler (données, outils, fusion)
- **Carte 42 « Nombre cumulé de comptes »** : la traduction 0.65.6.1 de « Cumulative count » contient un caractère nul
  (« Nombre cumul\u0000e9 ») ; `column_title` ne corrigeait pas le titre d'axe, et le SVG invalide rendait la carte **vide dans le PDF**.
  Corrigé par l'orchestrateur (`graph.y_axis.title_text: "Nombre cumulé"`, preparer_donnees.py + 4 instances + instantané).
- Outil générique possible : `moteur.js` pourrait lancer Chromium avec `--disable-features=DownloadBubble,DownloadBubbleV2` (non
  testé) pour les futures vidéos qui téléchargent un fichier ; la capture dans la page de scenes_c.js marche sans toucher aux outils.
- **Images figées d'une prise en retard** (générique) : quand `at(t)` rend la main tout de suite (retard), deux anchors tombent au
  même instant réel et `composer.py` fige l'image prise à cet instant, qui contient déjà le début de l'action suivante (lancée
  aussitôt) : l'état que l'original montre pendant ce temps disparaît (ici la 3ᵉ rangée après défilement, essai2/essai3). Parade
  dans scenes_c.js (commentaires « GARDE ») : `await at(t); await sleep(300-500); anchor(t);` avant l'action qui change l'écran. Le
  moteur pourrait le faire lui-même (pause minimale quand `at()` est en retard). Mesure annexe : un défilement fini dans le DOM à
  l'instant réel r apparaît dans la capture avant la date r + t0 (≈ 0,1-0,4 s) ; à vérifier sur le décalage `.t0` (démarrage de
  ffmpeg non compté ?).
- Fusion : supprimer `c_amorce` ; `c_couleur` commence par `at(209.7); anchor(209.7)`. scenes_c.js `require` seulement fs, os, path,
  child_process (pdftoppm doit être dans le PATH : /usr/local/bin/pdftoppm).
- Zooms de montage de la plage : 224,7-229,1 ×2 point fixe (1335, 367) px → (1111, 266) CSS : zone visible x 555-1275, y 133-578 ;
  la barre d'icônes de la carte texte (≈ 1090-1220, 236-260), l'infobulle et le curseur y sont. 204,4-211,2 ×2 (394, 185) CSS : le
  curseur (carte « Offre », 472, 347) y est jusqu'à 210,8.
