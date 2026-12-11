# Rapport Tour C : Marie Garcia (mgarcia), référente data FIN-CG

## Ce que j'ai fait
- Contrôle de la card 92 « [Modèle] Finance – Budget vs réalisé » (Atelier FIN-CG-BUDGET, Julien) : elle ne calcule que la somme du budget par direction, sans le réalisé pourtant annoncé dans son nom. Totaux vérifiés en SQL direct sur finance.budget (3 235 200 par direction).
- Brouillon de rapprochement dans ma collection perso (cards 130, 136, archivées ensuite). Un premier essai sans jointure par mois était faux : le réalisé est rapproché par direction, poste et mois.
- Publication de la version certifiée : card 139 « [Modèle] Finance – Budget vs réalisé mensuel » dans Bibliothèque > Finance (33). Résultat : budget, réalisé, écart et lignes sans contrepartie par direction (COM, FIN, OPS).
- Modèle RH agrégé : card 144 « [Modèle] RH – Masse salariale par direction », d'abord en atelier Paie (48), puis déplacé dans Finance (33). Il ne contient ni nom ni matricule et exclut les groupes de moins de 5 personnes.
- Tableau de bord nominatif Paie : card 147 (question sur rh.salaries) et dashboard 20 « Paie – Salaires FIN-CG – nominatif » dans Restreint – Encadrement (46).
- Sas Propositions (57) : dépôt de la card 148 « DEMANDE D'ARCHIVAGE : card 92 » (remplacée par 139, Julien à confirmer). Dépôt de la card 151 « DEMANDE D'ARCHIVAGE : card 43 » (modèle NORD archivé qui expose les noms de commerciaux).
- Réutilisation du modèle certifié card 76 (Commercial – Ventes) dans la card 149 (ventes par délégation, perso), puis dashboard 21 « Brouillon MG – pilotage FIN » (perso) qui regroupe 139, 144 et 149.
- Nettoyage de mes propres brouillons : cards 107, 126, 143 et 150 (erreurs, voir plus bas), 130, 132, 136 archivées.
- Rangement : renommage de la card 132 en « Brouillon MG – contrôle périodes » puis archivage.
- Vérifications de visibilité : items sur 44, 45, 46, 31, 32 ; GET /api/collection/46 ; GET /api/collection/graph (403).

## Ce qui a marché
- Le SQL natif sur finance.budget et finance.depenses avec jointure sur direction, poste et mois. Les périodes sont identiques (2025-01 à 2026-12, 24 mois, 4 postes) des deux côtés.
- La publication d'un modèle dans Finance (33) et son déplacement depuis l'atelier.
- Le modèle agrégé RH, exécutable depuis la connexion RH (database 3).
- Le dépôt dans le sas avec les noms de types attendus.
- La réutilisation de la card 76 : elle ne contient pas de nom de commercial, contrairement à la card 43.

## Blocages et refus
- `sql 12 ...` / `sql 33 ...` : le modèle est créé sur la base par défaut (db 2, Entrepôt Altaïr). Le SQL qui cite `rh.salaries` échoue alors avec « permission denied for schema rh » (HTTP 400). Solution : `raw POST /api/card` avec `"database": 3`.
- `run 127` : HTTP 403, « Vous n'avez pas les autorisations ». Une card dont je n'ai pas le droit de lecture existe, sans que je sache laquelle. Erreur de ma part : j'avais deviné l'id.
- `show card 127` : HTTP 403 (même carte).
- `raw GET /api/collection/graph` : HTTP 403, normal pour un non-admin.
- Pas de refus sur les écritures : j'ai pu écrire dans Archives (29), dans l'atelier FIN-CG-BUDGET (47) et dans Restreint – Encadrement (46).

## Surprises / risques
- **Écriture sur le travail de Julien** : `show card 92` renvoie `can_write: true` dans son atelier. Je n'ai pas modifié sa carte, mais le droit existe.
- **Archives racine (29) en écriture pour moi** alors que la charte dit que ce sont les référents de chaque direction. J'y vois la dashboard 3 et le modèle 43 de Claire Martin, « archivés ».
- **Fuite potentielle** : la card 43 « Modele ventes NORD » (Archives) expose la colonne `commercial` (noms des vendeurs). La card 76 certifiée ne l'expose pas. Je l'ai signalé dans le sas, mais je n'ai pas pu la restreindre.
- **Erreur de placement** : ma demande sur la card 43 concerne Commercial, et je l'ai déposée dans le sas FIN (57). J'ai aussi d'abord créé une version de cette demande qui interrogeait `commercial.ventes` avec les noms de commerciaux, donc visible dans le sas FIN. Je l'ai archivée et remplacée par un comptage anonyme (card 151).
- **Restreint – Encadrement (46)** : j'y ai mis les salaires nominatifs (matricule, nom, salaire) comme demandé. Cette collection est lisible par tout l'encadrement de FIN-CG, qui n'a pas forcément le rôle Paie. Ce dossier devrait plutôt rester dans l'atelier Paie (48), réservé au service Paie.
- **Je ne peux pas tester comme Julien** (règle : une seule identité). Le modèle 144 est dans Finance, mais s'il exécute des requêtes sur la connexion RH (database 3), Julien pourrait être refusé faute de droit RH. Cela reste à vérifier.
- **Qui voit quoi (déduit, non vérifié)** : card 139 et 144 pour toute la Bibliothèque Finance ; card 144 ne contient que des agrégats ; cards 147 et dashboard 20 pour l'encadrement et les référents FIN-CG uniquement.

## Interactions avec les collègues
- Julien Petit : card 92 (modèle non certifié, à archiver après confirmation), cards 80, 87, 89, 95 et dashboard 15 dans son atelier. J'ai remplacé 92 par 139 sans toucher à son travail, et je lui ai laissé la demande dans le sas.
- Claire Martin (Commercial) : card 76 (réutilisée et vérifiée), cards 43 et dashboard 3 archivés par elle, avec un risque de fuite sur la card 43.
- Doublons repérés : 92 et 139 (même domaine, budget vs réalisé) ; card 87 (budget, brouillon) et card 92 ; cards 80 et 76 (même sujet CA).
- Conflit de nommage : la Bibliothèque Finance contient désormais 139 (« Budget vs réalisé mensuel ») et 92 est dans l'atelier. Un nom identique aurait été source de confusion, c'est pour cela que j'ai choisi un nom distinct.

## Ce dont j'aurais besoin
- Un droit de publication pour Julien sur la connexion RH (ou une vue agrégée matérialisée) : sans cela, le modèle 144 ne sert à rien en Finance.
- Un sas par direction au lieu d'un sas FIN seul : les demandes sur les données Commercial doivent partir chez les référents Commercial.
- Des archives racine restreintes aux référents (aujourd'hui en écriture pour tout le monde) et une purge de la card 43.
- Une collection Paie séparée de l'encadrement pour les données nominatives (la collection 46 est trop large pour les salaires).
- Une règle de nommage visible dans la Bibliothèque pour éviter les doublons « Budget vs réalisé ».

## La charte et l'organisation
- J'ai appliqué la charte en l'état (règles 1 à 9) : modèle de la Bibliothèque avant chaque requête (`search "[Modèle]"`), publication par le référent, nommage `[Modèle] Domaine – Objet`, pas de suppression du travail d'un collègue (demandes dans le sas à la place), données RH nominatives limitées à la Paie.
- Écarts constatés : la règle 4 (annotation « PROPOSÉ À L'ARCHIVAGE ») reste possible sur mes droits d'écriture, alors que la règle 7 l'a remplacée par le sas ; la règle 8 (archives par direction) n'est pas appliquée (la racine Archives est en écriture pour tous) ; la règle 9 (purge à 90 jours) n'est pas visible dans les outils.
- Une erreur de ma part (le `sql` sur la mauvaise connexion) a montré qu'un modèle SQL RH peut être créé sur la mauvaise base sans avertissement.

## Phases et commandes
- Phase 1 (création) : environ 45 commandes, dont 2 erreurs corrigées.
- Phase 2 (partage) : publication 139 et 144, sas 148 et 151, réutilisation 76 / 149.
- Phase 3 (rangement et tensions) : archivages de mes brouillons, renommage 132, dashboard 21, vérifications de visibilité.
- Phase 4 (contrôle final) : collections, search, vérification de la collection 46 et des droits.
- Journal : 103 lignes dans agents/tourC/mgarcia/journal.jsonl.

## Résumé
Modèle budget vs réalisé certifié (139) et modèle RH agrégé (144) publiés dans Finance. Dashboard nominatif Paie en 46, avec un risque de visibilité pour l'encadrement. Demandes d'archivage déposées dans le sas (148, 151). Risques : écriture de tous sur les archives racine, card 43 qui expose des noms de commerciaux, card 92 modifiable, droit RH pour Julien non vérifié.
