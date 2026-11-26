const { mb, P, adhocNotebook } = require('./commun.js');
const LOC = P + 'function-browser.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1240, hauteur: 900 });
  await page.goto(adhocNotebook({ 'source-table': 2 })); await mb.attendre(page);
  await page.getByRole('button', { name: 'Filtre' }).first().click(); await page.waitForTimeout(800);
  await page.getByText(/Expression personnalisée/).first().click(); await page.waitForTimeout(800);
  await page.getByLabel('Navigateur de fonctions').click(); await page.waitForTimeout(1200);
  await page.mouse.move(5, 890);
  const h = await page.getByText('Filtre', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: h.x - 12, y: h.y - 12, width: 1157, height: 500 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
