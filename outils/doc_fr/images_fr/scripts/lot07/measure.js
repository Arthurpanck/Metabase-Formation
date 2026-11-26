const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/measure.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 5, breakout: [['field', 43, { 'source-field': 25 }]] } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 900 });
  await page.goto(mb.url('/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 2000);
  const pick = page.getByText(/Choisissez une fonction/).first();
  await pick.click(); await page.waitForTimeout(800);
  await page.getByText('Mesures', { exact: true }).last().click(); await page.waitForTimeout(800);
  await page.mouse.move(900, 880);
  const lab = await page.getByText('Résumer', { exact: true }).first().boundingBox();
  const pop = await page.getByText('Expression personnalisée').last().boundingBox();
  await mb.capturer(page, { x: lab.x - 20, y: lab.y - 16, width: 930, height: pop.y + pop.height + 32 - (lab.y - 16) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
