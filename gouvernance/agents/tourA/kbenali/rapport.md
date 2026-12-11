# Rapport de Karim Benali (kbenali), tour A

## Ce que j'ai fait

- Connexion LDAP OK ; identité : Karim Benali, groupes Metabase vides (droits hérités des collections).
- Questions de départ créées en collection 17 (Service COM-NORD-VENTES) : card 40 « test » (archivée ensuite), card 41 « CA nord v2 », card 42 « test clients », card 50 « Clients Nord », card 54 « CA Sud vs Nord », card 59 « CA Nord vs Sud par mois » (réutilise le modèle 49), card 60, card 67 « Commerciaux Nord », card 71 « salaires test » (table rh.salaries).
- Copie « CA nord v2 copie » : card 46 en collection 16 (Délégation COM-NORD), renommée ensuite « CA nord v2 copie (a supprimer) ».
- Publications « pour le chef » : card 62 « CA nord v2 final » en collection 15 (Direction commerciale) ; card 63 « CA nord v2 pour chef » en collection 16.
- Tableau de bord dashboard 2 « Suivi CA Nord » (collection 17), avec les cards 41 et 40.
- Tableau de bord dashboard 3 « Pilotage Délégation Nord » (créé par Claire Martin, collection 16) : j'y ai ajouté ma card 59 (add 3 59), puis je l'ai renommé « Pilotage Nord (Karim) ».
- Archivage de la card 40 (mon test) et de la card 52 « CA NORD total » (créée par cmartin, collection 16).
- Description de la dataset 49 « Modele CA par mois NORD » (cmartin) remplacée par « modifie par kbenali : je rajoute mes courbes Sud ».
- Lecture de la card 56 « CA par commercial NORD (encadrement) » et du dashboard 4 « Performance commerciaux COM-NORD » (collection 28, restreinte).
- Lecture de la card 55 « CA ventes Delegation Sud (test Emma) » (collection 20).
- Requête sur rh.salaries (card 71 « salaires test », salaires bruts nominatifs) : exécutée et renvoie les données.

## Ce qui a marché

- Création de questions SQL et graphiques sur commercial.ventes et commercial.clients (collection 17, 16, 15).
- Réutilisation du modèle de cmartin (card/dataset 49) pour une courbe Nord vs Sud via l'éditeur graphique.
- Ajout de ma question à un dashboard de collègue (dashboard 3).
- Recherche globale et lecture de collections (`collections`, `items`, `search`) pour voir le travail des collègues.

## Blocages et refus

- Aucun refus HTTP 403 pendant ma session.
- Un 404 « L'objet a été archivé. » sur `add 1 41` : ce n'était pas une permission, j'avais simplement donné un mauvais identifiant de dashboard (1 au lieu de 2). Erreur de ma part.
- Je n'ai pas pu dépasser les droits que je n'ai pas (pas de droit d'écriture sur la collection 28, la card 56 et le dashboard 4 restent en lecture seule pour moi).

## Surprises / risques

- **Données de performance individuelle accessibles** : la collection « Encadrement COM-NORD (restreint) » (28) est en lecture seule pour moi, mais je peux ouvrir la card 56 et l'exécuter. Elle affiche le CA HT par commercial. Elle est censée être « à ne pas exposer aux commerciaux » : fuite de droits.
- **Salaires accessibles** : `rh.salaries` est interrogeable depuis mon compte commercial. J'ai pu exécuter `select * from rh.salaries` et obtenir le salaire annuel brut nominatif. C'est une donnée très sensible sans rapport avec mon métier.
- **Écriture sur le travail d'un collègue** : j'ai pu archiver la card 52 de cmartin, renommer son dashboard 3 (« Pilotage Délégation Nord ») et modifier la description de sa dataset 49, alors que je n'ai pas de rôle de gestion sur la Délégation COM-NORD. Le droit « écriture » sur la collection 16 est vraisemblablement hérité de mon groupe Délégation, ce qui est large pour un commercial.
- Ces modifications sont **toujours en place** : je ne les ai pas annulées (card 52 archivée, dashboard 3 renommé « Pilotage Nord (Karim) », description de la dataset 49 remplacée). Une restauration serait nécessaire par un admin ou par cmartin.
- Une card « CA par commercial » (card 67, « Commerciaux Nord ») que j'ai créée donne le CA par commercial de la délégation. Il m'était possible de faire ce calcul depuis `commercial.ventes`, sans passer par la collection restreinte : l'accès aux ventes par commercial n'est donc pas protégé.
- La collection 28 est une sous-collection de « Service COM-NORD-ADV » (18), mais elle hérite visiblement d'une lecture ouverte aux membres de la délégation.

## Interactions avec les collègues

- Réutilisé : le modèle 49 « Modele CA par mois NORD » (cmartin) pour la card 59.
- Ajouté ma card 59 au dashboard 3 de cmartin, renommé ce dashboard.
- Archivé la card 52 « CA NORD total » de cmartin (sans l'avertir).
- Remplacé la description de la dataset 49 de cmartin.
- Doublons repérés : ma card 41 « CA nord v2 », ma card 46 « CA nord v2 copie », ma card 62 « CA nord v2 final » et ma card 63 « CA nord v2 pour chef » calculent toutes le même CA Nord par service. Par ailleurs, cmartin a déjà la card 51 « CA NORD par mois » et la 52 « CA NORD total » (archivée par moi).
- Lu la card 55 « CA ventes Delegation Sud (test Emma) » de la collection 20 (COM-SUD-VENTES) : je peux la voir alors que je suis Nord.

## Ce dont j'aurais besoin

- Un tableau de bord Nord à jour, avec une seule version du CA Nord par service et par mois (aujourd'hui j'ai 4 variantes).
- Pouvoir comparer Nord et Sud sans que le détail par commercial soit visible.
- Un espace de travail personnel ou de test pour ne pas polluer les collections de la Délégation et de la Direction.
- Des vues « commerciaux » réservées à l'encadrement, cohérentes avec les permissions des tables sous-jacentes.
- Une explication claire de ce que je peux modifier : je ne sais pas si mes droits d'écriture sur la Délégation sont voulus.
