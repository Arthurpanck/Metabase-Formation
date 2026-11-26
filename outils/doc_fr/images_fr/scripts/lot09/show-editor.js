const mb = require('../../mb.js'); const adhoc = require('./adhoc.js');
const LOC = 'cdn.metabase.com/learn/images/customer-lookup-tool/show-editor.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 500 });
  await page.goto(mb.url(adhoc({ 'source-table': 1 })));
  await mb.attendre(page, 2500);
  const h = await page.getByTestId('qb-header').boundingBox();
  await page.getByRole('button', { name: /Éditeur/ }).first().hover(); await page.waitForTimeout(800);
  await mb.capturer(page, { x: 0, y: h.y, width: 1000, height: 130 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
