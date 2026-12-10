# Conception : « Répartition et total sur un même graphique Metabase, sans SQL »

Création originale (10 décembre 2026), Metabase **v0.65.9.2** FR. Statut : **version finale doublée livrée** (voir README) ; le prototype sans voix
(1re version du texte, 39 répliques) reste dans `apercu/`. Décisions de la session chef d'orchestre : A puis C,
≈ 3 min 45 visées (7-8 fusionnées, 37 retirée), courbe contrastée, libellés anglais de la base d'exemple acceptés.

## Le besoin (cas réel de l'utilisateur, transposé)
Un graphique par mois : **barres empilées** = un indicateur **réparti par type** (jours d'absence par taux : 50 % …
90 %), axe de gauche ; **par-dessus, une courbe** = un **autre indicateur, global** (nombre d'agents concernés), axe
de droite. Dans l'éditeur, un seul « Regrouper par » pour toutes les métriques : la répartition par type découpe aussi
le total. L'utilisateur s'en sortait en SQL (`UNION ALL`, le total injecté comme une fausse modalité, réglé en courbe).

## Exemple choisi (base d'exemple)
Sur **2026**, par mois : **chiffre d'affaires** (Somme de Total) **réparti par catégorie** (Doohickey, Gadget, Gizmo,
Widget), barres empilées ; **nombre de clients distincts du mois**, toutes catégories, en courbe pointillée à droite.
- Même structure que le cas réel : une somme répartie en 4 modalités + un **compte distinct global**, deux unités.
- **Non additif**, comme les agents : additionner les clients des 4 catégories donne 405 en décembre pour 360 clients
  réels (un client qui achète deux catégories compte deux fois). C'est précisément pourquoi le total ne peut pas venir
  de la répartition.
- Lisible : 12 barres, valeurs de 11 000 à 25 000 ; clients de 183 à 360 ; les deux montent ensemble.
- Noms de champs francisés par `preparer_donnees.py` (« Date de commande », « Produit → Catégorie », « Client »,
  « Total »), nombres au format français, comme les créations récentes.

## Méthodes testées (détail et captures : [recherche/RECHERCHE.md](recherche/RECHERCHE.md))
| | Méthode | Verdict |
|---|---|---|
| **A** | « Visualiser autrement » sur le tableau de bord, « Ajouter plus de données » | **marche** avec une question à 2 regroupements ; il faut régler la série ajoutée (courbe, axe « Droite »), renommer les séries, retaper le titre, nommer l'axe de gauche ; même regroupement temporel obligatoire (rien ne l'empêche, le graphique est faux sinon) ; filtre à relier pour chaque source |
| B | ancien « Ajouter une série » d'une carte | **n'existe plus** en 0.65 (remplacé par le visualiseur) |
| **C** | une seule question : un `SumIf` par catégorie + `Distinct([Client])`, par mois | **marche** ; piège : avec « Empiler », Metabase ne sépare plus les axes, il faut forcer « Droite » sur la série |
| D | SQL `UNION ALL` (méthode de l'utilisateur) | marche, mais deux axes « valeur », du SQL, et un filtre de date de tableau de bord ne s'y relie pas sans variable |

**Méthode retenue en premier : A.** Sans formule, elle reprend l'idée de l'utilisateur (deux questions réunies) et
garde la répartition dynamique (une nouvelle catégorie apparaît seule). **C en second**, plus courte : le même
graphique dans une seule question réutilisable, au prix d'une expression par modalité.

## Public, place, prérequis
- **Public** : Intermédiaire ; sait créer une question, un tableau de bord, et a vu les expressions personnalisées.
- **Place proposée** : Intermédiaire **n° 15**, à la place de l'actuelle « Combiner des graphiques dans un tableau de
  bord Metabase » (bloc tableaux de bord, avant « Tableaux de bord interactifs », n° 16). La méthode principale est
  celle du tableau de bord ; l'ancienne n° 15 (Visualiser autrement : changer de type, retirer une dimension,
  entonnoir) est reprise ailleurs (sa 1re partie part en Débutant, projet confié à une autre session).
- **Prérequis** : « Créer un tableau de bord dans Metabase » (Débutant 15) ; « Expressions personnalisées Metabase »
  (Intermédiaire 01) et « Mettre en valeur une seule barre » (Intermédiaire 10, même technique conditionnelle) pour C.
- **Renvoi** : « Graphiques trompeurs » (Intermédiaire 18) pour le double axe, dit sans titre entre guillemets.
- Titre proposé : « Répartition et total sur un même graphique Metabase, sans SQL » (≤ 70 caractères).

## Plan (39 répliques, ≈ 3 830 caractères ; ≈ 4 min 50 estimées, ≈ 4 min 20 au débit réel de Clémence)
| Partie | Répliques | Contenu | Écran |
|---|---|---|---|
| 0. Le besoin | 1-4 | CA par catégorie à gauche, clients du mois à droite ; on veut les deux réunis ; l'éditeur ne le fait pas | tableau de bord « Suivi des ventes 2026 » |
| 1. Pourquoi ça bloque | 5-10 | « Éditeur » : somme par mois et catégorie ; ajout du nombre de valeurs distinctes de Client ; un seul regroupement ; un client compte deux fois ; à l'affichage, la 2e métrique n'est pas tracée ; l'astuce SQL | éditeur de requête, puis graphique |
| 2. Méthode A | 11-24 | édition, « Visualiser autrement », « Ajouter plus de données » → « Clients par mois » ; les clients s'empilent ; « Paramètres » (pas « Combiné ») ; série Clients : couleur sombre, courbe, pointillés, axe à droite ; noms raccourcis ; libellés d'axes ; titre ; sauvegarde ; lecture de décembre (infobulle) ; conditions (même période, filtres) | visualiseur, tableau de bord |
| 3. Méthode C | 25-34 | « Éditeur » : catégorie retirée du regroupement, somme retirée ; `SumIf` × 4 (une tapée, trois par coupe) ; `Distinct([Client])` « Clients » ; visualiser : l'empilement hérité empile aussi les clients ; série Clients : courbe, pointillés, droite ; limite : une expression par catégorie | éditeur de requête, réglages |
| 4. Bonnes pratiques | 35-39 | deux unités = second axe légitime ; nommer les axes, distinguer la courbe ; ne pas comparer les hauteurs (renvoi) ; quand le SQL reste utile ; résumé | graphique combiné |

Le texte est dans `ecrire_script.py` (source unique) → `storyboard.json`, `script_fr.json`, `sous_titres_fr.json`.
`glossaire.py verifier … --ecran travail/combiner-series/ecran2` : **0 bloquant** (script et sous-titres).

## Points à valider
1. **Ordre A puis C** (A en principal) et la place n° 15. Variante : C seule en Intermédiaire (après la n° 10) et A
   dans la vidéo des tableaux de bord.
2. **Longueur** : ≈ 4 min 20 avec la voix. Pour descendre à 3 min 30 : fusionner 7-8, retirer 15 (« Combiné »), 23-24
   (conditions, à mettre en description), 37.
3. **Couleurs** : le visualiseur réattribue la palette (Doohickey jaune, Widget indigo…) ; la courbe prend la couleur
   la plus sombre de la palette (indigo foncé, proche du Widget). Variante : choisir un gris foncé.
4. **Libellés anglais de Metabase gardés tels quels** à l'écran : « Sample Database », « Orders », noms des questions
   d'exemple (masqués par la recherche « Clients »).
5. Le titre de la carte combinée garde une petite flèche (⌄) : comportement de Metabase pour une carte du visualiseur.

## Prototype (sans voix)
`apercu/combiner-series-prototype-sous-titre.mp4` (5 min 26, 1920×1080, muet, sous-titres FR incrustés ; `.srt` à
côté). Prise réelle Metabase 0.65.9.2 FR sous Xvfb, compte neuf après `preparer_donnees.py --reset`, tempo estimé.
Zooms : réglages des séries (×1,2), éditeur d'expression SumIf et Distinct (×1,5). Les sous-titres passent en haut
pendant les répliques 27-29 et 32-33 (action en bas de l'écran). Contrôle : une image au milieu de chacun des 68 blocs
de sous-titres, comparée au texte (deux passes ; corrections : ordre recherche / ajout, point de décembre, zooms qui
coupaient l'infobulle ou cachaient « Droite »).

## Pour finir la vidéo (avec voix)
1. Voix Clémence `eleven_v4`, une réplique par génération, tester la 1re seule ; `texte_oral` déjà prévu pour SumIf
   (« Somme-if ») ; à surveiller : « Doohickey », « Distinct », « 360 ».
2. `voix_temps.py plan` (à copier de `filtres-tableau-section-question`) → `temps.json` ; `mots` → `mots.json` :
   `W()` de `scenes.js` prend alors les mots réels (au lieu de l'estimation par position dans le texte).
3. Prise, rendu `rendu_parallele.py`, habillage (`habiller.py`, `ajouter_fin.py`), QA indépendante.
