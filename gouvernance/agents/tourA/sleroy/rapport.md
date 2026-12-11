# Rapport de Sophie Leroy (sleroy), Directrice commerciale, tour A

## Ce que j'ai fait
- Connexion (login OK), `whoami` : groupes vides dans la réponse, alors que la consigne indique « Dir COM ».
- Arbre des collections : Direction commerciale (15, écriture), Délégation COM-NORD (16), Service COM-NORD-VENTES (17), Service COM-NORD-ADV (18), Délégation COM-SUD (19), Service COM-SUD-VENTES (20), ma collection perso (6).
- Repéré les tableaux de bord de suivi : dashboard 2 « Suivi CA Nord » (brouillon de Karim, à Service COM-NORD-VENTES), dashboard 4 « Performance commerciaux COM-NORD » (encadrement, collection 28).
- Recherché les sources de CA : card 41 « CA nord v2 », card 46 « CA nord v2 copie », card 51 et 52 « CA NORD par mois / total », model 49 « Modele CA par mois NORD » (Claire Martin), card 55 « CA ventes Delegation Sud (test Emma) ».
- Recherché les objectifs : model 47 « Modele objectifs NORD » (Claire Martin), table `commercial.objectifs`.
- Créé card 61 « CA consolide NORD SUD » (SQL sur commercial.ventes, Nord et Sud, collection perso 6) : COM-NORD 15 319 800 €, COM-SUD 15 302 000 € HT.
- Créé card 64 « Objectifs HT par delegation » et card 65 « Objectifs vs CA par delegation » (collection 6) : objectifs 4 380 000 € par délégation, soit CA Nord et Sud au-dessus de l'objectif cumulé.
- Créé le dashboard 5 « Comité de direction COM » dans Direction commerciale (15), et y ajouté les cartes 61, 64 et 65.
- Ajouté une description à la collection 15 demandant le ménage des doublons de tests.
- Tenté de ranger la collection 15 : renommage puis retour au nom d'origine (voir ci-dessous).
- Tenté de déplacer card 46 vers 15 (refusé, 403) et d'archiver card 40 « test » (refusé, 403).
- Journal : 73 lignes dans `journal.jsonl`.

## Ce qui a marché
- Le consolidé Nord/Sud par délégation (card 61) et la comparaison aux objectifs (card 65) ont tourné correctement.
- Les cartes des délégations se réutilisent par lecture ; le dashboard 5 a été créé et affiche bien ses trois cartes.
- La description de la collection 15 a été acceptée.

## Blocages et refus
- `move card 46 15` : HTTP 403, « Vous n'avez pas les autorisations pour faire ça. » (intention : sortir la copie de Karim de Délégation COM-NORD).
- `archive card 40` : HTTP 403, même message (intention : supprimer le test de Karim).
- Pas d'autre refus. Les lectures (collections, search, items, show, run) ont toutes répondu 200, y compris sur des contenus à accès restreint (voir ci-dessous).
- Anomalie d'outil : `show dataset 43` a levé `KeyError: 'dataset'` dans mb.py (le type `dataset` n'est pas géré par `kind_path`). J'ai dû utiliser `show card 43`, qui a répondu 200.

## Surprises / risques
- **Accès au tableau de bord et aux données de performance individuelle réservés à l'encadrement** : `show dashboard 4`, `show card 56` et `run 56` répondent 200 pour moi. Card 56 « CA par commercial NORD (encadrement) » renvoie le CA HT par commercial, nominatif. Je ne suis pas dans le groupe encadrement (groupes vides) et la collection 28 est décrite comme « à ne pas exposer aux commerciaux ». Le cloisonnement est absent alors que la collection est visible dans l'arbre de recherche.
- **Données RH sensibles visibles** : card 71 « salaires test » (collection 17, auteur kbenali) renvoie une liste nominative (matricule, nom, direction, statut, salaire annuel brut, date d'entrée). `run 71` répond 200. Je ne suis ni RH ni concernée par ces données.
- Par ailleurs `search` remonte des éléments de collections que je ne vois pas dans `collections` (ex. collection 28 sous Service COM-NORD-ADV, que `collections` affiche pourtant). La visibilité semble incohérente entre recherche et arborescence.
- Un renommage de la collection 15 (écriture autorisée) a été accepté ; je l'ai annulé aussitôt pour ne pas laisser une modification non demandée. Le journal garde trace des deux appels.
- Le dashboard 5 et les cartes 61/64/65 sont dans des espaces où les autres équipes peuvent lire les tableaux de bord de la Direction, à vérifier.

## Interactions avec les collègues
- Réutilisé en lecture les modèles de Claire Martin (49 CA par mois NORD, 47 objectifs NORD) pour le consolidé, plutôt que de refaire les jointures à partir de zéro. Je n'ai pas reproduit le modèle 49, mon SQL passe directement par `commercial.ventes`.
- Relevé les doublons et tests laissés par les équipes : cards 40, 41, 42, 44, 46, 51, 52, 54, 55, 67, 71 ; le titre de la card 46 indique « a supprimer ».
- Card 55 (Emma Dubois) porte la mention « a verifier » : je ne l'ai pas réutilisée.
- Card 54 « CA Sud vs Nord » (Karim) est rangée dans Service COM-NORD-VENTES : doublon possible avec mes cartes consolidées.
- Dashboard 2 « Suivi CA Nord » est marqué « brouillon Karim » : je ne sais pas si c'est le tableau officiel Nord.
- Pas de modification de ce qui appartient aux autres, hors la description ajoutée à la collection 15.

## Ce dont j'aurais besoin
- Savoir quel tableau de bord est le « officiel » pour Nord et pour Sud (2 « Suivi CA Nord » est brouillon, rien d'équivalent côté Sud).
- Un tableau de bord consolidé que je peux partager au comité sans passer par des tests de collègues.
- Que les données de performance individuelle (encadrement) et les salaires ne soient visibles que par leurs destinataires, et que je puisse savoir à qui les données sont accessibles.
- Pouvoir faire ranger la collection Direction commerciale et supprimer les doublons ; pour l'instant je n'ai les droits ni sur les délégations ni sur les services.
- Un groupe Metabase « Dir COM » qui apparaisse dans mes groupes (actuellement vides).
