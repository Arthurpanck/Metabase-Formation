const { mb, carte, PIVOT_QF } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/unpivoted-table.png';
(async () => {
  const card = await carte('Sièges par source, formule et année (tableau)', 'table', PIVOT_QF);
  const { page, fermer } = await mb.ouvrir({ largeur: 900, hauteur: 700 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1200);
  const t = await page.getByTestId('table-root').boundingBox().catch(() => null) || await page.getByTestId('query-visualization-root').boundingBox();
  console.log(t);
  await mb.capturer(page, { x: t.x, y: t.y, width: 694, height: 253 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
