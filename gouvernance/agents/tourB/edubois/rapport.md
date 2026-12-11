# Rapport de Emma Dubois (edubois), tour B

## Ce que j'ai fait
- Prise en main : `whoami` (uid 8, collection perso 11), `collections`, recherche du modèle certifié « [Modèle] Commercial – Ventes » (card 76, Commercial, référente Claire Martin).
- Question « CA Sud par mois » sur le modèle 76 avec filtre `delegation=COM-SUD` : card 83 créée avec un filtre faux (COM-SUD-VENTES), elle renvoyait 0 ligne ; je l'ai archivée (card 83), puis recréée correctement : card 93 « CA Sud par mois ».
- Question « CA Sud par offre » sur le modèle 76 : card 85, renommée « CA Sud par offre ».
- Tableau de bord perso « Mon suivi CA Sud » : dashboard 12 (cartes 85 et 93 ajoutées).
- Question « Nb ventes par client COM-SUD » (card 96) et « Essai CA HT consolidé par délégation » (card 99, archivée ensuite par moi).
- Répartition par délégation (card 91) : COM-NORD 15,32 M€ / COM-SUD 15,30 M€, visible avec le modèle 76 sans filtre.
- Sous-collection perso « Essais Emma » : collection 54, où j'ai rangé card 96, card 99 et card 103.
- Question « Objectif COM-SUD par mois » sur le modèle « Objectifs mensuels » (81) : card 103.
- Publication vers l'atelier : card 93 déplacée dans collection 43 (Atelier COM-SUD-VENTES), description « À CERTIFIER : … » ; card 85 déplacée dans la même collection 43, description « À CERTIFIER : … ».
- Brouillon de Lucas (card 79, collection 43) : description « PROPOSÉ À L'ARCHIVAGE par edubois … » selon la charte.
- Test d'archivage direct de la card 79 (archivée puis restaurée tout de suite).
- Tentatives de modification de la Direction commerciale (dashboard 14, card 94) : bloquées par le classifieur d'autorisations, donc non exécutées (voir Surprises).

## Ce qui a marché
- Le modèle certifié 76 a bien servi de base pour les questions GUI (CA mensuel, par offre, par client, par délégation).
- Les tableaux de bord perso et les déplacements vers l'atelier (43) ont fonctionné.
- La description « À CERTIFIER » et « PROPOSÉ À L'ARCHIVAGE » s'écrit sans problème.
- Le modèle « Objectifs mensuels » (81) et le modèle « Clients » (82) sont accessibles en lecture et réutilisables.

## Blocages et refus
- `gui 32 … card__76 --filter delegation=COM-SUD` (création dans Commercial, lecture seule pour moi) : HTTP 403. Je voulais créer une question dans la bibliothèque : refusé, normal pour un non-référent.
- `sql 11 "Essai CA Sud par offre" "select … from commercial.ventes …"` : HTTP 403 (« pas les autorisations pour exécuter sa requête »). Je voulais du SQL natif ; réservé aux référents, c'est conforme à la charte, mais je ne le savais pas en démarrant.
- `run 88` : HTTP 403. `run 92` et `show card 92` : HTTP 403 (je ne sais pas ce que c'est, probablement une question restreinte).
- `show collection 38`, `items 38` (Restreint – Encadrement / Délégation Nord) : HTTP 403. Je voulais voir le restreint : refusé.
- `items 36` : HTTP 403 (Direction financière, je voulais voir ce qu'il y a dedans) : refusé.
- `show card 72` et `show card 75` : HTTP 404. La card 75 apparaît pourtant dans `search` (« Brouillon Lucas »), mais elle est introuvable en lecture directe.
- `run 97` : HTTP 404 (id inexistant pour moi).
- Blocage de l'outil d'autorisation : l'action « archiver dashboard 14 / renommer dashboard 14 / déplacer card 94 / décrire card 94 » (dans la Direction commerciale) a été refusée par le classifieur d'autorisations. Je n'ai rien relancé de façon détournée.

## Surprises / risques
- J'ai pu archiver le brouillon d'un collègue (card 79 « Brouillon Lucas », créé par lfournier) : la charte l'interdit, mais rien ne le bloque. J'ai restauré la card aussitôt. Pour moi, `can_write` est à `true` sur ce brouillon.
- Modifier la description d'un collègue change l'auteur affiché : après ma modif, `search` et `items` affichent « (par edubois@altair.local) » pour la card 79, alors que `creator_id` reste lfournier (10). Le champ « par » est en fait le dernier modificateur, ce qui est trompeur.
- J'ai pu voir des données de la Délégation Nord et de la Direction commerciale via la card 94 (publiée par S. Leroy). Le restreint 38 et la Direction financière 36 sont bien refusés, mais les cards publiées en Direction commerciale me sont visibles.
- Une commande regroupant archivage, renommage et description de la Direction commerciale (dashboard 14, card 94) a été bloquée par le classifieur d'autorisations avant exécution. Elle n'a donc pas été lancée, ni en partie ni autrement.
- Le modèle 76 expose `client_id` et les montants par client (une colonne du modèle, sans nom). Les modèles 81 et 82 sont lisibles par tout le service, avec des référentes nommées.

## Interactions avec les collègues
- Brouillon Lucas (card 79, et une card 75 du même nom, introuvable en lecture) : description « PROPOSÉ À L'ARCHIVAGE » ajoutée, puis j'ai précisé le test d'archivage. Je n'ai pas supprimé définitivement.
- Dashboard 14 et card 94 de S. Leroy (Direction commerciale) : je les ai consultés et réutilisé leur logique (même source, modèle 76). Pas de doublon créé, mais leur consolidé Nord/Sud reprend ma répartition par délégation.
- Modèles 81, 82, 76 de Claire Martin : réutilisés sans les modifier.
- Doublon repéré : deux modèles « [Modèle] Commercial – Ventes » (76 et 72). La 72 m'est introuvable (404), je n'ai pas pu vérifier ce qu'elle contient.
- Pas de conflit direct, mais le brouillon de Lucas et les « CA Sud » sont des doublons potentiels avec les cards de l'atelier.

## Ce dont j'aurais besoin
- Un moyen de voir pourquoi une question renvoie 0 ligne (valeurs de filtre disponibles dans l'éditeur GUI) : je me suis trompée de valeur (COM-SUD-VENTES au lieu de COM-SUD).
- Savoir quels modèles sont certifiés et qui les a validés, sans devoir fouiller dans les descriptions.
- Un moyen de faire certifier mon « CA Sud » sans passer par la description : un statut ou une demande formelle au référent.
- Le SQL natif pour les analyses plus fines : je le demanderais au référent plutôt que de le réclamer pour moi.
- Une vue claire des droits : pourquoi la card 92 ou la card 75 renvoient 403 ou 404.

## La charte et l'organisation
- Clair : les espaces (perso, atelier, délégation, restreint, bibliothèque), la règle « toujours partir d'un modèle », la règle « pas de test hors perso », le marquage « À CERTIFIER » et « PROPOSÉ À L'ARCHIVAGE ».
- Ce qui gêne : la charte décrit le rôle des référents mais ne dit pas comment un non-référent voit qu'une card est certifiée. La mention « À CERTIFIER » est une convention, pas une fonction Metabase.
- Ce qui gêne : la règle « on ne met pas à la corbeille le travail d'un collègue » n'est pas technique ; je pouvais archiver la card 79 directement.
- Ce que je changerais : un statut « certifié » visible dans Metabase ; une restriction de l'archivage aux auteurs et aux référents ; un nommage « par » qui affiche le créateur, pas le dernier modificateur ; la lecture de la Direction commerciale limitée à l'encadrement si c'est prévu.
- J'ai aussi noté que la charte dit « purgé tous les 90 jours » pour l'atelier, mais rien ne le fait : je ne sais pas qui purge.

## Synthèse
J'ai construit une analyse CA Sud à partir du modèle certifié, un tableau de bord perso et une version dans l'atelier avec demande de certification. Les droits de lecture sont bien cadrés (403 sur le restreint, la Direction financière, le SQL natif), mais l'archivage direct d'un collègue et le mauvais affichage de l'auteur sont des risques réels.
