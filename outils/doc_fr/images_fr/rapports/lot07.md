# Lot 07 — rapport

Instance : http://localhost:3001 (v0.65.7.2, open source). Collection créée : « Couche sémantique et partage (lot 07) » (id 10).
Scripts : `outils/doc_fr/images_fr/scripts/lot07/` (un script par image, `_commun.js` avec `carte()`, `tableau()`, `union()`).

## Décomptes (61 images)
| statut | nb |
|---|---|
| remplacee | 24 |
| impossible | 17 (16 transformations : pas de base compatible ; 1 liste de contrôle admin qui n’existe plus) |
| pro | 14 (Bibliothèque/couche sémantique, graphe de dépendances, remplacement de source, explorateur de schéma, cache granulaire) |
| schema | 4 |
| tiers | 2 |

## Leçons
1. **Métrique sans graphique sur sa page « À propos »** : une métrique créée par l’API (`type: 'metric'`) avec un regroupement temporel s’affiche quand même en grand nombre. La dimension temporelle par défaut se règle maintenant dans l’**onglet Dimensions** (`/metric/<id>/dimensions`) : clic sur « Created At », puis bouton « Définir par défaut », puis choix de l’unité dans « Sélectionnez un regroupement ». Un `PUT /card` avec `dimensions` est ignoré. Ajoute aussi `visualization_settings: {'graph.dimensions':['CREATED_AT'],'graph.metrics':['sum']}`. En v65, l’onglet Définition n’a plus de bloc « Default time dimension ».
2. **Segments et mesures par l’API** : `POST /api/segment` et `POST /api/measure` demandent une `definition` complète `{database, type:'query', query:{…}}`. Avec seulement `{source-table, filter}`, la réponse est 400. Les pages sont dans le Studio de données : `/data-studio/data/database/1/schema/1:/table/<t>/segments/<id>` (et `/measures/<id>`). Les onglets de table s’ouvrent avec `getByRole('tab', {name: 'Segments'|'Mesures'})`.
3. **Explorer** (`/explore`) : la zone de saisie est un éditeur d’expression. On clique un nom dans la liste, on tape `, `, on clique le suivant, puis `Échap` et le bouton « Exécuter ». Le type de graphique se choisit avec `[aria-label="bar icon"]`, la granularité avec « par mois » puis « Trimestre ».
4. **Éditeur de métrique** (`/metric/new`) : le hash base64 est ignoré, il faut tout faire dans l’interface (Sample Database > Orders, la pastille « Nombre » pour changer la formule). Pour agrandir la zone de résultat, cherche l’élément dont le `cursor` contient `resize` et fais-le glisser vers le haut. Bouton d’exécution : `button:has([aria-label="play icon"])`. Ferme la barre latérale (`sidebar-toggle`) **après** avoir choisi la table : sinon le sélecteur de données se ferme.
5. **Filtres d’une question** : ils sont masqués derrière le bouton compteur (`getByTestId('filters-visibility-control')`), puis on clique la pastille (`getByText(/^Created At est/)`). Pastilles de carnet : `getByText('Données', {exact:true}).filter({visible:true})`, car il existe un exemplaire caché.
6. **Libellés restés en anglais dans Metabase FR v65** (écran réel, gardé tel quel) : « To » et « Subject » dans l’abonnement e-mail, « is true / is false » dans les filtres booléens. L’infobulle du bouton de partage du tableau de bord dit « Part ».
7. **Tableaux de bord** : un filtre sans `parameter_mappings` n’est pas affiché ; mets `width: 'full'` pour une grille large. Pour une liste déroulante de filtre avec « Mettre à jour/Ajouter un filtre » plutôt que « Définir par défaut », ne mets pas de valeur par défaut et coche les valeurs dans le popover. Fréquence de l’abonnement : `input[value="toutes les heures"]` puis `getByRole('option')`.
8. Studio de données « Données connectées » : à moins de ~1700 px de large, la liste des tables défile sous le panneau de droite. Pour capturer la liste et le panneau ensemble, prends une fenêtre de 1800 px.

Suggestion pour mb.js : une fonction `attendreGraphiques(page)`, qui attend la disparition des squelettes `[data-testid="dashcard"] [class*="Skeleton"]`. Sans elle, les cartes d’un tableau de bord sont souvent capturées en cours de chargement.

Réglages touchés puis remis : visibilité du champ PEOPLE.PASSWORD (54) passée à « sensitive » le temps de la capture, puis remise à `normal` (vérifié). Mesure « Net Promoter Score » (id 1, Feedback) et segment « Utilisateurs actifs » (id 8, Accounts) créés et laissés en place. La métrique 178 et les tableaux de bord intermédiaires 5, 6, 7, 10 et 11 sont archivés.
