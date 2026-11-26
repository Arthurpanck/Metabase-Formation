// éditeur SQL + barre latérale des extraits ; node snippet.js 23|27
const { mb } = require('./commun.js');
const CAS = {
  23: { loc: 'cdn.metabase.com/learn/images/best-practices-for-writing-sql-queries/snippet-example.png', L: 1120, H: 800, lmax: 1112, ouvrir: 'Commandes de produits',
    snippets: [
      { name: 'Prix moyen par catégorie', description: 'Prix moyen des produits par catégorie', content: 'SELECT category, AVG(price) AS prix_moyen\nFROM products\nGROUP BY category' },
      { name: 'Commandes de produits', description: 'Commandes de produits dont la quantité vendue est supérieure à zéro', content:
        'SELECT o.created_at AS order_date,\n       p.title AS product_title,\n       (o.subtotal / o.quantity) AS revenue_per_unit\nFROM orders AS o\nLEFT JOIN products AS p ON o.product_id = p.id\nWHERE o.quantity > 0' } ],
    sql: `SELECT product_title AS product,
       AVG(revenue_per_unit) AS avg_revenue_per_unit,
       MAX(revenue_per_unit) AS max_revenue_per_unit,
       MIN(revenue_per_unit) AS min_revenue_per_unit
FROM ({{snippet: Commandes de produits}})
WHERE order_date BETWEEN '2026-01-01' AND '2026-12-31'
GROUP BY product
ORDER BY avg_revenue_per_unit DESC` },
  27: { loc: 'cdn.metabase.com/learn/images/sql-cte/snippet.png', L: 1050, H: 900, ouvrir: 'Commandes clients',
    snippets: [{ name: 'Commandes clients', description: 'Exclut les commandes de test.', content:
      "-- exclut les commandes de test\nproduct_id > 10\nAND -- exclut les commandes antérieures au lancement\ncreated_at > '2016-04-21'\nAND -- exclut les comptes de test\nuser_id > 10" }],
    sql: `-- CTE pour calculer le total et la quantité moyens des commandes
WITH avg_order(total, quantity) AS (
  SELECT
    AVG(total),
    AVG(quantity)
  FROM
    orders
  WHERE
    {{snippet: Commandes clients}}
)

-- commandes au-dessus de la moyenne
SELECT
  o.id,
  o.total,
  o.quantity
FROM
  orders AS o -- jointure avec la CTE avg_order
  LEFT JOIN avg_order AS a
WHERE
  -- total au-dessus de la moyenne
  o.total > a.total
  -- quantité en dessous de la moyenne
  AND o.quantity < a.quantity
ORDER BY
  o.total DESC,
  o.quantity ASC` } };
const C = CAS[process.argv[2]];
(async () => {
  const crees = [];
  const archives = await mb.api('GET', '/native-query-snippet?archived=true');
  for (const s of C.snippets) {
    const ex = archives.find(a => a.name === s.name);
    crees.push(ex ? await mb.api('PUT', `/native-query-snippet/${ex.id}`, { ...s, archived: false }) : await mb.api('POST', '/native-query-snippet', s));
  }
  const tags = {};
  for (const s of crees) if (C.sql.includes(`{{snippet: ${s.name}}}`)) tags[`snippet: ${s.name}`] = { id: 'sn' + s.id, name: `snippet: ${s.name}`,
    'display-name': `Snippet: ${s.name}`, type: 'snippet', 'snippet-name': s.name, 'snippet-id': s.id };
  const q = { dataset_query: { database: 1, type: 'native', native: { query: C.sql, 'template-tags': tags } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: C.L, hauteur: C.H });
  try {
    await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
    await page.getByTestId('run-button').first().click().catch(() => {}); await mb.attendre(page, 2000);
    await page.getByLabel('snippet icon').first().click(); await mb.attendre(page, 1000);
    const nom = page.getByText(C.ouvrir, { exact: true }).last();
    await nom.hover(); await page.waitForTimeout(400);
    const bn = await nom.boundingBox();
    const icones = page.locator('[aria-label="chevrondown icon"]:visible');
    let cible = null;
    for (let i = 0; i < await icones.count(); i++) { const b = await icones.nth(i).boundingBox(); if (b && Math.abs(b.y + b.height / 2 - (bn.y + bn.height / 2)) < 14 && b.x > bn.x) cible = icones.nth(i); }
    if (!cible) throw new Error('chevron introuvable');
    await cible.click(); await mb.attendre(page, 800);
    await page.mouse.move(5, C.H - 5);
    const hdr = await page.getByTestId('qb-header').boundingBox();
    const y0 = hdr.y + hdr.height;
    await mb.capturer(page, { x: 0, y: y0, width: C.L, height: C.H - y0 }, C.loc, C.lmax ? { largeurMax: C.lmax } : {});
    console.log(mb.comparer(C.loc));
  } finally {
    await fermer();
    for (const s of crees) await mb.api('PUT', `/native-query-snippet/${s.id}`, { archived: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
