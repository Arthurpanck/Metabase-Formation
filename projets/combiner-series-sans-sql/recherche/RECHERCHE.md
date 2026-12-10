# Recherche : répartition empilée + courbe d'un total global, sans SQL (Metabase 0.65.9.2 FR)

Testé le 10 décembre 2026 dans un vrai Metabase **v0.65.9.2** en français (image `mirror.gcr.io/metabase/metabase:latest`),
base d'exemple, compte administrateur. Objets créés par `creer_objets.py` (collection « Recherche combiner ») ; chaque
écran a été capturé par les scripts `explorer_*.js` (PNG + arbre d'accessibilité), les plus parlants sont dans `captures/`.

**Cas testé** (équivalent du cas réel « jours d'absence par type + nombre d'agents ») : sur 2026, par mois,
chiffre d'affaires (`Somme de Total`) **réparti par catégorie** de produit (Doohickey, Gadget, Gizmo, Widget), en barres
empilées, axe de gauche ; et le **nombre de clients distincts du mois**, toutes catégories (`Valeurs distinctes de User ID`),
en courbe, axe de droite.

Pourquoi le total ne se déduit pas de la répartition : un client qui achète dans deux catégories compte dans les deux.
Additionner les clients des 4 catégories donne **405** en décembre 2026 pour **360** clients réels (201 pour 185 en janvier).
Même chose pour les agents : un agent absent sous deux types compte deux fois.

| Mois 2026 | Doohickey | Gadget | Gizmo | Widget | CA total | Clients distincts |
|---|---|---|---|---|---|---|
| janvier | 1 940 | 2 717 | 3 440 | 2 998 | 11 095 | 185 |
| juin | 3 807 | 4 108 | 3 465 | 4 138 | 15 518 | 238 |
| décembre | 4 909 | 5 758 | 6 300 | 7 764 | 24 730 | 360 |

## Le blocage, vérifié
Éditeur graphique, « Résumer » : `Somme de Total` **et** `Nombre de valeurs distinctes de User ID`, par
`Created At: Mois` **et** `Product → Category`. Le graphique n'affiche que la somme, réparti par catégorie ; la 2ᵉ
métrique reste listée sous « Axe Y » mais **n'est pas tracée**, et de toute façon elle serait elle aussi répartie par
catégorie (`captures/01_…`). Un seul « Regrouper par » pour toutes les métriques : confirmé.

## Verdicts

| Méthode | Marche ? | Résumé |
|---|---|---|
| **A. « Visualiser autrement » (tableau de bord)** | **OUI** | la question à 2 regroupements accepte une 2ᵉ question ; barres empilées par catégorie + courbe Clients à droite |
| B. Ancien « Ajouter une série » d'une carte | **n'existe plus** | barre d'outils d'une carte en édition (0.65.9.2) : filtre, Visualiser autrement, comportement au clic, remplacer, dupliquer, supprimer ; chaînes « Add series » / « Edit series » absentes de la traduction : remplacé par le visualiseur (Metabase 55) |
| **C. Une seule question (SumIf)** | **OUI** | 4 `SumIf` + `Nombre de valeurs distinctes de User ID`, par mois ; « Empiler » + série Clients en courbe, axe « Droite » forcé |
| D. SQL `UNION ALL` (méthode de l'utilisateur) | oui | même rendu, mais un seul axe nommé « valeur » des deux côtés, et le filtre de date d'un tableau de bord ne s'y relie pas sans variable SQL |

### A. « Visualiser autrement » sur un tableau de bord — marche
Chemin : tableau de bord en édition → survol de la carte « Chiffre d'affaires par mois et par catégorie » (2
regroupements) → icône « Visualiser autrement » → « Ajouter plus de données » → « Clients par mois » → « Terminé ».
- **Accepté** : le visualiseur garde les 2 regroupements (pastilles `Created At: Mois` et `Product → Category`) et
  aligne « Clients par mois » sur le même mois (`graph.dimensions` = mois, catégorie, mois de la 2ᵉ source).
- **Mais par défaut tout est empilé** : Clients devient une 5ᵉ tranche (fine) en haut des barres (`captures/04`).
  Le type « Combiné » ne règle rien : il met en courbe **la dernière série de catégorie** (Doohickey), pas Clients
  (`captures/05`). Il faut régler les séries à la main.
- **Réglages qui marchent** (« Paramètres » → onglet « Affichage », en bas, une ligne par série avec sa flèche) : série
  « Clients par mois » → « Type d'affichage » courbe, « Style de ligne » pointillés, « Position de l'axe des ordonnées »
  « Droite ». Les barres restent empilées (« Empilement » : « Empiler », hérité de la question), la courbe n'est pas
  empilée (`captures/06`, `07`, `08`).
- **Noms de séries** : « Chiffre d'affaires par mois et par catégorie: Doohickey »… (nom de la question + valeur) ;
  légende illisible → renommer chaque série dans son champ (Doohickey, Gadget, Gizmo, Widget, Clients).
- **Titre** : si on ne retape pas le titre (champ « Ajouter un titre » en haut du visualiseur), la carte s'affiche
  « Chiffre d'affaires par mois et par catégorie: Doohickey ⌄ » sur le tableau de bord (`captures/09`). Retapé, il est
  enregistré.
- **Axes** (onglet « Axes ») : « Libellé de l'axe gauche » **vide** par défaut (aucun titre à gauche sur la carte),
  « Libellé de l'axe droit » = nom de la série ; « Séparer l'axe des ordonnées si nécessaire » activé.
- **Couleurs** : le visualiseur réattribue la palette (Doohickey bleu, Widget rouge…) : à reprendre si l'on veut les
  couleurs habituelles.
- **Limites** :
  - **granularité identique** : rien ne l'impose. « Clients par semaine » est accepté sur un axe mensuel et donne un
    graphique faux (barres fines, points à zéro, `captures/10`) : prendre deux questions au **même** regroupement temporel ;
  - le graphique combiné **n'existe que sur ce tableau de bord** (réglages dans la carte, pas de question enregistrée) ;
  - **filtres du tableau de bord** : à relier **pour chaque source** (« Assurez-vous de faire une sélection pour chaque
    série, sinon le filtre ne fonctionnera pas sur cette carte. », `captures/11`) ;
  - la 2ᵉ question peut venir d'une **autre table** (seule condition : la même colonne de temps au même regroupement).
- Tri : axe temporel, pas de tri à régler. Toutes les questions de la collection sont proposées, aucune n'est grisée.

### C. Une seule question dans l'éditeur — marche
« Résumer » : `SumIf([Total], [Product → Category] = "Doohickey")` nommée « Doohickey » (idem Gadget, Gizmo, Widget)
+ `Nombre de valeurs distinctes de User ID` nommée « Clients », par `Created At: Mois`.
- Sans rien régler : barres groupées, **Clients déjà à droite** (« Séparer l'axe des ordonnées si nécessaire »).
- **Piège** : dès qu'on coche « Empiler » (onglet « Affichage »), l'axe de droite disparaît et la courbe s'écrase au
  pied des barres (`captures/12`) : il faut **forcer** « Position de l'axe des ordonnées » → « Droite » sur la série
  Clients (bouton « … » de la série, onglet « Données »), avec « Type d'affichage » courbe et « Style de ligne »
  pointillés (`captures/13`).
- Onglet « Axes » : « Libellé de l'axe gauche » / « Libellé de l'axe droit » séparés (`captures/14`).
- Avantages : une question enregistrée, réutilisable partout (tableaux de bord, alertes, abonnements). Limites : **une
  expression par modalité**, liste figée (une nouvelle catégorie, un nouveau taux d'absence = une expression à ajouter).

### D. SQL (pour comparaison)
`UNION ALL` de « mois, catégorie, somme » et « mois, 'Clients', nombre distinct » ; série « Clients » réglée en courbe
pointillée à droite : même graphique (`captures/15`). Défauts propres à l'astuce : les deux axes s'appellent « valeur »
(une seule colonne pour deux unités), il faut du SQL, et un filtre de date de tableau de bord ne s'y relie pas sans
variable (message « Une variable de date dans cette carte ne peut être connectée qu'à un type de temps… »).

## Conséquence pour la vidéo
A répond au cas de l'utilisateur **sans formule** et reprend exactement son idée (deux questions réunies) : c'est la
méthode principale, à sa place dans le bloc « tableaux de bord ». C est montrée ensuite, plus brièvement, pour avoir le
même graphique dans **une seule question**. Pièges à montrer ou à éviter à l'écran : régler les séries (pas « Combiné »),
renommer les séries, retaper le titre, nommer l'axe de gauche, et en C forcer « Droite » après « Empiler ».

## Refaire
```bash
python3 projets/combiner-series-sans-sql/recherche/creer_objets.py          # objets de test -> recherche/ids.json
node projets/combiner-series-sans-sql/recherche/explorer_a5.js travail/combiner-series/recherche/a5   # etc.
```
