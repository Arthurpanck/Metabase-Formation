const { mb, carte } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/metabase-api/public-question.png';
(async () => {
  const card = await carte('Valeur moyenne des commandes de plus de 100 $ par catégorie', { 'source-table': 2,
    filter: ['>', ['field', 10, null], 100], aggregation: [['avg', ['field', 10, null]]],
    breakout: [['field', 18, { 'source-field': 14 }]] }, 'bar');
  const { page, fermer } = await mb.ouvrir({ largeur: 1336, hauteur: 1000 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page, 1500);
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: 52, width: 1336, height: bas.y + bas.height + 20 - 52 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
