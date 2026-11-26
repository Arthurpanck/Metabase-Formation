const { mb, JOIN_P, JOIN_R, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/orders-products-reviews.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ({ 'source-table': 2, joins: [JOIN_P, JOIN_R] })}`, { largeur: 1100, hauteur: 1000 });
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: bas.y + bas.height + 25 - 48 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
