# Partie C (254,0 → 424,1 s) : notes du scénario

Fichier : `scenes_c.js` (copie de `travail/how-to-explore-data-in-metabase/scen_C/scenes.js`). Instants mesurés sur
l'original à 4 i/s, et à 30 i/s pour l'ouverture et la fermeture de la palette (planches dans `scen_C/mesures/`,
`o_*.png` = images exactes aux instants étiquetés, `q_*.png` 4 i/s, `z_*.png` 30 i/s).
Repère : la fenêtre Metabase de l'original occupe 1380×854 px de l'image 1920×1080 (x 270→1650, y 114→968) ;
px CSS de notre fenêtre 1600×900 : `x = (x_px − 270) × 1,159`, `y = (y_px − 114) × 1,159`.

## Scènes
| Scène | Intervalle | Phrases | Contenu |
|---|---|---|---|
| `c_amorce` | — (supprimée à la fusion) | — | visite des éléments récents (Journal d'activité, Personnes perso, table People, Personnes avec âge, table Orders), page « Questions sur Orders », barre latérale **masquée**, curseur sur « Questions sur cette table » |
| `c_questions` | 254,0–278,4 | 41-44 | anchor 254,0 ; curseur immobile sur le lien (l'original le cache 254,5–263,9) puis vers la gauche de la liste (265,0) ; molette ↓ 265,3→267,2 (≈ 10 cartes, 1150 px) ; ↑ 268,4→269,2 |
| `c_barre` | 278,4–289,65 | 45 | menu (burger) 278,4 → clic 278,9 (la barre latérale s'ouvre, anchor 279,0) ; « Nos analyses » 280,4 ; « + » de COLLECTIONS 284,75 (infobulle « Créer une nouvelle collection », sans clic) ; « Collections personnelles des autres utilisateurs » 287,5 ; curseur immobile en (541, 468) de 288,0 à 289,65 (original) |
| `c_palette` | 289,65–300,35 | 45-46 | Ctrl+K 289,65 ; saisie « nouvelle collection » 292,4→294,45 ; survol de l'action « Nouvelle collection » 296,5→299,75 ; sortie à gauche 300,0 ; Échap 300,35 |
| `c_exemples` | 300,35–340,7 | 47-54 | « Exemples » 301,25 → clic 302,35 (anchor 302,5) ; molette 303,6→303,9 (100 px) ; molette 319,9→320,9 jusqu'à la ligne « Produits les plus vendus » ; survol du nom 323,0 ; « … » 326,7 → clic 327,3 ; « Ajouter aux favoris » 328,75, « Épingler ceci » 329,0 → clic 329,9 (anchor 330,1) ; molette ↑ 331,3→332,0 (retour en haut : la carte épinglée) |
| `c_epinglee` | 340,7–364,5 | 55-58 | « … » de la carte épinglée 341,0 → clic 341,6 ; « Désépingler » 342,5 (survol) ; Échap 343,3 ; « … » 351,5 → clic 352,2 ; « Désépingler » 353,0, « Ajouter aux favoris » 353,2 → clic 353,9 ; section FAVORIS (anchor 354,7) ; survol du favori 357,0→364,5 (sans clic) |
| `c_entete` | 364,5–387,0 | 59-61 | « Importer des données » 366,8→372,5 (infobulle) ; « … » 373,75 → clic 374,4 ; « Déplacer » 375,0→378,5 ; sortie du menu 379,5 ; clic dans le vide (1110, 175) 381,6 ; « Analyses d'utilisation » 386,0 → clic 386,6 (anchor 387,0) |
| `c_analyses` | 387,0–418,5 | 61-65 | « Rapports personnalisés » 399,6→400,6 (sans clic) ; molette par à-coups 401,6–403,5 / 404,4–405,2 / 405,9–406,6 (≈ 390 px) ; curseur immobile ; anchors 418,0 et 418,5 (fondu de fin au montage) |

Instants recalés par rapport au storyboard (mesurés à 30 i/s) : palette ouverte à **289,67** (Ctrl+K à 289,65 et non
289,9) ; la palette ne disparaît qu'à **300,35** (pas de coupe : le curseur sort de la palette vers la gauche
299,75→300,0, reste immobile, puis la palette se ferme d'un coup ; même page derrière) ; menu de la collection refermé
entre 381,5 et 381,75 (381,6). Retour en haut de la page Exemples 331,3→332,0 et petits déplacements du curseur
(333,5 ; 345,0 ; 385,4) relevés sur les planches, absents du storyboard.

## Libellés FR réellement affichés (éléments cliqués ou survolés)
- Page de référence : « Questions sur Orders », fil d'Ariane « BASES DE DONNÉES › SAMPLE DATABASE › ORDERS », « Détails »,
  « Champs de cette table », « Questions sur cette table », « X-ray de cette table » ; cartes « Chiffre d'affaires »,
  « Chiffre d'affaires et commandes dans le temps »… « Créé il y a … par Metabase Internal ».
- Menu : bouton « Afficher/masquer la barre latérale » (infobulle « Fermer la barre latérale (Ctrl + .) » quand il a le
  focus ; le scénario lui retire le focus).
- Barre latérale : « Accueil », « BIEN DÉMARRER » (« Ajoutez vos données », « Comment utiliser Metabase »),
  « COLLECTIONS » + bouton « + » (infobulle **« Créer une nouvelle collection »**), « Nos analyses », « Votre collection
  personnelle », « Analyses d'utilisation » (› « Rapports personnalisés »), « Exemples », « Collections personnelles des
  autres utilisateurs », « DONNÉES » (« Bases de données », « Modèles », « Métriques »), « Corbeille » ; après le favori :
  **« FAVORIS »** › « Produits les plus vendus ».
- Palette : « Rechercher n'importe quoi… » ; « Récents » : Orders (Sample Database), Personnes avec âge (Exemples),
  People (Sample Database), Personnes (Collection personnelle de Abed K.), Journal d'activité (Analyses d'utilisation).
  Après saisie : « Actions » › **« Nouvelle collection »**, « Nouvelle question » ; « Résultats » / « Rechercher partout » /
  « Aucun résultat pour “nouvelle collection” » ; « Documentation Metabase » › « Rechercher "nouvelle collection" dans la
  documentation Metabase ».
- Collection « Exemples » : description « Quelques exemples pour démarrer » ; épinglés « Commandes + Personnes »,
  « Aperçu e-commerce » (+ « Produits les plus vendus » après 329,9) ; « Rechercher par nom ou éditeur… », « Filtre » ;
  colonnes « Type », « Nom », « Dernière modification par » (Metabot Demo), « Dernière modification le » ; « 1 - 25 sur 40 ».
- Menu « … » d'une ligne : « Sélectionner », **« Épingler ceci »**, « Ajouter aux favoris », « Déplacer », « Déplacer vers la corbeille ».
- Menu « … » de la carte épinglée : « Sélectionner », « Désépingler », **« Ajouter aux favoris »**, « Déplacer », « Déplacer vers la corbeille ».
- Icônes d'en-tête : « Créer une nouvelle collection », « Importer des données » (infobulle **« Uploader des données vers
  Exemples » / « .csv, .tsv (50 MB max) »**), calendrier (chronologies), « Favori », « Plus d'infos », « … » (infobulle
  « Déplacer, mettre à la corbeille, et plus... »).
- Menu « … » de la collection : **« Déplacer »**, « Modifier les permissions », « Déplacer les questions dans leurs tableaux
  de bord », « Déplacer vers la corbeille ».
- « Analyses d'utilisation » : description « Vos données d'utilisation. Personnalisez ces questions et tableaux de bord en
  les dupliquant dans une autre collection. » ; 8 tableaux de bord épinglés (Indicateurs Metabase, Contenu le plus
  consulté, Vue d'ensemble d'une personne / d'un tableau de bord / d'une question / des performances, Contenu poussiéreux,
  Abonnements aux tableaux de bord et alertes) et 12 modèles (Journal des consultations, Journal d'activité, Journal des
  requêtes, Personnes, Contenu, Abonnements aux tableaux de bord, Cartes de tableau de bord, Alertes, Bases de données,
  Tables, Champs, Membres des groupes).

## Écarts de version (original → Metabase 0.65 en français)
- **Barre latérale masquée** à 254 (comme l'original) : l'amorce la referme ; le clic de 278,9 l'ouvre. Si elle est déjà
  ouverte à la fusion (partie B), le scénario ne clique pas (survol seul) pour ne pas la refermer.
- **« … » de COLLECTIONS** (menu New collection / Other users' personal collections / View archive) → 0.65 n'a qu'un
  bouton « + » qui ouvre directement la fenêtre de création : survol avec infobulle « Créer une nouvelle collection »,
  sans clic (l'original ne créait rien) ; « Other users' personal collections » est devenu une entrée de l'arbre, survolée à 287,5.
- **Palette** : la recherche « nouvelle collection » ne renvoie aucun résultat (l'original : 4 résultats, dont « Abed's
  Personal Collection », survolé 296,5–299,9) → survol de l'action « Nouvelle collection » (aucune création, pas d'Entrée).
- **Liste de la collection Exemples** triée par nom en français : « Produits les plus vendus » est la 25e ligne (3e dans
  l'original) et la dernière de la 1re page ; la 2e molette (319,9→320,9, 1 s au lieu de 0,5) descend en bas de page,
  la ligne est vers y ≈ 780 et son menu s'ouvre **vers le haut** (vers le bas dans l'original). La liste contient aussi
  les éléments épinglés.
- **Éléments épinglés** : en 0.65 ce sont toujours des cartes compactes (icône, nom, description), sans graphique ;
  « Don't show visualization / Show visualization » n'existe plus (absent du glossaire 0.65.5.1). Après « Épingler ceci »,
  la question apparaît en carte compacte en tête de page ; à 341,6–343,3 le menu de la carte est ouvert, « Désépingler »
  survolé, puis fermé par Échap (rien n'est choisi). Le `--reset` remet quand même `collection_preview` à vrai.
- **« Bookmark »** → « Ajouter aux favoris » ; section **« FAVORIS »** (au-dessus de COLLECTIONS, sous « BIEN DÉMARRER »).
- **« Make collection official »** (Pro/Enterprise) absent : première entrée du même menu, « Déplacer », survolée
  375,0–378,5 ; le curseur sort du menu à gauche (379,5) puis menu fermé par un clic dans le vide à 381,6, curseur
  immobile, comme l'original (le point de l'original est dans notre menu, plus large ; Échap ne ferme pas ce menu).
- **« Metabase analytics »** → « Analyses d'utilisation » (reconstituée par `preparer_donnees.py`, 3e de l'arbre au lieu
  de dernière) : pas de titres de sections « Dashboards » / « Useful data », toutes les cartes tiennent presque sur un
  écran ; les trois à-coups de molette font ≈ 390 px (on passe des tableaux de bord aux modèles, puis au début de la liste).
- « Dernière modification par » affiche « Metabot Demo » (administrateur qui a lancé `preparer_donnees.py`) ; l'original
  avait des colonnes vides (« Metabase Internal »). Le fil d'Ariane de la page de référence surligne « Détails » en plus
  de « Questions sur cette table » (comportement 0.65).
- Le curseur reste visible de 254,5 à 263,9 (l'enregistreur de l'original le cachait), immobile sur le lien.

## Zooms de ma plage (centres conseillés, px CSS de la fenêtre 1600×900)
| Zoom (storyboard) | Facteur | Centre conseillé | Ce qu'on voit |
|---|---|---|---|
| [284.3, 284.5, 287.55, 287.75] | ×2 | **(400, 250)** (≈ "auto" : curseur sur « + » (293, 234)) | x 0–800, y 25–475 : COLLECTIONS, « + » et son infobulle, l'arbre, « Collections personnelles des autres… » |
| [290.3, 290.5, 295.3, 295.7] | ×2 | **(800, 300)** (pas "auto" : le curseur est sous la palette) | x 400–1200, y 75–525 : toute la palette (champ, Récents puis Actions / Résultats / Documentation) |
| [327.0, 327.4, 330.5, 331.0] | ×2 | **(1200, 670)** | x 800–1600, y 445–895 : « … » de la ligne (1505, 781) et son menu (x 1297–1520, y 556–760), date ; le nom de la ligne (x 542) reste hors cadre. Variante si l'on veut le nom : ×1,5 centre (1000, 600) |
| [341.5, 341.8, 344.3, 344.7] | ×2 | **(575, 310)** | x 175–975, y 85–535 : carte épinglée (388–760 × 194–274) et son menu (528–750 × 240–441) |
| [352.4, 352.6, 357.8, 358.3] | **un seul zoom ×1,72** | **(465, 290)** | x 0–930, y 28–551 : la carte épinglée et son menu ET la barre latérale où apparaît « FAVORIS » (y 234–265) : remplace le ×2 + recadrage de l'original |
| [365.3, 365.8, 372.7, 372.8] | ×2 | **(1200, 225)** | x 800–1600, y 0–450 : icônes d'en-tête (« Importer des données » en 1360, 100) et l'infobulle (1256–1465 × 129–168) |
| [374.6, 375.0, 378.5, 379.0] | ×2 | **(1200, 225)** | même cadre : « … » (1520, 100) et le menu de la collection (1163–1535 × 125–315) |

Format config.json : `[284.3, 284.5, 287.55, 287.75, 400, 250, 2.0]`, `[290.3, 290.5, 295.3, 295.7, 800, 300, 1.997]`,
`[327.0, 327.4, 330.5, 331.0, 1200, 670, 2.0]`, `[341.5, 341.8, 344.3, 344.7, 575, 310, 2.001]`,
`[352.4, 352.6, 357.8, 358.3, 465, 290, 1.72]`, `[365.3, 365.8, 372.7, 372.8, 1200, 225, 1.999]`,
`[374.6, 375.0, 378.5, 379.0, 1200, 225, 2.0]`.

## État final
Collection « Analyses d'utilisation » défilée d'≈ 390 px (modèles + début de la liste), arbre déplié (« Rapports
personnalisés »), curseur immobile à (362, 615) ; « Produits les plus vendus » épinglée dans Exemples et en FAVORIS du
compte. Remise à zéro : `preparer_donnees.py --reset` (désépingle, rétablit l'aperçu) + compte neuf (les favoris sont
propres au compte). Aucune collection n'est créée.

## Contrôles et besoins moteur
- Tests complets (compte neuf + `--reset` + `--perso`) jusqu'à TERMINÉ : `scen_C/d12`, `d13`, puis, après les dernières
  corrections, `d14`, `d15` (deux de suite). Deux prises minutées sans écran (sans `--debug`, `tempo_t1.log`,
  `tempo_t2.log`) jusqu'à TERMINÉ : seuls retards restants = chargements de page, absorbés par les anchors placés après
  l'attente (302,5 : ≈ 1 s pour ouvrir Exemples ; 330,1 : ≈ 0,8 s pour l'épinglage ; 387,0 : ≈ 0,9 s ; 279,0 : 0,5 s).
- Contournements dans le scénario (pas de modification d'`outils/`) : `molette(t0, t1, total, n)` (molette répartie,
  anchors au début et à la fin), `frappe(t0, t1, texte)` (insertText lettre par lettre, sans l'Échap de typeLines),
  `touche(t, k)`, `defil(loc)` (position de défilement de la zone qui contient un élément, pour ne pas envoyer de
  molette « dans le vide »). Le focus est retiré du bouton menu après son clic (sinon l'Échap de la palette le lui rend
  et son infobulle s'affiche).
- Entrées de menu : `getByRole('menuitem').filter({ has: getByText(nom, { exact: true }) })` (le nom accessible commence
  parfois par l'icône : « move icon Déplacer »). « … » de la collection : `getByRole('main').getByRole('button',
  { name: 'ellipsis icon', exact: true })` (les « … » des lignes s'appellent « Actions »). Le « … » d'une carte épinglée
  n'apparaît qu'au survol de la carte : survol de la carte d'abord.
