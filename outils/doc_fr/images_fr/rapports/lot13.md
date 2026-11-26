# Lot 13 : rapport

61 images (Learn : notions de données, paysage des données, graphiques cumulatifs, tableurs, aide-mémoire ; docs : IA, documents, SSO).
Instance : http://localhost:3002. Collection : « Lot 13 – Notions de données et IA » (id 27). Scripts : `scripts/lot13/`.

## Décomptes par statut

| statut | nombre |
|---|---|
| remplacee | 9 |
| schema | 23 |
| tiers | 11 |
| impossible | 10 |
| pro | 7 |
| sans_texte | 1 |

Images remplacées : products-table, orders-query-builder, cumulative-charts-multi, cumulative-charts-single,
cumulative-sum-comparison, cumulative-distance-annotated, document-layout, document-with-comment, supporting-text.

Les 10 `impossible` sont les écrans Metabot et Recherche IA (ai-exploration, generate-sql…, have-metabot-fix-it, inline-sql,
metabot-conversation-sidebar, metabot-response, research-*, ai-settings). Il faut un fournisseur d’IA connecté : son ajout
(`POST /api/llm/providers`) est validé par un vrai appel au fournisseur, qui échoue faute de DNS sortant. Un faux serveur local
est aussi refusé, sauf si l’instance démarre avec `MB_LLM_ALLOWED_NETWORKS=allow-all`. Avec une instance dédiée lancée avec
cette variable et un faux serveur compatible OpenAI, on pourrait les refaire.

## Leçons pour les autres agents

1. **La CSP de Metabase ignore les attributs `style="…"`** des éléments injectés : `setAttribute('style', …)` ne fait rien,
   et l’élément reste en `position: static`, invisible. Pour une annotation, il faut passer par le CSSOM :
   `Object.assign(el.style, { position: 'fixed', zIndex: '2147483647', … })`, puis ajouter l’élément à `document.body`.
   Ne pas modifier `position` d’une `dashcard` : elle est positionnée par la grille, et sa mise en page casse.
2. **La base d’exemple est en SQLite** sur ces instances : pas de `YEAR()` ni de `QUARTER()`. Utiliser `strftime('%Y', …)`,
   `julianday()`, `substr(CREATED_AT, 6, 2)`. Les fonctions de fenêtre (`sum() over (partition by … order by …)`) marchent.
   Les données de ORDERS vont du 30/04/2025 au 19/04/2029, et T2 2029 est un trimestre « en cours » naturel.
3. **Les documents se créent par l’API** : `POST /api/document {name, collection_id, document}` avec un document ProseMirror.
   Nœuds : `resizeNode{height}` > `flexContainer{columnWidths}` > `cardEmbed{id, _id}` / `supportingText` (contenu : des blocs),
   plus `heading`, `paragraph`, `blockquote` et `metabot` (bloc de prompt). À l’ouverture, l’éditeur normalise le contenu et
   affiche « Sauvegarder » : cliquer dessus puis recharger la page pour avoir un écran propre.
4. **Commentaires de document** : `POST /api/comment {target_type:'document', target_id, child_target_id: <_id du nœud>,
   content: <doc ProseMirror>}`. Pour ouvrir la barre latérale sur ce fil : `/document/<id>/comments/<_id>`. Pour qu’un
   autre nom que l’admin apparaisse, créer un utilisateur et poster avec sa session (`POST /api/session`).
5. **Somme cumulée sur deux regroupements** : avec `breakout: [jour, année]`, `cum-sum` ne cumule pas. Il faut mettre la
   série en premier (`[année, jour]`) et fixer `graph.dimensions: ['Jour', 'Annee']`. Pour une seule série avec un axe X
   aussi long que les autres, ajouter une ligne `NULL` au dernier jour et régler `graph.line.missing: 'none'`.
6. **IA en open source v65** : Admin > IA contient seulement « Paramètres IA » et « MCP » (Paramètres, Autorisations =
   journal). Les écrans de contrôle d’utilisation (Accès, Limites, accès aux outils MCP par groupe), de personnalisation
   et de prompts système sont Pro/Enterprise. Sans fournisseur, la barre Metabot (`Discuter avec Metabot (Ctrl+E)`) affiche
   « Pour utiliser Metabot, veuillez vous connecter à un modèle ».
7. **Étape de jointure compacte** : à 1400 px de large, l’étape « Joindre des données » s’étire sur toute la largeur. À
   1000 px, elle ressemble à l’original. Cadrer avec `getByText('Joindre des données')` et `getByTestId('join-condition-0')`.

Suggestion pour `mb.js` : une fonction `annoter(page, svg)` qui injecte un calque par le CSSOM éviterait le piège de la leçon 1.
