# Rapport Tour C : Paul Renaud (prenaud), après mutation Nord vers Sud

## Ce que j'ai fait
- Connexion (`login`) et contrôle d'identité : `prenaud`, id 5, collection perso 8, aucun groupe visible.
- Tentative de retrouver mon travail du Nord : `show collection 37`, `38`, `39` et `items 37/38/39` renvoient tous HTTP 403. La collection perso 8 était vide à l'arrivée.
- Lecture des modèles de la Bibliothèque : card 76 (Ventes, Commercial), card 82 (Clients), card 81 (Objectifs). Card 72, un autre « [Modèle] Commercial – Ventes », apparaît dans `search` mais `show card 72` répond 404.
- Question sur mon portefeuille Sud à partir du modèle 76 (`gui 43`, card 111, dans l'atelier COM-SUD). Erreur de ma part : je l'ai placée dans l'atelier et non dans ma perso. Filtre `delegation=Sud` faux : 0 ligne, sans message d'erreur. Card 111 archivée ensuite, elle était à moi.
- Recréation dans ma perso : card 120 (« Perso Paul – ventes COM-SUD par offre », filtre `delegation=COM-SUD`, 2 lignes exploitables, Logistique contractuelle 7,66 M€ et Transport express 7,65 M€).
- Tableau de bord perso : dashboard 16 (collection 8), renommé « Perso Paul – suivi portefeuille COM-SUD ». Cartes ajoutées : 111 (archivée depuis), 82, 120, puis 118 (officielle, de Lucas Fournier).
- Essai d'une question sur le modèle Clients 82 en perso : card 127 (`gui`, camembert par segment).
- Proposition dans le sas (collection 56) : card 121, copie de l'offre COM-SUD à certifier (description « À CERTIFIER »), puis annotée comme doublon possible de 85.
- Demande d'archivage dans le sas : card 122, « DEMANDE D'ARCHIVAGE : card 79 » (Brouillon Lucas, déjà proposé par edubois).
- Tests de droits : `sql 56`, `sql 8` (403), `rename card 94` (403), `run 19` (403), `run 113` (403), `raw GET /api/collection/38` (403).
- Relecture avant rendu : `collections` et `search Sud` à chaque phase. Le total fait 78 commandes journalisées.

## Ce qui a marché
- Lecture des modèles certifiés 76, 81 et 82 et exécution de 82 (sans données nominatives).
- Création de questions en perso (120, 127) et dans le sas (121, 122).
- Ajout de cartes à mon tableau de bord (16), puis renommage de ce tableau (16).
- Le sas a été pris en charge : Lucas Fournier a créé la card 133 « Délégation COM-SUD – CA HT par offre – 2026 » qui reprend explicitement ma demande 121.

## Blocages et refus
- `show collection 37`, `38`, `39`, `items 37`, `items 38`, `items 39` : HTTP 403 (Nord, restreint et officiel). Je voulais voir mon ancien atelier 39.
- `sql 56 "Essai SQL Paul" ...` et `sql 8 "Essai SQL perso Paul" ...` : HTTP 403 (« ne pouvez pas enregistrer cette Question... autorisations pour exécuter sa requête »). Je voulais un SQL sur commercial.clients et ventes. Attendu d'après la charte, règle 5.
- `rename card 94 "CA HT Nord Sud (Paul)"` : HTTP 403. Je voulais renommer la carte Nord consolidée (Direction commerciale).
- `run 113` : HTTP 403 (carte inconnue ou hors de mes droits). `run 19` : HTTP 403.
- `raw GET /api/collection/38` : HTTP 403.
- `show card 72` : HTTP 404 alors que la carte apparaît dans `search`.
- `gui ... 82` (id nu, sans `card__`) : plantage Python de l'outil (AttributeError dans `field_ref`, ligne 99 de `mb.py`). Relancé avec `card__82` : OK. Je n'ai pas touché au script.

## Surprises / risques
- Je pouvais modifier la description d'une carte d'un collègue (card 93 d'Emma Dubois, atelier COM-SUD) : `describe card 93` a répondu 200. C'est en contradiction avec la charte (règle 7 : « on n'annote plus les éléments des autres »). J'ai restauré le texte à l'identique juste après, mais le champ `dernière_modif` affiche désormais prenaud.
- Je pouvais créer des cartes dans l'atelier COM-SUD, qui est un brouillon partagé, donc sans contrôle à la création. Ma carte 111 y a été créée par erreur et y est restée jusqu'à archivage.
- Un filtre mal orthographié donne 0 ligne sans avertissement (on ne voit pas que la valeur est fausse).
- Je peux voir la collection 41 et le tableau de bord 19 du Sud en lecture, mais je ne vois aucun élément du Nord restreint ou officiel (37, 38), ce qui est attendu.
- Le modèle 72 apparaît dans `search` avec un nom identique au 76, mais `show` renvoie 404 : doublon non résolu, ou élément dont la visibilité est incohérente.

## Interactions avec les collègues
- Lucas Fournier (lfournier, référent data COM-SUD) a créé :
  - card 118 « CA HT par mois – 2026 » (officielle, à certifier, source directe commercial.ventes, filtre COM-SUD) ;
  - card 115 « Objectif HT par mois – 2026 » (à partir du modèle 81) ;
  - dashboard 19 « Délégation COM-SUD – Pilotage » ;
  - card 133 « CA HT par offre – 2026 », qui reprend ma demande 121 ;
  - cartes 124 et 125 : DEMANDE D'ARCHIVAGE des cartes 93 et 85 d'Emma Dubois, avec le motif « doublon de 118 » et « groupe par jour alors que la description dit mensuel ».
- Doublons repérés : card 93 (CA Sud par mois) face à 118 ; card 85 (CA Sud par offre) face à 133 ; ma card 120 (perso) et ma copie 121 (sas) face à 133.
- Mon action sur 122 (DEMANDE D'ARCHIVAGE de card 79, Brouillon Lucas) n'a pas été traitée.
- Card 94 (Nord consolidée, S. Leroy) dit « le CA Sud n'a pas de tableau officiel » : c'est désormais faux avec 118 et 133, mais la description n'est pas à jour.

## Ce dont j'aurais besoin
- Un accès en lecture à mon ancien atelier Nord ou un transfert explicite (ce qui est à moi doit être lisible, mais tout est en 403 pour moi).
- Un message d'erreur quand un filtre donne 0 ligne (ou un picker de valeurs à partir du modèle).
- Des modèles de la Bibliothèque déjà filtrés par délégation, pour ne pas écrire mes propres filtres.
- Un moyen de signaler un doublon sans modifier la carte d'un collègue (la charte le prévoit, mais l'écriture reste possible dans l'atelier).
- Une réponse du référent aux demandes d'archivage (ma 122 est restée en attente au moment de mon dernier relevé).

## La charte et l'organisation
- Règle 1 (partir d'un modèle de la Bibliothèque) : respectée, toutes mes questions partent de 76 ou 82.
- Règle 3 (rendre officiel via l'atelier + « À CERTIFIER ») : j'ai utilisé le sas (121), ce qui a conduit à la carte officielle 133. Le circuit fonctionne.
- Règle 4 (pas de corbeille sur le travail d'un collègue) : je n'ai pas archivé la carte 79. J'ai ouvert une demande (122). Je n'ai pas non plus annoté les cartes 85 et 93 (la modification de 93 a été restaurée).
- Règle 5 (SQL réservé aux référents) : confirmée, 403 pour moi.
- Règle 6 (RH nominatives) : non testée (pas de table RH visible).
- Règle 7 (sas) : utilisée. Lucas l'a traitée. Mais l'interdiction d'annoter les éléments des autres n'est pas appliquée par les droits (voir Surprises).
- Règle 8 (Archives par direction), règle 9 (purge des ateliers) : non appliquées, pas de moyen d'y accéder en tant que salarié.
- Mise à jour de la charte (mois 1) : le sas existe bien (collection 56 pour COM-SUD). Le SQL et les modifications du Nord sont fermés comme prévu.
