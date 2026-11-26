const { mb, adhocNotebook, qSommeFiltre } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/filter-summary-qb.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1511, hauteur: 900 });
  await page.goto(adhocNotebook(qSommeFiltre));
  await mb.attendre(page, 1500);
  const d = await page.getByTestId('step-data-0-0').boundingBox();
  const bt = await page.getByRole('button', { name: 'Limite de lignes' }).last().boundingBox();
  await mb.capturer(page, { x: d.x - 20, y: d.y - 40, width: 1511 - d.x + 20 - 230, height: bt.y + bt.height + 20 - (d.y - 40) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
