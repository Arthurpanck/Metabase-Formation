const { mb, carte } = require('./_c.js');
const LOC = 'docs/latest/questions/images/detail.png';
(async () => {
  const card = await carte('Détail des factures', 'object', { 'source-table': 8 });
  const { page, fermer } = await mb.ouvrir({ largeur: 860, hauteur: 800 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 1500);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const a = await page.getByText('Account ID', { exact: true }).first().boundingBox();
  const id = await page.getByText('ID', { exact: true }).first().boundingBox();
  const d = await page.getByText('Date Received', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: id.x - 26, y: id.y - 30, width: 860 - (id.x - 26) - 50, height: d.y + d.height + 40 - (id.y - 30) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
