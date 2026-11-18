# Partie C — 170,0 → 262,5 s (fin) — Metabase 0.65.6 FR

Scénario : `scenes_c.js` (lancé via `scenes.js`). Test chronométré : `test_tip.js` (infobulles de la courbe, à ne pas fusionner).

## Scènes et instants (t = original)
| Scène | Plage | Contenu |
|---|---|---|
| `c_amorce` | sans tempo | ouvre « Résumer » (fourni par B à la fusion → à supprimer) |
| `c_cumul` | 170,0 → 183,4 | `at(170)+anchor(170)` ; pastille « Somme de Total » 177,0/177,6 → sélecteur de colonne ; « Retour » 178,25/178,9 ; « Moyenne de ... » 179,45 ; « Somme cumulée de ... » 180,0/180,6 ; Total 181,0 → Tax 181,5 → Total 182,0/182,6 ; anchor(183,0) après rendu |
| `c_infobulles` | 183,4 → 198,25 | point 3 (2027) 189,1 ; détour 190,45 ; point 4 (2028) 191,1 ; bascule tableau 197,25/198,1 ; anchor(198,25) |
| `c_visualisation` | 198,25 → 211,75 | « Visualisation » 200,75/201,3 (anchor 201,5) ; survols Camembert 210,5, Barres horizontales 211,0, Aire 211,25 ; fil d'Ariane « Sample Database » 211,5/211,6 ; anchor(211,75) après rendu de la page |
| `c_accounts` | 211,75 → 232,1 | carte « Accounts » 212,75/213,8 (anchor 214,0) ; repos (600,75) 214,6 ; **défilement horizontal** 221,2→222,1 ; en-têtes « Active Subscription » 223,0 et « Country » 225,9 (infobulles) ; « Résumer » 231,75/232,1 |
| `c_regrouper` | 232,1 → 245,75 | « Active Subscription » 236,25/238,15 (anchor 238,5) ; molette 244,0→244,7 ; « Country » 245,0/245,6 ; anchor(245,75) carte affichée |
| `c_carte` | 245,75 → 262,5 | survols États-Unis 249,75, Canada 250,75, France 252,4 ; repos dans l'océan (520,720) 254,1 ; `at(262.5); anchor(262.5)` |

Navigation : `clickAt` pose `anchor(t)` juste avant le clic qui navigue, puis `anchor(t+0,15)` après le rendu (211,6→211,75 ; 213,8→214,0).

## Écarts de version (0.65.6 vs original)
1. **Le sélecteur de colonne reste ouvert** après le choix de « Total » (l'original le referme) → touche Échap (invisible) juste après le rendu de la courbe cumulée.
2. Liste « Fonctions de base » : 8 entrées, **pas d'« Écart type »** (l'original avait « Standard deviation of … ») ; section « Métriques » repliée en dessous.
3. Années de la base décalées de +3 : 2025…2029 au lieu de 2022…2026. Points survolés = 3ᵉ et 4ᵉ : **2027 = 757,457.93 (+206.15%)**, **2028 = 1,334,524.97 (+76.18%)** (valeurs identiques à l'original 2024/2025). Tableau : 2025 42,156.87 / 2026 247,412.89 / 2027 757,457.93 / 2028 1,334,524.97 / 2029 1,510,621.68.
4. Infobulle de point : « 2027 » puis « ● Somme cumulée de Total 757,457.93 +206.15% » (plus de libellé « Compared to previous year » ni « Created At: »).
5. 0.65 : en arrivant sur le point suivant **par-dessous** la courbe, l'infobulle s'affiche puis disparaît après ≈ 0,6 s ; par-dessus, elle reste → petit détour au-dessus de la courbe entre les deux points ; ces trois survols sont faits à vitesse réelle même en `--debug` (`survolReel`).
6. Panneau Visualisation : ordre et noms différents (Courbe, Aire, Barres, Combiné / Tendance, Barres horizontales, Cascade, Nuage de points / Camembert, Table, Tableau croisé dynamique) ; « AUTRES GRAPHIQUES » **replié** (Nombre, Jauge, Carte… non visibles). Survols : Camembert → Barres horizontales → Aire (l'original : Number → Funnel → Bar). Il s'ouvre à gauche et referme « Résumer », comme l'original.
7. Fil d'Ariane depuis une question non enregistrée : **pas de fenêtre de confirmation** en 0.65.
8. Table Accounts : en 0.65 les colonnes suivent l'ordre de la base (… Trial Converted, **Active Subscription** (12ᵉ), Legacy Plan, Latitude, Longitude, **Country** (16ᵉ)) ; l'original les montrait en 7ᵉ/8ᵉ position. → **défilement horizontal** du tableau (étape en plus, 221,2-222,1, pendant « I can see that I have columns… »). La barre latérale de navigation reste fermée (comme l'original).
9. Booléens affichés **0 / 1** (original : false / true) dans le tableau, l'infobulle d'en-tête et l'axe de l'histogramme (0 = 2,031 ; 1 = 464).
10. Liste « Regrouper par » : seule la liste défile ; « Country » est la dernière ligne (au-dessus du bouton « Terminé »).
11. En prise réelle, le survol d'un en-tête affiche AUSSI une petite étiquette sombre avec le nom de la colonne au-dessus de l'en-tête (en plus de la fiche « Aucune description… » en dessous) ; absente de l'original.
12. Bulle d'état de Chrome (URL courte `localhost:3003/browse/databases/1-sample-database`, `…/table/6-accounts`) possible pendant les survols des liens du fil d'Ariane et de la carte « Accounts » (non raccourcie : URL courtes).

## Libellés FR exacts vus à l'écran (pour le traducteur)
- Panneau : « Résumer par », pastille « Somme de Total » → « Somme cumulée de Total », « Regrouper par », champ « Rechercher... », « Created At » + « par année », groupes « ORDERS » / « PRODUCT », bouton « Terminé ».
- Sélecteur de colonne : en-tête « < Somme de ... » (bouton « Retour »), puis « < Somme cumulée de ... » ; groupes « Orders », « User », « Product » ; colonnes Subtotal, Tax, Total, Discount, Quantity.
- Liste des fonctions : en-tête « Fonctions de base » : « Nombre de lignes », « Somme de ... », « Moyenne de ... », « Nombre de valeurs distinctes de ... », « Somme cumulée de ... », « Décompte cumulatif des lignes », « Minimum de ... », « Maximum de ... » ; puis « Métriques ».
- Titres : « Somme de Total par Created At: Année » → « Somme cumulée de Total par Created At: Année » ; axes « Somme cumulée de Total » / « Created At: Année » ; sous le graphique « Voir [Tout le temps] par [Année] ».
- Bascule tableau/graphique (icônes sans texte, au centre du pied) : « Basculer vers les données » / « Basculer vers la visualisation » (aria-label) ; pied « Affichage de 5 lignes ».
- Bouton « Visualisation » (bas gauche) ; panneau : Courbe, Aire, Barres, Combiné, Tendance, Barres horizontales, Cascade, Nuage de points, Camembert, Table, Tableau croisé dynamique, « AUTRES GRAPHIQUES », bouton « Terminé ».
- Page de la base : titre « Bases de données », lien « Découvrir nos données », fil « BASES DE DONNÉES > SAMPLE DATABASE », cartes Accounts, Analytic Events, Feedback, Invoices, Orders, People, Products, Reviews.
- Table : « Sample Database / Accounts », boutons « Filtre », « Résumer », « Éditeur », « Sauvegarder » ; pied « Affichage des 2,000 lignes premiers ».
- Infobulles d'en-tête : Active Subscription = « Aucune description / Aucun type spécial / 2 valeurs distinctes / 0, 1 » ; Country = « Aucune description / Pays / 134 valeurs distinctes / AE, AF, AG, AL, AM, AR, AT, AU, B… ».
- Résumer sur Accounts : pastille « Nombre » (par défaut), groupe « ACCOUNTS ».
- Histogramme : « Nombre par Active Subscription », axe « Nombre », barres « 0 » et « 1 », pied « Affichage de 2 lignes ».
- Carte : « Nombre par Country », légende « 1 - 28 / 46 - 69 / 79 - 124 / 157 - 171 / 312 + », pied « Affichage de 134 lignes » ; infobulles « Country: United States of America / Nombre: 312 », « Country: Canada / Nombre: 24 », « Country: France / Nombre: 160 ».

## Contrôles faits
- `--reset` + compte neuf + `--debug --explore` : TERMINÉ deux fois de suite (d4, d5) ; captures vérifiées (état attendu à chaque étape, fin = carte « Nombre par Country », curseur au repos dans l'océan, sans infobulle).
- Prise chronométrée réelle (`essai.mkv`, sur un Xvfb :103 à part pour ne pas gêner les autres parties) : TERMINÉ ; retards ≤ 1,3 s (recalés par les anchors) ; images extraites aux instants clés : infobulle 2028 stable de 191,25 à 194 s, défilement horizontal fluide, infobulles d'en-tête et de carte présentes.

## Points fragiles
- Points de la courbe : `main svg path[stroke="#88BF4D"][fill^="hsla(0, 0%, 100%"]` (couleur de la série par défaut).
- Pays de la carte : fractions de la boîte du plus grand SVG (`surCarte`) : USA (0.21, 0.45), Canada (0.172, 0.193), France (0.488, 0.38) ; vérifiés par le texte de l'infobulle dans le journal (`infobulle USA/Canada/France`).
- Défilement horizontal : 16 × `wheel(160, 0)` au-dessus du tableau ; il faut que « Country » soit visible avant le survol (vérifié sur capture).
- Échap après « Total » : si une future version referme seule le sélecteur, le `if (vis(dialog))` l'évite.
