# Préparer un fichier Excel / CSV pour Metabase : ce qui marche, testé

Tests réels sur **Metabase 0.65.9.1** (Docker `mirror.gcr.io/metabase/metabase:latest` du 9 décembre 2026), base de
stockage PostgreSQL 16, imports par l'API (`POST /api/upload/csv`, `POST /api/table/:id/append-csv` et `replace-csv`),
soit plus de **120 fichiers importés**. Scripts et résultats bruts : [`tests_formats/`](tests_formats/). Lecture du code
source (`src/metabase/upload/types.cljc`, `parsing.clj`, `impl.clj`) et des issues GitHub :
[`tests_formats/RECHERCHE_code_source.md`](tests_formats/RECHERCHE_code_source.md).

## L'essentiel en 8 règles

| # | Règle | Pourquoi (testé) |
|---|---|---|
| 1 | **Une seule ligne d'en-tête, en ligne 1.** Pas de titre au-dessus, pas de ligne vide, pas de ligne « Total », pas de colonne vide à droite. | Titre au-dessus : les vrais noms de colonnes deviennent une ligne de données, **toutes** les colonnes passent en texte (« Unnamed Column »). Ligne « Total » : importée comme une commande de plus, les sommes **comptent tout deux fois**, sans alerte. Ligne vide : une ligne de vides en plus (compte faussé). Colonnes vides à droite : colonnes « Unnamed Column ». |
| 2 | **Dates au format `aaaa-mm-jj`** (2024-01-31), date et heure `aaaa-mm-jj hh:mm` ou `hh:mm:ss`. | `31/01/2024`, `31-01-2024`, `31.01.2024`, `31/01/24`, `31 janvier 2024`, `31-janv-24`, `2024/01/31`, `01/2024`, `31/01/2024 14:30` : **texte** (pas de filtre de dates, pas de regroupement par mois). Acceptés aussi : `Jan 31, 2024`, `January 31, 2024` (anglais seulement), `2024-01-31T14:30:00`, avec `Z` ou `+01:00`. Une date en numéro de série Excel (`45322`) ou `20240131` devient un **nombre**. |
| 3 | **Montants : le nombre seul, sans symbole ni espace de milliers.** L'unité va dans l'en-tête : « Montant (€) ». | Excel exporte la valeur **telle qu'affichée** : `1 234,56 €` avec une espace insécable → l'import est **refusé** (« '1 234,56 €' n'est pas un nombre reconnaissable ») ou la colonne passe en texte selon le réglage. Avec une espace ordinaire, `1 234,56 €` passe en réglage français seulement. |
| 4 | **Virgule ou point décimal : comme votre Metabase affiche les nombres.** Regardez un nombre décimal dans n'importe quelle table : `1 234,56` → écrivez `1234,56` ; `1,234.56` → écrivez `1234.56`. | Metabase lit les nombres avec le réglage d'affichage de l'instance (Administration > Paramètres > Localisation), pas avec la langue du fichier. Réglage par défaut (`1,234.56`) : `1234,56` devient **123 456** et `12,5` devient **125**, **sans erreur** (la virgule est prise pour un séparateur de milliers). Réglage français (`1 234,56`) : `1234.56` devient du texte. |
| 5 | **Pourcentages en nombre décimal** : `0,125` plutôt que `12,5 %`. | `12%`, `12,5 %`, `12.5%` : texte dans tous les réglages. Le format « Pourcentage » se règle ensuite dans Metabase. |
| 6 | **Cellule vide pour une valeur manquante.** | `N/A`, `-`, `NULL`, `#N/A`, `#DIV/0!` dans une colonne de nombres : **toute la colonne** passe en texte (plus de somme possible). Les cellules vides restent des vides, la colonne garde son type. |
| 7 | **Codes avec un zéro devant : ajoutez-leur une lettre si vous voulez garder le zéro.** | `01000`, `06100` (codes postaux), `0612345678` (téléphones) : lus comme des **nombres**, le zéro disparaît (1000, 612345678). Les guillemets du CSV n'y changent rien. `+33612345678` et `FR-01000` restent du texte. SIRET et EAN-13 (14 et 13 chiffres) deviennent des entiers sans perte. Les numéros affichés en `7,33E+13` par Excel sont exportés tels quels : texte. |
| 8 | **Vrai / faux : `true`/`false`, `oui`… non.** | Booléens reconnus : `true`/`false`, `yes`/`no`, `y`/`n`, `t`/`f`, `1`/`0` (majuscules ou non). `VRAI`/`FAUX` (export d'Excel en français), `oui`/`non`, `x`/vide : texte (filtrable, mais pas un booléen). **Attention** : une colonne qui ne contient que des 0 et des 1 devient booléenne. |

## Ce qui n'est pas un problème (testé)

- **Séparateur** : virgule, point-virgule (« CSV » d'Excel en français), tabulation, barre verticale : détectés.
- **Encodage** : UTF-8 avec ou sans BOM, Windows-1252 (ancien « CSV » d'Excel), UTF-16 (« Texte Unicode » d'Excel) :
  accents corrects, même sur un fichier de 4 lignes.
- **Accents et espaces dans les en-têtes** : gardés à l'affichage (« Région », « Quantité ») ; le nom technique est
  translittéré. Majuscules réécrites : « Montant TTC » s'affiche « Montant Ttc » (renommable ensuite).
- **En-têtes en double ou vides** : « Montant », « Montant 2 », « Unnamed Column ».
- **Texte avec virgules, guillemets, retours à la ligne** : gardé si le fichier est un vrai CSV (Excel met les guillemets).
- **Espaces avant / après un nombre** : ignorés.
- **Grands nombres** : jusqu'à 9 223 372 036 854 775 807 ; au-delà, l'import échoue (« out of range for type bigint »).

## Pièges à connaître

- **Le fichier `.xlsx` n'est pas accepté** : enregistrer en CSV (une feuille = un fichier). Extensions acceptées : `.csv`,
  `.tsv`, `.txt`. Taille maximale : 50 Mo.
- **Fichier séparé par des virgules + virgules décimales sans guillemets** (`Bretagne,2024-01-31,1234,56,3`) : refusé
  (« Le nombre de colonnes dans les données (5) dépasse le nombre de colonnes dans l'en-tête (4) »). Un export de
  tableur met les guillemets ; un fichier écrit à la main ou par un script, pas toujours.
- **Sans ligne d'en-tête**, la première ligne de données devient l'en-tête (colonnes « Île De France », « 2024 01 31 »).
- **Colonne `id`** : aucun problème ; Metabase ajoute sa propre clé `_mb_row_id`.

## Ajouter ou remplacer des lignes (testé)

| Fichier ajouté | Résultat |
|---|---|
| mêmes colonnes, même ordre | ajouté |
| mêmes colonnes, autre ordre | ajouté (les colonnes sont retrouvées par leur nom) |
| une colonne en plus | ajouté, **la colonne est créée** (vide pour les anciennes lignes) |
| une colonne en moins | refusé : « Le fichier CSV ne contient pas des colonnes présentes dans la table : quantite » |
| une colonne renommée | refusé (colonne manquante + nouvelle colonne) |
| `N/A` dans une colonne de nombres | refusé : « 'N/A' n'est pas un nombre reconnaissable » |
| `05/04/2024` dans une colonne de dates | refusé : « '05/04/2024' n'est pas une date reconnaissable » |
| `30.50` (point) en réglage français | refusé : « '30.50' n'est pas un nombre reconnaissable » |
| `2,5` dans une colonne d'entiers | ajouté, la colonne devient décimale |
| « Remplacer les données » | toutes les lignes remplacées, mêmes contrôles que l'ajout |

Un ajout refusé ne modifie rien : on corrige le fichier et on recommence.

## Exemple réel : le même classeur exporté deux fois

`tests_formats/classeur_utilisateur.xlsx` (formats Excel courants : date `jj/mm/aaaa`, montant `# ##0,00 €`, remise en
`%`, code postal `01000`, booléen) puis `classeur_prepare.xlsx` (mêmes données préparées), exportés par LibreOffice Calc
en français (« Texte CSV », point-virgule, UTF-8, **valeurs telles qu'affichées**, comme Excel) :

| Colonne | Export tel quel | Import (réglage français) | Import (réglage par défaut) | Préparé | Import (fr) | Import (défaut) |
|---|---|---|---|---|---|---|
| Date commande | `31/01/2024` | **import refusé** (montant) | texte | `2024-01-31` | date | date |
| Montant TTC | `1 234,56 €` | « n'est pas un nombre reconnaissable » | texte | `1234,56` | nombre 1 234,56 | **123 456** |
| Remise | `12,5%` | — | texte | `0,125` | nombre | **125** |
| Code postal | `01000` | — | 1000 | `01000` | 1000 | 1000 |
| Payé | `VRAI` | — | texte | `VRAI` | texte | texte |

D'où la règle 4 : regarder d'abord comment Metabase affiche les nombres.
