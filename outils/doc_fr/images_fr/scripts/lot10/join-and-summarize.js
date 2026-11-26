const { mb, JOIN_P, carte, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/multi-aggregation/join-and-summarize.png';
(async () => {
  const c = await carte('Ventes hebdomadaires moyennes par type de produit', { 'source-table': 2, joins: [JOIN_P], aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'week' }], ['field', 18, { 'join-alias': 'Products' }]] });
  const { page, fermer } = await ouvrirSur(`/question/${c.id}/notebook`, { largeur: 1100 });
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: bas.y + bas.height + 20 - 48 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
