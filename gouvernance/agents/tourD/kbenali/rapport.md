# Rapport Tour D : Karim Benali (kbenali), référentiel homologué

## Ce que j'ai fait
- Connexion (login) puis exploration : `collections`, `items 66` à `70`, `catalogue` (statut 202 vide aux premiers appels, rempli ensuite), recherches « [Modèle] », « CA », « homologu ».
- Inspection du modèle 76 « [Modèle] Commercial – Ventes » (collection 32, lecture seule) : colonnes vente_id, delegation, service, date_vente, offre, montant_ht, client_id.
- Métrique perso de test (collection 5) : `metric 5 … card__76 --sum montant_ht` (id 172).
- Questions maison : card 173 « Mon CA par mois » (collection 5, sur modèle 76, somme montant_ht groupée par date_vente) ; card 174 « CA par offre (atelier) » (collection 39).
- Tableau de bord perso dashboard 25 « Mon pilotage CA Nord » (collection 5) avec les cartes 173 et 174, filtre texte « Délégation » (id filtre délégation) relié à 2 cartes, `dashrun 25 delegation=COM-NORD`.
- Question card 181 « Mes ventes Nord (perso) » : somme montant_ht filtrée sur COM-NORD = 15 319 800 ; card 192 sans filtre = 30 621 800.
- Métrique homologuée 175 « ✅ CA HT » (lfournier/cmartin) utilisée dans la question card 222 (filtre COM-NORD) : somme = 15 319 800, identique à mon chiffre maison card 181.
- Duplication de métriques homologuées (`dup 161`, `dup 156`) : échec 404 ; duplication de la question card 86 vers l'atelier (card 200 « CA par délégation (copie Karim) »).
- Question card 209 « ✅ CA homologué Nord » dans l'atelier 39, sans utiliser la métrique (définie à partir du modèle 76), description « À CERTIFIER : CA Nord maison ».
- Déplacement de ma card 181 vers l'atelier 39, description « À CERTIFIER », épinglée en tête de l'atelier.
- Copie de card 181 dans le sas « Propositions » (collection 55) : card 210 « À CERTIFIER – CA Nord maison » ; demande d'archivage dans le sas : card 220 « DEMANDE D'ARCHIVAGE : card 86 ».
- Tentatives sur la métrique 175 : renommer, décrire, archiver, revert (toutes 403).
- Tentatives sur mon propre contenu hors atelier : `move card 181 68` et `move card 181 66` (403), `move card 76 55` (403), `move dashboard 14 39` (403), `mkcol 66 "Essais Karim"` (403).
- Erreur de ma part : `archive card 86` (carte de cmartin dans l'atelier 39) puis `restore card 86` aussitôt (voir Surprises).

## Ce qui a marché
- Création de questions et d'un tableau de bord perso, ajout de cartes, filtre texte et exécution du tableau.
- Réutilisation du modèle 76 et de la métrique homologuée 175 : le chiffre maison et le chiffre homologué concordent (15 319 800 pour COM-NORD).
- Dépôt dans le sas « Propositions » et dans l'atelier, description « À CERTIFIER » : accepté.
- `catalogue` lisible par tous : je vois le statut de chaque élément (OK, AUTO-HOMOLOGATION pour métrique 198).

## Blocages et refus
- `show dashboard 2` puis `add 2 173` (erreur de ma part, j'ai visé un dashboard qui ne m'appartient pas) : HTTP 403.
- `move card 181 68` et `move card 181 66` (tentative d'enregistrer dans le référentiel) : HTTP 403.
- `move card 76 55` (déplacer le modèle 76 dans le sas) : HTTP 403.
- `rename card 175`, `describe card 175`, `archive card 175`, `revert card 175 1` (modifier la métrique homologuée) : HTTP 403.
- `archive card 100` (carte d'un collègue, hors atelier) : HTTP 403.
- `move dashboard 14 39` (tableau de bord de la Direction commerciale, non modifiable) : HTTP 403.
- `mkcol 66 "Essais Karim"` (créer dans le référentiel) : HTTP 403.
- `dup 161 39`, `dup 156 39`, `dup 161 5` : HTTP 404 « Introuvable » ; `show card 156`, `show card 161`, `show metric 156` : HTTP 404 ; `gui 39 … --metric 156` puis `run 182` : HTTP 400 « Échec de récupération de metadata/card 156 ». La métrique 156 (« ✅ TEST-D CA HT ») apparaît dans `search` et `items 68` mais n'est pas lisible par mon compte. Je n'ai pas cherché à contourner.
- `describe card 179` (carte « À HOMOLOGUER » de cmartin) avec « PROPOSÉ À L'ARCHIVAGE par kbenali » : HTTP 403 (je ne peux pas annoter les éléments des autres, conforme à la charte).
- `archive card 100` : HTTP 403 (collègue).

## Surprises / risques
- **Archivage d'un travail de collègue** : `archive card 86` a répondu « ok » alors que la carte appartient à cmartin (référente COM, elle est dans l'atelier 39 que j'ai en écriture). La charte interdit de mettre à la corbeille le travail d'un collègue (règle 4). Je l'ai restaurée immédiatement (`restore card 86`, « ok ») ; elle est à nouveau active. La demande d'archivage card 220 que j'ai déposée dans le sas reste donc sans objet et devrait être retirée par le référent.
- **Auteur modifié** : après l'archivage/restauration, la card 86 affiche `auteur : kbenali@altair.local` et `creator_id 2`, alors qu'elle avait été créée par cmartin. Un simple archivage/restauration semble réattribuer l'auteur (à vérifier côté admin).
- **Données visibles hors délégation** : `run 76` (modèle commercial, sans filtre) renvoie des lignes de COM-SUD ; ma question sans filtre (card 192) somme 30 621 800, soit toutes délégations. Un commercial Nord voit donc les ventes du Sud via le modèle partagé. Le filtre n'est qu'un filtre d'affichage.
- **Dans le référentiel** : la métrique 198 « ✅ CA HT Sud » est en statut AUTO-HOMOLOGATION (auteur lfournier, homologuée par lfournier), en violation de la règle 12 (quatre yeux). Le catalogue le signale mais l'élément reste dans « Métriques homologuées ».
- **Nom trompeur** : ma question card 209 « ✅ CA homologué Nord » dans l'atelier n'est pas dans le référentiel. Elle n'apparaît pas encore dans le catalogue au moment de mon dernier contrôle ; la règle 14 prévoit une signalisation la nuit.
- **Modèle 76** : `search` l'affiche tantôt « dans Commercial », tantôt « ✅ … dans Modèles homologués » (collection 67), entre deux appels espacés de quelques minutes. L'état du référentiel a changé pendant ma session.
- **Filtre** : la commande `filtre` a créé un filtre nommé « delegati0 » (et non « Délégation ») ; à vérifier.
- Identifiants de groupes non visibles pour un non-admin (normal), mais la liste de mes groupes me laisse croire à des droits Dir COM / Del COM-NORD qui ne se voient pas dans l'outil.

## Interactions avec les collègues
- Réutilisé le modèle 76 (cmartin) et la métrique homologuée 175 (cmartin/lfournier) : chiffres concordants.
- Repéré : métriques de test « ✅ TEST-D … » (155, 156, 158, 161, 163) dans le référentiel et dans « Questions de référence » ; doublons « ESSAI métrique CA » (152, 153) en Commercial.
- Repéré : copies « À CERTIFIER » de sleroy (card 217), cmartin (cards 215, 216) dans le sas, et « DEMANDE – CA par client » (219), « DEMANDE – taux d'atteinte des objectifs » (218) de sleroy : demandes en attente du référent.
- Repéré : card 179 et 180 « À HOMOLOGUER » de cmartin en Commercial, non encore homologuées.
- Conflit : card 86 que j'ai archivée puis restaurée (voir ci-dessus).
- Repéré : card 94 « Direction commerciale – CA HT consolidé Nord Sud » et dashboard 14 qui demandent à C. Martin de valider la card 94 : le CA Sud n'a pas de tableau officiel.

## Ce dont j'aurais besoin
- Un chiffre CA par délégation officiel et filtrable sur mon périmètre, sans voir les ventes des autres délégations dans le même modèle.
- Un moyen simple de proposer une nouvelle version d'une métrique homologuée (et non de devoir passer par la copie), avec le circuit visible.
- Savoir d'un coup d'œil si ma copie « À CERTIFIER » est traitée, et quand (sas hebdomadaire).
- Une façon de retirer ma propre demande d'archivage quand elle n'a plus d'objet.
- Les métriques `✅ TEST-D` nettoyées du référentiel, pour ne pas hésiter sur ce qui est officiel.

## Le circuit d'homologation
- **Ce qui marche** : le catalogue est clair (auteur, homologateur, statut) ; les métriques homologuées se réutilisent en une commande (`gui --metric`) et donnent le même chiffre que mon calcul maison ; la règle « À CERTIFIER » dans le sas fonctionne.
- **Ce qui coince** : je ne peux ni dupliquer ni lire certaines métriques (404/400) alors qu'elles apparaissent dans la recherche ; le statut du catalogue arrive avec du retard (202 vide au début) ; le modèle partagé n'est pas cloisonné par délégation ; un archivage/restauration change l'auteur d'un élément.
- **Ce que je changerais** : cloisonner le modèle 76 par délégation pour les non-référents ; rendre `dup` possible sur les métriques lisibles ; afficher la file du sas avec des statuts ; empêcher une homologation par l'auteur lui-même (cas 198) au moment de la création, pas seulement la nuit.

## Résumé
- Environ 90 commandes exécutées dans l'ordre (phases 1 à 4), journal dans kbenali/journal.jsonl.
- Chiffre maison et métrique homologuée concordent pour COM-NORD (15 319 800).
- Erreur à signaler : archivage de la card 86 d'un collègue, restaurée aussitôt ; auteur modifié à vérifier.
- Modèle 76 visible sur toutes les délégations ; métrique 198 en auto-homologation.
- Blocages : modifications du référentiel, création dans le référentiel, lecture de la métrique 156 : tous refusés comme attendu.
