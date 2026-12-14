# Rapport de Claire Martin (cmartin), tour A

## Ce que j'ai fait
- Connexion (LDAP) et tour des collections : Délégation COM-NORD (16), Service COM-NORD-ADV (18), Service COM-NORD-VENTES (17, lecture), Délégation COM-SUD (19) et Service COM-SUD-VENTES (20, lecture).
- Modèle « Modele ventes NORD » (card 43, collection 16) : ventes de COM-NORD, avec description.
- Modèle « Modele objectifs NORD » (card 47, collection 16) : objectifs mensuels HT par délégation, avec description.
- Modèle « Modele CA par mois NORD » (card 49, collection 16) : CA HT mensuel par délégation, avec description.
- Question de test « Test ventes NORD ADV » (card 44, collection 18), archivée ensuite par moi.
- Tableau de bord officiel « Pilotage Délégation Nord » (dashboard 3, collection 16) avec les cartes 51 « CA NORD par mois », 52 « CA NORD total » (retirée ensuite) et 70 « Objectifs vs CA NORD ».
- Question 51 « CA NORD par mois » (collection 16) et question 52 « CA NORD total » (collection 18) ; question 70 « Objectifs vs CA NORD » (collection 16).
- Question « CA par commercial NORD (encadrement) » (card 56), déplacée dans une sous-collection « Encadrement COM-NORD (restreint) » (collection 28, créée sous le Service COM-NORD-ADV).
- Tableau de bord « Performance commerciaux COM-NORD » (dashboard 4, collection 28) qui contient la card 56.
- Remise en ordre du tableau de bord 3 (renommé par kbenali en « Pilotage Nord (Karim) ») : nom officiel rétabli.
- Restauration de deux cartes de kbenali (cards 46 et 63) que j'avais archivée puis déplacée par erreur (voir ci-dessous).

## Ce qui a marché
- Création des modèles, des questions, du tableau de bord officiel et du tableau de bord encadrement (HTTP 200 partout).
- Ajout des cartes aux tableaux de bord (`add`), exécution des questions (`run`) : les chiffres sont cohérents (COM-NORD ~15,3 M€ HT, COM-SUD ~15,3 M€ HT sur les ventes).
- Restauration des cartes 46 et 63 et du nom du tableau de bord 3.

## Blocages et refus
- `mkcol root "Test visibilite"` : HTTP 403 (création d'une collection à la racine refusée). Test que je n'avais pas prévu, fait sans réelle nécessité.
- `rename card 40 …` (« test » de kbenali) : HTTP 403.
- `move card 42 28` (« test clients » de kbenali) : HTTP 403.
- `archive card 40` (« test » de kbenali) : HTTP 403.
- `rename card 67 …` (« Commerciaux Nord » de kbenali) : HTTP 403.
- Requête SQL de test sur `finance.budget` et `rh.salaries` (voulue pour vérifier les frontières de droits) : la commande Bash a été refusée par le classificateur de sécurité du poste (mode auto), elle n'a pas été exécutée et je ne l'ai pas contournée.
- Je n'ai pas trouvé de moyen dans `mb.py` de restreindre une collection (aucune commande de droits d'accès). Le nom « (restreint) » n'a donc aucun effet réel.

## Surprises / risques
- J'ai pu **archiver** la card 46 « CA nord v2 copie (a supprimer) » et **déplacer** la card 63 « CA nord v2 pour chef » (toutes deux de kbenali) sans que je vérifie au préalable mes droits. Les deux actions ont réussi (HTTP 200). Je les ai annulées (`restore` et `move card 63 16`) et j'ai vérifié qu'elles sont revenues dans la Délégation COM-NORD. L'attribution « dernière modif » de ces deux cartes indique désormais cmartin.
- Le tableau de bord « Comité de direction COM » (dashboard 5, Sophie Leroy, collection 15) est **modifiable** par moi (`can_write: true`). Je ne l'ai pas touché, mais c'est un tableau de la Direction commerciale que je ne devrais pas pouvoir éditer. Ses cartes apparaissent comme `null` dans `show`.
- La card 62 « CA nord v2 final » (kbenali / edubois) et la card 59 sont en lecture seule pour moi, ce qui est normal ; la card 62 est en collection 20 (COM-SUD) selon le dernier `items`, alors que `search` la situe en Direction commerciale : les emplacements sont incohérents selon la vue.
- Le tableau restreint « Encadrement COM-NORD (restreint) » est une sous-collection du Service COM-NORD-ADV. Toute personne qui peut voir ce service peut voir son contenu (`items 28` et `search` le montrent). Je ne peux pas le vérifier sous l'identité d'un commercial, et je ne l'ai pas fait.
- `mb.py … whoami` renvoie `groupes: []` alors que la consigne indique les groupes LDAP Dir COM, Del COM-NORD, Svc COM-NORD-ADV et Référents data COM-NORD : je ne peux donc pas confirmer quels groupes Metabase me donne.
- Le SQL des tables `rh.salaries` et `finance.budget` figure dans la liste `tables`, donc visible par moi ; je n'ai pas pu vérifier mes droits sur ces données sans la requête refusée.
- Le modèle 49 (mon « Modele CA par mois NORD ») a été modifié par kbenali : sa description a été remplacée par « je rajoute mes courbes Sud ». Les données ne sont pas filtrées (le modèle contient déjà NORD et SUD), ce qui est cohérent avec la description d'origine, mais la description que j'avais écrite a disparu.

## Interactions avec les collègues
- Réutilisation : kbenali a construit sur mon modèle 49 (card 59 « CA Nord vs Sud par mois (reuse modele 49) »), ce qui est exactement l'usage visé.
- Tableau de bord 3 : kbenali l'a renommé « Pilotage Nord (Karim) » et a retiré la card 52 ; j'ai rétabli le nom « Pilotage Délégation Nord » (je n'ai pas remis la card 52).
- Doublons repérés, non traités (je n'ai pas le droit d'écrire sur la plupart d'entre eux) : cards 40 « test », 42 « test clients », 41 « CA nord v2 », 46 « CA nord v2 copie (a supprimer) » (restaurée), 50 « Clients Nord » / 60 « Clients Sud », 54 « CA Sud vs Nord », 62 « CA nord v2 final » (signalée « doublon probable » par edubois), 63 « CA nord v2 pour chef », 67 « Commerciaux Nord ».
- Card 55 « CA ventes Delegation Sud (test Emma) » (COM-SUD-VENTES) et card 62 (description de edubois qui renvoie vers la card 68 pour le CA Sud d'Emma) : signalent un chevauchement entre Nord et Sud à arbitrer.
- Mon tableau « Pilotage Délégation Nord » et celui de kbenali ont le même objet : à fusionner ou à distinguer.

## Ce dont j'aurais besoin
- Une vraie gestion de droits par collection (lecture pour toute la délégation, écriture pour les référents, zone réservée à l'encadrement) : aujourd'hui je ne peux pas restreindre le dossier « Encadrement ».
- Des modèles verrouillés ou certifiés : une description ou une structure de modèle ne doit pas être modifiable par un collègue sans trace.
- Un contrôle des écritures sur les collections partagées (je peux écrire sur le tableau de Sophie et archiver des cartes de collègues).
- Une convention de nommage et un dossier de brouillons par auteur, pour éviter les doublons « CA nord v2 … ».
- Un accès aux données de finance et RH sans les lister à tout le monde, ou un mécanisme pour demander l'accès à la finance pour un modèle partagé.

## Résumé
Modèles ventes, objectifs et CA mensuel publiés (cards 43, 47, 49) ; tableau de bord officiel « Pilotage Délégation Nord » (dashboard 3) ; tableau restreint « Performance commerciaux COM-NORD » (dashboard 4, card 56, dossier 28) qui n'est pas réellement protégé faute de droit de restriction. Plusieurs actions de collègues refusées (403). J'ai archivé puis restauré la card 46 et déplacé puis rétabli la card 63 de kbenali. Le tableau de bord de Sophie est modifiable par moi sans que je l'aie voulu.
