# RETEX de session : « Les transformations dans Metabase » (fusion Avancé 14 + 15, mode clair)

Session parallèle (une des 4 lancées par le chef d'orchestre), branche `claude/refonte-transformations`, 2/12/2026.
Livrée : `videos_fr_entreprise/_livraisons/avance-transformations.mp4` + fiche `.md`. Metabase **v0.65.8** (édition libre,
`mirror.gcr.io/metabase/metabase:latest`), thème clair, voix Clémence (`eleven_v4`, API REST, clé injectée par le proxy).

## Ce qui a été fait
- Une seule démonstration continue au lieu de deux traductions juxtaposées : définition (carte animée), création SQL,
  exécution, table produite utilisée dans une question, dépendance et exécution « en amont » (réexécution de la 15),
  tag + « Job quotidien », index (15), incrémental avec fenêtre de lookback et clé de fusion (15), résumé.
- Retiré sans le dire : Python, graphe de dépendances, pages « Passer à Pro », Metabot, les outils marqués d'une gemme
  dans la barre du Studio (masqués), « Data actions », « Monitor », « Embedding hub » ; la fin de la 14 (outils du Studio,
  écran de fin) n'est pas reprise ; l'interrupteur « Transformations » des réglages du Studio (fin de la 15) non plus.
- Données : `orders` + `products` de la base d'exemple recopiées dans un Postgres frère (cohérent avec le reste de la
  série, qui utilise la base d'exemple), au lieu des tables SaaS (14) et des pizzas (15).

## Nouveautés v0.65.8 et pièges rencontrés
| Symptôme | Cause | Solution |
|---|---|---|
| Incrémental en SQL grisé (« … nécessitent une variable de table ») | inchangé depuis 0.65.6 | montré **réellement** : `{{orders}}` dans le SQL, panneau Variables (`img "variable icon"`) → Type « Table » → la liste des tables s'ouvre seule → Orders ; plus de pose par l'API pendant une coupe (055) |
| `{{orders}} AS o` → « syntax error at or near AS » | l'option « Utiliser le nom de variable comme alias » est cochée par défaut | écrire `{{orders}}` sans alias et préfixer les colonnes par `orders.` |
| Table produite « commandes_nettoy%C3%commandes_nettoyeesA9es » | « Nom de la table » est pré-rempli depuis le nom, **encodé URL** (« commandes_nettoy%C3%A9es ») ; un clic + frappe s'insère au milieu | `Control+A` avant de taper ; valeur encodée masquée (`color: transparent` tant qu'elle contient « % ») jusqu'à la saisie |
| Dépendance non détectée (« Tout exécuter » ne liste que la transformation aval) | conséquence du nom de table faux ci-dessus | avec le bon nom, Metabase relie seul `commandes_nettoyees` à sa transformation, sans resynchronisation |
| Étiquettes, puis jobs intégrés supprimés par `--reset` | un `PUT` sur une étiquette ou un job intégré efface `built_in_type` | les gérer **par nom** et par identifiant mémorisé (`ids.json`), recréés s'ils manquent |
| Page du job : planification « personnalisé » (cron brut) au lieu de « tous les jours à 12:00 » | `ui_display_type: "cron/raw"` après un `PUT`/`POST` | envoyer `ui_display_type: "cron/builder"` avec la planification |
| « Ne sera pas réexécuté car il n'a pas de planification » sur la transformation amont dans la page du job | l'amont n'a pas le tag | tag posé par l'API pendant une coupe, **et dit par la voix** (« « Commandes nettoyées » le porte aussi ») |
| Tables d'une prise précédente proposées à l'accueil et dans le sélecteur de table | `DROP` seulement des noms attendus ; une table produite reste active tant qu'elle existe dans Postgres | `--reset` : `DROP` de **toutes** les tables sauf les sources, puis attendre que `sync_schema` les retire |
| « Ventes par jour » : « Dernière exécution réussie il y a 6 minutes » au début | historique d'exécution conservé | `--reset` supprime et recrée la transformation existante |
| Option « quotidien » de la liste des tags : `boundingBox` en échec | l'option se redessine au survol (icônes modifier/supprimer) | clic par coordonnées mesurées avant le survol |
| Notifications « Paramètres de transformation incrémentale mis à jour » empilées sur « Clé de fusion » | une par réglage | `[aria-label="undo-list"]` masquée pendant la scène incrémentale |
| Page blanche avec indicateur de chargement à l'arrivée dans le Studio (QA visuelle) | chargement filmé entre l'arrivée du curseur et l'ancre suivante | ancre juste après le clic, puis juste après l'affichage complet (+0,06 s) pour chaque navigation |
| Infobulle d'une barre après « Terminé » | le volet se ferme, le graphique s'élargit sous le curseur | s'écarter vers une zone vide dans les 0,3 s |

## Méthode
- **Sondes** dans un projet jetable (`travail/transformations-avance/sondes/p1`, même `config.json`) : 8 passages
  `--debug --explore` ont donné tous les chemins de la v0.65.8 avant d'écrire le scénario.
- **Blancs** : les clips étaient nettement plus courts que les créneaux du storyboard (jusqu'à 2,5 s de silence). Toute la
  chronologie a été **resserrée sur la voix** sans nouvelle génération : instants des répliques = fin de la précédente
  + 0,45 s, puis scénario, sous-titres, cartes et zooms recalés par une correspondance linéaire par morceaux ; ensuite chaque
  clic clé posé sur son mot (Whisper `medium`) par une seconde correspondance monotone (points de contrôle). Scripts
  ponctuels (non versionnés), à généraliser éventuellement dans `outils/` (« recaler un projet sur ses clips »).
- Durée passée de 215 s (storyboard) à 181 s, plus la fin commune.

## Fichiers partagés touchés
- `i18n/actuel` → `i18n/metabase-v0.65.8` et `i18n/metabase-v0.65.8/fr.json` (glossaire officiel de la version filmée,
  `extraire_i18n.sh fr`). Aucun outil de `outils/` modifié.

## Modèles et effort
- Chef d'orchestre : Opus 5.5 (effort de la session).
- Rédacteur voyant : Opus 5.5, `high` (31 répliques, 52 sous-titres, 0 bloquant, ≈ 4 min).
- Voix : faite directement par le chef d'orchestre avec `generer_voix_api.py` (API REST, pas de JSON volumineux à tenir
  hors contexte) : test sur la réplique 1, puis 30 autres, aucune régénération.
- QA : Opus 5.5, `high`.

## ElevenLabs
31 répliques en une prise chacune, aucune régénération (≈ 2 300 caractères).
