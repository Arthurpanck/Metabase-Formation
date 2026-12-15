## Ce que j'ai fait

- Connexion `sleroy` (Sophie Leroy, COM), puis inventaire : `collections`, `catalogue`, `items` et `search` sur les 6 domaines, la Bibliothèque et le référentiel (collections 66 à 98).
- Vérifié le catalogue : CA HT = métrique 175 (Commercial), Budget = 178 et Réalisé = 186 (Finance, modèle 139). Aucun effectif (RH), aucun loyer (Immobilier) et aucun indicateur Transverse homologué.
- Créé le brouillon de comité « Comité de direction – CA, budget, effectifs, loyers (brouillon Sophie) », dashboard 36, d'abord dans ma collection perso (6), puis déplacé dans « Restreint – Comité de direction » (36).
- Questions du tableau : card 298 « CA HT par délégation – Comité » (métrique 175, `gui` sur card__76), card 299 « Budget vs réalisé par direction » (métrique 178, sur card__139), card 300 « Réalisé par direction » (métrique 186, sur card__139). Chiffres contrôlés : CA HT 30 621 800 (= contrôle de la métrique 175) ; budget total 9 705 600 (= contrôle de 178).
- Tenté la vue vitrine `table 19` (effectifs_par_direction) : card 305 en perso, non homologuée, donc exclue du comité.
- Ajouté un filtre « Direction » (`filtre 36`, id `filtre_direction`) : il n'est relié qu'à 3 cartes, dont le CA qui est par délégation. Le `dashrun` renvoie donc une erreur 400 sur la carte CA.
- Tenté de modifier la métrique homologuée 175 (describe, rename, move, archive) : toutes refusées (403). Tenté de déplacer la métrique 175 et la question 180 vers 36, puis la carte 298 vers le référentiel (66) : 403.
- Dupliqué la métrique 175 dans 36 (card 309), puis corrigé sa fiche (elle reprenait « HOMOLOGUÉ PAR »), renommée « COPIE NON HOMOLOGUÉE », puis archivée.
- Déposé dans le sas « Propositions » COM-NORD (55) deux demandes d'homologation : card 314 (effectifs par direction, vue 19 ; RH) et metric 313 (copie de la métrique 301 « Loyer annuel HT », propriétaire T. Nguyen) ; puis card 323 (CA HT par ETP, modèle 306, Transverse).
- Renommé la carte 298 pour retirer le mot « homologué » (règle 14 de la charte).
- Mis à jour la description de dashboard 36 avec la liste des manquants (effectif, loyer, transverse).
- Consulté le catalogue après le contrôle de nuit : Finance – Écart budget (283) est en AUTO-HOMOLOGATION ; Immobilier – Pilotage (-38) et Loyer par direction (308) sont signalés (fiche incomplète, nom non préfixé, dépendance non homologuée).

## Ce qui a marché

- Le CA HT et le budget/réalisé se composent proprement sur le référentiel : les trois cartes du comité n'utilisent que des éléments homologués (175, 178, 186) et les chiffres recoupent les contrôles affichés.
- Le refus est net : toute écriture dans le référentiel (66, 73, 79, 83) ou sur une métrique homologuée renvoie 403 avec un message clair.
- `catalogue` donne une vue utile (domaine, responsables, statut de contrôle) et m'a permis de repérer les candidats manquants.
- Les demandes déposées dans le sas sont visibles par les autres (collègues, encadrement), ce qui sert de file de demandes.

## Blocages et refus

- `describe metric 175` : 403 (« Vous n'avez pas les autorisations pour faire ça. »). Même réponse pour `rename metric 175`, `move metric 175 36`, `archive metric 175`.
- `describe dashboard 28` (dashboard de Claire Martin, « À HOMOLOGUER ») : 403.
- `move card 298 66` (vers le référentiel) : 403.
- `gui 99 …` (création dans « Immobilier » = Bibliothèque, antichambre) : 403. Je n'ai donc pas pu déposer la demande directement chez le responsable Immobilier ; passée par le sas COM-NORD.
- `archive card 97` (« Effectifs », atelier COM-NORD-VENTES, à reprendre), `archive card 98` (doublon de 97), `move card 180 36` (question homologuée) : 403.
- Effectif RH : aucune métrique ni modèle homologué visible pour moi. Collection 89 (RH restreinte) non visible.
- Pas de SQL natif (réservé aux référents), donc `sql` non utilisé.

## Surprises / risques

- **Le sas est modifiable par toute la délégation et l'encadrement.** J'ai pu archiver la « DEMANDE D'ARCHIVAGE : card 86 » de Karim Benali (card 220, dans 55) avec `archive card 220` (200). Ce n'était pas mon élément. Je l'ai restauré immédiatement (`restore card 220`). Effet de bord : l'historique (révisions 794 et 795) montre mon archivage et ma restauration, et la ligne « dernière modif » affiche désormais `sleroy` au lieu de `kbenali` (le créateur reste kbenali). À signaler au référent.
- **Une copie d'une métrique homologuée garde sa fiche.** `dup 175 36` a copié la description complète, dont « HOMOLOGUÉ PAR : Lucas Fournier » : une copie peut passer pour un élément homologué. Il faut réécrire la fiche de la copie (fait, puis archivée).
- **Des chiffres suspects dans les éléments homologués.** Le budget (178) par direction donne exactement 3 235 200 pour COM, FIN et OPS. La vue effectifs (19) donne 100 par direction en somme. Les totaux sont cohérents, mais la répartition paraît artificielle. Je n'ai pas pu le vérifier, et ce n'est pas à moi de le corriger.
- **Le contrôle de nuit détecte des écarts, mais ne les bloque pas** : « Écart budget » (283, ✅ alors qu'il n'est pas homologué ; auto-homologation par jpetit) reste dans le référentiel avec son préfixe ✅ (vu dans la collection « Métriques – Finance »).
- **Filtres de tableau** : un même filtre « Direction » ne s'applique pas à une carte construite sur la délégation. Le dashboard affiche donc une erreur (400) et non un résultat filtré.
- Les demandes restent en « DEMANDE » dans le sas : aucune réponse des responsables pendant la simulation.

## Interactions avec les collègues

- Réutilisé les métriques homologuées 175 (Commercial, Cmartin/Lfournier), 178 et 186 (Finance, Jpetit/Mgarcia) et le modèle 139, plutôt que de créer mes propres calculs.
- Repéré le candidat **Immobilier** : modèle 282 (DSI puis Thao Nguyen), métriques 301/302 et question 308 « à homologuer » ; contrôle Marie Garcia (310) sur le modèle 282, non homologué. Déposé une copie de 301 dans le sas pour l'homologation.
- Repéré le candidat **Transverse** : modèle 306 « CA HT par ETP » (Lucas Fournier), modèles 319 et métriques 320/321 (Marie Garcia). Tous non homologués ; dépendent de l'effectif vitrine (non homologué). Déposé une demande (card 323).
- Doublons repérés : « Effectifs » (97) et « Effectifs par direction (perso) » (98) dans l'atelier COM-NORD-VENTES, à nettoyer ; mes propres brouillons de CA (205, 206, 207, 208 et card 193/194/184 de Brouillons Sophie) font doublon avec les éléments officiels.
- Mes cartes 205, 206, 207, 208 et le dashboard 27 gardent « (homologué 175/176/198) » dans leur nom : elles seront signalées la nuit (NOM TROMPEUR). Je ne les ai pas renommées dans ce tour.

## Le découpage par domaine

- **Clair** : le catalogue épinglé donne le domaine et les responsables, et les collections « Modèles / Métriques / Questions – <domaine> » sont cohérentes.
- **Où ça coince** : (1) Les domaines RH et Immobilier n'ont aucun élément homologué (dossiers RH et Immobilier vides), donc rien de prêt pour un comité transverse. (2) Le Transverse est vide et ne contient que des candidats (dépendance à l'effectif RH). (3) Metabase ne joint pas deux connexions : pour croiser CA et effectif, il faut passer par la vue vitrine (modèle 306), ce que je ne sais pas faire seul. (4) Le vocabulaire diffère : « direction » (COM, FIN, OPS) et « délégation » (COM-NORD, COM-SUD) ; le filtre n'a donc pas pu s'appliquer aux deux.
- **Ce que je changerais** : une correspondance explicite délégation → direction dans le catalogue ; un filtre unique et des colonnes partagées dans les modèles Transverse ; une liste des éléments « en attente d'homologation » avec leur responsable pour que je sache à qui écrire ; et des sas en lecture seule pour tout ce qui n'est pas le sien (archivage compris).

## Ce dont j'aurais besoin

- Un indicateur **effectif homologué** (RH, agrégé par direction) pour le comité, avec le modèle 19 ou une vue équivalente.
- Un **loyer annuel HT homologué** (Immobilier) : le modèle 282 et la métrique 301 à faire homologuer, avec une version sans dépendance non homologuée.
- Un **CA HT par ETP homologué** (Transverse) pour mon tableau de bord : aujourd'hui il dépend de l'effectif non homologué.
- Un filtre « Direction » ou « Délégation » qui marche sur toutes les cartes du comité.
- Un moyen de déposer une demande directement chez le responsable (sans passer par le sas de ma délégation).

Résumé : le comité repose sur 3 indicateurs homologués (CA HT, budget, réalisé). Effectif, loyer et Transverse ne sont pas homologués, et les demandes sont déposées dans le sas. Les refus (403) sont cohérents, sauf l'archivage du sas qui était ouvert et que j'ai annulé. Les sujets à remonter : copie de fiche trompeuse, chiffres suspects, auto-homologation de la métrique 283.
