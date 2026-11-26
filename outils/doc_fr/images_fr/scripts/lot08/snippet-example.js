// same-page : extrait SQL dans la barre latérale Extraits de l'éditeur SQL
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/same-page/snippet-example.png';
const NOM = 'Commandes de gizmos et gadgets';
(async () => {
  let sn = (await mb.api('GET', '/native-query-snippet')).find(s => s.name === NOM);
  if (!sn) sn = await mb.api('POST', '/native-query-snippet', { name: NOM, description: 'Commandes comprenant un Gizmo ou un Gadget',
    content: "orders\nINNER JOIN products\non products.id = orders.product_id\nWHERE products.category = 'Gizmo'\nOR products.category = 'Gadget'" });
  const tag = `snippet: ${NOM}`;
  const q = { dataset_query: { database: 1, type: 'native', native: { query: `SELECT *\nFROM {{${tag}}}`,
    'template-tags': { [tag]: { id: 'a1b2c3d4-0000-4000-8000-000000000008', name: tag, 'display-name': tag, type: 'snippet', 'snippet-name': NOM, 'snippet-id': sn.id } } } },
    display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1066, hauteur: 733 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  await page.locator('svg[aria-label="snippet icon"]').first().click(); await page.waitForTimeout(800);
  const ligne = page.getByText(NOM, { exact: true }).last();
  await ligne.hover(); await page.waitForTimeout(400);
  const b = await ligne.boundingBox();
  const chev = page.locator('svg[aria-label="chevrondown icon"]').filter({ visible: true });
  let ok = false;
  for (const c of await chev.all()) { const cb = await c.boundingBox(); if (cb && Math.abs(cb.y + cb.height / 2 - (b.y + b.height / 2)) < 15) { await c.click(); ok = true; break; } }
  console.log('chevron', ok); await page.waitForTimeout(800);
  await page.locator('svg[aria-label="play icon"]').first().click(); await mb.attendre(page, 2000);
  await page.mouse.move(500, 300); await page.waitForTimeout(500);
  await mb.capturer(page, { x: 0, y: 56, width: 1066, height: 677 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
