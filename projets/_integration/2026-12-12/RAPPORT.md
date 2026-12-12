# Intégration du 12 décembre 2026 : livraisons des 10, 11 et 12 décembre

Branche `claude/integration-12-decembre`, partie de `claude/cool-keller-y1bf76` (8d08135, 61 vidéos, 0 écart). Seize
branches fusionnées (`git merge`, historique et projets gardés), puis `videos_fr_entreprise/` reconstruit par un seul
script : [`videos_fr_entreprise/integration/integrer_productions_2026-12-12.py`](../../../videos_fr_entreprise/integration/integrer_productions_2026-12-12.py)
(méthode RETEX §92 ; synthèse : RETEX §118). **Aucun rendu, aucune génération ElevenLabs** : chaque vidéo est prise telle
que livrée (fichier et miniature copiés depuis le dossier de livraison du projet).

**Total : 29 + 20 + 10 = 59 vidéos (236:47).** `controles.py` : **0 écart** (après pose de la fin animée commune sur 5
livraisons qui ne l'avaient pas, validée par la session parente : voir « Contrôles »).

## Branches intégrées

| Branche | Commit | Livraison | Effet (durée livrée) |
|---|---|---|---|
| `claude/visualiser-autrement` | 139769d | `projets/une-question-plusieurs-vues/motion/` | Débutant 18, ouverture motion (1:23) |
| `claude/filtres-types` | 75ce6e9 | `projets/filtres-tableau-de-bord-section-regroupement/types/` | Débutant 19, version longue, nouveau titre et miniature (8:33) ; correctif couleur de `remonter.py` |
| `claude/jointures-refonte` | 79f7b2b | `projets/from-xlookup-to-database-joins/refonte/` | Inter 05 refondue (4:56), absorbe l'Inter 06 |
| `claude/metadonnees-modele` | d18bd21 | `projets/metadonnees-modele/` | Inter 07 nouvelle (2:19) |
| `claude/metriques-refonte` | 385b43f | `projets/what-is-a-metric/refonte/` | Inter 08 refondue (4:57) |
| `claude/graphique-complexe` | a5a2677 | `projets/combiner-series-sans-sql/complexe/` | Inter 16 renommée (4:33) |
| `claude/filtrage-croise` | a517e5a | `projets/interactive-dashboards-in-depth/filtrage_croise/` | Inter 17 remplacée (4:32) |
| `claude/avance-sans-powerbi` | c29af65 | `videos_fr_entreprise/` (retrait) | Avancé 12 Power BI retirée |
| `claude/avance-01-motion` | 7037c54 | `projets/how-metabase-works-with-your-database/motion2/` | Avancé 01, motion refait (7:07) |
| `claude/sql-correctifs` | 2b69128 | `projets/intro-to-the-sql-editor/correctifs/`, `projets/sql-ordre-cte-decoupage/correctifs/` | Avancé 02 (1:22) et 04 (6:19) |
| `claude/sql-briques` | 79f7bb5, puis 6bba4ef (carte corrigée) | `projets/sql-briques/livraison/` | Avancé 03 nouvelle (3:48) |
| `claude/sql-filtres-champ` | a250ca6 | `projets/field-filters-smart-filters-for-sql-questions/fusion/` | Avancé 05 = ex-06 + ex-07 (8:24) |
| `claude/sql-parametres` | 0967e09 | `projets/sql-parameters-and-filters/fusion/` | Avancé 06 = ex-04 + ex-05 (7:53) |
| `claude/sql-filtre-tdb` | b29149b | `projets/how-to-set-up-dashboard-filters-for-sql-queries/allegee/` | Avancé 07 allégée + regroupement temporel (5:18) |
| `claude/sql-extraits` | 32ad2e2 | `projets/new-in-metabase-57-parameters-in-sql-snippets/refonte/` | Avancé 08 refaite (2:54) |
| `claude/transformations-motion` | 7837123 | `projets/transformations-avance/motion_ouverture/` | Avancé 10, ouverture enrichie (4:06) |

Hors périmètre : `claude/trusting-mendel-mvp52g` (banc d'essai LDAP) ; `claude/interactifs-en-deux` déjà intégrée.

## Avant → après

### Débutant : 29 vidéos (99:16) → 29 vidéos (101:06)

| Avant | Titre avant | Durée | → | Après | Titre après (« inchangé » = même titre, contenu livré) | Durée |
|---|---|---|---|---|---|---|
| 01 | Metabase en 3 minutes : des données au tableau de bord partagé | 3:07 | → | 01 | (inchangé) | 3:07 |
| 02 | Concepts clés de Metabase : questions, tableaux de bord et collections | 5:44 | → | 02 | (inchangé) | 5:44 |
| 03 | Poser une question dans Metabase avec l'éditeur graphique | 4:04 | → | 03 | (inchangé) | 4:04 |
| 04 | Filtrer des données dans Metabase : texte, nombres, dates, booléens | 5:25 | → | 04 | (inchangé) | 5:25 |
| 05 | Résumer des données dans Metabase : nombre, somme, cumul, par date | 4:26 | → | 05 | (inchangé) | 4:26 |
| 06 | Types de colonnes dans Metabase : type de données et type sémantique | 2:45 | → | 06 | (inchangé) | 2:45 |
| 07 | Importer un fichier Excel ou CSV dans Metabase : préparer ses données | 6:30 | → | 07 | (inchangé) | 6:30 |
| 08 | Choisir le bon graphique dans Metabase : 4 familles de visualisation | 4:47 | → | 08 | (inchangé) | 4:47 |
| 09 | Graphique en barres dans Metabase : créer, trier, régler, empiler | 5:08 | → | 09 | (inchangé) | 5:08 |
| 10 | Graphique en anneau dans Metabase en moins de 45 secondes | 0:46 | → | 10 | (inchangé) | 0:46 |
| 11 | Camembert lisible dans Metabase : pourcentages, secteurs et couleurs | 2:09 | → | 11 | (inchangé) | 2:09 |
| 12 | Personnaliser un graphique Metabase : formats, séries, axes, couleurs | 7:41 | → | 12 | (inchangé) | 7:41 |
| 13 | Tableaux et graphiques lisibles dans Metabase : 2 réglages d'affichage | 1:10 | → | 13 | (inchangé) | 1:10 |
| 14 | Tableau croisé dynamique dans Metabase : lignes, colonnes, totaux | 2:32 | → | 14 | (inchangé) | 2:32 |
| 15 | Cartes d'indicateurs Metabase : nombre, tendance, jauge, progression | 1:50 | → | 15 | (inchangé) | 1:50 |
| 16 | Créer un tableau de bord dans Metabase : cartes, texte, onglets, PDF | 6:03 | → | 16 | (inchangé) | 6:03 |
| 17 | Enregistrer une question dans un tableau de bord Metabase | 1:34 | → | 17 | (inchangé) | 1:34 |
| 18 | Visualiser autrement dans Metabase : une question, plusieurs vues | 1:03 | → | 18 | (inchangé) | 1:23 |
| 19 | Filtres de tableau de bord Metabase : créer, relier et configurer | 7:04 | → | 19 | Filtres de tableau de bord Metabase : les 7 types, créer et relier | 8:33 |
| 20 | Filtres Metabase à 3 niveaux : tableau de bord, section, question | 3:27 | → | 20 | (inchangé) | 3:27 |
| 21 | Exporter les données d'un tableau de bord Metabase vers Excel ou CSV | 0:50 | → | 21 | (inchangé) | 0:50 |
| 22 | Abonnement à un tableau de bord Metabase : recevoir un PDF par e-mail | 1:00 | → | 22 | (inchangé) | 1:00 |
| 23 | Alerte Metabase : être prévenu par e-mail quand l'objectif est atteint | 1:20 | → | 23 | (inchangé) | 1:20 |
| 24 | Collections et droits Metabase : ranger et partager son travail | 2:58 | → | 24 | (inchangé) | 2:58 |
| 25 | Documents Metabase : créer, enrichir et partager un rapport | 3:40 | → | 25 | (inchangé) | 3:40 |
| 26 | Mode Recherche de Metabase : l'IA explique une hausse, et on partage | 4:02 | → | 26 | (inchangé) | 4:02 |
| 27 | Metabot dans Metabase : l'assistant IA qui prend le relais | 2:48 | → | 27 | (inchangé) | 2:48 |
| 28 | Trouver ses données dans Metabase : recherche, palette et collections | 4:41 | → | 28 | (inchangé) | 4:41 |
| 29 | Raccourcis clavier Metabase : aller plus vite partout | 0:43 | → | 29 | (inchangé) | 0:43 |

### Intermédiaire : 20 vidéos (80:54) → 20 vidéos (84:52)

| Avant | Titre avant | Durée | → | Après | Titre après (« inchangé » = même titre, contenu livré) | Durée |
|---|---|---|---|---|---|---|
| 01 | Expressions personnalisées Metabase : colonnes, filtres, agrégations | 7:18 | → | 01 | (inchangé) | 7:18 |
| 02 | Éditeur de colonne calculée Metabase : fonctions et autocomplétion | 1:03 | → | 02 | (inchangé) | 1:03 |
| 03 | Fonction if dans Metabase : conditions, case et le raccourci | 2:36 | → | 03 | (inchangé) | 2:36 |
| 04 | Réutiliser ses agrégations dans Metabase : meilleur mois par année | 1:39 | → | 04 | (inchangé) | 1:39 |
| 05 | Comprendre ce qu'est une jointure : de RECHERCHEX à la base de données | 5:38 | → | 05 | Jointures Metabase : relier plusieurs tables et choisir le bon type | 4:58 |
| 06 | Jointure sur une expression personnalisée dans Metabase | 0:46 | → | — | **retirée (reprise dans Inter 05)** | |
| 07 | Modèles Metabase : une source unique de vérité pour vos questions | 10:38 | → | 06 | (inchangé) | 10:38 |
| 08 | Métriques Metabase : un calcul officiel, défini une fois pour tous | 1:26 | → | 08 | Métriques Metabase : créer, réutiliser et ventiler un calcul officiel | 4:59 |
| 09 | Infobulles personnalisées dans Metabase : ajouter du contexte | 3:19 | → | 09 | (inchangé) | 3:19 |
| 10 | Mettre en valeur une seule barre dans un graphique Metabase | 3:39 | → | 10 | (inchangé) | 3:39 |
| 11 | Graphique d'une année sur l'autre dans Metabase avec Offset | 4:36 | → | 11 | (inchangé) | 4:36 |
| 12 | Cartes géographiques Metabase : épingles, régions, carte de chaleur | 3:11 | → | 12 | (inchangé) | 3:11 |
| 13 | Diagramme de Sankey dans Metabase : visualiser un parcours | 3:59 | → | 13 | (inchangé) | 3:59 |
| 14 | Carte arborescente dans Metabase : la part de chaque élément d'un tout | 3:21 | → | 14 | (inchangé) | 3:21 |
| 15 | Boîte à moustaches dans Metabase : voir la distribution des données | 1:18 | → | 15 | (inchangé) | 1:18 |
| 16 | Répartition et total sur un même graphique Metabase, sans SQL | 4:06 | → | 16 | Graphique complexe dans Metabase : au-delà du graphique combiné | 4:33 |
| 17 | Explorer et filtrer un tableau de bord Metabase : clic et filtres liés | 5:30 | → | 17 | **remplacée par** Filtrage croisé et filtres liés dans un tableau de bord Metabase | 4:32 |
| 18 | Naviguer entre tableaux de bord Metabase : de la liste à la fiche | 3:03 | → | 18 | (inchangé) | 3:03 |
| 19 | Événements Metabase : expliquer un pic ou un creux sur vos graphiques | 4:31 | → | 19 | (inchangé) | 4:31 |
| 20 | Graphiques trompeurs : 6 pièges à éviter et les corriger dans Metabase | 9:18 | → | 20 | (inchangé) | 9:18 |
| — | (nouvelle) | | → | 07 | **NOUVELLE** Métadonnées d'un modèle Metabase : noms, descriptions et types | 2:21 |

### Avancé : 12 vidéos (53:53) → 10 vidéos (50:50)

| Avant | Titre avant | Durée | → | Après | Titre après (« inchangé » = même titre, contenu livré) | Durée |
|---|---|---|---|---|---|---|
| 01 | Metabase et votre base : SQL, cache, modèles et transformations | 7:07 | → | 01 | (inchangé) | 7:07 |
| 02 | Éditeur SQL de Metabase : écrire et visualiser sa première requête | 1:08 | → | 02 | (inchangé) | 1:22 |
| 03 | Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage | 6:57 | → | 04 | (inchangé) | 6:19 |
| 04 | Paramètres SQL dans Metabase : variables, listes, filtres facultatifs | 7:28 | → | 06 | Paramètres SQL simples dans Metabase : listes, filtres facultatifs, IN | 7:55 |
| 05 | Variable SQL à plusieurs valeurs dans Metabase avec IN | 1:10 | → | — | **retirée (fondue dans Avancé 06)** | |
| 06 | Filtres de champ Metabase : des filtres intelligents pour le SQL | 7:05 | → | 05 | Filtres de champ et regroupement temporel en SQL dans Metabase | 8:24 |
| 07 | Regroupement temporel en SQL dans Metabase : année, trimestre, mois | 1:05 | → | — | **retirée (fondue dans Avancé 05)** | |
| 08 | Relier un filtre de tableau de bord à une question SQL Metabase | 6:39 | → | 07 | (inchangé) | 5:20 |
| 09 | Extraits SQL Metabase avec paramètres : des filtres réutilisables | 0:54 | → | 08 | Extraits SQL Metabase : écrire une fois, réutiliser partout | 2:54 |
| 10 | Metabot et SQL dans Metabase : générer, corriger, expliquer | 3:34 | → | 09 | (inchangé) | 3:34 |
| 11 | Transformations Metabase : créer, enchaîner, planifier, accélérer | 3:35 | → | 10 | (inchangé) | 4:06 |
| 12 | De Power BI à Metabase : retrouver vos habitudes étape par étape | 7:11 | → | — | **retirée le 11 décembre (avance-sans-powerbi)** | |
| — | (nouvelle) | | → | 03 | **NOUVELLE** Les briques du SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN | 3:48 |

## Vidéos retirées (5)

- Intermédiaire 06 « Jointure sur une expression personnalisée dans Metabase » → reprise dans l'Inter 05 « Jointures Metabase… ».
- Intermédiaire 17 « Explorer et filtrer un tableau de bord Metabase : clic et filtres liés » → remplacée par « Filtrage
  croisé et filtres liés dans un tableau de bord Metabase » (nouveau slug `interactive-dashboards-filtrage-croise`).
- Avancé 12 « De Power BI à Metabase : retrouver vos habitudes étape par étape » (retrait du 11 décembre, repris tel quel).
- Avancé 05 (ex) « Variable SQL à plusieurs valeurs dans Metabase avec IN » → fondue dans l'Avancé 06.
- Avancé 07 (ex) « Regroupement temporel en SQL dans Metabase : année, trimestre, mois » → fondue dans l'Avancé 05.

Fichiers et miniatures supprimés (`git rm`), entrées retirées de `playlists.json`, `pourquoi.json`,
`_refontes/titres_miniatures.json` ; `renommages.json` envoie leurs anciens chemins vers la vidéo qui les reprend ;
`RETOUCHES.md` : libellés annotés (« retirée le 12 décembre 2026 : reprise dans … »). Les originaux restent dans `videos_fr/`.

## Nouvelles (2), renommées (8)

- Nouvelles : Inter 07 « Métadonnées d'un modèle Metabase : noms, descriptions et types » ; Avancé 03 « Les briques du
  SQL dans Metabase : WHERE, GROUP BY, JOIN, CASE WHEN ».
- Nouveaux titres : Débutant 19, Inter 05, 08, 16, 17, Avancé 05, 06, 08 (voir le tableau). Titre de l'Inter 16 : celui de
  la fiche finale, « Graphique complexe dans Metabase : au-delà du graphique combiné » (la fiche écarte expressément
  « Créer un graphique complexe… »).
- Miniatures nouvelles : Débutant 19 ; Inter 05, 07, 08, 16, 17 ; Avancé 03, 05, 06, 08. Miniatures gardées (titre
  inchangé, renumérotées si besoin) : Débutant 18, Avancé 01, 02, 04 (ex-03), 07 (ex-08), 09, 10.

## Ce qui a été mis à jour

- `playlists.json` : entrées (titres, descriptions, hashtags, documentation des fiches), **« À voir avant » reconstruit
  depuis les prérequis**, **« Vidéo suivante conseillée » = vidéo suivante du parcours** (dernière : « Dernière vidéo du
  parcours. »), renvois « « Titre » (Playlist, n° NN) » recalculés, titres provisoires des fiches remplacés
  (`a_completer_a_l_integration`, « la vidéo sur… », « [titre de la n° 05 …] », « Les briques du SQL »), prérequis
  dédoublonnés, descriptions des trois playlists (contenu), nombres ; durées par `maj_durees.py` (ffprobe).
- `PLAYLISTS.md`, chiffres de `README.md` : `generer_docs.py` ; `README.md` : section « Intégration du 12 décembre 2026 ».
- `RETOUCHES.md` : liens recalés (57), libellés des vidéos retirées ou refaites annotés à la main.
- `renommages.json`, `pourquoi.json`, `_refontes/titres_miniatures.json`.
- `docs/RETEX.md` : § en collision renumérotés **93-115** (dans l'ordre du document), renvois « RETEX §NN » des projets,
  outils, PIEGES et `videos_fr/README.md` rattachés à leur section par le contenu ; nouveaux §116 (Métriques, depuis
  `RETEX_session.md`), §117 (Métadonnées, idem), §118 (cette intégration). `docs/PIEGES.md` : « Ajouts » renumérotés
  v73-v77, nouveaux v78 (Métriques) et v79 (Métadonnées) repris des `RETEX_session.md`.
- Outils : `remonter.py` (correctif couleur SWS, `gain` par segment, superposition à 0 opaque dès la 1re image : seul
  conflit, résolu), `habiller.py` (`derniere_difference`), `moteur.js` (`ease_curseur`, accesseur `cur`) ; essai réel de
  `remonter.py` (segment avec `gain`, fondu, superposition posée à 0 : opaque à l'image 0) ; `node --check moteur.js`.
- Glossaire : `i18n/metabase-v0.65.9.4/` (une copie ; arrivé identique par trois branches) ; **`i18n/actuel` →
  v0.65.9.4** (version filmée des dernières prises ; contenu identique à la v0.65.9.3 au numéro de version près).

## Renvois dits ou affichés dans les vidéos

Vérifiés sur les scripts, storyboards et cartes des livraisons (pas de nouvelle transcription : Whisper absent de la
machine ; `videos_fr_entreprise/integration/transcriptions/` reste celle de la première intégration, à l'ancienne
numérotation) :

- Vrais dans l'ordre final : Avancé 02 « La suite : Les briques du SQL » (→ 03) ; 03 « Vidéo suivante, Requêtes SQL… »
  (→ 04) et « la vidéo sur les jointures, playlist Intermédiaire » (→ Inter 05) ; 04 carte « Intermédiaire : Métadonnées
  d'un modèle Metabase… » (→ Inter 07) ; 05 « paramètre simple : c'est la vidéo suivante. Puis on reliera… à un filtre de
  tableau de bord » (→ 06, 07) ; 06 « Dans la vidéo précédente, les filtres de champ… » / « Dans la vidéo suivante, on
  relie ces questions SQL à un filtre de tableau de bord » (→ 05, 07) ; 07 « vus dans les deux vidéos précédentes »,
  « Prochaine vidéo : les extraits SQL » (→ 05-06, 08) ; 08 carte de renvois 05 / 06 / 07 / « à suivre : 09 Metabot et
  SQL » ; Inter 16 « (playlist Débutant) » ; Inter 17 « naviguer entre tableaux de bord : c'est la vidéo suivante » (→ 18).
- **Corrigé après coup** : la carte « Pour le principe des jointures » de l'Avancé 03 « Les briques du SQL » affichait
  l'ancien titre de l'Inter 05 (« Comprendre ce qu'est une jointure »). À la demande de la session parente, la session
  de production l'a corrigée (`claude/sql-briques` @ 6bba4ef, carte rerendue, sans nouvelle voix ni nouvelle prise,
  durée inchangée 3:48) ; branche refusionnée, vidéo 03 reportée dans `videos_fr_entreprise/3-avance/`, carte
  vérifiée à l'image (« Jointures Metabase : relier plusieurs tables et choisir le bon type »), fin animée présente
  (`ajouter_fin.py --verifier`), miniature identique.
- Vidéos inchangées : aucun renvoi numéroté ni titre d'une vidéo retirée dans leurs transcriptions.

## Contrôles

[`controles.py`](../../../videos_fr_entreprise/integration/controles.py) complet (sonie et fin de parole comprises) →
[`controles.md`](../../../videos_fr_entreprise/integration/controles.md) :

| Contrôle | Résultat |
|---|---|
| fichiers (29/29/29, 20/20/20, 10/10/10 : .mp4 / entrées / miniatures ; aucun orphelin ; noms = rang + titre) | OK |
| doublons, titres (≤ 70 car.), format (1080p 30 i/s, AAC stéréo 48 kHz), sonie (−16 ± 1 LUFS), miniature | OK |
| liens Markdown (252), prérequis, renvois des descriptions (« À voir avant », « Vidéo suivante », « (Playlist, n° NN) ») | OK |
| fin animée, fin | OK (après correctif ci-dessous) |

**Correctif appliqué (validé par la session parente)** : au premier passage, 5 écarts « fin animée » et 10 « fin », une
seule cause : Inter 05 Jointures, Inter 07 Métadonnées, Inter 08 Métriques, Avancé 06 Paramètres SQL simples et
Avancé 07 Relier un filtre avaient été livrées avec l'**ancienne carte fixe** « Merci d'avoir regardé ! » posée par
`habiller.py`, sans le passage `outils/montage/ajouter_fin.py --depuis-carte` (leurs rapports disent pourtant « fin
animée commune »). `ajouter_fin.py --depuis-carte` appliqué aux 5 fichiers de `videos_fr_entreprise/` (aucun crédit,
aucune autre modification : la dernière image de contenu est tenue pendant le fondu vers le clip commun) ; +2,0 s
chacune (295,9 → 297,9 ; 139,4 → 141,37 ; 297,1 → 299,1 ; 473,05 → 475,01 ; 317,9 → 319,87 s). Jonctions regardées
image par image (planche des 4,6 dernières secondes : contenu tenu, fondu vers le fond uni, logo animé, plus aucune
carte « Merci d'avoir regardé ! »). `--verifier` : `deja_clip_de_fin: true` pour les 5. Les fichiers des dossiers de
livraison (`projets/…`) sont restés tels que livrés : la version de référence est celle de `videos_fr_entreprise/`.
Puis `maj_durees.py`, `generer_docs.py`, `controles.py` : **0 écart**.

Durées de `playlists.json` = ffprobe (`maj_durees.py`) ; chaque vidéo a sa miniature (contrôle « miniature » : image à
1,0 s ≈ PNG, écart < 12).

## Écarts connus et reste à faire

- Écarts propres à chaque vidéo : voir le `RAPPORT.md` de chaque livraison (libellés de la base d'exemple en anglais,
  images de chargement à certaines coupes, etc.) ; aucun n'a été traité ici.
- `videos_fr_entreprise/integration/transcriptions/` n'est plus à jour (numérotation de la première intégration) :
  à régénérer avec Whisper `small` si une QA globale doit chercher des renvois.
- Les outils génériques proposés par la session Métriques (latence de capture mesurée automatiquement, fenêtres
  mot → geste protégées dans `proposer_ralentis.py`) restent à faire (RETEX §116).
- Pour les prochaines vagues parallèles : réserver les numéros de RETEX à la création des sessions, ou faire écrire un
  `RETEX_session.md` dans le projet et laisser l'intégration numéroter (RETEX §118).
