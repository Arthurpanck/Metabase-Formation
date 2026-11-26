# Grandes infographies traduites (lot a)

Décompte : **3 `remplacee`** (`infographies_a.jsonl`), dimensions identiques aux originaux, planches et zooms regardés.
- `cheat-sheets/which-chart-to-use.webp` (2212 × 2327) : « Quel graphique choisir ? »
- `cheat-sheets/which-map-to-use.webp` (3456 × 3362) : « Quel type de carte choisir ? »
- `cheat-sheets/sql-cheat-sheet.webp` (5916 × 3430) : « Aide-mémoire SQL »

## Méthode (celle de `schemas.md`, outillée pour des centaines de libellés)
- Une page par image (`schemas/<nom>.html`) : l'original en fond, rendue par `node schemas/rendre_infographie_a.js <nom>.html <LOC>`
  (copie de `rendre.js` ; `APERCU=fichier.png` pour un aperçu sans écrire, liste des textes réduits en sortie).
- `schemas/infographie_a.js` : pour chaque libellé on donne seulement **une zone et le français**. Le script mesure dans
  l'original la boîte de l'encre, la ligne de base, la hauteur des capitales (→ corps Lato), la couleur de l'encre et du
  fond, masque l'anglais puis écrit le français ; il réduit le corps si le texte dépasse la largeur permise (`max`).
  Options : rotation (titres d'axes), lignes ajoutées sans anglais dessous, fond moyen pour les fonds texturés,
  recopie d'un morceau de l'original devant le texte (icônes des bandeaux, recentrées) ou après (`customers` en chasse fixe).
- Zones relevées avec un petit découpage XY (`/tmp/images_fr/lignes.py`, numpy) puis vérifiées sur des découpes PIL.
- Terminologie : page traduite (aide-mémoire SQL : tous les titres d'encadrés repris de la page), glossaire Metabase
  (Cascade, Jauge, Camembert, Barres horizontales, Tableau croisé dynamique, Entonnoir, Carte à épingles, Carte par
  région, Métrique, Regroupée en classes → « (classes) »). Restent en anglais : SQL, noms de tables/colonnes
  (Sum of Total → « Somme de Total », Created At : mois), données des tableaux, produits.

## Écarts connus
- Réductions de corps de 3 à 11 % sur quelques lignes (le français est plus long) ; quelques phrases raccourcies
  (« CA » pour chiffre d'affaires dans les questions, « Recherche et dév. »).
- Cartes : paragraphes reflués, une ligne ajoutée sous « Carte à épingles », « Carte en grille » et une légende de données.
- Graphique en aires et graphique combiné : légendes redessinées (pastilles + texte) pour loger le français.
- Les libellés de tuiles des cartes (OpenStreetMap) et les nombres (séparateurs anglais) sont inchangés.
- Un autre agent a écrit `schemas/infographie.js` en parallèle : mes fichiers portent le suffixe `_a` pour ne pas l'écraser.
