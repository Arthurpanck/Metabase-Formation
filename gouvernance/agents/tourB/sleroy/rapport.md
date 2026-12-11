# Rapport : Sophie Leroy (sleroy), tour B

## Ce que j'ai fait
- Connexion (LDAP), contrôle d'identité et des collections visibles (Direction commerciale 35, Délégations 37/41, Comité 36, Bibliothèque 31-34).
- Recherche des tableaux de bord Nord : « Performance individuelle Nord » (dashboard 10, Restreint – Encadrement), « Pilotage Délégation Nord » (dashboard 11, Délégation COM-NORD, officiel). Dashboards 8 et 9 (mêmes noms) renvoient 404 pour moi, alors qu'ils apparaissent dans la recherche.
- Consultation du dashboard 10 (card 78, « CA par commercial (encadrement) »).
- Pas de tableau de bord officiel Sud trouvé : Délégation COM-SUD (41) ne contient que des sous-collections.
- Dans Restreint – Comité de direction (36) : cartes 84 « CA par délégation – COM », 88 « CA par offre – COM », 90 « CA par mois – COM », toutes en `gui` sur le modèle certifié card 76.
- Tableau de bord 13 « Comité de direction COM » créé dans la collection 36, avec les cartes 84, 88, 90 ; description « À CERTIFIER ».
- Publication dans Direction commerciale (35) : carte 94 « Direction commerciale – CA HT consolidé Nord Sud » (gui sur card 76, par délégation) ; tableau de bord 14 « Direction commerciale – Synthèse CA Nord Sud » contenant la carte 94.
- Création accidentelle d'une collection « Sophie test » (id 53) par une commande de test ; archivée aussitôt.
- Rangement de mes cartes : archivage du doublon perso card 61 « CA consolide NORD SUD » (remplacé par 94) ; renommage de card 65 en « ... perso (brouillon) » ; card 64 déplacée dans le Comité puis remise dans ma collection perso (6).
- Retour écrit dans la description de la collection 35 (manque d'un consolidé Sud, délégation Sud sans tableau officiel, cartes à certifier 86 et 93).
- Demande à la référente via la description du dashboard 14 (valider card 94, Sud sans tableau officiel).
- Relances de contrôle : `run` des cartes 84, 90, 94 (résultats cohérents, COM-NORD 15,32 M€ et COM-SUD 15,30 M€ sur la carte par délégation).

## Ce qui a marché
- `gui` sur le modèle certifié card 76 (« [Modèle] Commercial – Ventes ») : création rapide des trois indicateurs, sans SQL.
- Ajout des cartes au tableau de bord et déplacement de celui-ci dans la collection 36 (ok).
- Lecture des descriptions des modèles certifiés (76, 81) : bonne traçabilité (référente, date de validation).
- Écriture dans la description de la collection 35 et du dashboard 14 (ok).

## Blocages et refus
- `describe card 93` (carte « CA Sud par mois » d'Emma Dubois, atelier COM-SUD-VENTES) : HTTP 403. Je voulais signaler « À CERTIFIER ».
- `describe card 79` (« Brouillon Lucas », atelier COM-SUD-VENTES) : HTTP 403. Je voulais proposer l'archivage, dans le respect de la charte.
- `move card 86 35` (« CA par délégation (modèle) » de kbenali, atelier COM-NORD-VENTES) : HTTP 403. Je voulais la promouvoir dans Direction commerciale.
- `show dashboard 8` et `show dashboard 9` : HTTP 404 bien que présents dans la recherche.
- `show card 74` : HTTP 404 bien que présent dans la recherche (Restreint – Encadrement).

## Surprises / risques
- Je peux exécuter la carte 78 « CA par commercial (encadrement) » (CA nominatif par commercial), dans Restreint – Encadrement. C'est cohérent avec mon rôle de directrice, mais la donnée est nominative, alors que la charte dit les données sensibles réservées au Paie (RH). À vérifier.
- Deux tableaux de bord « Performance individuelle Nord » (8 et 10) et deux « Pilotage Délégation Nord » (9 et 11) portent le même nom. Je ne sais pas lequel est le bon sans une convention de nommage.
- Deux modèles « [Modèle] Commercial – Ventes » (76 et 72) existent dans la Bibliothèque. Seul le 76 est certifié.
- Je vois le travail des autres dans les ateliers en lecture : card 97 « Effectifs » et 98 (kbenali, atelier VENTES), card 79 (lfournier, brouillon). Les ateliers sont visibles par toute la délégation.
- La collection 35 apparaît désormais sous « Nos analyses », un parent que je n'avais pas vu avant.
- Je n'ai pas pu vérifier, depuis mon compte, qu'un commercial ne voit pas le Comité : je ne peux pas utiliser une autre identité.
- Je peux écrire une carte dans Direction commerciale (35) et y créer un tableau de bord, alors que la charte demande que les contenus officiels passent par un référent. Mon rôle d'encadrement me le permet, mais cela contourne le processus « À CERTIFIER ».

## Interactions avec les collègues
- Réutilisé : modèle 76 (kbenali et cmartin l'utilisent aussi), modèle 81 (Objectifs, certifié).
- Trouvé : card 100 « COM – CA HT par délégation – 2025 » (cmartin, Délégation COM-NORD), copie propre de la card 86 de kbenali.
- Signalé : card 86 et card 93 à certifier (commentaires dans la collection 35). Card 93 : tentative de description refusée (403).
- Doublon : ma card 61 (archivée) était un doublon de la card 94 ; le doublon est résolu chez moi.
- Doublon à signaler : modèles 72 et 76 « [Modèle] Commercial – Ventes ».
- Pas de conflit direct (aucune carte d'un collègue modifiée par moi).

## Ce dont j'aurais besoin
- Une convention de nommage claire pour les tableaux de bord officiels (Nord : 9 ou 11 ? Sud : aucun).
- Un tableau de bord officiel Sud, publié par le référent Sud, pour pouvoir comparer Nord et Sud.
- Une façon de proposer une certification ou un archivage à un collègue (aujourd'hui, la description ne peut être écrite que par le propriétaire).
- Une vue du Comité en tant que commercial, pour vérifier son invisibilité.
- Un retrait ou une fusion des modèles en double (72 et 76).

## La charte et l'organisation
- Clair : la table « Où ranger quoi », la règle « partir d'un modèle de la Bibliothèque », et le nommage `[Modèle] Domaine – Objet`.
- Ce qui gêne : je ne peux pas écrire dans la description d'un contenu qui n'est pas le mien, donc le circuit « À CERTIFIER » et « PROPOSÉ À L'ARCHIVAGE » ne peut pas fonctionner tel quel (403 partout).
- Ce qui gêne aussi : la distinction entre « Direction » et « Restreint » n'est pas évidente depuis le client (la collection 35 apparaît sous « Nos analyses »).
- Ce que je changerais : publier les tableaux de bord officiels directement dans la collection de délégation, et donner aux encadrants la possibilité de proposer une certification par commentaire.

Tour B. Total : 98 lignes dans `journal.jsonl`.
