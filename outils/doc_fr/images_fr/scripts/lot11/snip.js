// organizing-sql : snippet-example — extrait « Commandes et produits » inséré, barre latérale Extraits ouverte et dépliée
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/organizing-sql/snippet-example.webp';
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
(async () => {
  const NOM = 'Commandes et produits';
  const ex = (await mb.api('GET', '/native-query-snippet')).find(s => s.name === NOM);
  const s = ex || await mb.api('POST', '/native-query-snippet', { name: NOM, description: 'Table jointe des commandes et des produits.', content: 'orders AS o\nLEFT JOIN products AS p ON o.product_id = p.id' });
  const sql = `SELECT\n  *\nFROM\n  {{snippet: ${NOM}}}`;
  const tags = { [`snippet: ${NOM}`]: { id: '3c3c3c3c-0000-4000-8000-000000000001', name: `snippet: ${NOM}`, 'display-name': `Snippet: ${NOM}`, type: 'snippet', 'snippet-name': NOM, 'snippet-id': s.id } };
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 600 });
  await page.goto(mb.url('/question#' + enc({ dataset_query: { database: 1, type: 'native', native: { query: sql, 'template-tags': tags } }, display: 'table', visualization_settings: {} })));
  await mb.attendre(page, 1500);
  await page.locator('[aria-label="snippet icon"]').first().click(); await page.waitForTimeout(900);
  const row = page.getByText(NOM, { exact: true }).filter({ visible: true }).last();
  await row.hover(); await page.waitForTimeout(400);
  const rb = await row.boundingBox();
  const chev = page.locator('[aria-label="chevrondown icon"]').filter({ visible: true });
  let ok = false;
  for (let i = 0; i < await chev.count(); i++) { const b = await chev.nth(i).boundingBox(); if (b && Math.abs(b.y + b.height / 2 - (rb.y + rb.height / 2)) < 15) { await chev.nth(i).click(); ok = true; break; } }
  if (!ok) console.log('chevron ?');
  await page.waitForTimeout(700);
  await page.locator('[aria-label="snippet icon"]').first().hover(); await page.waitForTimeout(600);
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await mb.capturer(page, { x: 0, y: 52, width: 1100, height: 380 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
