const { mb, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/learn-about-this-table.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/browse/databases/1`, { largeur: 1165, hauteur: 700, ms: 1500 });
  await page.getByTestId('sidebar-toggle').click(); await page.waitForTimeout(800);
  const card = page.getByText('Orders', { exact: true }).last();
  await card.hover(); await page.waitForTimeout(800);
  await page.getByLabel('En savoir plus sur cette table').nth(4).hover(); await page.waitForTimeout(800);
  const top = await page.getByText('Découvrir nos données').boundingBox();
  const bas = await page.getByText('Reviews', { exact: true }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: top.y - 30, width: 1165, height: bas.y + bas.height + 40 - (top.y - 30) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
