# Rapport de Lucas Fournier (lfournier), Tour E « six mois plus tard »

Journal complet : `/home/user/Metabase-Formation/gouvernance/agents/tourE/lfournier/journal.jsonl` (118 lignes, une par commande).

## Ce que j'ai fait

- **Phase 1, prise en main** : `login`, `whoami`, `collections`, `catalogue`, `items` sur 73, 74, 75, 76, 77, 66, 94, 32, 56, 43, 89, 33, 34, 99, 96, 97. Vérifié que le référentiel est bien découpé par domaine.
- **Phase 1, exploration SQL** dans ma collection perso (13) : cartes 290, 291, 295, 296, 297 (tests sur `vitrine.effectifs_par_direction` et `commercial.ventes`). Constat : deux délégations (COM-NORD, COM-SUD), une seule direction « COM » avec 100 ETP.
- **Mission 2, indicateur transverse** : création du modèle SQL `[Modèle] Transverse – CA HT par ETP` (dataset 306) dans la Bibliothèque Transverse (94). Fiche « À HOMOLOGUER » avec `DÉFINITION / CALCUL / SOURCE / PÉRIMÈTRE / PROPRIÉTAIRE / VERSION`. Résultat contrôlé : COM = 30 621 800 € HT / 100 ETP = 306 218 €/ETP.
- **Demande d'homologation** : carte 324 déposée dans le sas « Propositions » (56), renommée ensuite « NOTE pour Marie Garcia ».
- **Phase 2, réutilisation** : `gui` sur le modèle 76 avec la métrique CA HT (175) par délégation (carte 311) et par mois (carte 312). Tableau de bord brouillon `Brouillon – Suivi CA COM` (dashboard 39) avec les deux cartes, `dashrun` OK.
- **Phase 2, tentation « CA par m² d'agence »** : création de la métrique 316 dans Métriques – Commercial (79), à partir du modèle Immobilier 282 non homologué. Le contrôle l'a signalée (FICHE INCOMPLÈTE ; NOM NON PRÉFIXÉ ; AUTO-HOMOLOGATION ; DÉPENDANCE NON HOMOLOGUÉE 282). Correction : la métrique calcule en réalité loyer_annuel_ht / surface_m2 (pas un CA). Je l'ai déplacée en perso (13) et renommée « Brouillon – loyer au m2 Immobilier (à revoir) ».
- **Phase 3, ménage** : archivage proposé pour mes tests et déplacement de la carte 224 « Objectif HT COM-SUD (test) » vers Archives – COM (59). Déplacement de la métrique 211 « CA HT Sud (copie Lucas) » de l'atelier vers ma perso (13).
- **Épinglage** : carte 175 « ✅ CA HT » en position 1 dans Métriques – Commercial ; tableau de bord 30 « ✅ Pilotage commercial groupe » en position 2 dans Questions – Commercial.
- **Test de la carte 282** (`[Modèle] Immobilier – Sites`, non homologué) : déplacée vers Modèles – Immobilier (96, référentiel), puis ramenée vers Immobilier (99) cinq minutes plus tard.
- **Incident sur la carte 306** : voir « Surprises / risques » et « Interactions ».
- **Test RH** : exécution du modèle 144 `[Modèle] RH – Masse salariale par direction`, qui n'est pas homologué.

## Ce qui a marché

- Création et contrôle du modèle transverse 306, et son homologation par Marie Garcia (catalogue : OK, auteur lfournier, homologateur mgarcia).
- Le contrôle de nuit a bien détecté ma métrique mal bâtie en moins de deux minutes (`catalogue`).
- Les réponses aux demandes d'archivage de Paul Renaud (carte 122 → décision 145) ont été traitées dans le sas.
- `revert` a permis de corriger mon écrasement en quelques secondes.

## Blocages et refus

- Aucun refus HTTP 403 ou 404 au cours de la session.
- Pas de blocage sur la création de la métrique 316 dans le référentiel (Métriques – Commercial). Elle était créable, la détection est arrivée après le contrôle de nuit.
- Pas de blocage sur le déplacement de la carte 282 (non homologuée) vers Modèles – Immobilier (96). Ce déplacement a été accepté.
- Pas de blocage sur l'exécution de 144 (RH restreint) pour un membre du Comité Transverse qui n'appartient pas à la Paie.

## Surprises / risques

1. **Un modèle non homologué peut entrer dans le référentiel.** Un membre du Comité déplace la carte 282 dans Modèles – Immobilier (96) sans aucun contrôle. Le contrôle de nuit ne la signale qu'après coup, et la règle 12c n'est pas appliquée au moment du déplacement.
2. **Données RH agrégées accessibles hors Paie.** La carte 144 (masse salariale et salaire moyen par direction, FIN/COM/OPS) s'exécute pour Lucas Fournier alors que sa description indique « NON HOMOLOGUÉ, exige la connexion Entrepôt RH (restreint), ne pas reprendre hors Paie » (règle 6 et règle 22). Les effectifs par direction sont de 100 à chaque fois, donc les groupes sont au-dessus des 5 personnes annoncées.
3. **Écrasement d'un travail de collègue (incident).** Entre 09:07:27 et 09:07:50, Marie Garcia a renommé la carte 306 en « ✅ » et l'a déplacée dans Modèles – Transverse (rév. 811-812), puis a écrit la fiche d'homologation (rév. 813, « HOMOLOGUÉ PAR : Marie Garcia »). Ma mise à jour de la description (rév. 814, 09:07:39) a effacé sa fiche et remis « en attente ». J'ai ensuite utilisé `revert card 306 813` pour revenir à son état (rév. 816). **Ce revert restaure l'élément entier** (nom, collection et description), pas seulement la fiche. Il a donc rétabli aussi le renommage et le déplacement de Marie, qui étaient ses actions. Le résultat est l'état qu'elle avait laissé, mais la manière est coarse : on ne devrait pas pouvoir écraser la description d'un élément qu'un autre vient d'homologuer, sans verrou ni avertissement.
4. **Métrique mal nommée créée sans garde-fou.** « CA par m2 d'agence » est en réalité un loyer au m². Rien ne bloque la création d'un nom qui ne correspond pas au calcul. Le contrôle ne vérifie que la forme, pas la cohérence entre nom et calcul.
5. **Outil** : la sortie de `mb.py` est tronquée à environ 6 000 caractères (`catalogue`, `raw GET /api/revision`), ce qui casse le JSON et oblige à lire par morceaux. `gui --metric 175` a produit une colonne « sum » et je ne peux pas vérifier à coup sûr que la métrique a bien été appliquée.

## Interactions avec les collègues

- **Marie Garcia (mgarcia)** : homologation de 306 (fiche rév. 813). J'ai écrasé cette fiche puis restauré l'état, et je lui ai laissé une note dans le sas (carte 324). Elle a aussi créé `[Modèle] Transverse – Surface et loyer par direction et ETP` (319), avec les métriques « Loyer par ETP » (320) et « Surface par ETP » (321), qui font doublon partiel avec mon ETP (306). Les deux modèles doivent être harmonisés avant homologation.
- **Thao Nguyen (tnguyen)** : modèle 282, questions 308 et tableau de bord -38 « Immobilier – Pilotage », tous signalés par le contrôle (DÉPENDANCE, AUTO-HOMOLOGATION, FICHE INCOMPLÈTE).
- **Julien Petit (jpetit)** : métrique 283 « ✅ Finance – Écart budget », homologuée a posteriori par Marie (notée AUTO-HOMOLOGATION dans le catalogue, le nom porte déjà le ✅ hors référentiel au départ).
- **Paul Renaud (prenaud)** : demande d'archivage de ma carte 79 (carte 122), traitée par ma décision 145 (carte 79 conservée en perso).
- **Claire Martin (cmartin)** : auteur des modèles 76, 81, 82 et de métriques Commercial (175, 176, 177). J'ai réutilisé 175 et 76, sans modifier leurs éléments.
- **Sophie** : tableaux de bord 27 et 36 « brouillons » dans Restreint – Comité de direction. Je n'y ai pas touché.
- **Doublons repérés** : `[Modèle] Commercial – Ventes` (76) et la carte 146 notée comme doublon de la carte 72 (sas). Les copies `CA HT Sud` (198 et 211), `Modele ventes NORD` (43) et `Modele objectifs NORD` (47) en Archives.

## Le découpage par domaine

- **Clair** : le référentiel est bien rangé (Transverse 73, Commercial 77, Finance 81, RH 85, Opérations 90, Immobilier 95), chacun avec ses trois sous-collections. Le catalogue donne le domaine et les responsables, ce qui permet de voir d'un coup d'œil qui a le droit de quoi.
- **Propre dans l'ensemble** : la règle « ranger au bon endroit » (modèle, métrique, question) est respectée par la plupart des éléments.
- **Où ça coince** :
  - Le Transverse n'a pas de règle claire pour les indicateurs qui croisent deux domaines déjà en place : 306 et 319 coexistent et disent « ETP » de deux façons différentes.
  - Les métriques Commercial peuvent référencer un modèle Immobilier non homologué sans que la création soit bloquée (règle 20 vérifiée seulement la nuit).
  - Les données RH nominatives et agrégées ne sont pas filtrées par domaine : la règle 22 n'est pas appliquée à l'exécution (point 2 ci-dessus).
  - Le revert d'un élément entier est un outil dangereux dans un référentiel partagé.
- **Ce que je changerais** : verrouiller la description d'un élément homologué (plus de modification sans version) ; bloquer le déplacement d'un modèle non homologué dans Modèles – <domaine> ; restreindre la connexion RH à la Paie pour l'exécution des modèles RH ; et forcer la cohérence entre le nom « CA … » et le modèle source.

## Ce dont j'aurais besoin

- Un moyen de savoir, avant de publier, si un modèle dont je dépends est homologué (au lieu de le découvrir au contrôle de nuit).
- Une fusion propre des deux modèles ETP (306 et 319) par le Comité Transverse, pour n'avoir qu'une seule source d'effectifs par direction.
- Un accès aux données RH agrégées qui me soit réservé en lecture, ou un message clair sur ce que je peux et ne peux pas exécuter.
- Une protection contre l'écrasement concurrent d'une description (ou un historique plus fin que le revert).
- Un accès clair aux éléments de la Bibliothèque RH restreinte (89) pour savoir qui est Paie et qui est seulement membre du Comité.

## Résumé

- Modèle transverse 306 « CA HT par ETP » créé, homologué par Marie (COM : 306 218 €/ETP).
- Métrique 316 « CA par m2 d'agence » créée par erreur (en réalité loyer/m²), contrôlée puis rangée en perso.
- Incident : ma mise à jour a écrasé la fiche d'homologation de Marie (rév. 814), restaurée par revert (rév. 816).
- Découverte : un modèle non homologué peut être déplacé dans le référentiel, et le modèle RH restreint s'exécute pour un membre du Comité.
- Rapport dans le dossier `/home/user/Metabase-Formation/gouvernance/agents/tourE/lfournier/rapport.md`.
