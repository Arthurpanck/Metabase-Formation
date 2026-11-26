const { mb, JOIN_P, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/orders-and-products.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ({ 'source-table': 2, joins: [JOIN_P] })}`, { largeur: 1100, hauteur: 1000 });
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/op.png' });
  const d = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: d.y - 20, width: 1100, height: bas.y + bas.height + 25 - (d.y - 20) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
