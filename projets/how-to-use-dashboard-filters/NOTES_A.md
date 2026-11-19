# Partie A — 0 → 65,6 s (« How to use dashboard filters », Metabase 0.65.6.1 FR, instance mb1 :3001)

Scénario : `scenes_a.js`. Départ : `config.start` = `/dashboard/1` (« Aperçu e-commerce », onglet « Vue d'ensemble », 4 filtres
vides). Pas d'amorce : la 1re scène attend les cartes, gare la souris au bord droit, cache le curseur, `M.recaler(0)` + `anchor(0)`.
Contrôle : `--reset` + compte neuf + `--debug --explore` → **TERMINÉ deux fois de suite** (`d3`, `d4`, version finale) ; essai
chronométré réel sur l'écran privé :91 → `essai2.mkv` **TERMINÉ** (images `r2/p1..p4/planche.png` vérifiées).
Dossier de travail : `travail/how-to-use-dashboard-filters/scen_a/` (copie du projet : `projet/`, script `prep.sh` = reset + compte neuf).

## ⚠ À TRANCHER PAR L'ORCHESTRATEUR

### 1. Valeur du filtre « Période » : 2026, pas 2027 (choix appliqué : `DEBUT = '1 juin 2026'`, fin = aujourd'hui)
Les cartes de l'exemple 0.65 ont des filtres **relatifs à la date du jour** (19/11/2026) : métrique « Chiffre d'affaires » = 12
derniers trimestres jusqu'au trimestre en cours, « Objectif… du trimestre » et « Total des commandes ce trimestre » = trimestre en
cours, graphique combiné / courbe / tableau croisé = 2 dernières années, barres empilées = 4 mois précédents, anneau = 3 dernières
années. Avec **« 1 juin 2027 – 4 septembre 2027 »** (brief) **TOUTES les cartes sont vides** : « No rows contain a valid value. »
(en anglais !), jauge à 0, « Aucun résultat » partout (`x2/002_t0.0_p2027.png`, `x9/006_t21.5_filtre_periode.png`).
- **Proposition retenue dans `scenes_a.js`** : même geste que l'original (onglet « Entre », seule la date de début est retapée,
  la fin reste la date du jour = jour de l'enregistrement, comme « 09/04/2024 » dans l'original) : **« 1 juin 2026 »** →
  pastille « Période: 1 juin 2026 - 19 novembre 2026 ». Le graphique combiné passe à **3 barres (T2, T3, T4 2026)** comme
  l'original (juin, juillet, août 2024) ; les chiffres du haut changent (« We have different order numbers » est vrai).
- Variante 2027 prête : `DEBUT = '1 juin 2027'`, `FIN = '4 septembre 2027'` (la fin est alors tapée aussi, testé `x9`) — mais
  écran vide. « Après le 1 juin 2026 » (onglet « Après ») a été écarté : les 3 cartes du haut ne changent pas (trimestre en cours).
- Conséquence : les chiffres dépendent du **jour de la prise** (fin = aujourd'hui, « ce trimestre » = T4 2026). Valeurs ci-dessous
  relevées le 19/11/2026. La voix ne cite aucun chiffre dans cette partie.
- La partie B garde « 2027 » (tableau de bord formidable, cartes sans filtre relatif) : pas d'incohérence visible (autre tableau).

### 2. (Proposition, non appliquée) Relier « Période » et « Catégorie » aux cartes de l'onglet « Démographie »
Aujourd'hui les 4 cartes de « Démographie » ne sont reliées qu'à « Emplacement » : en 0.65 l'onglet n'affiche alors **que la
pastille « Emplacement: CA »** (Période et Catégorie disparaissent de la barre de filtres) et « Acheteurs par tranche d'âge » montre
les 4 catégories et 613 acheteurs, alors que la phrase dit « Dashboard filters apply across tabs ». L'original montre les 4 filtres
sur Demographics et des chiffres filtrés (« 2.4k + », barres ≤ 15).
**Testé sur une copie temporaire du tableau de bord (supprimée)** : carte « $2.1k + » (2 134,44 $ au lieu de 50 081 $), 36 acheteurs,
2 catégories — très proche de l'original. Ajout possible dans `exemple_initial()` de `preparer_donnees.py`, dans la boucle, après
`maps = …` (cartes fondées sur le modèle « Commandes + Personnes ») :
```python
if c.get('card_id') in (2, 4, 28, 33):
    cat = (["field", P_CATEGORY, {"base-type": "type/Text", "join-alias": "Products"}] if c['card_id'] == 4   # jointure explicite
           else ["field", P_CATEGORY, {"base-type": "type/Text", "source-field": O_PRODUCT}])                  # clé étrangère PRODUCT_ID
    for pid, f in ((P_DATE, ["field", "CREATED_AT", {"base-type": "type/DateTime"}]), (P_CAT, cat)):
        if not any(m['parameter_id'] == pid for m in maps):
            maps.append({"parameter_id": pid, "card_id": c['card_id'], "target": ["dimension", f, {"stage-number": 0}]})
```
`scenes_a.js` fonctionne tel quel dans les deux cas (attente de la légende `/^\$[\d.,]+k? \+$/`).

### 3. Cartes « du trimestre »
Avec 2026 aucune carte n'est vide ; « Objectif de chiffre d'affaires du trimestre » et « Total des commandes ce trimestre » portent
sur le T4 2026 en cours (1er oct. → 19 nov.). « Chiffre d'affaires par trimestre » affiche une **baisse rouge** dès le 1er filtre
(« Q4 2026, -38.06% TdT (57k) ») : trimestre partiel. Sans gravité (la voix ne commente pas la tendance).

## Scènes et instants (t = vidéo d'origine, relevés à 4-8 i/s ; t = arrivée du curseur)
| Scène | Plage | Gestes |
|---|---|---|
| `a_debut` | 0 → 15,4 | `anchor(0)` : « Vue d'ensemble » chargée (67,863 / 1,166), souris au bord droit (1436, 380), curseur factice caché. **Aucun curseur jusqu'à 14,9** (original : absent jusqu'à ~15,4 ; zoom 1 sur la ligne de filtres 9,1 → 16,5 au montage). |
| `a_periode` | 15,4 → 21,5 | 14,9 → **15,4** arrivée sur « Période » (infobulle « Période ») ; **clic 15,9** → menu de raccourcis (`anchor(15.96)`) ; **clic 16,45** « Plage de dates fixe… » (étape en plus, trajet 0,4 s) → onglet « Entre » (`anchor(16.6)`) ; **clic 17,0** dans « Date de début » ; 17,15 Ctrl+A (texte surligné, original 17,25) ; **frappe « 1 juin 2026 » 17,95 → 19,5** (`anchor` aux deux bouts) ; 19,58 → **20,0** sur « Ajouter un filtre » (le trajet passe sur le calendrier, comme l'original) ; **clic 20,3** ; 20,5 → 21,4 le curseur part au bord droit pendant le chargement ; `anchor(21.5)` cartes rechargées. |
| `a_categorie` | 21,5 → 33,1 | curseur garé **(1411, 450)** jusqu'à 30,5 (original (1660, 570) px, bord droit de la fenêtre ; zoom 2 22,8 → 26,9) ; **31,0** sur « Catégorie » ; **clic 31,3** ; `anchor(31.38)` liste ; **clic 31,8 Doohickey** ; **clic 32,2 Gizmo** ; 32,3 → **clic 32,5** « Ajouter un filtre » ; 32,58 → 33,0 curseur garé **(1303, 598)** (original (1550, 720)) ; `anchor(33.1)` cartes rechargées. |
| `a_defilement` | 33,1 → 50,0 | **34,25 molette +700 px** (comme l'original 34,25-34,4) : « Analyse approfondie », anneau + « Chiffre d'affaires par catégorie de produit » (2 catégories) ; `anchor(34.65)` ; **37,3 molette −700** (original 37,3-37,45) ; `anchor(37.7)` haut de page ; curseur immobile à (1303, 598) jusqu'à 50,0 (comme l'original ; zoom 5 38,6 → 44,1). |
| `a_emplacement` | 50,0 → 56,5 | **50,5** sur le chevron d'« Emplacement » ; **clic 50,75** ; `anchor(50.82)` liste ; 51,05 champ « Recherche dans la liste » ; **51,5** survol de CA ; 52,0 écart à droite (ligne CO) ; **clic 52,65 CA** (coché à 52,75 dans l'original) ; **53,25** sur « Ajouter un filtre » ; **clic 53,4** ; chargement ; `anchor(54.25)` ; 54,35 → **55,3** remontée vers l'onglet ; **clic 55,65 « Démographie »** ; `anchor(56.5)` carte des États rendue. |
| `a_demographie` | 56,5 → 65,5 | curseur immobile sur l'onglet « Démographie » (main) ; `anchor(61.4)`, **`anchor(65.5)`** = fin de la partie (l'original coupe à 65,6 vers le « Delightful Dashboard »). |

Toutes les ancres sont espacées de ≥ 0,06 s.

## ÉTAT EXACT DE FIN (65,5 s)
- Tableau de bord **« Aperçu e-commerce »** (id 1), onglet **« Démographie »** actif, barre de filtres : **« Emplacement: CA »** seule
  visible (Période et Catégorie restent appliquées mais masquées sur cet onglet — sauf si la proposition 2 est adoptée).
- Filtres : Période = 1 juin 2026 → jour de la prise ; Catégorie = Doohickey + Gizmo ; Emplacement = CA ; Fournisseur vide.
- Aucun menu ouvert. Curseur sur l'onglet « Démographie » (≈ (553, 155) CSS, main).
- URL : `/dashboard/1?categorie=Doohickey&categorie=Gizmo&emplacement=CA&fournisseur=&periode=2026-06-01~2026-11-19&tab=3-d%C3%A9mographie`
- **Attention aux autres parties** : Metabase 0.65 mémorise les dernières valeurs de filtre **par utilisateur** (au 2e chargement
  sans compte neuf, « Période: Après le 1 juin 2026 » était resté). Compte neuf obligatoire avant chaque prise.

## Libellés FR exacts vus à l'écran, phrase par phrase (pour le traducteur)
- En-tête permanent : « Exemples » (fil d'Ariane), « Rechercher... », « + Nouveau » ; titre **« Aperçu e-commerce »** ; onglets
  **« Vue d'ensemble »**, « Performance du portefeuille », **« Démographie »** ; filtres **« Fournisseur », « Période », « Catégorie »,
  « Emplacement »** (icônes T, calendrier, T, épingle de lieu). Les chiffres sont au format anglais (67,863 ; -38.06%).
- **0-13,8** (« Hi everyone… », « …this example dashboard », « You can see filters up there on top », « …not filtered », « There are no
  values in these widgets ») : 4 filtres vides (juste leur nom) ; section « Santé globale de l'activité » (texte « Les KPI de
  l'activité *sont solides* : le chiffre d'affaires progresse chaque mois, au rythme du nombre de commandes ») ; cartes
  « Chiffre d'affaires par trimestre » **67,863** (« Q4 2026, +19.72% TdT (57k) »), « Objectif de chiffre d'affaires du trimestre »
  67,863 / « Objectif 250,000 », « Total des commandes ce trimestre » **1,166** (rouge) ; « Chiffre d'affaires et commandes dans le
  temps » (légende **« Revenue », « Orders »** en anglais, axe Q2 2025 → Q4 2026, 7 trimestres).
- **14,4-18,5** (« So, let's use this date filter and change the time range to starting June ») : survol → infobulle « Période » ;
  menu : « Aujourd''hui » (sic, double apostrophe dans la traduction Metabase), « Hier », « Semaine précédente », « 7 derniers jours »,
  « 30 derniers jours », « Mois précédent », « 3 derniers mois », « 12 derniers mois », **« Plage de dates fixe… »**, « Plage de dates
  relative… », « Exclure... » ; puis onglets **« Entre »** (actif), « Avant », « Le », « Après » ; champs « 20 octobre 2026 » → tapé
  **« 1 juin 2026 »**, « et », « 19 novembre 2026 » ; calendrier « Octobre 2026 / Novembre 2026 » puis (pendant la frappe) « Janvier
  2001 / Février 2001 », puis « Juin 2026 / Juillet 2026 » ; « Ajouter l'heure », bouton **« Ajouter un filtre »**.
  Le « time range » de la voix = « Période » / « plage de dates » à l'écran.
- **19,7-27,6** (« See the data on the cards has changed », « We have different order numbers and the time series combo chart only
  includes dates from my date range ») : pastille **« Période: 1 juin 2026 - 19 novembre 2026 »** ; 35,110 (« Q4 2026, -38.06% TdT
  (57k) »), jauge 35,110, **« Total des commandes ce trimestre » 610** (au lieu de 1,166) ; graphique combiné : **Q2 2026, Q3 2026,
  Q4 2026** seulement (15.5k / 56.7k / 35.1k ; commandes 3.0k au T4). En 0.65 le graphique est **par trimestre** (l'original : par mois).
- **27,6-31,4** (« I can also filter by product category ») : filtre **« Catégorie »** (la voix peut dire « catégorie de produit »).
- **31,3-32,5** (liste) : « Recherche dans la liste », « Tout sélectionner » (nouveau), **Doohickey**, Gadget, **Gizmo**, Widget,
  « Ajouter un filtre ».
- **32,6-33,6** (« And the numbers changed again ») : pastille **« Catégorie: 2 sélections »** ; 15,397 (« Q4 2026, -41.12% TdT (26k) »),
  jauge 15,397, « Total des commandes ce trimestre » **282** ; combiné 7.3k / 26.1k / 15.4k.
- **34,3-37,1** (« I can see only two categories on this bar chart ») : après défilement, section « Analyse approfondie » (« Widget
  et Gizmo sont nos produits phares : ils génèrent le plus de chiffre d'affaires et de commandes »), anneau « Total des commandes par
  catégorie de produit » (Doohickey 51 %, Gizmo 49 %, **893** « Total ») et **barres empilées « Chiffre d'affaires par catégorie de
  produit »** : légende **Doohickey, Gizmo** seulement, juillet 2026 → octobre 2026 (8.4k, 8.4k, 9.3k, 8.7k) ; en dessous « Commandes
  par catégorie de produit » (courbes Doohickey/Gizmo, ligne « Objectif »).
- **38,3-45,9** (« …category is not a dimension on most of these charts, all of them were still filtered… ») : haut de page :
  « Chiffre d'affaires par trimestre », « Objectif de chiffre d'affaires du trimestre », « Total des commandes ce trimestre »,
  « Chiffre d'affaires et commandes dans le temps » (aucun n'a la catégorie comme dimension).
- **48,3-49,8** (« Dashboard filters apply across tabs ») : idem (onglets visibles en haut).
- **50,2-54,3** (« I can pick California as location on this overview tab ») : filtre **« Emplacement »** ; liste « Recherche dans la
  liste », « Tout sélectionner », AK, AL, AR, AZ, **CA**, CO, CT… (codes d'État) ; « Ajouter un filtre » ; pastille **« Emplacement: CA »**
  ; 698 (« Q4 2026, -36.58% TdT (1k) »), « Total des commandes ce trimestre » **13**. « California » n'est écrit nulle part : « CA ».
- **54,7-59,7** (« And if I switch to the demographics tab, the map shows me only results from California ») : onglet
  **« Démographie »** ; titre « Qui sont nos clients, et où sont-ils ? » ; carte des USA **« Chiffre d'affaires par État »** : seule la
  Californie colorée, légende **« $50.1k + »** (« $2.1k + » si la proposition 2 est adoptée) ; « Acheteurs par tranche d'âge » (axe
  « Nombre », « Age: 10 classes », légende Doohickey/Gadget/Gizmo/Widget) ; « Analyse par âge » : « Chiffre d'affaires par tranche
  d'âge », « Chiffre d'affaires par âge » ; barre de filtres : « Emplacement: CA » seule.
- **61,4-65,4** (« Okay, so let's create a dashboard and add filters to it ») : même écran, rien ne bouge.

## Positions FR pour les zooms du montage (px CSS → px vidéo 1458 px de large : x·1,0125 + 231, y·1,0125 + 114)
| Zoom original (point fixe px) | Contenu | Équivalent FR (centre, px vidéo) |
|---|---|---|
| 1a 9,1-16,5 (621, 239) | ligne de filtres | filtres y = 317 ; Fournisseur (500), Période (640), Catégorie (774), Emplacement (923) |
| 1b 17,3-21,1 (739, 563) | fenêtre de dates | popover (900, 583) (CSS 344-978 × 220-706) ; champ début (737, 408) |
| 2a 23,5-24,0 (1386, 454) ×3,37 | « Number of orders » | « Total des commandes ce trimestre » (1338, 534) |
| 2b 24,6-26,4 (1187, 766) ×2,8 | barres du combiné | graphique combiné (960, 813) (CSS 196-1244 × 509-871) |
| 3 29,4-32,4 (866, 257) | liste Category | widget Catégorie (974, 317), liste (1070, 487) |
| 4 35,0-36,7 (720, 555) | barres empilées (pleine largeur dans l'original) | **moitié droite** : « Chiffre d'affaires par catégorie de produit » (1227, 547) (CSS 723-1244 × 269-585, page défilée de 700) — le point de l'original viserait l'anneau |
| 5 38,6-44,1 (993, 612) ×1,53 | haut de page | KPI + combiné (≈ 960, 610) |
| 6a 56,1-56,7 (532, 116) | onglets | onglet Démographie (791, 272) |
| 6b 57,3-61,6 (440, 535) ×2,7 | carte des États | carte (649, 557) ; tracé USA (693, 570) (CSS 331-581 × 385-516) |
Curseur aux instants des zooms : comme l'original (garé à droite 21,5-30,5 et 33-50 ; sur l'onglet 55,65-65,5).

## Écarts de version / adaptations
1. Tableau de bord d'exemple 0.65 (traduit par `preparer_donnees.py`) ≠ exemple cloud 2024 : 3 cartes KPI + combiné en haut (au lieu
   de 4 scalaires + jauge + combiné), barres empilées en demi-largeur plus bas, combiné **par trimestre**.
2. Date : 0.65 ouvre d'abord un **menu de raccourcis** → « Plage de dates fixe… » (étape en plus, 0,4 s) ; onglet « Entre » par
   défaut (début = aujourd'hui − 30 j). Saisie au format affiché **« 1 juin 2026 »** (« 01/06/2026 » est lu 6 janvier 2026 ;
   « 1er juin 2026 » n'est pas reconnu). Pendant la frappe, le calendrier saute à **« Janvier 2001 »** (analyse progressive du
   champ par Metabase) jusqu'au dernier chiffre (17,95 → 19,5, visible dans le zoom 1b) ; l'original gardait septembre 2024.
3. Année **2026** au lieu de 2027 (voir « À trancher » 1).
4. Listes Catégorie / Emplacement : case **« Tout sélectionner »** en plus (état « indéterminé » après un choix) ; pastilles
   « Catégorie: 2 sélections », « Emplacement: CA » (l'original : libellé au-dessus, « 2 selections »).
5. Onglet « Démographie » : seule la pastille « Emplacement: CA » est affichée (0.65 masque les filtres non reliés à l'onglet) ;
   « Acheteurs par tranche d'âge » non filtré par Catégorie (voir proposition 2).
6. Curseur : l'original n'a **aucun survol** de cartes entre 21,5 et 31 ni entre 33 et 50 (curseur immobile à droite, ce sont les zooms
   qui montrent) : reproduit tel quel. Le trajet vers la droite après « Ajouter un filtre » (20,5-21,4) passe sur le graphique
   combiné (barre T3 en surbrillance un instant) ; après CA, le curseur reste ~1 s au-dessus du combiné (icône « i » du titre).
7. Survol de « Période » : infobulle « Période » (attribut title) 15,4-15,9 ; libellé « Aujourd''hui » fautif dans le menu (0,5 s).
8. Liste des États : en prise réelle, un indicateur de chargement apparaît ≈ 0,07 s dans la fenêtre (50,75-50,82).
9. Légende du combiné en anglais (« Revenue », « Orders ») : noms de colonnes de la carte d'exemple.

## Points fragiles
- `widget(nom)` = `getByTestId('parameter-widget').filter({hasText})` ; fenêtres = `getByRole('dialog', {name: 'Période'|'Catégorie'|
  'Emplacement'})` filtrées visibles ; cases = `getByRole('checkbox', {name, exact})` ; champs `textbox "Date de début" / "Date de fin"`.
- Fin de chargement : aucun `[data-testid="loading-indicator"]` ni `scalar-skeleton` visible (`charge()`).
- Défilement : molette sur `main` (scrollTop 700). `sleep(120)` après `anchor(34.25)` : en prise lente, 33,1 et 34,25 tombent au même
  instant réel et l'image figée montrait déjà la page défilée (essai 1, corrigé).
- Frappe : `insertText` lettre par lettre, cadencée par `at()` (pas d'Échap, PIEGES v6).

## Journaux des essais
| Essai | Résultat |
|---|---|
| `x1`…`x9` | explorations (menus, sélecteurs, formats de date, positions, valeurs 2026/2027) ; test « Démographie » sur une copie (tableau de bord id 3 sur mb1 seulement, supprimée, index de recherche reconstruit) |
| `d1` | TERMINÉ ; attente du tracé de la carte (`dashcard svg path`) introuvable → attente de la légende « $… + » |
| `d2` | TERMINÉ |
| `essai1.mkv` | TERMINÉ ; défilement visible dès 33,1 (image figée prise après la molette) → `sleep(120)` avant chaque molette |
| `d3`, `d4` | **TERMINÉ deux fois de suite** (version finale, `--reset` + compte neuf avant chacun) |
| `essai2.mkv` | **TERMINÉ** ; durée 65,5 s ; écart max ancre/tempo **2,18 s à 33,1** (rechargement après Catégorie), 1,94 s à 21,5 (après Période), 1,83 s à 56,5 (onglet) — tous rattrapés par l'ancre suivante (attentes de l'original) ; `anchors_essai2.json` |
