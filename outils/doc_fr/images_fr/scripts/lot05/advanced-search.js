const { mb } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/advanced-search.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1500, hauteur: 800 });
  await page.goto(mb.url('/search?q=orders'));
  await mb.attendre(page, 2000);
  const nav = await page.getByTestId('app-bar').boundingBox();
  const t = await page.getByText(/Résultats pour/).first().boundingBox();
  await mb.capturer(page, { x: t.x - 20, y: nav.y + nav.height, width: 1500 - t.x + 20 - 30, height: 520 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
