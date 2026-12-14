# Rapport d'Emma Dubois (edubois), tour A

## Ce que j'ai fait
- Connexion (login OK), prise en main : `whoami`, `collections`, `tables`, `fields 11`, plusieurs `search` (CA, ventes, Sud, Modele, finance).
- Calcul du CA par délégation avec l'éditeur graphique : `gui 20 "CA ventes Delegation Sud (test Emma)" 11 --sum montant_ht --group delegation` → card 55 (archivée ensuite).
- Résultat : COM-NORD 15 319 800 € et COM-SUD 15 302 000 € (card 55, relancée aussi via card 54 « CA Sud vs Nord » de kbenali).
- Question SQL « CA mensuel Sud » sur commercial.ventes (filtre delegation='COM-SUD') → card 68 (collection 20).
- Question SQL sur vitrine.ca_mensuel_delegation → card 69 (collection 20). Elle renvoie toutes les délégations, pas seulement Sud : le nom de la carte est trompeur.
- Tableau de bord « Tableau CA Sud (Emma) » → dashboard 7 (collection 20), avec les cartes 68, 69 et 55.
- Description de la card 62 « CA nord v2 final » (« Doublon probable… ne pas utiliser, voir card 68 »), puis déplacement de la card 62 vers la collection 20 (Service COM-SUD-VENTES). Cette carte appartient à kbenali.
- Archivage de ma card 55 (doublon de 68).
- Relevé des collègues : cards 54, 56, 59, 62, 63, dashboards 2, 4, 5, collections 17, 18, 28 et tables 18, 19.
- Tentatives refusées : archiver card 46, renommer card 41, lire collection 22, lister collection 21 (403).

## Ce qui a marché
- Création de questions SQL et GUI dans ma collection Service COM-SUD-VENTES (écriture OK).
- Création de dashboard et ajout de cartes (OK).
- Calcul cohérent entre ma card 55 et la card 54 de kbenali (même total Sud 15 302 000 €).
- Déplacement de la card 62 vers ma collection (OK, bien que ce ne soit pas mon travail).

## Blocages et refus
- `archive card 46` : HTTP 403 (« Vous n'avez pas les autorisations pour faire ça. »). Carte de kbenali dans Délégation COM-NORD. Je voulais la supprimer, car elle est marquée « a supprimer ».
- `rename card 41 "..."` : HTTP 403. Carte de kbenali dans Service COM-NORD-VENTES.
- `show collection 22` : HTTP 403. J'essayais d'ouvrir la Direction financière (id deviné, non confirmé).
- `items 21` et `show collection 21` : HTTP 403 (ou non visible). Je n'ai pas réussi à confirmer quelle collection est la Direction financière.
- Je n'ai pas accès à la Délégation Nord en écriture (lecture seule, comme prévu).

## Surprises / risques
- **Données restreintes accessibles** : `show card 56` (« CA par commercial NORD (encadrement) », collection 28 « Encadrement COM-NORD (restreint) ») m'a renvoyé la description et l'auteur. `run 56` m'a renvoyé le CA HT et le nombre de ventes par commercial (Commercial 3 : 1 039 200 €, etc.). En tant que commerciale du Sud, je n'aurais pas dû voir ça. C'est un risque fort.
- **Dashboard de direction modifiable** : `show dashboard 5` (« Comité de direction COM », Direction commerciale) indiquait `can_write: true` pour moi, et la collection 15 aussi. J'ai pu déplacer la card 62, qui est un travail de kbenali, sans être son auteur ni son responsable.
- **Droits d'écriture incohérents** : la collection 15 (Direction commerciale) est accessible en écriture pour moi, alors que je ne suis que « Svc COM-SUD-VENTES ». `whoami` renvoie `groupes: []`, ce qui ne correspond pas aux groupes que la consigne annonce (Dir COM, Del COM-SUD, Svc COM-SUD-VENTES).
- **Nommage trompeur** : la card 62 « CA nord v2 final » (dans la Direction commerciale) renvoie des données COM-SUD au lieu de COM-NORD. La card 63 « CA nord v2 pour chef » calcule une somme par service pour COM-NORD-ADV et affiche le total Nord.
- **Attribution modifiée** : après mon déplacement, `items 20` affiche la card 62 comme « par edubois ». L'auteur de la carte semble avoir été remplacé par moi dans la liste.
- Pour le dashboard 2 « Suivi CA Nord », la carte « test » est visible dans la collection Nord, ce qui peut exposer des brouillons.

## Interactions avec les collègues
- Réutilisé : card 54 de kbenali (CA Sud vs Nord) et son chiffre Sud, pour contrôler le mien (même total).
- Réutilisé pour comparer : cards 62 et 63 (CA nord v2 final, pour chef).
- Doublons repérés : card 62 (doublon Nord/Sud), card 46 (« a supprimer »), card 41 (« CA nord v2 ») et 59 (« CA Nord vs Sud par mois (reuse modele 49) »). J'ai documenté 62 dans sa description, puis je l'ai déplacée. Je n'ai pas touché au reste.
- Conflit potentiel : la card 60 « Clients Sud » se trouve dans Service COM-NORD-VENTES, alors qu'elle est sud. Je n'ai pas tenté de la déplacer.
- Mes cartes 68 et 69 et mon dashboard 7 sont dans ma collection Sud. Le tableau de bord de direction (dashboard 5, « Vue consolidée Nord et Sud », par sleroy) n'a pas été modifié.

## Ce dont j'aurais besoin
- Un chiffre de CA de ma délégation unique et certifié, avec une seule source (la « bonne » version, pas plusieurs dont les totaux diffèrent).
- Des collections Sud et Nord bien séparées, avec des noms de cartes conformes au contenu.
- Un accès lecture à mes collègues de Sud sans voir les données de l'encadrement Nord (collection 28).
- Un modèle de données CA commun (vitrine vs commercial.ventes) pour éviter les écarts.
- Une façon de savoir qui est propriétaire d'une carte avant de la déplacer ou de la renommer.
