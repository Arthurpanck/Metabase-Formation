# Vague 2 : tutoriel Learn MongoDB (9 images)

**Décompte : 9 `remplacee`**, 0 gardée. Toutes les images sont faites sur des données synthétiques.

## Base
- MongoDB 7 (conteneur `mongo`), base `sample_mflix` générée par `scripts/v2_mongo/generer_donnees.mongosh.js` :
  21 349 films inventés de 1903 à 2016 (title, year, released, genres, runtime, rated, awards{}, lastupdated, imdb{rating,votes,id},
  countries, type, tomatoes{viewer{},critic{}}…), plus comments, embedded_movies, theaters et users. La note moyenne baisse
  jusqu'en 2012 puis remonte, comme dans l'original.
  `complement_classifications.mongosh.js` ajoute les classifications rares (M, Not Rated, OPEN…).
- Elle est connectée à Metabase 3003 sous le nom **« My MongoDB »** (id 3, table movies = 27), le nom de l'original.
  Le contenu se trouve dans la collection « Films (MongoDB) » : 5 questions et le « Tableau de bord des films ».
  Ils sont créés par `preparer.js` et `maj_dashboard.js`, et leurs ids sont dans `ids.json`.
- J'ai aussi changé un réglage : sur le champ `year` (272), `number_separators: '.'`, pour afficher 1903 et non 1,903.

## Leçons
1. **Le générateur pseudo-aléatoire de mongosh** : un LCG `s*1103515245 % 2^31` dépasse 2^53 en JS et perd de la précision.
   Des valeurs rares n'apparaissent alors jamais. Il faut vérifier les `distinct()` après génération, ou utiliser un
   générateur 32 bits (`Math.imul`).
2. **Le driver Mongo de v65 éclate les sous-documents** en colonnes (`Imdb: Rating`, `Imdb: Votes`…) dans la vue table.
   La table de l'original montre des colonnes JSON (`Imdb`, `Awards`), alors que l'écran v65 est différent.
3. **Les colonnes de la table sont virtualisées** : pour trouver une colonne lointaine, il faut défiler avec
   `page.mouse.wheel(dx, 0)` en boucle, jusqu'à ce que `getByText('Rated')` existe. Ensuite, on recale par corrections
   successives après une attente d'environ 700 ms. Modifier `scrollLeft` sur un élément du DOM ne marche pas.
4. **La liste de valeurs du filtre** (après « Filtrer par cette colonne ») est elle aussi virtualisée. Toute la liste
   défile, case « Tout sélectionner » comprise. Les valeurs viennent de `/api/field/<id>/values`, et
   `POST /api/field/<id>/rescan_values` les relit après une modification des données.
5. **Le bouton « Afficher la requête native »** : `getByRole('button', {name})` échoue. Il faut passer par
   `page.locator('button[aria-label="Afficher la requête native"]')`. Pour une question native, « Ouvrir l'éditeur »
   ouvre aussi la barre de référence des données ; on la ferme avec `svg.Icon-close` visible.
6. **Bouton de réglages du graphique** : `getByTestId('viz-settings-button')` ouvre les onglets Données, Affichage et Axes.
   Pour atteindre la section Axe Y, on défile la barre latérale avec la molette au-dessus d'elle.
7. **Tableau de bord** : sa largeur maximale est fixe. Pour un cadrage serré, il faut rogner sur l'union des
   `[data-testid="dashcard"]`. Les couleurs se règlent avec `series_settings.<col>.color` et `pie.colors`.
   `pie.slice_threshold` règle le regroupement en « Autre ».
8. **Traduction FR maladroite de Metabase** : le filtre relatif s'affiche « Released est dans le/la 50 années précédentes ».
   C'est le vrai libellé de l'écran, je l'ai laissé tel quel.

Suggestion pour `mb.js` : ajouter un helper `defilerTableJusqua(page, texteColonne, xCible)`.
