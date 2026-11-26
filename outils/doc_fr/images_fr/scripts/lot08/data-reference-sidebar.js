// tour-of-metabase : éditeur SQL avec la barre latérale de référence des données sur ORDERS
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/data-reference-sidebar.webp';
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: 'SELECT\n  *\nFROM\n  ORDERS', 'template-tags': {} } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1493, hauteur: 730 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 1500);
  
  { const b = await page.locator('svg[aria-label="reference icon"]').first().boundingBox(); console.log('book', JSON.stringify(b)); await page.mouse.click(1292, 144); } await mb.attendre(page, 1000);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/drs.png' });
  await page.getByText('Sample Database', { exact: true }).filter({ visible: true }).last().click(); await mb.attendre(page, 1000);
  await page.getByText(/^Orders$/i).filter({ visible: true }).last().click(); await mb.attendre(page, 1000);
  await page.locator('svg[aria-label="play icon"]').first().click(); await mb.attendre(page, 2500);
  await page.mouse.move(700, 300);
  const top = await page.getByText('Sample Database', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: top.y - 18, width: 1493, height: 616 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
