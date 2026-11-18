# Partie A (0 → 142,6 s) : notes du scénario

Instance de mise au point : http://localhost:3001 (mb1, Metabase 0.65.5.1 FR). Instants = `storyboard.actions` (4 i/s), complétés
par mes relevés de l'original (planches 2 et 4 i/s, `travail/how-to-explore-data-in-metabase/scen_A/orig/`).
Essais : 9 en `--debug` (d1-d9 ; d6-d7 puis d8-d9 = deux fois TERMINÉ de suite, compte neuf + `--reset` + `--perso`), 3 prises
`--record` de contrôle (Xvfb privé) et un rendu `composer.py` 13-40 s.

## Mise en place (invisible, avant `anchor(0)`)
1. Désactive les anciens comptes de prise (`metabotNNN@example.com` sauf le compte courant ; constante `DESACTIVER_ANCIENS_COMPTES`) :
   sinon la liste « Créateur » (70,85-77,3) aligne un « Abed K. » par prise. Reste : « Metabot Demo » (administrateur) + « Abed K. ».
2. Visite, du plus ancien au plus récent, `ids.recents` : table Feedback (5), table Invoices (8), question 37, modèle 32, question 17.
3. **Attend que `/api/activity/recents` renvoie ces 5 éléments dans l'ordre** (0 à 20 s) : l'API sert les récents depuis un cache
   d'environ 20 s. Sans cela, la palette affichait « Aucun élément récent » (essais d1-d2). Ce n'était pas dû à la désactivation.
4. Retour à `/`, curseur garé en (1188, 402), à droite de l'endroit où s'ouvre la palette (l'original n'a pas de curseur avant 24,75) ; `anchor(0)`.

En prise réelle, la mise en place dure 20 à 25 s. Le moteur affiche alors `RETARD ≈ 7-11 s pour t=14.84`. Ce retard est absorbé par
l'écran fixe 15-24,75 s : dès 24,75, tout est à l'heure (contrôlé sur 3 prises). L'accueil reste figé de 0 à 14,84, comme dans l'original.

## Scènes
| Scène | Plage | Actions (t original) |
|---|---|---|
| `a_palette` | 0 → 57,4 | accueil fixe ; Ctrl+K : anchors 14,84 (touche) et 14,9 (liste affichée) ; survols des récents « Tendance Aerodynamic Copper Knife » 25,5, « Invoices » 26,5, « Feedback » 28,0 ; sortie à droite 29,75 ; saisie « sample database » 35,4 → 37,2 (rythme constant) ; résultats 37,6 ; survols « Sample Database » 45,8 (côté droit) puis 47,0 (sa description) ; survol 54,4 et clic 56,85 « Voir et filtrer les 1 résultats » ; page de résultats 57,4 |
| `a_resultats` | 57,4 → 85,0 | survol 61,1 et clic 63,3 « Type de contenu » ; dans la liste 64,5 / 67,4 / 68,0 ; en-tête 68,5 ; clic 69,35 (refermé, rien de coché) ; survol 70,2 et clic 70,85 « Créateur » ; clic 77,3 (refermé) ; survols « Date de création » 79,3 et « Date de dernière modificati… » 81,0, puis glissement vers la gauche 82,0 ; clic 84,55 sur le résultat « Sample Database » ; page de la base 85,0 |
| `a_bases` | 85,0 → 114,25 | curseur immobile ; survol du fil d'Ariane « BASES DE DONNÉES » 92,0 ; survol de « Bases de données » dans la barre latérale 95,9 et clic 100,85 ; liste des bases 101,2 ; curseur immobile ; survol de « Modèles » 112,9 et clic 113,85 ; page Modèles 114,25 |
| `a_modeles` | 114,25 → 142,6 | curseur immobile sur « Modèles » ; survol de l'en-tête « Collection » 134,2 ; « Analyses d'utilisation » (1re ligne) 135,0 ; molette 135,2 → 135,9 jusqu'au bas du tableau ; survols de « Exemples » sur la ligne « Commandes + Personnes » 136,5, puis sur « Personnes avec âge » 137,1 ; description « Clients d'exemple, avec leur âge » 138,3 ; molette vers le haut 139,7 → 140,4 ; curseur en (1552, 229) à 142,6 |

## Libellés FR réellement affichés (éléments cliqués ou survolés)
- Accueil : « Content de te voir, Abed » ou « Salutations, Abed » ou « Salut, Abed » (la formule est tirée au hasard) ; section « Voici quelques éléments populaires » (et non « Pick up where you left off »).
- Palette : champ « Rechercher n’importe quoi… » ; section « Récents » : « Objectif de chiffre d'affaires du trimestre » (Exemples), « Personnes avec âge » (Exemples), « Tendance Aerodynamic Copper Knife » (Exemples), « Invoices » (Sample Database), « Feedback » (Sample Database).
- Pendant la saisie : « Actions » (après « sa »), puis « Documentation Metabase » / « Afficher la documentation Metabase ».
- Après la saisie : « Résultats », « Voir et filtrer les 1 résultats » (sic), « Sample Database — Nos analyses — Some example data for you to play around with. », « Documentation Metabase », « Rechercher "sample database" dans la documentation Metabase ».
- Page de résultats : titre « Résultats pour "sample database" », « 1 RÉSULTAT », « Sample Database · Base de données • Créé il y a … ».
  Filtres : « Type de contenu », « Créateur », « Dernier éditeur », « Date de création », « Date de dernière modificati… » (tronqué ; nom complet « Date de dernière modification »).
  Interrupteurs : « Search the contents of natif queries » (sic, mi-anglais), « Rechercher des éléments dans la corbeille », « Rechercher dans toutes les collections personnelles ».
- Liste « Type de contenu » : Tableau de bord, Question, Modèle, Métrique, Collection, Base de données, Table, bouton « Appliquer ».
- Liste « Créateur » : champ « Rechercher quelqu’un… », « Metabot Demo », « Abed K. », bouton « Appliquer ».
- Base : titre « Bases de données », « Découvrir nos données », fil d'Ariane « BASES DE DONNÉES › SAMPLE DATABASE », tables Accounts, Analytic Events, Feedback, Invoices, Orders, People, Products, Reviews.
- Barre latérale : « Accueil », « BIEN DÉMARRER », « COLLECTIONS », « DONNÉES » > « Bases de données », « Modèles », « Métriques », « Corbeille ». L'original disait « BROWSE » > Models / Databases.
- Liste des bases : « Sample Database », « Ajouter une base de données ». Le second libellé n'existe pas dans l'original.
- Page Modèles : « Modèles » ; bandeau « Créez des modèles pour nettoyer et combiner des tables afin de faciliter l'exploration de vos données » (« Lire la documentation », « Fermer ») ; section « Récents » (carte « Personnes avec âge ») ; tableau « Nom / Collection / Description ».
  Lignes : 12 modèles « Analyses d'utilisation », puis « Commandes + Personnes » et « Personnes avec âge » (Exemples). Au survol d'une collection, une infobulle « Exemples » s'affiche.
- Bulles d'état de Chrome en prise réelle : localhost:…/question#?db=1&table=8, /browse/databases/1-sample-database, /search?q=sample+database, /browse/databases, /collection/2-exemples (l'original en montre aussi).

## Écarts de version (original → 0.65 FR)
1. **Palette vide sans « Actions »** : 0.65 n'affiche que « Récents », les actions n'apparaissent qu'en tapant. Les survols de New question / New SQL query / New dashboard (25,5 / 26,5 / 28,0) portent donc sur les 3 derniers récents, avec la même trajectoire. La voix doit parler des actions sans les désigner à l'écran.
2. **Recherche « sample database » : 1 seul résultat** (moteur `appdb` en ET, réglage `search-engine` en lecture seule). L'original en avait 9 (ORDERS, PEOPLE, Metabase analytics…). Les survols ORDERS 45,8 / PEOPLE 47,0 portent sur le résultat « Sample Database » (côté droit, puis sa description). Pendant la frappe, « sample » donne brièvement 5 résultats, qui ne restent pas.
3. **Palette sans fondu** : elle affiche environ une image « Aucun élément récent » avant la liste. Les anchors 14,84 / 14,9 la font disparaître au montage (vérifié avec `composer.py`).
4. **Accueil** : « Voici quelques éléments populaires » au lieu de « Pick up where you left off » (compte neuf), cartes différentes de l'original. La formule de salut varie d'une prise à l'autre.
5. **Filtres** : pas de « Verified items only » (Pro). « Métrique » s'ajoute à la liste « Type de contenu ». « Créateur » liste 2 personnes (Metabot Demo, Abed K.), contre 1 dans l'original.
6. **Liste des bases** : carte supplémentaire « Ajouter une base de données ».
7. **Page Modèles** : pas d'icône filtre, pas d'interrupteur « Only show verified models » (Pro/Enterprise).
   - Le geste devient : survol de l'en-tête « Collection », défilement jusqu'aux 2 modèles d'« Exemples », qui sont les 2 modèles vérifiés de l'original, puis retour en haut.
   - S'y ajoutent une section « Récents » (créée par la mise en place), un « + » (Créer un nouveau modèle) en haut à droite, et des lignes de 53 px.
   - Le modèle personnel « Personnes » (`--perso`) n'est pas listé : 0.65 exclut les collections personnelles de cette page.
8. « Sample Database » affiche « Nos analyses » comme collection dans la palette (libellé de 0.65).

## Zooms de ma plage (centres conseillés, px CSS sur 1600×900)
- `[59.4, 59.9, 84.2, 84.6, 1120, 270, 1.662]` : colonne de filtres. La vue (963×541) couvre x 637–1600, y 0–541 : barre du haut
  (Rechercher, Nouveau), les 5 filtres et les listes ouvertes (« Type de contenu » jusqu'à y≈525, « Créateur » jusqu'à y≈497).
  `"auto"` donne le même cadrage (anchor 70,85 sur « Créateur », ramené au bord), mais le centre explicite est plus sûr.
  Le résultat « Sample Database » (x≈470) est hors du zoom : le curseur en sort vers 83 s, comme dans l'original.
- `[100.8, 101.3, 105.9, 106.4, 400, 300, 2.0]` : barre latérale. La vue (800×450) couvre x 0–800, y 75–525 : de « Accueil » à
  « Modèles », avec le titre « Bases de données » et la carte « Sample Database ». Il reste 3 px du bord de « Ajouter une base de données ».
  À éviter : `"auto"` = curseur (109, 474), soit y 249–699, ce qui coupe le titre et la carte.

## État final (142,6) pour la partie B
Page `/browse/models`, en haut (défilement revenu à 0), aucune infobulle. Curseur flèche en (1552, 229), à droite du bandeau,
comme l'original (fenêtre 0,97 × 0,25). Palette fermée. Récents du compte (du plus récent) : Objectif…, Personnes avec âge,
Tendance…, Invoices, Feedback (la partie A n'ouvre aucune question ni aucun modèle après la mise en place). Anciens comptes de prise désactivés.

## Besoins moteur / points fragiles
- **Mise en place longue → `RETARD` au premier `at()`** : `at()` compte depuis T0, qui précède la mise en place. La frappe est donc
  rythmée par `sleep` à partir de son début (`frappe()`), pas par `at()`, sinon tout serait tapé d'un coup. Une option
  « T0 après la mise en place » dans le moteur serait plus propre.
- **Cache des récents (~20 s)** : à la fin, l'attente peut monter à 20 s (plafond 60 s, puis message `ATTENTION récents`). Si la
  partie B attend dans la palette des récents créés pendant la prise, ils ne s'y afficheront qu'environ 20 s après la consultation.
- **Désactivation des comptes** : modifie l'instance (les comptes sont réactivables : `PUT /api/user/:id/reactivate`). À déplacer
  dans `preparer_donnees.py --perso` si on préfère ; à couper avec `DESACTIVER_ANCIENS_COMPTES = false`.
- Cartes « populaires » de l'accueil : elles viennent des consultations de tous les comptes et peuvent varier d'une instance à l'autre.
