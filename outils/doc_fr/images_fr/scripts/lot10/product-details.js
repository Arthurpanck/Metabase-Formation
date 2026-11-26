const { mb, ouvrirSur } = require('./u.js'); const D = require('./cd.json');
const LOC = 'cdn.metabase.com/learn/images/custom-destinations-choose-what-happens-when-people-click-on-charts-in-your-dashboard/product-details.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/dashboard/${D.detail}?id=146`, { largeur: 1100, hauteur: 600, ms: 4000 });
  await page.mouse.move(700, 590);
  const b = await page.getByText('Nombre de commandes').last().boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: b.y + b.height + 40 - 48 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
