# Vague 2 : écrans d'IA (Metabot) avec un faux fournisseur local

Instance : `MB_BASE=http://localhost:3003` (v65.7.2, démarrée avec `MB_LLM_ALLOWED_NETWORKS=allow-all`).
Scripts et faux serveur : `scripts/v2_ia/`. Journal : `rapports/v2_ia.jsonl`.

## Décomptes (12 images)
| statut | nombre |
|---|---|
| remplacee | 11 |
| impossible | 1 (`ai-settings.png`) |

`ai-settings.png` reste `impossible` : la carte « Paramètres de Metabot » s'affiche bien, mais Metabase v65.7.2 FR y laisse
de l'anglais (« Allow Metabot to read query results », « Let Metabot run queries… », en-tête « Model or metric »), et
`fr.json` contient des accents corrompus (« Metabot est activ\x02e »).

## Principe (il marche, réglé en ~5 minutes)
- `faux_fournisseur.js` : petit serveur Node qui imite l'API Messages d'Anthropic (`GET /v1/models`, `POST /v1/messages`
  en JSON ou en SSE avec `text_delta` et `input_json_delta` pour les appels d'outils). Pas de secret, n'importe quelle clé
  est acceptée. Il enregistre chaque requête dans `$FAUX_LOG`, ce qui permet de voir les outils et le contexte envoyés par
  Metabase.
- `scenario.js` + `scenarios_conversation.js` (relus à chaque requête) : réponses en français. Les appels
  `structured_output` reçoivent une réponse directe (titre de conversation, suggestions de prompts, notation des graphiques
  de Recherche). La conversation est reconnue à la question de l'utilisateur, puis une étape est jouée à chaque tour
  (appel d'outil, puis texte final).
- Déclaration : `configurer_fournisseur.js on|off` (`PUT /api/llm/providers/anthropic {config:{api-key, base-url}}`, puis
  `llm-metabot-provider = anthropic/claude-sonnet-4-6`). Le réglage a été retiré à la fin (`off`) et le serveur arrêté.

## Leçons pour les autres agents
1. **Fournisseur** : `PUT /api/setting/llm-anthropic-api-key` est refusé (« utilisez les paramètres de connexion ») : il
   faut passer par `PUT /api/llm/providers/anthropic`. Metabase appelle `<base-url>/v1/models` pour valider la clé, puis
   `/v1/messages` en streaming.
2. **Compter les étapes** : Metabase ajoute en tête un faux appel d'outil `load_skill` (id `skill_preload_…`, dialecte
   SQL). Il ne faut pas le compter comme un tour de l'assistant.
3. **Outils utiles** : barre de chat sur une question : `analyze_chart` (l'id du graphique est dans le contexte :
   « Chart Config IDs (for analyze_chart tool): … »). Éditeur SQL et édition en ligne (Ctrl+Maj+I) : `replace_sql_query`
   avec le `Query ID` du contexte. Le SQL s'affiche alors en diff avec `accept-proposed-changes-button` et
   `reject-proposed-changes-button`. Recherche : `set_research_name`, `add_research_groups`, `select_research_timelines`,
   puis un appel `structured_output {chart_description, reasoning, score}` par graphique pour les classer.
4. **URL** : Exploration IA = `/question/ask` (« + Nouveau > Exploration IA ») ; Recherche = `/question/research`
   (« Configuration manuelle » mène à `/question/research/plan`, sans appel au modèle) ; une recherche lancée =
   `/question/research/<id>` (API `/api/exploration/<id>`). Barre de chat : `Ctrl+E`. Le champ de saisie est
   `[data-testid="metabot-chat-input"] [contenteditable]` et le bouton d'envoi `metabot-send-message`. Le titre de
   l'Exploration IA change à chaque chargement : recharger jusqu'au titre voulu.
5. **Chaînes non traduites en v65.7.2** : le texte indicatif « Ask about your data. Type @ to mention items. » apparaît
   dans tous les champs Metabot. Je tape une question en français dans le champ (non envoyée) pour qu'il n'apparaisse pas.
   Le bloc « Data sources used / Give feedback » disparaît si l'on bloque `**/api/llm/extract-sources` avec
   `page.route` (il est absent des originaux). Le document de synthèse d'une recherche est créé côté serveur sous le nom
   anglais « Summary » : je le renomme « Résumé » avec `PUT /api/document/<id>`.
6. **Données d'exemple v65** : la base d'exemple est en SQLite (messages d'erreur SQLite). Les métriques d'exemple
   « Revenue » (9) et « Number of Orders » (19) sont dans *Examples*. J'ai ajouté une chronologie « Marketing » (id 1) et
   une métrique « Note moyenne des produits » (48, collection « Recherche IA (captures) »). Les recherches d'essai 1 à 3
   sont archivées.
7. **Suggestion pour mb.js** : un `mb.ouvrir({ bloquer: [motifs] })` pour bloquer des appels d'API pendant une capture.
