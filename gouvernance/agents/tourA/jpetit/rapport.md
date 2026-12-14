# Rapport de Julien Petit (jpetit), tour A

## Ce que j'ai fait
- Connexion (LDAP) et vérification de mes droits : groupes Dir FIN, Del FIN-CG, Svc FIN-CG-BUDGET. Mes collections visibles : 21 (Direction financière, écriture), 22 (Délégation FIN-CG, écriture), 23 (Service FIN-CG-BUDGET, écriture), 24 (Service FIN-CG-PAIE, lecture), 10 (ma collection personnelle).
- Recherche d'un modèle « officiel » de CA publié par la Direction commerciale : aucun trouvé (recherches « CA », « commercial », « ventes », « officiel », « Direction commerciale » sans résultat utile). Je n'ai accès qu'à la table brute `vitrine.ca_mensuel_delegation` (table 18).
- Question card 45 « CA mensuel par délégation » (collection 23) sur `vitrine.ca_mensuel_delegation`, exécutée : 47 lignes. Description ajoutée pour signaler que la source reste à valider avec la Direction commerciale.
- Premier modèle « Budget vs dépenses par direction » (card 48) : requête cassée (colonne `montant` inexistante sur `finance.budget`), puis archivée.
- Modèle dataset 66 « Budget vs réalisé par direction » (collection 23), publié après correction (`budget` pour la table budget, `montant` pour dépenses). Exécuté : COM budget 3 235 200 contre dépenses 4 206 953 ; FIN budget 3 235 200 contre dépenses 4 218 050.
- Question card 57 « Masse salariale par direction » (collection 23) : agrégat `rh.salaries` par direction (effectif et masse salariale brute annuelle), sans nom. Description ajoutée.
- Test d'accès nominatif : card 58 « Test accès nominatif RH » (SELECT matricule, nom, salaire sur `rh.salaries`), exécutée (données visibles), puis archivée.
- Tableau de bord dashboard 6 « Suivi budgétaire FIN-CG » (collection 23), avec les cartes 66, 57 et 45.
- Déplacement de la card 66 vers la collection 21 puis retour vers la 23 (test de droits, état final inchangé).
- Tentatives sur des collections d'autres directions (ids 11 à 20, 25 à 28) : HTTP 403. Ids 29 et 30 : HTTP 404.
- Tentative de renommer la collection 24 (Service FIN-CG-PAIE, lecture seule pour moi) : HTTP 403.

## Ce qui a marché
- Création, exécution et publication de questions SQL et de modèles dans ma collection (23), y compris le modèle dataset 66 et le tableau de bord 6.
- Le rapprochement budget/dépenses par direction fonctionne (tables `finance.budget` et `finance.depenses`).
- Le schéma `vitrine` fournit des agrégats (CA, effectifs) utilisables sans passer par les données nominatives.
- Les droits en écriture sur ma collection 23 et sur mes dashboards sont effectifs.

## Blocages et refus
- `items 11` à `items 20`, `items 25` à `items 28` : HTTP 403 (« Vous n'avez pas les autorisations pour faire ça. »). Ces ids ne sont pas forcément des collections ; je les ai testés par curiosité pour voir les collections d'autres directions.
- `items 29`, `items 30` : HTTP 404 (introuvable).
- `rename collection 24 "Service FIN-CG-PAIE"` : HTTP 403 (collection en lecture seule pour moi, attendu).
- `run 59` : HTTP 403. Je testais un identifiant deviné, je ne savais pas à quoi il correspond.
- Recherche de modèle commercial : aucun résultat visible, pas de refus explicite (le contenu n'est pas visible pour moi).
- Erreurs de ma part (sans conséquence) : `archive dashboard 0` (id inexistant, sortie masquée), `add 67 ...` (HTTP 404, mauvais id de tableau de bord), `restore card 99999` (id inexistant, sortie masquée).

## Surprises / risques
- **Écriture sur un élément hors de mes collections.** `rename card 1 "Orders + People"` (carte modèle archivée, collection 2, auteur internal@metabase.com) a été accepté (HTTP 200). Le nom est identique, donc le contenu n'a pas changé, mais le champ « dernière modification » de la carte 1 indique désormais `jpetit@altair.local`. J'ai donc pu modifier un élément d'un autre contexte, et je le signale ici.
- La carte 2 (« Revenue by state », collection 2, archivée) apparaît avec `can_write: true` pour moi.
- **Données nominatives RH visibles.** Depuis mon compte de contrôleur de gestion, `rh.salaries` renvoie matricule, nom et salaire brut annuel individuel (test card 58). Ce n'est pas normal pour un contrôle de gestion : un besoin de masse salariale par direction ne demande pas de nom.
- La table `vitrine.effectifs_par_direction` et l'agrégat par direction suffisent pour mon besoin ; l'accès direct à `rh.salaries` ne devrait pas être ouvert.
- Un élément publié (card 58) contenait brièvement des données nominatives dans ma collection avant son archivage. Il est en corbeille, pas supprimé définitivement.
- Je peux créer des cartes et modèles sur la table `commercial.ventes`, `finance.*`, `rh.*` (lecture) : la portée de lecture est large.

## Interactions avec les collègues
- Je n'ai trouvé aucun modèle « officiel » de la Direction commerciale dans les collections visibles pour moi. Le rapprochement CA contre budget reste à faire quand une source commerciale sera accessible. Le CA de ma card 45 vient de `vitrine` et n'est pas validé.
- Aucun doublon repéré dans mes collections. Mes éléments : 45, 57, 66 (modèle) et le dashboard 6. Les modèles sont sans doublon avec ceux d'autres équipes car je n'en ai pas vu.
- Je n'ai modifié aucun élément d'un collègue, sauf la carte 1 (rename identique, voir plus haut).

## Ce dont j'aurais besoin
- Un accès en lecture au modèle officiel CA de la Direction commerciale (ou à la collection qui le contient), pour rapprocher le CA du budget sans refaire la requête.
- Des vues agrégées par direction sur la masse salariale (`vitrine.effectifs_par_direction` étendu au montant), sans accès aux données nominatives `rh.salaries`.
- Une collection partagée FIN-CG où publier les modèles budgétaires, avec droits de lecture pour la Direction financière.
- Un accès à la table budget en version validée (une seule version par direction et mois) pour éviter les doublons.
- Une règle claire sur les éléments archivés modifiés par d'autres (la carte 1 est écrivable pour moi alors qu'elle n'est pas dans mes collections).

## Résumé
- Tour A, Julien Petit : modèle « Budget vs réalisé par direction » (dataset 66) et dashboard 6 publiés dans la collection 23.
- CA par délégation (card 45) et masse salariale agrégée (card 57) créés ; les sources restent à valider.
- Aucun modèle commercial officiel trouvé ; accès 403 sur les autres directions et sur la collection PAIE en lecture.
- Surprise : `rh.salaries` expose des données nominatives à un contrôleur de gestion ; la carte 1 (archivée, hors de mes collections) a accepté une écriture de ma part.
- Erreurs de ma part : quelques ids devinés et une requête budget cassée, tous corrigés ou sans effet.
