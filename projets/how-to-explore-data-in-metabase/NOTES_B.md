# Partie B (142,6 → 254,0 s) : notes du scénario

Instants : `storyboard.actions` (relevés à 4 i/s), recontrôlés image par image sur l'original (`ffmpeg -ss T -frames:v 1`)
pour la sélection du titre, la désélection et « Questions sur cette table ». Instance de mise au point : mb2 (port 3002).
Essais : d1 → d4 (`travail/how-to-explore-data-in-metabase/scen_B/dN`), TERMINÉ à chaque fois ; d3 et d4 = version finale,
chacun avec compte neuf + `--reset` + `--perso`.

## Scènes
| Scène | Intervalle | Phrases | Contenu |
|---|---|---|---|
| `b_amorce` | — | — | **supprimée à la fusion.** Visite `/table/5`, `/table/8`, `/question/37`, `/model/32`, `/question/17` (récents de fin de A), puis `/browse/models`, curseur en (1552, 229) |
| `b_palette` | 142,6–154,9 | 20-21 | anchor 142,6 ; consultations en arrière-plan (ci-dessous) ; Ctrl+K 149,7 ; « order » 151,55→152,7 ; Entrée 154,1 sur « Orders — Sample Database » (vérifié : option sélectionnée) ; table affichée, anchor 154,25 |
| `b_table` | 154,9–179,25 | 22-30 | table Orders fixe, curseur immobile ; survol du fil d'Ariane « Sample Database » 178,0 (départ 176,7) ; clic 179,05 → page « Bases de données > Sample Database » |
| `b_base` | 179,25–184,75 | 31 | tuile « Orders » 181,7 ; icône livre « En savoir plus sur cette table » 182,25 (infobulle) ; clic 184,55 → `/reference/databases/1/tables/2` |
| `b_details` | 184,75–211,0 | 32-34 | sélection à la souris du titre « Points à connaître à propos de cette table », de la fin (194,9) vers le début (195,5) ; désélection 196,9 ; « Modifier » 206,0 → clic 206,75 ; écart 207,5 ; « Sauvegarder » 209,9 → clic 210,7 (texte inchangé) |
| `b_survol_champs` | 211,0–230,0 | 35-36 | survol du lien « Nombre de Orders » 212,2 → 213,9 ; « Champs de cette table » 227,9 → clic 229,6 → « Champs dans Orders » |
| `b_champs_edition` | 230,0–251,0 | 37-39 | « Modifier » 236,6 → clic 237,65 ; liste « Type de champ » de ID : survol 242,6, clic 242,9 (ouverte 243,0), clic juste au-dessus 247,85 → refermée sans changer ; « Sauvegarder » 250,3 → clic 250,75 |
| `b_questions` | 251,0–254,0 | 40 | « Questions sur cette table » 253,45 (départ 252,8) → clic 253,7 ; anchor 254,0 |

### « Éléments récents » de la palette (149,7)
L'original montre : People with age, People (Sample Database), People (collection personnelle), Activity log, Orders with
People. Au début de `b_palette` (142,6), un 2e navigateur headless (`require.main.require('playwright')`, contexte avec les
cookies de `M.page.context()`) visite `/model/1`, `/model/41` (« Journal d'activité », `ids.modeles_ua`), `/model/<perso>`,
`/table/1`, `/model/32`, puis se ferme. Rien ne change à l'écran. L'id du modèle personnel « Personnes » est lu **par l'API**
(collection personnelle du compte connecté), avec repli sur `ids.json` → `perso_modele` : un `ids.json` périmé ne casse rien.
**Metabase 0.65 écrit les consultations par lots** : elles apparaissent dans `/api/activity/recents` 1 à 20 s après la
visite (mesuré). Avant Ctrl+K, le scénario attend donc que les 5 premiers récents soient exactement
`dataset:32, table:1, dataset:<perso>, dataset:41, dataset:1` (scrutation toutes les 250 ms, 60 s maximum, sinon il le
signale et continue). Cette attente tombe entre anchor(142,6) et anchor(149,7), sur un écran immobile : `composer.py`
la compresse (en debug : 20 à 27 s réelles pour 7,1 s). La palette relit les récents à son ouverture : aucun ancien contenu ne
s'affiche (vérifié à 40 ms près). Résultat vérifié dans les captures d1-d4 : « Personnes avec âge (Exemples), People
(Sample Database), Personnes (Collection personnelle de Abed K.), Journal d'activité (Analyses d'utilisation),
Commandes + Personnes (Exemples) », comme l'original.

## Libellés FR réellement affichés
- Palette : champ « Rechercher n’importe quoi… » ; section « Récents » ; après « order » : « Résultats », « Voir et filtrer
  les 17 résultats », 1er résultat « Orders — Sample Database — Commandes confirmées d'un produit par un client de Sample Company. »
  (puis Feedback, Tendance Aerodynamic Copper Knife, Nombre de commandes, Commandes par source et par tranche d'âge…).
- Table : fil d'Ariane « Sample Database / Orders » ; boutons « Filtre », « Résumer », « Éditeur », « Sauvegarder » ;
  « Visualisation » ; « Affichage des 2,000 lignes premiers ».
- Base : titre « Bases de données », lien « Découvrir nos données », fil « BASES DE DONNÉES > SAMPLE DATABASE », tuiles
  Accounts, Analytic Events, Feedback, Invoices, Orders, People, Products, Reviews ; au survol de Orders : icônes
  « X-ray de cette table » (éclair) et « En savoir plus sur cette table » (livre, infobulle).
- Référence : fil « BASES DE DONNÉES > SAMPLE DATABASE > ORDERS » ; menu « Détails », « Champs de cette table »,
  « Questions sur cette table », « X-ray de cette table » ; titre « Détails » ; boutons « Voir ce/cette table », « Modifier »
  (en édition « Annuler », « Sauvegarder ») ; rubriques « Description », « Nom réel dans la base de données » (ORDERS),
  « Pourquoi cette table est intéressante », « Points à connaître à propos de cette table », « Questions potentiellement
  utiles » : « Nombre de Orders », « Voir les données brutes pour Orders ». Textes (preparer_donnees.py) : « Commandes
  confirmées d'un produit par un client de Sample Company. », « Vraiment ? À vous de nous le dire ! », « Elle se joint aux
  tables Products et People grâce aux champs ID. Discount reste vide quand il n'y a pas de remise. »
- Champs : titre « Champs dans Orders » ; colonnes « Nom du champ », « Type de champ », « Type de données » ; ID « Clé
  d’entité » BIGINT, User ID / Product ID « Clé étrangère » INTEGER, Subtotal/Tax/Total « Aucun type de champ », Discount
  « Remise », Created At « Horodatage de création ». En édition : listes « Aucun type sémantique », cibles « People → ID »,
  « Products → ID » ; liste de ID : « Ligne globale » (Clé d'entité, Clé étrangère), « Commun » (Catégorie),
  « Emplacement » (Latitude, Longitude), « Financier » (Devise, Remise, Revenu), « Numérique » (Quantité)…
- Questions : titre « Questions sur Orders » ; cartes « Chiffre d'affaires », « Chiffre d'affaires et commandes dans le
  temps », « Chiffre d'affaires par catégorie de produit »… avec « Créé il y a … par Metabase Internal ».

## Écarts de version (original → Metabase 0.65 en français)
- **Palette** : 9 récents (les 5 de l'original puis les 4 plus anciens laissés par la partie A) et pas de section « Actions »
  (l'original : 5 récents + New question / New SQL query / New dashboard / New collection / New model). 17 résultats pour
  « order » (18 dans l'original).
- **Page Modèles derrière la palette** : sa section « Récents » (cartes) est rafraîchie quand la palette relit les récents ;
  elle grandit d'une rangée derrière le voile sombre (on quitte la page 4 s plus tard).
- **Curseur caché** : l'original masque son curseur (macOS) de 144 à 176,7, de 187 à 193,5, de 198 à 205,3, de 214,5 à
  227,3 et de 230 à 235,5, sans le déplacer. Ici il reste visible et **immobile** au même endroit (hors de toute cible).
- **Page de référence** : le titre est « Détails » (original : « Orders ») ; « Voir ce/cette table » (traduction 0.65) ;
  le lien « Détails » reste surligné sur les autres onglets (comportement 0.65).
- **Champs** : la colonne « Type de données » affiche le type SQL (BIGINT, INTEGER, DOUBLE PRECISION, TIMESTAMP) au lieu
  de type/BigInteger… ; la liste « Type de champ » de ID est filtrée selon le type (pas d'« Entity Name », « Comment »,
  « Description », « Title », « City », « Country »).
- **Sauvegarder (Détails, Champs)** : aucune modification, comme l'original ; `--reset` remet de toute façon les métadonnées.
- **Instants recontrôlés image par image** : désélection 196,9 (sélection visible à 196,8, absente à 197,0 ; storyboard
  197,2) ; « Questions sur cette table » : le curseur part à 252,8 et arrive à 253,45 (storyboard 252,9 = début du
  mouvement), clic 253,7 inchangé.
- Le lien « Nombre de Orders » (`/question#eyJ…`, très long) est raccourci en `/question` dans le DOM avant son survol
  (bulle d'état de Chrome, PIEGES) ; il n'est jamais cliqué.
- Couleur de sélection du texte : celle du navigateur (bleu soutenu en headless) au lieu du bleu pâle de l'original.

## Zooms de ma plage (centres conseillés, px CSS sur 1600×900 ; fenêtre ×2 = 800×450)
| Zoom | Centre | Ce que l'on voit |
|---|---|---|
| `[181.6, 181.8, 185.7, 186.0, 870, 330, 2.001]` | (870, 330) | fil « … SAMPLE DATABASE », tuiles Analytic Events / Feedback / Orders / People / Reviews, icônes éclair + livre et l'infobulle « En savoir plus sur cette table » (le livre est à droite du centre, comme dans l'original). « auto » donnerait (937, 350), acceptable. |
| `[190.6, 190.8, 203.3, 203.6, 880, 385, 2.001]` | (880, 385) | corps de la page Détails : de « Description » à « Voir les données brutes pour Orders », titre sélectionné compris (ligne longue coupée à droite, comme l'original). **Pas « auto »** : l'anchor le plus proche du milieu (196,9) est en marge gauche (545, 452). |
| `[231.2, 231.5, 239.6, 240.0, 1180, 245, 2.0]` | (1180, 245) | haut droit de « Champs dans Orders » : « Modifier » puis « Annuler / Sauvegarder », colonnes « Type de champ / Type de données », listes « Clé d’entité » et « Clé étrangère ». **Pas « auto »** (l'anchor le plus proche, 235,8, est dans le menu de gauche). |

## État final (254,0)
Page `/reference/databases/1/tables/2/questions` « Questions sur Orders », liste des cartes affichée (barre latérale
principale fermée : elle l'est depuis la table Orders), curseur (main) sur « Questions sur cette table » du menu de gauche,
en (240, 246) (dernier anchor). Pas de modification de données dans ma partie (deux « Sauvegarder » sans changement).

## Besoins moteur / points fragiles
- Aucun besoin bloquant. Contournements dans le scénario : 2e navigateur via `require.main.require('playwright')` ; frappe
  dans la palette par `keyboard.insertText` lettre par lettre (`typeLines` enverrait Escape) ; sélection de texte par
  `mouse.down` / `moveTo` / `mouse.up` (pour démarrer exactement à 194,9, `dragAt` commence 0,9 s plus tôt).
- Fragile : le délai d'écriture des consultations (1-20 s mesurés ; 60 s max prévus). Si les récents ne sont pas conformes,
  le journal affiche « récents NON conformes : … » et la prise continue avec l'état naturel.
- La fusion suppose que la partie A finit sur `/browse/models` avec la barre latérale ouverte, et que ses récents sont
  ceux de `ids.recents` (sinon seule la fin de la liste de la palette change).
