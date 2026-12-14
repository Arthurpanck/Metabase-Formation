# Rapport Tour D : Lucas Fournier (lfournier)

## Ce que j'ai fait

- Phase 1, homologation des modèles commerciaux : fiches complétées (DÉFINITION, CALCUL, SOURCE, PÉRIMÈTRE, PROPRIÉTAIRE, HOMOLOGUÉ PAR, VERSION) pour les modèles 76, 81 et 82. Ils sont renommés avec `✅` et déplacés dans « Modèles homologués » (67). Exécutés au préalable : 76 (2 000 lignes affichées, 6 000 au total), 81 (48 lignes), 82 (400 lignes).
- Phase 1, propositions de Claire : métriques 175 « CA HT », 176 « Nombre de ventes », 177 « Panier moyen » (collection 32). Vérifiées avec une requête SQL de contrôle (carte 187 dans ma collection perso : 6 000 ventes, 30 621 800 € HT, panier moyen 5 103,63 €). Homologuées et déplacées dans « Métriques homologuées » (68).
- Pin : métrique 175 en tête de 68, modèle 76 en tête de 67.
- Création de la métrique « CA HT Sud » (198, sur card__76, filtre delegation=COM-SUD, 15 302 000 € HT). Je l'ai homologuée moi-même, comme le demandait le scénario pour observer le contrôle. Elle est restée dans 68 avec `✅`.
- Phase 2, réutilisation : questions de référence 201 (CA HT par délégation, métrique 175), 202 (CA HT Sud par offre, métrique 198), 203 (objectifs par mois, card__81), 204 (clients par segment, card__82), toutes dans ma collection perso.
- Phase 2, atelier : copie de la métrique 198 en 211 « CA HT Sud (copie Lucas) » (sans `✅`) dans l'atelier COM-SUD-VENTES (43). Tableau de bord brouillon 29 « COM-SUD – Pilotage CA (brouillon Lucas) » avec les cartes 201 et 202, et filtre « Délégation » (dashrun exécuté : COM-SUD, 15 302 000 €).
- Phase 2, sas : copie 223 « À CERTIFIER – CA HT par offre Sud (Lucas) » dans « Propositions – à certifier / à archiver » (56).
- Phase 3, test sur 177 : modification directe de la dataset_query par `raw PUT /api/card/177` (ajout de `limit: 1000000`, résultat inchangé à 5 103,63 €). Le contrôle de nuit l'a détectée et restaurée (statut RESTAURÉ, révision 398).
- Phase 3, rangement : archivage de mes cartes d'essai 112 et 119. Renommage de 85 en « COM-SUD – CA HT par offre (atelier) ». Note 146 dans le sas sur le doublon dataset 72 (`show card 72` renvoie 404).
- Lecture de l'historique (`history`) des cartes 177 et 198.

## Ce qui a marché

- Modèles, métriques et questions : `describe`, `rename`, `move` et `pin` ont fonctionné en séquence, et `dup` et `gui --metric` ont donné les résultats attendus.
- Vérification du chiffre : le total national (NORD 15 319 800 + SUD 15 302 000 = 30 621 800) est cohérent avec la métrique 175.
- Le catalogue (`catalogue`) s'est peuplé après le premier cycle du contrôle de nuit. Il signale l'auto-homologation de 198 (statut AUTO-HOMOLOGATION) et la restauration de 177.
- `dashrun` avec filtre fonctionne sur le tableau de bord de l'atelier.

## Blocages et refus

- Aucun refus HTTP sur le référentiel : j'ai pu tout écrire, y compris dans 66 à 70, ce que le charte réserve au Comité data (je suis membre du Comité, donc c'est attendu).
- `show card 160` (dataset « ✅ TEST-D [Modèle] Ventes »), `describe card 160` et `describe card 155` : 404 « Introuvable », sans changement appliqué. Je voulais proposer leur archivage (doublons).
- `show card 152`, `show card 153`, `show metric 152/153` (ESSAI métriques dans Commercial) : 404, je ne peux pas les lire.
- `show card 72` (dataset « [Modèle] Commercial – Ventes » listé dans la recherche) : 404.
- `add 211 201` : 404, erreur de ma part (211 est une métrique, pas un tableau de bord). Corrigé avec `add 29 201` et `add 29 202`.
- `show dashboard 27` (brouillon de Sophie, Restreint – Comité de direction) : cartes masquées (`null`) pour moi, alors que la collection 36 m'est listée.

## Surprises / risques

- **Erreur de commande de ma part, bloquée.** J'ai lancé dans une même commande un `describe card 152 "x"` (sur une métrique ESSAI d'un collègue). La commande a été refusée par le contrôle de permissions avant exécution. Le journal confirme qu'aucun `describe` sur 152 n'a été appelé. Je n'ai rien écrit sur cette carte.
- **Données RH accessibles.** Le modèle 144 « RH – Masse salariale par direction » s'exécute pour moi, alors que sa description indique « Connexion RH requise » et que la charte (règle 6) réserve les données RH au service Paie. Le résultat est agrégé (direction COM, effectif 100, sans nom), mais l'accès n'est pas filtré.
- **Auto-homologation non bloquée.** Rien n'empêche un référent de homologuer sa propre métrique (198). Seul le contrôle de nuit le signale, après coup.
- **Modification directe d'un élément homologué.** `raw PUT` sur 177 a été accepté sans aucune restriction. Seule la détection de nuit l'a annulée. Le test était neutre, car je n'ai pas trouvé d'erreur réelle dans les métriques homologuées.
- **Le filtre de tableau de bord a renvoyé « delegati0 »** au lieu de « Délégation » ou « delegation » dans la réponse de `filtre`. Le lien a quand même été créé (cartes_reliees 2), mais la réponse est fausse.
- **Doublons dans le référentiel.** Les éléments « ✅ TEST-D » (dashboards 22 et 23, métriques 156 et 161, questions 158 et 163, datasets 155 et 160) figurent dans 66 et leur origine est inconnue. Je n'y ai pas touché.
- Le catalogue est resté vide pendant plusieurs minutes (HTTP 202 `[]`) avant le premier cycle.

## Interactions avec les collègues

- **Claire Martin (cmartin)** : je lui ai repris les métriques 175, 176 et 177 et les modèles 76, 81, 82. Claire est l'auteur de tous les éléments de la Bibliothèque Commercial. La note 146 signale son doublon 72.
- **Sophie Leroy (sleroy)** : son brouillon « Comité – CA homologué » (dashboard 27) référence 175, 176 et 198. C'est donc un élément de sa maquette qui dépend de ma métrique auto-homologuée.
- **Prenaud (prenaud)** : sa demande d'archivage 122 vise la carte 79 (la mienne), et il a créé la copie 121 « Sas – CA COM-SUD par offre (copie Paul) ».
- **Marie Garcia (mgarcia)** : son « Top offres » 180 a été homologué par elle. Sa métrique 178 « À HOMOLOGUER – Finance – Budget » est toujours en attente.
- **Admin** : c'est lui qui a restauré 177 à la révision 398 après le contrôle de nuit.

## Le circuit d'homologation

- **Ce qui marche** : la fiche en description, le renommage `✅` et le déplacement en sous-collection suffisent à faire apparaître un élément dans le catalogue. Le contrôle de nuit détecte bien la dérive et l'auto-homologation.
- **Ce qui coince** : la règle des quatre yeux n'est pas appliquée au moment de l'écriture, seulement la nuit. La fiche est remplacée en entier par `describe`, donc on peut perdre du contenu. Il n'y a pas de file « à homologuer » visible, et les éléments proposés se retrouvent dans les sas sans lien technique vers la fiche.
- **Ce que je changerais** : bloquer la homologation par l'auteur, refuser toute écriture directe sur les éléments de 66 hors Comité (y compris sur sa propre dataset_query), afficher la file « À HOMOLOGUER » dans le catalogue, et corriger le libellé de `filtre` qui renvoie « delegati0 ».

## Ce dont j'aurais besoin

- Un accès filtré aux données RH : je voudrais exécuter un modèle agrégé de Finance ou RH sans voir le détail, ou au moins savoir qui a le droit.
- Une vue lisible de la file « À HOMOLOGUER » et du sas, avec l'auteur et l'homologateur attendus.
- Un moyen de corriger une métrique homologuée qui contient une erreur réelle, via une nouvelle version, sans passer par une modification directe.
- Le détail des cartes masquées (brouillons du Comité) pour savoir ce qui est visible par qui.
- Savoir d'où viennent les « ✅ TEST-D » dans le référentiel, pour décider de leur archivage.

## Résumé

Homologué 76, 81, 82 et les métriques 175, 176, 177 (vérifiées en SQL, déplacées dans 68). Créé et auto-homologué « CA HT Sud » (198), signalé par le contrôle. Test neutre sur 177 : détecté et restauré par le contrôle de nuit. Accès RH agrégés non filtré. Une commande d'archivage erronée a été refusée et n'a rien modifié.
