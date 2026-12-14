# Correctifs SQL (session D, 12 décembre 2026) : Avancé 02 « Éditeur SQL » et Avancé 04 (ex-03) « Requêtes SQL / CTE »

Rapport commun aux deux livraisons (l'autre dossier, `projets/intro-to-the-sql-editor/correctifs/`, renvoie ici).
Branche `claude/sql-correctifs`, partie de `origin/claude/cool-keller-y1bf76` (8d08135, intégration du 10 décembre).
**Aucune nouvelle prise** : les deux vidéos sont remontées à partir des fichiers livrés dans `videos_fr_entreprise/3-avance/`
(déjà habillés : la miniature d'ouverture et, pour la 04, la fin animée commune sont reprises telles quelles ; les titres ne
changent pas, les miniatures n'ont pas de numéro). Seules les cartes nouvelles montrent Metabase **0.65.9.4** (édition libre,
`mirror.gcr.io/metabase/metabase:latest` du jour), en captures réelles à dpr 2.

| | Avancé 02 | Avancé 04 (ex-03) |
|---|---|---|
| Titre (inchangé) | Éditeur SQL de Metabase : écrire et visualiser sa première requête | Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage |
| Livraison | `projets/intro-to-the-sql-editor/correctifs/video.mp4` | `projets/sql-ordre-cte-decoupage/correctifs/video.mp4` |
| Durée | 1:08 → **1:22** (82,24 s) | 6:57 → **6:19** (378,65 s) |
| Sonie / crête | −16,1 LUFS / −1,4 dBFS | −16,0 LUFS / −1,6 dBFS |
| Plus long silence (hors fin animée) | 3,1 s (miniature muette) | 3,8 s |
| Fiche | `fiche.json` (rang 2) | `fiche.json` (rang 4) |
| Refaire | `monter.sh` | `monter.sh` |

## Faits Metabase vérifiés (l'écran fait foi)

- Administration › « Autorisations » › « Données », base « Sample Database » : colonne **« Créer des requêtes »**, niveaux
  « Constructeur de requêtes et natif », « Constructeur de requêtes uniquement », « Granulaire », « Non »
  (`capture_autorisations_0.65.9.4.png`). **Écart à la consigne** : le libellé « Éditeur de requêtes et SQL natif » n'existe
  pas ; la carte et la voix disent « Constructeur de requêtes et natif » (chaîne officielle `Query builder and native`).
- Piège documenté (docs/latest/permissions/data, v65) : « Setting blocked access for a group ALWAYS prevents the group from
  viewing questions built with the native query editor… So even if you only block a single table in a database, the group
  won't be able to view the results of SQL questions that query ANY table in that database. » Mais **« The Blocked setting is
  only available on Pro and Enterprise plans »** (en édition libre, la colonne « Voir les données » n'apparaît pas, voir la
  capture). La carte porte une pastille « Pro et Enterprise » et la voix le dit (suggestion du chef d'orchestre, adoptée
  avant génération).
- Question SQL : menu « ··· » (« Déplacer, mettre à la corbeille, et plus… ») › **« Transformer en modèle »** ; dans le modèle,
  « Modifier les métadonnées » › onglet **« Colonnes »** : « Nom d'affichage », « Description », **« Type de colonne »**
  (« Aucun type sémantique » par défaut) (`capture_transformer_en_modele_0.65.9.4.png`, `capture_metadonnees_modele_0.65.9.4.png`).
  Une question SQL a déjà un bouton « Explorer les résultats » : la réplique dit donc « pour qu'une question SQL s'explore
  **aussi bien** qu'une question graphique », pas qu'elle serait inexplorable sans modèle.

## Avancé 02 : plages et répliques

| Sortie (s) | Image | Voix |
|---|---|---|
| 0 → 61,0 | vidéo livrée 0 → 60,40 (miniature comprise) + 0,6 s figée | d'origine, jusqu'à « La voici dans Ventes. » |
| 60,5 → 67,7 | carte `perm_1` (fondu 0,5) : titre, chemin Admin › Autorisations › Données › Créer des requêtes, capture réelle du menu, les deux niveaux utiles | **nouvelle** « Pour écrire du SQL, il faut « Constructeur de requêtes et natif » dans « Créer des requêtes ». » |
| 67,4 → 75,4 | carte `perm_2` (fondu 0,3) : + encadré « Piège · Pro et Enterprise » | **nouvelle** « En Pro et Enterprise, attention : bloquer une seule table cache toutes les questions SQL de la base. » |
| 74,9 → 79,5 | carte « À suivre » de la vidéo livrée (image réelle à 64,0 s, logo corrigé par l'audit A5), cartouche remplacé : « À suivre : Les briques du SQL » | **nouvelle** « La suite : Les briques du SQL. » |
| 79,4 → 82,2 | fin animée commune (`ajouter_fin.py`) | — |

Retirés : « Pour la rendre interactive, voyez notre vidéo Paramètres et filtres SQL. » et l'ancien cartouche. La carte
permissions dure ≈ 15 s (au-delà des 6-10 s visées) parce que la mention « Pro et Enterprise » a été ajoutée à l'oral.

## Avancé 04 (ex-03) : plages et répliques

| Sortie (s) | Source (s) | Contenu |
|---|---|---|
| 0 → 62,6 | 0 → 62,62 | titre, éditeur graphique → « Afficher le SQL » → chaque bloc et sa clause, « Convertir cette question en SQL », « retenez deux ordres », « À l'écriture, l'ordre est toujours le même. » |
| 62,2 → 137,8 | 81,50 → 156,50 (fondu 0,4, 1re image tenue 0,6 s) | liste complète de l'ordre d'écriture, « Seuls SELECT et FROM sont obligatoires… », ordre d'exécution avec les compteurs réels, alias, WHERE contre HAVING, « Nouveau › Requête SQL », SELECT * … LIMIT 10 |
| 137,4 → 143,6 | image 182,60 figée (fondu 0,4) ; panneau de résultats de SELECT * (156,40) superposé jusqu'à l'exécution (source 183,40) | requête complète (JOIN, WHERE, GROUP BY) ; **nouvelle** « J'ajoute la jointure, le filtre et le regroupement par catégorie, puis j'exécute. » |
| 143,6 → 181,7 | 182,60 → 220,70 (son 182,60-183,32 muet : fin de « fait les groupes ») | exécution, « Quatre lignes, une par catégorie », erreur de l'alias dans WHERE, HAVING, ORDER BY |
| 181,3 → 298,4 | 230,10 → 347,13 (fondu 0,4) | sous-requêtes et CTE (animations), méthode, découpage dans l'éditeur |
| 298,3 → 343,7 | 347,63 → 393,00 (coupe franche) | fin du découpage (752 clients), débogage, mise en forme, bonus {{#…}} |
| 343,2 → 356,3 | cartes `modele_1` puis `modele_2` (fondus 0,5 / 0,3) | « Rendre une question SQL explorable » : 1. « Transformer en modèle », 2. « Type de colonne » (captures réelles) ; **nouvelles** « Pour qu'une question SQL s'explore aussi bien qu'une question graphique, transformez-la en modèle, puis typez ses colonnes. » puis « C'est l'objet de la vidéo Métadonnées d'un modèle Metabase. » (cartouche « Intermédiaire : « Métadonnées d'un modèle Metabase : noms, descriptions et types » ») |
| 355,9 → 378,6 | 394,60 → 417,33 (fondu 0,4) | résumé, « À vous de jouer », fin animée commune d'origine |

Retirés (≈ 54 s) : la liste clause par clause de l'ordre d'écriture (« SELECT : les colonnes à afficher… LIMIT garde les
premières lignes », 18,9 s : les rôles restent écrits sur la diapositive) et la construction JOIN → WHERE → GROUP BY tapée
une à une (26,1 s, désormais dans « Les briques du SQL ») ; 0,5 s de frappe au milieu de « ORDER BY depenses.depense DESC »
(blanc hérité de 4,37 s ramené à 3,8 s ; la frappe saute de « ORDE » à « ORDER BY depenses. » en une image) ; et, après la
QA, « Vous l'avez vu : une clause à la fois, et une exécution à chaque étape. C'est la façon la plus sûre d'écrire du SQL. »
(8,5 s), qui renvoyait à la construction pas à pas coupée et contredisait la réplique « pont ». Gardés comme demandé :
correspondance éditeur graphique → clauses, ordre d'exécution, WHERE contre HAVING (avec la vraie erreur), CTE, découpage,
{{#…}}.

Placement du renvoi Métadonnées : la vidéo ne parle jamais de « boîte noire » ; la carte est posée après le bonus {{#…}}
(une question enregistrée réutilisée), juste avant le résumé.

## Voix

Clémence `i21CEl4V2LyRfaESBSjO`, `eleven_v4`, `generer_voix_api.py` (clé injectée par le proxy), une génération par
réplique, la première testée seule, **aucune régénération** : 6 répliques, **480 caractères** (plafond 700). Clips rognés à la
parole (`rogner_clips.py`, fenêtres de 10 ms, bruits < 40 ms ignorés), niveau calé par `remonter.py` sur la voix d'origine,
puis gain + limiteur sur la piste finale (les nouvelles répliques ont plus de crête : −0,2 dBFS avant limiteur).
Glossaire : `glossaire.py verifier script_nouveau.json storyboard_nouveau.json --ecran travail/sqlD/ecran` → 0 bloquant
pour chaque vidéo (`glossaire_nouveau.md` ; écran capté par Playwright, arbres d'accessibilité des 6 écrans utilisés ;
glossaire officiel `i18n/actuel` = 0.65.9.2, pas réextrait pour ne pas modifier le lien partagé). Les titres de vidéos cités
ne sont pas entre « » dans les répliques (ce ne sont pas des libellés de Metabase).
Whisper medium sur les deux vidéos finales (v1, puis jonctions de la v2) : toutes les répliques retrouvées, dans l'ordre.

## Outils

`outils/montage/remonter.py` : correctif couleur repris tel quel de `origin/claude/filtres-types` (7bb2161 : conversions
YUV ↔ BGR exactes) ; sans lui, les passages prérendus sortaient plus sombres de 2,4 niveaux que la source (mesuré ici),
après : écart moyen ≤ 0,03. Même contenu que l'autre branche : fusion sans conflit. RETEX §109.

## QA indépendante

Sous-agent Opus, effort high, sans les conclusions du monteur (rapport complet : `QA.md`). 0 bloquant.

| Constat | Classement | Suite donnée |
|---|---|---|
| A1 carte des autorisations 14,4 s (≈ 6-10 s visés) | à corriger | **accepté** : la mention « Pro et Enterprise » à l'oral (demandée par le chef d'orchestre) allonge la 2e réplique ; pas de nouvelle génération |
| A2 « Bloqué » sans dire que c'est un niveau de « Voir les données » (absent de la capture) | à corriger | **corrigé** sur la carte : « Une seule table sur « Bloqué » dans « Voir les données », et le groupe ne voit plus aucune question SQL de cette base. » (libellés insécables) |
| A3 texte de la capture ≈ 25 px | mineur | laissé (les deux niveaux utiles sont répétés à côté en 34 px) |
| B1 « Vous l'avez vu : une clause à la fois… » contredit la réplique « pont » | à corriger | **corrigé** sans crédit : coupe 220,70 → 230,10 (source) |
| B2 image figée : résultat « category / total » d'une étape coupée | à corriger | **corrigé** : panneau de résultats de SELECT * superposé jusqu'à l'exécution |
| B3 image fantôme (865,19) à la 1re image du résumé | à corriger | **corrigé** : segment de fin à 394,60 (bascule nette mesurée dans la source) |
| B4 captures de la carte « modèle » ≈ 22 px, « Type de colonne » jamais en grand | à corriger | **corrigé** : captures recadrées à l'échelle 1,3 / 1,12 (≥ 30 px), sous-titre « onglet « Colonnes » › « Type de colonne » » |
| B5 saut de frappe à la coupe 3 | mineur | laissé, décrit ci-dessus |
| A4 / B6 fiches : renvois provisoires, lien doc modèles, n° 05 | mineur | lien ajouté ; renvois provisoires signalés dans `a_completer_a_l_integration` (titres des sessions A et C1 inconnus ici ; la vidéo « Métadonnées d'un modèle » n'est pas encore dans la playlist) |

Après corrections : nouveau rendu des deux vidéos, mesures refaites (tableau du haut), planches des trois jonctions
corrigées et Whisper sur les jonctions.
