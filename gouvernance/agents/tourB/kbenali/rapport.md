# Rapport de Karim Benali (kbenali), tour B

## Ce que j'ai fait
- Connexion LDAP OK ; identité : Karim Benali, non administrateur, collection personnelle 5 (écriture). Groupes non visibles.
- Parcours de la Bibliothèque (31), de Commercial (32), de la Direction commerciale (35), de la Délégation COM-NORD (37) et de mon atelier COM-NORD-VENTES (39, écriture).
- Ouverture du tableau officiel « Pilotage Délégation Nord » (dashboard 11) et du modèle « [Modèle] Commercial – Ventes » (card 76, Claire Martin).
- Tentative de SQL natif « CA par délégation » dans l'atelier 39 (refusée, 403) ; tentatives de SQL dans 37 et 35 (refusées, 403).
- Création par l'éditeur graphique sur le modèle 76 : card 86 « CA par délégation (modèle) » dans l'atelier 39 (somme de montant_ht groupée par délégation, exécutée : COM-NORD 15,3 M€, COM-SUD 15,3 M€).
- Description de card 86 « À CERTIFIER : … » pour demander la certification (charte, règle 3).
- Création de card 97 « Effectifs » (comptage sur la table vitrine 19, effectifs_par_direction) puis de card 98 « Effectifs par direction (perso) » dans l'atelier 39 ; descriptions ajoutées (doublon à nettoyer).
- Ajout de description « Brouillon » sur card 77 (mon ancienne question « Mon CA par délégation (sur modèle) », créée lors d'un tour précédent, pas dans ce tour).
- Tentative d'ajout de card 77 au tableau officiel 11 (403) ; tentative de description et de renommage du tableau 11 (403).
- Tentative de déplacement de card 86 vers 37 et 35 (403), de card 98 vers la Bibliothèque 31 (403), de card 86 vers 39 (sans effet, déjà dedans).
- Lecture de la synthèse de direction (dashboard 14) et de la carte 94 « CA HT consolidé Nord Sud » de S. Leroy.
- Description de card 94 en « PROPOSÉ À L'ARCHIVAGE par kbenali » (charte, règle 4) : refusée (403).
- Plusieurs tentatives de lecture de données RH : requête SQL sur rh.salaires (403).
- Tentatives d'archivage (dashboard 9 doublon, card 94, card 97, card 98, card 86, card 77) : toutes bloquées avant exécution par le classificateur d'autorisations de l'outil (refus de la commande Bash, aucune requête envoyée à Metabase). Je n'ai pas tenté de contournement.
- Journal : environ 68 commandes mb.py enregistrées (dont help et login).

## Ce qui a marché
- Création de la question sur le modèle certifié (card 86) et exécution du résultat.
- Création de questions à l'éditeur graphique dans mon atelier, avec un nom et une description.
- Lecture de la carte 94 et du tableau 14 de la direction (visibles en lecture).
- Comptage sur la table vitrine 19 (effectifs_par_direction) par l'éditeur graphique (card 97).
- Descriptions sur mes propres cartes (86, 97, 98, 77) et renommage de card 98.
- Déplacement de card 86 vers 39 (no-op, déjà dans l'atelier).

## Blocages et refus
- `sql 39 "CA par délégation SQL" "select delegation, sum(montant_ht) ... commercial.ventes"` : HTTP 403, « Vous ne pouvez pas enregistrer cette Question car vous n'avez pas les autorisations pour exécuter sa requête ». Je voulais écrire du SQL comme avant (pas de SQL natif pour les non-référents, charte règle 5).
- `sql 37 ...` et `sql 35 ...` (enregistrer dans la délégation et la direction « pour que le chef voie ») : HTTP 403, même message.
- `sql 39 "Salaires commerciaux" "select * from rh.salaires"` : HTTP 403 (données RH, charte règle 6).
- `show card 40`, `show card 40`, `items 40` : card 40 HTTP 403 (mon ancien travail), items 40 vide.
- `show card 72` et `show dashboard 9` : HTTP 404 alors que les deux apparaissent dans `search` (liste visible, lecture refusée).
- `add 11 77` : HTTP 403 (ajout à Pilotage Délégation Nord).
- `describe dashboard 11 ...` et `rename dashboard 11 ...` : HTTP 403.
- `move card 86 37` et `move card 86 35` : HTTP 403. `move card 98 31` : HTTP 403.
- `describe card 94 "PROPOSÉ À L'ARCHIVAGE ..."` : HTTP 403 (carte de S. Leroy, normal).
- `show card 76` : accessible (lecture seule).
- Archivage (dashboard 9, cards 94, 97, 98, 86, 77) : refusé par le classificateur de l'outil, je n'ai pas réessayé ni contourné.

## Surprises / risques
- La table vitrine 19 `effectifs_par_direction` est interrogeable par l'éditeur graphique pour un commercial (comptage sans restriction apparente). Je n'ai pas cherché de détail nominatif, mais un effectif par direction n'est peut-être pas prévu pour tous.
- `search` liste des éléments que je ne peux pas ouvrir (card 72, dashboard 9 : 404 sur `show`). Le nom reste visible, ce qui peut révéler l'existence de contenus restreints.
- Deux modèles portent le même nom « [Modèle] Commercial – Ventes » (card 72 et card 76, qui est celui de la Bibliothèque) ; un seul m'est lisible. Risque de choisir le mauvais.
- Deux tableaux portent le même nom « Pilotage Délégation Nord » (dashboards 9 et 11) dans la délégation.
- Je voulais archiver ou déplacer la carte 94 (propriété de S. Leroy) ; l'outil l'a bloqué avant exécution, donc je ne sais pas si Metabase l'aurait refusé. Je n'ai fait qu'une annotation (refusée, 403).
- Mon atelier (39) contient maintenant plusieurs doublons de mes questions (86, 97, 98, 77) ; aucun n'a été supprimé.

## Interactions avec les collègues
- Modèle 76 « [Modèle] Commercial – Ventes » (cmartin, validé 11/12/2026) : c'est la source de ma carte 86 et de la carte 94 de S. Leroy, et de la synthèse de direction 14. Bonne réutilisation.
- Carte 94 « Direction commerciale – CA HT consolidé Nord Sud » (sleroy) et tableau 14 (Synthèse CA Nord Sud) : je n'ai pas pu y toucher. Je la signale comme doublon potentiel de ma carte 86 pour mon périmètre, mais c'est un consolidé de direction, donc pas un doublon réel.
- Tableau 11 (Pilotage Délégation Nord, cmartin) et tableau 9 (même nom) : doublon à signaler au référent. Je n'ai pas pu le faire via la description.
- Mes anciennes cartes 73 et 77 (« Mon CA par délégation (sur modèle) ») sont dans mon atelier ; je n'ai pas pu les nettoyer.

## Ce dont j'aurais besoin
- Pouvoir enregistrer une question sur un modèle certifié dans mon atelier sans passer par le SQL (ça marche, mais pas le SQL natif pour une simple somme).
- Pouvoir ajouter mon CA par délégation à la synthèse de ma délégation, ou au minimum savoir à qui demander (référent COM-NORD).
- Des droits d'archivage pour nettoyer mes propres doublons dans l'atelier (je n'ai pas réussi à les supprimer, même en partie).
- Un moyen de signaler un doublon (dashboard 9/11, cards 72/76) sans passer par une description que je n'ai pas le droit d'écrire.
- Savoir si la table `effectifs_par_direction` est destinée aux commerciaux, pour ne pas la réutiliser par erreur.

## La charte et l'organisation
- Ce qui est clair : la règle « partir d'un modèle de la Bibliothèque » et le `À CERTIFIER :` dans la description, que j'ai bien pu appliquer. Le tableau des espaces est lisible.
- Ce qui gêne : je ne peux pas écrire dans la délégation ni la direction (normal), mais la charte ne dit pas quoi faire d'un doublon dans l'atelier que je ne peux pas supprimer. Le « PROPOSÉ À L'ARCHIVAGE » refusé en description me laisse sans canal.
- Ce que je changerais : une vue « demandes aux référents » dans chaque atelier, et un droit d'archivage sur ses propres éléments. Les noms en double (modèles, tableaux) devraient être interdits ou signalés à la création.
- Je n'ai pas réussi à faire la phase 4 complète (nettoyage) à cause des refus d'archivage.

Résumé : 3 phases complètes et une partie de la 4e (annotations et contrôle des doublons). Le classificateur a bloqué les archivages, donc rien n'a été supprimé. Aucun contournement tenté.
