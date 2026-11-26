const mb = require('../../mb.js'); const adhoc = require('./adhoc.js');
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1670, hauteur: 700 });
  await page.goto(mb.url(adhoc({ 'source-table': 1 })));
  await mb.attendre(page, 2500);
  const LOC = 'cdn.metabase.com/learn/images/customer-lookup-tool/people-table.webp';
  const h = await page.getByTestId('qb-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1670, height: 337 }, LOC);
  console.log(mb.comparer(LOC));
  const LOC2 = 'cdn.metabase.com/learn/images/customer-lookup-tool/show-editor.png';
  const b = page.getByRole('button', { name: /Éditeur/ }).first();
  await b.hover(); await page.waitForTimeout(800);
  await page.screenshot({ path: SC + 'probe.png' });
  await mb.capturer(page, { x: 1670 - 960, y: h.y, width: 960, height: 125 }, LOC2);
  console.log(mb.comparer(LOC2));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
