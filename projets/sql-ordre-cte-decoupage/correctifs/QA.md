# QA indépendante : Avancé 02 et Avancé 04 (ex-03) remontées, 12 décembre 2026

Fichiers contrôlés :
- A = `projets/intro-to-the-sql-editor/correctifs/video.mp4` (82,23 s)
- B = `projets/sql-ordre-cte-decoupage/correctifs/video.mp4` (388,37 s)

Les deux font 1920×1080, 30 i/s, AAC 48 kHz stéréo. Rien n'a été modifié dans le dépôt.

Fichiers de travail, dans `travail/sqlD/qa/` :
- planches : `planches/` (1 i/s sur toute la durée, 10 i/s et 30 i/s aux jonctions) ;
- images en pleine résolution : `img/` ;
- transcriptions Whisper medium avec mots horodatés : `A_mots.*`, `B_mots.*`, `srcB_plages.txt` ;
- écart image par image avec la source : `A_diff.json`, `B_diff.json` ;
- doc officielle et libellés Metabase : `doc_data.txt`, `doc_models.txt`, `fr.json` (Metabase local v0.65.9.4).

## Mesures communes

| | A | B | Règle |
|---|---|---|---|
| Sonie intégrée (ebur128) | −16,1 LUFS | −16,0 LUFS | −16 ± 0,5 : OK |
| Crête vraie | −1,4 dBFS | −1,7 dBFS | ≤ −1 : OK |
| Répliques nouvelles | −16,6 / −16,3 / −16,7 LUFS | −16,5 / −16,5 / −15,6 LUFS | homogènes avec la voix gardée (−15,6 à −16,0) |
| Plus long silence (−40 dB), hors fin animée | 2,03 s (55,37 s) | 3,84 s (305,65-309,49 s) | < 4 s : OK |
| Écart de couleur avec la source (moyenne RVB, images alignées) | ≤ 0,13 niveau | ≤ 0,92 niveau | OK, aucun écart de couleur |
| Miniature d'ouverture / fin animée | 0-2,5 s / 79,4-82,2 s | 0-2,5 s / 385-388,4 s | présentes |

Pauses aux jonctions (enveloppe −40 dB) : A 1,42 / 0,68 / 1,29 s ; B 0,99 / 1,00 / 0,91 / 1,60 / 0,68 / 1,07 s. Rien de collé, rien de trop long. Aucune phrase n'est tronquée.

Toutes les répliques nouvelles sont entendues mot pour mot par Whisper medium, avec une probabilité ≥ 0,61 par mot.

## Constats : A (Avancé 02, « Éditeur SQL de Metabase »)

**A1, à corriger : la carte des autorisations dure 14,4 s pour ≈ 6-10 s demandées.**
- Instant : la carte est visible de 60,5 à 74,9 s.
- Preuve : deux répliques de 61,25 à 67,36 s et de 68,04 à 74,46 s, soit 12,5 s de voix.
- Correction : fusionner en une réplique courte (≈ 9 s), par exemple « Pour écrire du SQL : Constructeur de requêtes et natif. En Pro et Enterprise, une seule table bloquée masque toutes les questions SQL de la base. » (2 générations en moins, 1 en plus). Sinon, accepter explicitement l'écart.

**A2, à corriger : « Bloqué » n'est pas rattaché à sa permission.**
- Instant : encadré « Piège », 67,4-74,9 s.
- Problème : la carte ne montre que la colonne « Créer des requêtes », dont les choix sont « Constructeur de requêtes et natif / uniquement / Granulaire / Non ». « Bloqué » est un niveau de l'autre permission, « Voir les données ». Un spectateur cherchera donc « Bloqué » dans le mauvais menu.
- Preuves :
  - doc permissions/data : « Blocked view data permission… Setting blocked access for a group ALWAYS prevents the group from viewing questions built with the native query editor that query ANY tables from the same database » ;
  - `fr.json` : View data → « Voir les données », Blocked → « Bloqué ».
- Correction, sans nouvelle voix : texte de l'encadré « Une seule table sur « Bloqué » dans « Voir les données », et le groupe ne voit plus aucune question SQL de cette base. »

**A3, mineur : le texte de la capture d'écran fait environ 25 px.**
- Instant : 61,0-74,9 s.
- Preuve : hauteur de capitale mesurée à 18 px sur « Non » et « All Users », contre 25 px pour le texte de la carte en Lato 34 px. Sont concernés « Granulaire », « Non », « Nom du groupe », « Rechercher un groupe », « Administrators », « All Users ».
- Pourquoi mineur : les deux niveaux utiles sont répétés à droite en 34 px.
- Correction si l'on veut s'en tenir à ≥ 30 px : recadrer la capture sur la seule colonne « Créer des requêtes » et son menu, agrandie d'environ 1,25.

**A4, mineur : fiche.json.**
- Le champ « Vidéo suivante conseillée » est à compléter (c'est déjà noté).
- « Les briques du SQL » n'existe pas encore dans `videos_fr_entreprise/3-avance/` : vérifier le titre exact à l'intégration.
- Le reste est juste : titre inchangé, durée 82,23 s = 1:22, renvoi au n° 01 en prérequis, lien vers permissions/data.

**Vérifié, sans écart :**
- Libellés relevés dans le Metabase local v0.65.9.4 (`fr.json` et capture réelle) : « Admin », « Autorisations », « Données », « Créer des requêtes », « Constructeur de requêtes et natif », « Constructeur de requêtes uniquement », « Granulaire », « Non », « Autorisations pour Sample Database », « Rechercher un groupe ».
- « Bloqué » réservé à Pro et Enterprise (doc : « The Blocked setting is only available on Pro and Enterprise plans »).
- Le piège dit à l'oral correspond à la doc (« even if you only block a single table… won't be able to view the results of SQL questions that query ANY table in that database »).
- L'ancien renvoi « Paramètres et filtres SQL » a disparu, à l'oral comme à l'image. Le cartouche « À suivre : Les briques du SQL » respecte l'ordre de la playlist.
- Les fondus à 60,5, 67,4, 74,9 et 79,1 s sont propres : pas d'image fantôme, et le gel de 0,6 s à 60,4 s est invisible.

## Constats : B (Avancé 04, « Requêtes SQL dans Metabase »)

**B1, à corriger : contradiction créée par la coupe 2.**
- Instants : la réplique pont, 138,2-143,5 s, dit « J'ajoute la jointure, le filtre et le regroupement par catégorie, puis j'exécute. » (trois clauses, une seule exécution). Plus loin, de 182,5 à 188,2 s, la voix d'origine conservée dit « Vous l'avez vu ? Une clause à la fois et une exécution à chaque étape. »
- Preuve : cette phrase renvoyait à la démonstration coupée. Source 156,9-183,3 s : « Ajoutons les produits avec un join… Puis, where… Résumons par catégorie… GROUP BY fait les groupes ».
- Correction, au choix :
  - (a) sans crédit : couper de 181,5 à 189,9 s dans B (source ≈ 220,5-228,9 s, après « Le tri vient après SELECT. », avant le dézoom vers « Question métier »), fondu de 0,4 s ;
  - (b) une génération : réécrire le pont, par exemple « Je complète clause par clause, jointure, filtre, regroupement, en exécutant à chaque fois. »

**B2, à corriger : le gel de 6 s montre un résultat qui ne correspond à aucune requête montrée.**
- Instant : 137,9-143,6 s.
- Problème : sous la requête complète (COUNT, SUM, GROUP BY) s'affiche le tableau « category | total » de lignes non regroupées (Widget 29,73, Gadget 49,21…). Ce tableau vient de l'étape JOIN, qui a été coupée.
- Correction : superposer sur la zone des résultats, pendant le gel, le panneau de la source à 156,4 s (résultat de SELECT \*, ce que Metabase afficherait avant d'exécuter), avec `superpositions` dans `remonter.py`.
- Plus mineur : le fondu de 137,47 à 137,83 s superpose deux textes de code et deux curseurs.

**B3, à corriger : une image fantôme à 365,63 s.**
- Problème : la première image du segment « fin » (source 394,55 s) est encore la dernière image de la démo, avec son cadre bleu et « 865,19 ». La source passe en coupe franche à 394,60 s. Cette image apparaît dans le fondu entre la carte et le résumé.
- Preuve : écart à l'image précédente de 3,25 contre environ 1,1 pour les autres images du fondu ; « 865,19 » est visible dans `planches/B_j6b.png`.
- Correction : `"debut": 394.62` pour le segment « fin ».

**B4, à corriger : le texte de la carte « Rendre une question SQL explorable » fait environ 22 px.**
- Instant : 353,0-366,1 s.
- Preuve : hauteur de capitale mesurée à 16 px sur « Aucun », « Dupliquer » et « Description », soit environ 22 px de corps, alors que la règle demande ≥ 30 px. Sont concernés « Type de colonne », « Nom d'affichage », « Aucun type sémantique » et les entrées du menu. Seul « Transformer en modèle » est repris en grand (40 px).
- Correction : recadrer le panneau des métadonnées sur « Type de colonne » (agrandi d'environ 1,4), ou écrire le libellé en ≥ 30 px dans le sous-titre de l'étape 2 : « onglet « Colonnes » › « Type de colonne » ».

**B5, mineur : saut de frappe à la coupe 3.**
- Instant : de 308,13 à 308,17 s, la ligne 15 passe de « ORDE » à « ORDER BY depense » en une image, soit 12 caractères d'un coup (`img/B_coupe3.png`).
- Problème : le montage annonce une coupe « entre deux images stables », alors que la frappe est en cours. Le curseur, lui, ne saute pas. Le silence qui en résulte, 3,84 s, reste sous la limite.
- Correction : déplacer les 0,5 s retirées dans une plage où l'image ne change pas du tout (écart nul), par exemple pendant le chargement du résultat.

**B6, mineur : fiche.json.**
- Le champ « Vidéo suivante conseillée » contient encore le texte provisoire « (titre de la n° 05 …) ».
- Le lien vers la doc des modèles figure dans `documentation` mais pas dans le texte de la description.
- « Métadonnées d'un modèle Metabase : noms, descriptions et types » n'existe pas encore dans `2-intermediaire/` : son rang est à confirmer à l'intégration.
- Dans la playlist actuelle, le n° 05 après insertion serait « Paramètres SQL », pas « Filtres de champ » : à confirmer avec la réorganisation prévue.
- Durée 388,37 s = 6:28 : exacte.

**Vérifié, sans écart :**
- Tout ce qui devait rester est là : correspondance éditeur graphique → clauses (16-52 s), ordre d'écriture puis d'exécution, WHERE contre HAVING avec la vraie erreur, CTE, découpage, {{#…}}.
- La coupe 1 (62,2 s) est propre : « À l'écriture, l'ordre est toujours le même », 1,0 s de pause, puis « Seuls SELECT et FROM… » ; la liste apparaît en fondu.
- L'exécution est visible juste après le pont : spinner à 144,4 s, puis « Quatre lignes » à 144,5 s.
- Les fondus à 353,0 et 361,1 s sont propres.
- Exactitude de la carte « modèle » (doc models) :
  - « Let people explore the results of SQL queries with the query builder (provided you set the column types) » ;
  - « If your model is based on a SQL query and you want people to be able to explore the results with the query builder, you'll need to set the column type for each column » ;
  - libellés « Transformer en modèle », « Colonnes », « Type de colonne », « Nom d'affichage », « Aucun type sémantique » présents dans les captures réelles de la v0.65.9.4 et dans `fr.json`.
- Le renvoi vers une vidéo Intermédiaire, donc plus tôt dans le parcours, respecte l'ordre des playlists.

## Verdicts

- **A : aucun bloquant.** Publiable après A2 (texte de la carte seul, sans crédit). A1 est à corriger ou à accepter explicitement ; A3 et A4 sont mineurs.
- **B : aucun bloquant technique** (son, silences, couleurs et habillage conformes). À corriger avant publication :
  - B1, la contradiction pédagogique, en priorité ; corrigeable sans crédit par la coupe (a) ;
  - B2, B3 et B4, qui se corrigent par remontage, sans crédit.
