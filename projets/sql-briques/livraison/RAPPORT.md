# Rapport — « Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN » (création, Avancé 03 proposé)

Session A du chantier « bloc SQL de la playlist Avancé » (12 décembre 2026), branche `claude/sql-briques`.

## Livrables (ce dossier)

| Fichier | Contenu |
|---|---|
| `Les briques du SQL dans Metabase - WHERE, GROUP BY, JOIN, CASE WHEN.mp4` | vidéo habillée, **3:46** (225,9 s), 1920×1080, 30 i/s, −16,3 LUFS, crête −4,2 dBFS |
| `… (sans habillage).mp4` | même contenu sans miniature d'ouverture ni fin animée (221,4 s) |
| `… - miniature.png` | 1280×720, pastille **Avancé**, titre « Les briques du SQL » |
| `fiche.json` | titre, description, hashtags, durée, rang proposé (**03**), prérequis, renvois |

Rien n'a été déposé dans `videos_fr_entreprise/` ni dans `playlists.json` / `PLAYLISTS.md` : la renumérotation se fait à
l'intégration. Nom de fichier proposé : `3-avance/03 - Les briques du SQL dans Metabase - WHERE, GROUP BY, JOIN, CASE WHEN.mp4`.

## Titre

La consigne proposait « Les briques du SQL dans Metabase : filtrer, résumer, joindre, catégoriser » (74 caractères) ;
`controles.py` refuse un titre de plus de 70 caractères. Titre retenu : **« Les briques du SQL dans Metabase : WHERE,
GROUP BY, JOIN, CASE WHEN »** (67) : il commence par le titre court cité à l'oral (« Les briques du SQL ») et nomme les
quatre briques par leur mot-clé. La description reprend « filtrer, résumer, joindre, catégoriser ».

## Contenu (28 répliques)

| Temps (habillée) | Plan | Contenu |
|---|---|---|
| 0:02-0:22 | motion | titre ; une requête = une question posée à la base (SELECT COUNT(*) … IS NULL → « Votre base ») ; la table ORDERS (vraies lignes 1 à 5), une ligne = une commande, une colonne = une information ; une requête, des briques (SELECT … FROM + WHERE, GROUP BY, JOIN, CASE WHEN) |
| 0:22-1:31 | Metabase | PRODUCTS 200 lignes → `WHERE CATEGORY = 'Gizmo'` 51 → `AND PRICE < 30` 9 → `OR CATEGORY = 'Widget'` sans parenthèses **56** (des Gizmo à plus de 30 reviennent) → parenthèses **14** → `IN ('Gizmo', 'Widget')` 14 → `LIKE '%Wallet%'` 11 → ORDERS `DISCOUNT = NULL` « Aucun résultat » → `IS NULL` (colonne DISCOUNT vide) → `IS NOT NULL` 1 915 |
| 1:31-1:44 | motion | GROUP BY : des commandes rangées par client, une ligne par groupe ; COUNT, SUM, AVG |
| 1:44-2:00 | Metabase | `SELECT USER_ID, COUNT(*), SUM(TOTAL), AVG(TOTAL) … GROUP BY USER_ID` : 1 746 lignes ; règle « soit dans le GROUP BY, soit dans un calcul » |
| 2:00-2:20 | motion | JOIN : PRODUCTS et REVIEWS reliés par l'identifiant ; INNER (correspondances) / LEFT (toute la table de gauche, NULL) ; renvoi « Comprendre ce qu'est une jointure », playlist Intermédiaire |
| 2:20-2:38 | Metabase | PRODUCTS / REVIEWS : INNER JOIN 1 112 → LEFT JOIN 1 136 → `WHERE REVIEWS.ID IS NULL` 24 produits sans avis |
| 2:38-2:49 | motion | CASE WHEN : première condition vraie, ELSE, END ; trois commandes réelles classées |
| 2:49-3:04 | Metabase | colonne `TAILLE` (Grande ≥ 100, Moyenne ≥ 50, Petite), puis `GROUP BY TAILLE` : 3 lignes (5 755 / 8 603 / 4 402) |
| 3:04-3:19 | motion | le pont : Filtre → WHERE, Résumer → GROUP BY · COUNT, SUM, AVG, Joindre des données → JOIN, Colonne personnalisée → CASE WHEN |
| 3:19-3:31 | Metabase | question graphique « Commandes par taille » → « Afficher le SQL » : Taille → CASE WHEN, « Discount est vide » → IS NULL, résumé → COUNT(*) / GROUP BY |
| 3:31-3:46 | motion + fin | les quatre briques ; « Vidéo suivante : Requêtes SQL dans Metabase » ; fin animée commune |

Non traité, laissé à la 04 (son script relu) : ordre d'exécution, HAVING, alias (un seul `AS TAILLE`, sans explication),
CTE, découpage. La 04 montre aussi « Afficher le SQL » sur une autre question (filtre, résumé, tri) : ici il n'est montré
qu'une fois, sur la colonne personnalisée `case` et le filtre « est vide », ce que la 04 ne montre pas.

## Méthode

Création « la voix fait le tempo » (chaîne de `what-is-a-metric/refonte` et `sql-ordre-cte-decoupage`) : texte →
glossaire → voix → timeline → gestes calés sur les mots → prise réelle → motion rendu image par image → montage. Détail
des fichiers et commandes : [`../README.md`](../README.md).

- **Metabase 0.65.9.4** (`mirror.gcr.io/metabase/metabase:latest`), compte neuf et `preparer_donnees.py --reset` avant
  chaque prise ; base d'exemple d'origine (SQLite, noms en majuscules comme l'Avancé 02). Glossaire extrait de l'image
  filmée (`i18n/metabase-v0.65.9.4/`, ajouté ; le lien `i18n/actuel` n'a pas été déplacé).
- **Prise en 1024×576 CSS** (dpr 2,34375) : l'interface est 1,25 fois plus grande qu'en 1280×720 ; code ≈ 28 px à la
  sortie avec un zoom ×1,13 pendant les démos de l'éditeur (le compteur « Affichage de … lignes » reste dans le cadre).
  Poignée de l'éditeur tirée vers le haut à chaque ouverture : ~6 lignes de résultat visibles. Xvfb 2400×1600 (la barre
  de Chrome fait 204 px à ce facteur).
- **Démo vérifiée par le scénario** : après chaque étape, le SQL de l'éditeur est comparé au texte attendu, et le compteur
  de lignes à la valeur attendue (51, 9, 56, 14, 14, 11, 0, 1 915, 1 746, 1 112, 1 136, 24, 3) : la prise échoue sinon.
- Motion design : `anim/anim.html` (style des refontes récentes : fond paysage, Lato, cartes blanches, briques
  colorées aux couleurs des blocs de l'éditeur graphique), texte ≥ 30 px, titres 54 px ; données réelles (lignes 1 à 5
  d'ORDERS, produits 1 à 3 et leurs avis, commandes 117,03 / 63,32 / 39,72) ; le GROUP BY animé est un exemple
  illustratif (clients A, B, C).

## Voix (ElevenLabs)

Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, `generer_voix_api.py` (clé injectée par le proxy). Réplique 18 testée seule
(INNER JOIN, LEFT JOIN, NULL bien lus), puis les 27 autres, **une génération par réplique, aucune régénération**.
**2 758 caractères envoyés** (plafond 3 000). Aucune voix existante réutilisable : la playlist n'avait aucune de ces
phrases. Deux silences insérés sans crédit (`coupures.json`) : après « Il faut IS NULL, » (1,3 s, pour voir le résultat)
et après « comme une autre. » (1,0 s, le temps de taper `GROUP BY TAILLE`).

## Contrôles

| Contrôle | Résultat |
|---|---|
| Glossaire (`glossaire.py verifier … --ecran`, v0.65.9.4) avant la voix | **0 bloquant** |
| Sonie / crête (vidéo habillée) | −16,3 LUFS / −4,2 dBFS |
| Silences (`silencedetect` −40 dB, 2,5 s) | aucun hors miniature d'ouverture et fin animée |
| Whisper medium sur la voix finale | 461 mots ; la fin de la 22 était sautée sur le fichier long, retrouvée en transcrivant le clip seul |
| Retards des gestes sur leur mot (`retards.json`) | ≤ 0,8 s |
| Planches pleine résolution | v1 à v4 relues (corrections : cadrage, curseur qui cachait le code, survols, pont) |
| QA indépendante | voir ci-dessous |

## Écarts par rapport à la consigne

- **Nombres au-delà de 2 000 lignes** : Metabase n'affiche que « Affichage des 2 000 premières lignes » ; la voix ne cite
  donc aucun total pour `IS NULL` (16 845) ni pour la colonne TAILLE.
- **Jointure sur PRODUCTS / REVIEWS** plutôt que PEOPLE / ORDERS (19 514 lignes en LEFT JOIN, au-delà de 2 000) : 1 112
  → 1 136 lignes, 24 produits sans avis, comptes lisibles à l'écran.
- **Traductions défectueuses de la 0.65.9.4 corrigées à l'affichage** (comme `corrigerTraduction` des vidéos SQL
  précédentes) : « Affichage des 2 000 lignes premiers » → « … premières lignes », « C''est ici… » → « C’est ici… ».
  Boutons Metabot et durée d'exécution masqués (IA hors sujet ; durée mal traduite).
- `>=` s'affiche « ≥ » dans l'éditeur (ligatures de la police de CodeMirror), comme dans l'Avancé 04.

## QA indépendante

(à compléter)

## Temps et coûts

(à compléter)

## Outils communs

Aucun fichier de `outils/` modifié. Scripts propres au projet dans `outils_projet/` (dont deux repris de
`what-is-a-metric/refonte` : `nettoyer_clips.py`, et `voix_temps.py` étendu : fin de voix par réplique, retranscription
d'une réplique sautée par Whisper) ; `anim/rendre.js` repris du même projet.
