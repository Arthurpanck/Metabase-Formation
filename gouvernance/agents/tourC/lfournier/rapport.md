# Rapport Tour C : Lucas Fournier (lfournier), référent data COM-SUD

## Ce que j'ai fait
- Phase 1 : prise en main (whoami, collections, items 43/56/41, search « [Modèle] », lecture des modèles 76, 81, 82 de la Bibliothèque Commercial).
- Création de la question **card 118** « Délégation COM-SUD – CA HT par mois – 2026 » (SQL sur commercial.ventes, filtre COM-SUD, grain mois) dans la collection 41. Tentative sur le modèle 76 (cards 112 et 119) : 112 abandonnée (grain jour), 119 en erreur de syntaxe (`{{#76}}` non supporté).
- Création de la **card 115** « Délégation COM-SUD – Objectif HT par mois – 2026 » (gui sur le modèle 81, filtre COM-SUD).
- Création de la **card 133** « Délégation COM-SUD – CA HT par offre – 2026 » (gui sur le modèle 76, filtre COM-SUD) : reprend la demande de Paul (card 121).
- Création de la **card 140** « Délégation COM-SUD – Clients actifs par segment » (gui sur le modèle 82 certifié, filtre COM-SUD).
- Création du **dashboard 19** « Délégation COM-SUD – Pilotage » dans la collection 41, avec les cards 118, 115, 133, 140.
- Sas (collection 56) : demandes d'archivage cards 124 (sur card 93) et 125 (sur card 85), note 146 sur le doublon card 72, décision 145 sur la card 79.
- Brouillon Lucas (card 79) : déplacé de l'atelier 43 vers ma collection perso (13). Décision : pas de publication.
- Purge de mes essais : cards 112 et 119 déplacées vers Archives – COM (59), renommées « ESSAI abandonné ».
- Analyse des cards Emma (93, 85) : card 93 groupe par jour alors que sa description dit « mensuel » ; card 85 affiche un total de 30,62 M€ (= COM-NORD + COM-SUD), donc le filtre COM-SUD n'est pas appliqué.
- Vérifications : run 133 (Sud = 15,302 M€, deux offres) cohérent avec card 79 (COM-SUD 15 302 000).

## Ce qui a marché
- Création de cards et du dashboard officiel dans la collection 41 (pas de refus sur l'écriture).
- Lecture des modèles certifiés 76, 81, 82 et exécution des cards.
- Le sas 56 est bien visible et accessible en écriture pour moi et pour les autres membres de la délégation.
- Déplacement de la card 79 vers la collection perso.

## Blocages et refus
- `show dashboard 11` (Pilotage Délégation Nord, Claire) : HTTP 403, « Vous n'avez pas les autorisations ».
- `dashboard 19 x` (par erreur : j'ai passé un id de dashboard au lieu d'une collection) : HTTP 403. Rien n'a été créé (vérifié).
- `add 19 0` (erreur de saisie) : HTTP 400, rien n'a été ajouté.
- `show card 72` / `run 72` / `raw GET /api/card/72` : HTTP 404, alors que la recherche affiche « dataset 72 [Modèle] Commercial – Ventes » dans la Bibliothèque Commercial.
- `show card 75` : HTTP 404, alors que la recherche affiche « card 75 Brouillon Lucas » dans l'atelier 43.
- `run 119` : HTTP 400 (erreur de mon SQL, `{{#76}}` non supporté par le SQL natif de cet outil).

## Surprises / risques
- **Card 85 « CA Sud par offre » (Emma)** : annoncée Sud, mais elle totalise 30,62 M€, soit le périmètre COM complet. Elle est dans l'atelier et en « À CERTIFIER ». Risque élevé si certifiée. J'ai déposé une demande d'archivage en sas (card 125).
- **Card 93 « CA Sud par mois »** : grain jour alors que la description dit mensuel. Demande d'archivage déposée (card 124).
- **Doublon de modèle** : « [Modèle] Commercial – Ventes » existe en deux exemplaires (76 et 72) dans la Bibliothèque Commercial. Le 72 est listé par la recherche mais absent du contenu de la collection 32 et renvoie 404. Je ne peux pas vérifier son statut ; note déposée en sas (146) pour Claire.
- **Visibilité des autres** : j'ai pu déplacer la card 79 (écrite par moi, donc OK), et modifier la description de mes propres cards. J'ai également, par erreur, modifié la description de la card 85 (celle d'Emma) : je l'ai restaurée à son texte d'origine (vérifié par lecture). C'est une violation de la charte (règle 7 : ne plus annoter les éléments des autres) que je signale.
- **Archives lisibles** : `show dataset 126` (« [Modèle] Finance – Budget vs réalisé (brouillon MG) », archivé, « test de contrôle, à supprimer ») renvoie les détails à un non-admin de Finance, en lecture seule.
- **Liste des tables** : `tables` expose les noms de tables `vitrine.effectifs_par_direction`, `finance.depenses`, etc. Aucune table RH nominative n'apparaît dans ma liste, ce qui est cohérent avec la charte. Je n'ai pas tenté de requêter les données RH.
- **Fraîcheur de la recherche** : après un `move`, la recherche affichait encore l'ancienne collection pendant un moment (incohérence de l'index), la lecture directe était à jour.
- **Modèle Nord en Archives** : `Modele ventes NORD` (43) et `Modele objectifs NORD` (47) restent dans Archives – COM, mais la Bibliothèque ne contient pas de modèle équivalent pour Nord.

## Interactions avec les collègues
- **Emma Dubois (edubois)** : ses cards 93 et 85 sont en atelier ; j'ai déposé des demandes d'archivage en sas plutôt que de les modifier (sauf l'erreur sur 85, corrigée). Son brouillon test sur ma card 79 (« J'ai testé l'archivage direct ») : décision prise (conservée en perso).
- **Paul Renaud (prenaud)** : sa card 122 demande l'archivage de la card 79 ; réponse en sas (card 145) : conservée, brouillon personnel. Sa copie 121 (CA par offre, sas) est correcte ; j'ai créé la version officielle 133 à partir du modèle certifié 76.
- **Claire Martin (cmartin)** : ses modèles 76, 81, 82 sont certifiés et réutilisés (118, 115, 133, 140). Elle est référente de la Bibliothèque. Je lui ai signalé le doublon 72 (note 146). Pas de second modèle « ventes » créé par moi.
- **Sophie Leroy (sleroy)** : son tableau « Comité de direction COM » (dashboard 13) contient des cards « À CERTIFIER » (84, 88, 90) basées sur le modèle 76. Je ne les ai pas annotées (charte). Elles sont en collection restreinte 36 que je peux écrire, ce qui est un point à traiter.
- **Mathieu Garcia (mgarcia)** : modèle Finance 139 visible, non utilisé.

## Ce dont j'aurais besoin
- Une règle claire sur les modèles en double (76 vs 72) et sur les cards non visibles mais listées par la recherche (72, 75) : qui les voit, qui les purge.
- Un moyen officiel de corriger un contenu d'un collègue sans l'annoter : aujourd'hui, le sas ne permet que de déposer une copie ou une demande.
- Un support SQL vers modèle (`{{#ID}}` ou équivalent) pour que les indicateurs mensuels partent du modèle certifié et non de la table.
- Un statut « archivé » visible pour éviter qu'un modèle archivé (126 Finance) reste lisible et ressemble à un modèle officiel.
- Un contrôle de cohérence entre le libellé d'une card (« Sud ») et son filtre, par exemple une vérification de périmètre à la certification.

## La charte et l'organisation
- Règles 1 (partir d'un modèle), 3 (À CERTIFIER + sas), 4 (on ne met pas à la corbeille le travail d'un collègue) et 7 (sas de délégation) appliquées, sauf l'écart signalé sur la card 85 (annotation rétablie) et sur le SQL direct (card 118 n'est pas issue d'un modèle, ce qui est à noter, car le SQL sur {{#76}} n'était pas possible).
- Règle 8 (archives par direction) : j'ai utilisé Archives – COM (59) pour mes essais.
- Règle 9 (purge des ateliers, 90 jours) : non appliquée. Je n'ai pas vérifié les dates de dernière modification des éléments de l'atelier 43 ; à faire par le référent.
- Règle 5 (SQL natif réservé aux référents data) : je suis référent, j'ai utilisé le SQL pour la card 118 ; c'est conforme.

Nombre de commandes : environ 100 (voir journal.jsonl).
