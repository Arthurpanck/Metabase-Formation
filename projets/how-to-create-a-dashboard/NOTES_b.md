# Partie B — 105,0 → 209,7 s (« How to create a dashboard », Metabase 0.65.6 FR)

Scénario : `scenes_b.js` (via `travail/how-to-create-a-dashboard/scen_b/scenes.js`). Instance : http://localhost:3002, écran :102.
Contrôle : après `--reset` + compte neuf à chaque fois, TERMINÉ en `--debug --explore` deux fois de suite avec le code final
(d6, d7), puis prise réelle chronométrée (`essai.mkv`, TERMINÉ, RETARD max 1,69 s). 45 images de `essai.mkv` vérifiées à l'œil
(`travail/how-to-create-a-dashboard/scen_b/essai_img2/planche_0..3.jpg`).

## Scènes et instants (storyboard relevé à 4 i/s, revérifié à 4 i/s sur 126-132, 137-149, 150-158, 195-210 ; t = arrivée du curseur)
| Scène | Plage | Gestes (cibles FR) |
|---|---|---|
| `b_amorce` | sans tempo | `visiterRecents(M)` de scenes_a.js ; tableau de bord « Tableau de bord d'exemple » créé par API (collection 5, sans onglet, 44 (0,0), 48 (12,0), 49 (0,6), 42 (12,6), 12×6) ; ouverture, crayon « Modifier le tableau de bord », bouton « Ajouter des questions » (barre latérale ouverte) ; curseur posé comme la fin de la partie A (sous « Nombre cumulé de comptes », 47 % de la largeur, 16 px sous la carte ≈ (763, 762)) ; `M.recaler(105.0)`. **À SUPPRIMER à la fusion.** |
| `b_titre` | 105,0 → 113,9 | `at(105.0)` **sans anchor** (la partie A pose déjà `anchor(105.0)`) ; 106,5 survol icône « T » (« Ajouter un titre ou une zone de texte ») ; **clic 106,9** (menu Titre / Texte, anchor 107,0) ; 107,25 survol « Titre » ; **clic 108,35** → carte titre ajoutée sous les 4 cartes, en saisie (anchor 108,5) ; **frappe « Analyse des ventes » 109,4 → 112,5** (lettre à lettre, répartie) ; 113,0 le curseur redescend sur la grille. |
| `b_texte` | 113,9 → 133,0 | 114,25 survol « T » ; **clic 114,6** ; 115,0 survol « Texte » ; **clic 115,2** → carte texte 12×3 sous le titre, la page défile seule pour la montrer (anchor 115,3) ; **clic dans la carte 116,6** ; **frappe « # titre 1 » 117,0 → 119,6**, Entrée 120,8, **« Ce tableau de bord porte sur les ventes » 121,2 → 126,9** ; 127,8 survol à droite de la carte ; **clic hors de la carte 128,6** (grille vide à droite : le Markdown est rendu) ; **molette 130,5 → 131,0** (5 × 32 px). |
| `b_enregistrer` | 133,0 → 138,0 | 133,0 survol « Sauvegarder » ; **clic 133,6** → mode lecture (anchor 134,0) ; 134,3 le curseur passe par la marge droite (évite les graphiques, voir Écarts) ; 134,6 sur la carte texte ; 135,6 / 136,25 sur la ligne « Ce tableau de bord… » (original : sélection parasite, non rejouée) ; 137,25 survol du crayon (infobulle « Modifier le tableau de bord ») ; **clic 137,9** → édition sans barre latérale ; défilement parasite de la grille remis à 0 (1 image), anchor(138,0). |
| `b_deplacer` | 138,0 → 147,0 | 138,5 sur la marge basse du titre (côté droit) ; **glisser du titre tout en haut 139,9 → 140,9** ; 141,8 sur la marge droite de la carte texte, près du bas visible ; **glisser du texte sous le titre 142,2 → 143,9** (« Chiffre d'affaires… » remonte à côté, comme l'original) ; 144,45 sur la poignée bas-droit ; **redimensionnement 12 → 24 colonnes 144,6 → 145,5** ; 146,6 dérive à droite. |
| `b_onglet_section` | 147,0 → 158,0 | 148,0 survol icône section (infobulle « Ajouter une section ») ; **clic 148,6** (3 dispositions, anchor 148,75) ; **clic ailleurs 150,0** (juste au-dessus du titre) : menu fermé ; **clic « + » (« Créer un nouvel onglet ») 151,05** → « Onglet 2 » actif, vide (anchor 151,25) ; 152,25 survol section ; **clic 152,65** (anchor 152,75 ; zoom ×2 de montage 152,5 → 157,4) ; le curseur reste sur l'icône ; 156,0 survol 1re disposition (aria « Grille de KPI ») ; **clic 156,9** → titre + 4 cases « Sélectionner une question » (anchor 157,0). |
| `b_titre_section` | 158,0 → 175,5 | 158,0 curseur immobile sur le haut du titre de section (barre d'icônes du titre visible) ; **frappe « Saisissez votre titre ici » 169,4 → 174,3** (le champ a déjà le focus). |
| `b_questions` | 175,5 → 186,6 | case haut-gauche : survol 176,0, **clic 176,85** (fenêtre « Choisissez par quoi vous voulez remplacer ceci », anchor 177,15), survol 178,0, **clic « Nombre cumulé de comptes » 178,55** ; haut-droite : 179,75 / **180,65**, 181,5 / **« Nombre de comptes » 181,85** ; bas-droite : 182,5 / **182,65**, 183,5 / **« Commandes par mois » 184,0** ; bas-gauche : 184,75 / **184,9**, 186,25 / **« Offre » 186,4** (anchor 186,6). |
| `b_filtre_largeur` | 186,6 → 202,5 | 187,0 survol icône filtre (infobulle « Ajouter un filtre ou un paramètre ») ; **clic 187,3** (fenêtre des types, anchor 187,45 ; zoom ×2 187,1 → 194,8) ; 188,5 survol « Sélecteur de date » (≈ « Time »), immobile ; **Échap 191,9** ; 192,5 survol « … » (infobulle « Basculer la largeur ») ; **clic 192,85** (fenêtre « Pleine largeur », anchor 193,0) ; 193,25 survol interrupteur ; **clic 193,85 : Pleine largeur activée** (le tableau s'élargit) ; 195,25 survol de l'interrupteur déplacé à droite ; **clic 196,1 : désactivée** ; 196,5 repos à droite de la grille (≈ (1273, 221)) ; **clic 201,25 au même endroit** : la fenêtre « Pleine largeur » se ferme (l'original la voit disparaître à 201,25). |
| `b_deplacer_onglet` | 202,5 → 209,7 | 203,25 vers le haut-droit de « Nombre cumulé de comptes » (barre d'icônes de carte) ; 204,9 survol de la 1re icône (move_card : le menu s'ouvre déjà au survol en 0.65) ; **clic 205,15** (menu « Déplacer vers l'onglet » / « Onglet 1 », anchor 205,3 ; zoom ×2 204,4 → 211,2) ; 206,75 et 207,7 sur « Onglet 1 » ; **clic 208,6** → la carte part sur l'onglet 1, « Offre » remonte en haut à gauche, notification « Carte déplacée : Nombre cumulé de comptes » (anchor 208,75) ; 209,25 curseur sur le camembert « Offre » ; **anchor(209,7)**. |

## ÉTAT EXACT DE FIN à 209,7 s (amorce de la partie C)
- URL : `http://localhost:3002/dashboard/<id>` (id variable, **sans slug ni `#tab=`**), **mode ÉDITION** (bandeau bleu « Vous êtes
  en train d'éditer ce tableau de bord. » + « Annuler » / « Sauvegarder »). **Modifications NON enregistrées** depuis la sauvegarde
  de 133,6 (état enregistré alors : un seul onglet, 4 cartes rangées 0-11, titre « Analyse des ventes » rangée 12, texte 12×3 rangée 13).
- Onglets : « **Onglet 1** », « **Onglet 2** » (**actif**), puis « + ». Ids d'onglet : **temporaires côté client** (non enregistrés) ;
  après « Sauvegarder », Metabase leur donne de nouveaux ids (essai doc : 6 et 7, positions 0 et 1).
- **Pleine largeur désactivée** (`width: "fixed"`), fenêtre « Pleine largeur » **fermée**. Barre latérale des questions **fermée**.
- **Onglet 2** (affiché) — grille 24 colonnes (col, rangée, taille) et px CSS (viewport 1440×890) :
  - titre « Saisissez votre titre ici » : (0, 0) 24×1 — (196, 200, 1048×40)
  - « Offre » (47, camembert Basic 95.31 % / Premium 3.45 % / Business 1.24 %, centre « 2,495 Total ») : (0, 1) 12×5 — (196, 246, 521×224)
  - « Nombre de comptes » (44, 2,495) : (12, 1) 12×5 — (723, 246, 521×224)
  - case vide en bas à gauche (0, 6) : rien (grille d'édition visible)
  - « Commandes par mois » (45, courbe **verte**) : (12, 6) 12×5 — (723, 476, 521×224)
- **Onglet 1** (vérifié par l'API après « Sauvegarder » dans un essai de documentation, `DOC_B=1`) :
  - titre « Analyse des ventes » (0, 0) 24×1 ; texte « # titre 1 » / « Ce tableau de bord porte sur les ventes » (0, 1) **24×3**
    (`visualization_settings` = texte + virtual_card, fond par défaut : aucun réglage `dashcard.background`) ;
  - « Nombre de comptes » (44) (0, 4) 12×6 ; « Chiffre d'affaires et commandes dans le temps » (48) (12, 4) 12×6 ;
    « Somme du total par catégorie » (49) (0, 10) 12×6 ; « Nombre cumulé de comptes » (42) (12, 10) 12×6 ;
  - « Nombre cumulé de comptes » (42) **déplacée** depuis l'onglet 2 : (0, 16) **12×5** (3e rangée, à gauche).
- Notification en bas à gauche (≈ (17-447, 817-873)) : « ✓ **Carte déplacée : Nombre cumulé de comptes** » [**Annuler**] ✕,
  apparue à 208,75 (elle disparaît seule quelques secondes plus tard, comme l'original ≈ 213).
- Curseur : **(472, 347)** px CSS, sur le camembert « Offre » (barre d'icônes de la carte « Offre » visible au survol).
- Amorce conseillée pour C : POST `/api/dashboard` (même nom, collection 5) puis PUT avec `tabs: [{id:-1,name:"Onglet 1"},{id:-2,name:"Onglet 2"}]`
  et les cartes ci-dessus (`dashboard_tab_id` -1 / -2, titres/texte en `virtual_card` heading/text), ouvrir, crayon, clic « Onglet 2 »,
  curseur en (472, 347). (La notification « Carte déplacée » ne se reconstruit pas par API.)

## LIBELLÉS FR EXACTS vus à l'écran (pour le traducteur)
- Barre d'outils d'édition (de gauche à droite) : « + » (aria « Ajouter des questions » ; « Fermer la barre latérale » quand elle est
  ouverte), « T ▾ » (infobulle **« Ajouter un titre ou du texte »**, aria « Ajouter un titre ou une zone de texte ») → menu
  **« Titre »** / **« Texte »** ; lien ▾ (« Ajouter un lien ou une iframe ») ; section (infobulle **« Ajouter une section »**) ;
  filtre (infobulle **« Ajouter un filtre ou un paramètre »**) ; « … » (infobulle **« Basculer la largeur »**) → interrupteur
  **« Pleine largeur »**.
- Bandeau : « Vous êtes en train d'éditer ce tableau de bord. », boutons « Annuler », « **Sauvegarder** ». Mode lecture : fil
  « Collection de tableaux de bord », crayon (infobulle **« Modifier le tableau de bord »**).
- Onglets : « **Onglet 1** », « **Onglet 2** », « + » (aria « Créer un nouvel onglet », pas d'infobulle visible).
- Carte titre vide : « Vous pouvez connecter des widgets à {{variables}} dans des cartes d'en-tête. » (≠ « Heading »).
- Carte texte vide : « Vous pouvez utiliser Markdown ici, et inclure des variables {{like_this}} ». Pendant l'édition et le
  glisser, le Markdown brut est affiché (« # titre 1 »), puis rendu : titre **« titre 1 »** + « Ce tableau de bord porte sur les ventes ».
- Onglet vide : « Créez une nouvelle question ou parcourez vos collections pour en trouver une existante. » / « Ajoutez des cartes de
  lien ou de texte. Vous pouvez organiser les cartes manuellement, ou commencer avec des mises en page par défaut en ajoutant
  [icône] une section. » / bouton « Ajouter un graphique » (original : « There's nothing here, yet. »).
- Menu des sections : 3 vignettes sans texte (aria : « Grille de KPI », « Grand graphique avec KPI à droite », « KPI avec grand
  graphique en dessous » — **non affichés** : ne pas les citer comme libellés). Cases : bouton **« Sélectionner une question »**.
- Fenêtre de choix : titre **« Choisissez par quoi vous voulez remplacer ceci »** (sic, même pour une case vide), champ
  « Rechercher… », colonne 1 « Éléments récents » / « Nos analyses » (actif) / « Toutes les collections personnelles », colonne 2
  « Collection de tableaux de bord » (actif) / « E-commerce », colonne 3 (alphabétique) : Chiffre d'affaires et commandes dans le
  temps, Clients, Commandes, Commandes par mois, Comptes actifs et inactifs, (Exemple de tableau de bord, grisé), Nombre cumulé de
  comptes, Nombre de comptes, Offre, Somme du total par catégorie, Tableau de bord d'exemple, (un nouvel exemple, Vue d'ensemble de
  l'entreprise, grisés).
- Fenêtre du filtre : en-tête « Ajouter un filtre ou un paramètre », types **« Sélecteur de date »** (Plage de dates, date
  spécifique…), « Regroupement temporel » (Jour, semaine, mois, année…), « Emplacement » (Pays, État, code postal…), « Texte ou
  catégorie » (Contient, est, commence par…), « Nombre » (Entre, supérieur à…), « Booléen » (Vrai, faux…), « ID » (Clé primaire,
  ID utilisateur…). (Original : What do you want to filter? Time / Location / ID / Number / Text or Category.)
- Barre d'icônes d'une carte (survol) : déplacer (menu **« Déplacer vers l'onglet »** → **« Onglet 1 »**), « Ajouter un filtre »,
  « Afficher les options de visualisation », « Visualiser autrement », « Comportement au clic », « Remplacer », « Dupliquer », ✕.
  Carte titre : déplacer, filtre, dupliquer, ✕ ; carte texte : palette, dupliquer, ✕.
- Notification : « **Carte déplacée : Nombre cumulé de comptes** » + « **Annuler** ».
- Données affichées : « Nombre de comptes » 2,495 ; « Chiffre d'affaires et commandes dans le temps » (barres « Somme de Total »,
  courbe « Somme de Quantity », axes « Chiffre d'affaires », X « Date des commandes » janvier 2026 → juillet 2026) ; « Somme du total
  par catégorie » (Y « Somme de Total », X « Product → Category » : Doohickey, Gadget, Gizmo, Widget) ; « Nombre cumulé de comptes »
  (Y « Nombre cumulé », X « Created At: Trimestre » Q1 2022 → Q1 2030) ; « Commandes par mois » (Y « Somme de Total », X
  « Created At: Mois » janvier 2026 → janvier 2029) ; « Offre » (Basic 95.31 %, Premium 3.45 %, Business 1.24 %, « 2,495 Total »).
  La voix de l'original ne cite ni date ni valeur dans cette partie.

## Écarts avec l'original (0.65.6, édition gratuite) et imperfections
- **Choix des questions** : la fenêtre 0.65 s'ouvre sur « Nos analyses › Collection de tableaux de bord » (liste alphabétique en
  3 colonnes) et non sur « Recents » ; même avec `visiterRecents` fait (récents bien présents). Même ordre de remplissage et mêmes
  instants ; les lignes cliquées ne sont pas au même endroit que dans l'original. La voix peut dire « depuis votre collection ».
- **Filtre** : 7 types au lieu de 5 ; « Sélecteur de date » survolé à la place de « Time » ; fermeture par Échap à 191,9 (invisible).
- **Fermeture du menu des sections à 150,0** : clic juste AU-DESSUS du titre (un clic sur le titre lui-même ne ferme pas le menu en 0.65).
- **Glisser le titre / le texte** : en 0.65 le texte du titre (h2) et l'aperçu Markdown annulent le glisser (sélection de texte) ;
  on saisit le titre par sa marge basse (curseur ≈ 17 px plus bas que l'original) et le texte par sa marge droite près du bas
  visible (la poignée de redimensionnement occupe les 40 px du coin : ne pas la viser, sinon la carte est redimensionnée à 1 rangée).
- **Défilement parasite** : en repassant en édition (137,9), la grille défile seule de ≈ 85 px ; `hautDePage()` la remet à 0 aussitôt
  (une image décalée au changement de mode). Sans cela le titre glissé en haut disparaît sous l'en-tête et le texte est mal pris.
- **134,3** : le curseur contourne les graphiques par la droite (un graphique survolé pendant son rendu en lecture garde une
  infobulle orpheline « août 2026 / Somme de Total 18,976.96 … », vue dans un 1er essai).
- **Sélections de texte parasites** de l'original (135,6-136,25 sur « This Dashboard is about sales », 144,75-145,75 pendant le
  redimensionnement) : non rejouées.
- Le menu « Déplacer vers l'onglet » s'ouvre dès le survol de l'icône (204,9) en 0.65 ; le clic à 205,15 le laisse ouvert.
- Carte titre vide : texte d'aide « Vous pouvez connecter des widgets à {{variables}}… » au lieu de « Heading » (108,5 et 157,0).
- Rien à signaler pour : menu T, onglets, dispositions (même 1re disposition titre + 2×2, cases 12×5), Pleine largeur, notification.

## Pour l'orchestrateur
- À la fusion : supprimer `b_amorce` ; la partie A pose déjà `anchor(105.0)` (B ne le repose pas). `scenes_b.js` utilise
  `require('./scenes_a.js').visiterRecents` seulement dans l'amorce.
- Option de documentation `DOC_B=1` (après l'anchor final : passe sur l'onglet 1, sauvegarde, liste la grille par l'API) : ne jamais
  l'activer pendant une prise.
- Les journaux `disposition()` de `b_deplacer` coûtent ≈ 0,5 s chacun en prise réelle (RETARD 1,2-1,7 s à 144-146, rattrapé à 148) ;
  inoffensif (l'écran est immobile pendant ces mesures, le montage compresse).

## Résultats des contrôles
| Essai | Résultat |
|---|---|
| x1-x10, sondes (`scratchpad/sonde`, p1-p9) | exploration : menus, fenêtres, sélecteurs, zones de glisser des cartes titre/texte |
| d1 (`--debug --explore`) | TERMINÉ mais glisser sans effet (titre/texte) → prises corrigées |
| d2, d3 | TERMINÉ ; d2 : attente de 10 s (menu des sections non fermé par un clic sur le titre) → clic au-dessus |
| doc (`DOC_B=1`) | TERMINÉ ; grille des 2 onglets relevée par l'API (ci-dessus) |
| d4, d5 | TERMINÉ (avant les corrections de la prise réelle) |
| essai.mkv n° 1 (--record) | TERMINÉ mais : infobulle orpheline à 134-136, défilement de 86 px en édition, carte texte redimensionnée au lieu d'être déplacée → corrections |
| r1-r4 (--record partiel jusqu'à `b_deplacer`) | mise au point du défilement (`hautDePage`) ; r4 correct |
| **d6, d7** (`--debug --explore`, code final) | **TERMINÉ** ×2 (98 s, 95 s), dispositions attendues |
| **essai.mkv** (--record, :102, code final) | **TERMINÉ** (146 s), RETARD max **1,69 s** (t = 145,8, après le redimensionnement), dérive réel-cible max des anchors 1,57 s ; 45 images vérifiées (`essai_img2/planche_0..3.jpg`) : mêmes écrans qu'en debug, titre/texte en haut, texte 24 col., Onglet 2, section, 4 questions, Pleine largeur aller-retour, carte déplacée, notification. |
