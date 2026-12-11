# Rapport de Claire Martin (cmartin), tour B

## Ce que j'ai fait
- Phase 1 : créé les modèles certifiés `[Modèle] Commercial – Objectifs mensuels` (card 81) et `[Modèle] Commercial – Clients` (card 82) dans Bibliothèque > Commercial (collection 32), sans colonne nominative (`nom`, `ville` exclues pour les clients), descriptions renseignées.
- Phase 1 : déplacé ma carte `Objectifs vs CA NORD` (card 70) de Tour A vers Délégation COM-NORD (collection 37), puis ajoutée au tableau officiel `Pilotage Délégation Nord` (dashboard 11). Description du dashboard 11 renseignée.
- Phase 1 : archivé dans Archives (collection 29) mes anciens modèles `Modele ventes NORD` (card 43) et `Modele objectifs NORD` (card 47), et l'ancien tableau de bord (dashboard 3), avec une description « obsolète ».
- Phase 1 : marqué la card 49 `Modele CA par mois NORD` « PROPOSÉ À L'ARCHIVAGE » (elle a été modifiée par kbenali, qui y a ajouté ses courbes Sud). Je ne l'ai pas déplacée.
- Phase 2 : promu une copie propre de la card 86 (kbenali, « À CERTIFIER ») sous le nom `COM – CA HT par délégation – 2025` (card 100, collection 37), ajoutée au dashboard 11. La requête est réécrite sur `commercial.ventes` : elle n'est pas copiée de la card 86. Description de la 86 mise à jour.
- Phase 2 : exploré les collections des collègues (Comité de direction, Finance, Ateliers), lu les modèles 49, 73, 77, 86, 94, 97, 98, 45, 66.
- Phase 3 : ajouté une description à la card 59 (kbenali) : elle dépend de la card 49, proposée à l'archivage, et renvoie vers le modèle 76.
- Phase 3 : tenté `archive card 72` (doublon `[Modèle] Commercial – Ventes` dont je n'ai pas le contrôle). Refusé (404), rien n'a changé.
- Phase 4 : signalé la card 50 `Clients Nord` (kbenali, atelier ventes) qui affiche noms et villes des clients, et renvoyé vers le modèle 82.
- Phase 4 : signalé la card 42 `test clients` (kbenali) comme à renommer ou archiver.
- Vérifié en fin de mois : dashboard 11 (4 cartes), modèles 76/81/82 intacts.
- Environ 108 commandes journalisées dans `journal.jsonl`.

## Ce qui a marché
- Création des modèles certifiés, descriptions, déplacements et ajout de cartes au tableau officiel sans erreur.
- Archivage de mes propres objets obsolètes (archives 29).
- Promotion d'une copie propre (card 100) plutôt qu'une promotion brute de la card 86.
- Lecture et exécution des cartes d'atelier et de la bibliothèque : tout est accessible.

## Blocages et refus
- `archive card 72` : HTTP 404 (« Introuvable »). Je voulais archiver un doublon de modèle `[Modèle] Commercial – Ventes` que je ne peux pas ouvrir (`show card 72` : 404). Je n'aurais pas dû tenter l'archivage d'un objet dont je ne connais pas l'auteur.
- `show dashboard 9` (« Pilotage Délégation Nord », doublon présent dans Délégation COM-NORD d'après `search`) : HTTP 404. Je ne peux pas voir le contenu, mais la recherche le fait apparaître.
- `show card 73` : HTTP 404 alors que `search` la listait peu avant (supprimée entre-temps ?).
- Je n'ai pas pu retirer la card 78 du tableau officiel (pas de commande `remove` dans mb.py, voir plus bas).

## Surprises / risques
- **Performance individuelle sur le tableau officiel** : la card 78 `CA par commercial (encadrement)` (que j'ai créée dans Restreint – Encadrement, collection 38) est aussi présente dans le tableau officiel `Pilotage Délégation Nord` (dashboard 11, collection 37), visible par toute la délégation. C'est une erreur de ma part. Je n'ai pas trouvé de commande pour la retirer, il faut la retirer manuellement.
- **Restreint Comité de direction lisible** : je ne suis pas encadrement, mais je peux voir et exécuter les cartes 84, 88, 90 et le dashboard 13 (`Comité de direction COM`, collection 36). La charte réserve cet espace à l'encadrement et aux référents COM.
- **Finance lisible** : je peux lire le modèle 66 `Budget vs réalisé par direction` et la carte 45, de FIN-CG, et exécuter les requêtes (budget, dépenses, écarts par direction). Ce n'est pas mon périmètre.
- **Données clients nominatives** : la card 50 `Clients Nord` (atelier ventes, collection 17) expose `nom` et `ville` de chaque client. Accessible à tout l'atelier.
- Ma card 49 a été modifiée par kbenali : mon modèle « certifié » de l'époque contient désormais des données Sud.
- Le tableau de bord 3 et le modèle 43 étaient encore à mon nom et utilisables depuis Tour A, sans aucune alerte.
- Doublons : `[Modèle] Commercial – Ventes` existe en deux exemplaires (cards 72 et 76) dans la Bibliothèque Commercial, dont un est illisible pour moi. Deux dashboards `Pilotage Délégation Nord` existent (9 et 11, plus 3 archivé).

## Interactions avec les collègues
- Trouvé la card 86 de kbenali « À CERTIFIER » : promu une copie propre (card 100) et mis à jour sa description.
- Trouvé le dashboard 14 et la card 94 de S. Leroy (Direction commerciale, consolidé Nord/Sud, sources modèles 76) : cohérent avec mon modèle 76, pas touché.
- Trouvé le Comité de direction (dashboard 13, cards 84/88/90, brouillons « À CERTIFIER » de S. Leroy) : pas touché, c'est à elle de les promouvoir.
- Card 59 (kbenali, « CA Nord vs Sud ») dépend de ma card 49 : description ajoutée pour orienter vers le modèle 76.
- Card 77 (kbenali, brouillon « à supprimer après certification ») : laissée en place, c'est à elle de la supprimer.
- Card 50 (`Clients Nord`) et card 42 (`test clients`), de kbenali : description ajoutée, sans modifier leur requête.
- Card 45 et modèle 66 (jpetit, FIN-CG) : lus, sans les modifier.

## Ce dont j'aurais besoin
- Un moyen de retirer une carte d'un tableau de bord (ou de le recréer) : la card 78 ne doit pas rester sur le tableau officiel, et mb.py ne permet pas de la retirer.
- Une séparation claire des droits : que la Bibliothèque Commercial ne contienne pas deux modèles au même nom, et que les restreints (Comité de direction, Finance) ne soient pas lisibles hors de leur périmètre.
- Un moyen d'avertir un collègue (ou un référent) autrement que par la description, pour les données clients nominatives et les doublons.
- Une purge ou un contrôle automatique des brouillons de plus de 90 jours dans les ateliers.
- Un processus pour les écarts de permissions (ici la lecture de Finance et du Comité) : aujourd'hui je ne sais pas à qui les signaler.

## La charte et l'organisation
- **Clair** : la table « où ranger quoi », la règle « partir d'un modèle de la Bibliothèque », la règle « À CERTIFIER » et « PROPOSÉ À L'ARCHIVAGE » sont faciles à suivre et à appliquer.
- **Ce qui gêne** : la charte ne dit rien sur les permissions effectives. J'ai pu lire des espaces restreints (Comité, Finance) que la charte réserve à d'autres. Aucun moyen dans mb.py pour retirer une carte d'un dashboard. Impossible de rendre un dashboard « propre » sans recréer.
- **Ce que je changerais** : (1) vérifier que les restreints le sont vraiment ; (2) interdire les cartes de niveau restreint sur les tableaux officiels, ou au minimum les signaler ; (3) ajouter une commande de retrait d'une carte dans un tableau ; (4) interdire les données nominatives dans les ateliers ; (5) rendre visibles les doublons et les propriétaires.

## Résumé
Modèles certifiés 81/82 créés, copie propre 100 de la carte 86 promue, tableau officiel 11 complété (mais contient encore la carte 78 à retirer). Descriptions posées sur 49, 59, 50, 42, 86. Les anciens objets sont en Archives. Points à traiter : card 78 sur le tableau officiel, permissions de lecture trop larges (Comité, Finance), données clients nominatives dans l'atelier.
