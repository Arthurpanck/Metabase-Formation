const { mb, carte, LOT } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/number-query.png';
(async () => {
  const card = await carte('Nombre de commandes', 'scalar', { 'source-table': 2, aggregation: [['count']] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1010, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: haut.x - 14, y: haut.y - 20, width: 1010 - (haut.x - 14), height: bas.y - 30 - (haut.y - 20) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
