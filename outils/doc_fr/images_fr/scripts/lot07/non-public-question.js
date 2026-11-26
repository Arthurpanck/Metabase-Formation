const { mb, carte } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/metabase-api/non-public-question.png';
(async () => {
  const card = await carte('Nombre de personnes', { 'source-table': 1, aggregation: [['count']] }, 'scalar');
  const { page, fermer } = await mb.ouvrir({ largeur: 1336, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page, 1500);
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: 52, width: 1336, height: bas.y + bas.height + 20 - 52 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
