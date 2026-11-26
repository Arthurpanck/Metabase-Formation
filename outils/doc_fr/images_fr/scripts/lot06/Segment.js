const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/Segment.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2 } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 700 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2000);
  await page.getByRole('button', { name: /Filtre/ }).first().click(); await page.waitForTimeout(900);
  const pop = page.getByRole('dialog').last();
  console.log((await pop.innerText()).slice(0, 200));
  await pop.getByText('Grosses commandes').hover(); await page.waitForTimeout(400);
  const b = await page.getByRole('button', { name: /Filtre/ }).first().boundingBox();
  const p = await pop.boundingBox();
  const x0 = b.x - 60, y0 = b.y - 12;
  await mb.capturer(page, { x: x0, y: y0, width: p.width + 80, height: 330 }, LOC);
  console.log(b, p, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
