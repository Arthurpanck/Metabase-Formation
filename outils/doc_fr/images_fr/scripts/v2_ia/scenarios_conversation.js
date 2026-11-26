// Scénarios de conversation de Metabot (réponses scriptées en français). Voir scenario.js.
// Chaque étape : tableau de blocs, ou fonction (corps, { question, etape, resultats }) -> blocs.
const texte = t => ({ type: 'text', text: t });
const outil = (name, input) => ({ type: 'tool_use', name, input });
const contexte = corps => JSON.stringify(corps.messages || []);

const SQL_CATEGORIES = `SELECT
    p.CATEGORY AS product_category,
    COUNT(o.ID) AS order_count
FROM ORDERS o
JOIN PRODUCTS p ON o.PRODUCT_ID = p.ID
GROUP BY p.CATEGORY
ORDER BY order_count DESC`;

const SQL_PAPIER = `SELECT
    "ID",
    "TITLE",
    "VENDOR",
    "PRICE",
    "RATING"
FROM PRODUCTS
WHERE "CATEGORY" = 'Gadget'
  AND LOWER("TITLE") LIKE '%paper%'
ORDER BY "TITLE"`;

module.exports = [
  // inline-sql.png : édition SQL en ligne (Ctrl+Maj+I)
  {
    si: /Liste ces produits au lieu de les compter/,
    etapes: [
      corps => {
        const m = contexte(corps).match(/Query ID: ([0-9a-zA-Z-]+)/);
        const noms = (corps.tools || []).map(t => t.name);
        if (m && noms.includes('replace_sql_query')) return [outil('replace_sql_query', { query_id: m[1], checklist: 'Colonnes listées, mêmes filtres, tri par titre.', new_query: SQL_PAPIER, title: 'Produits Gadget en papier' })];
        return [texte('```sql\n' + SQL_PAPIER + '\n```')];
      },
      [texte('J’ai remplacé le comptage par la liste des produits, triés par titre.')],
    ],
  },
  // metabot-response.png : « Analyse ce graphique » sur Nombre par Product → Category
  {
    si: /^\s*(<context>[\s\S]*<\/context>\s*)?Analyse ce graphique/,
    etapes: [
      corps => {
        const m = contexte(corps).match(/Chart Config IDs \(for analyze_chart tool\): ([0-9a-f-]+)/);
        return m ? [outil('analyze_chart', { chart_config_id: m[1], deep: true })] : null;
      },
      [texte(
`- **Widget arrive en tête avec plus de 5 000 commandes :** c’est la catégorie la plus élevée des quatre, légèrement devant Gadget.
- **Gadget et Gizmo affichent des résultats proches :** tous deux avoisinent 4 800 à 4 900 commandes, signe d’une demande comparable.
- **Doohickey est en retrait avec environ 4 000 commandes :** c’est la catégorie la plus faible, environ 1 000 commandes de moins que Widget.
- **Misez sur Widget et Gadget pour la croissance :** leurs volumes plus élevés suggèrent une présence plus forte sur le marché ou une préférence des clients, ce qui en fait des candidats de choix pour du marketing ciblé ou des investissements en stock.`)],
    ],
  },
  // generate-sql-from-natural-language-prompt.png
  {
    si: /requête SQL pour un graphique en barres/,
    etapes: [
      corps => {
        const c = contexte(corps);
        const m = c.match(/Query ID: ([0-9a-zA-Z-]+)/);
        if (m) return [outil('replace_sql_query', { query_id: m[1], checklist: 'Jointure ORDERS–PRODUCTS, regroupement par catégorie, tri décroissant.', new_query: SQL_CATEGORIES, title: 'Nombre de commandes par catégorie de produit' })];
        return [outil('create_sql_query', { database_id: 1, sql_query: SQL_CATEGORIES, title: 'Nombre de commandes par catégorie de produit' })];
      },
      [texte(
`J’ai créé la requête SQL d’un graphique en barres qui montre le nombre de commandes par catégorie de produit. Elle joint les tables Orders et Products sur l’identifiant du produit et compte les commandes regroupées par catégorie, triées par nombre décroissant.

Si vous le souhaitez, je peux exécuter cette requête ou créer le graphique en barres à partir de celle-ci. Dites-le-moi !`)],
    ],
  },
];
