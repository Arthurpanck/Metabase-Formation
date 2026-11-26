const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/customer-lookup-tool/mini-bar-chart.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1216, hauteur: 900 });
  await page.goto(mb.url('/question/205'));   // Liste des clients (mini barres)
  await mb.attendre(page, 2500);
  await page.getByTestId('header-cell').filter({ hasText: 'Total dépensé' }).first().click(); await page.waitForTimeout(800);
  await page.locator('[data-position]').filter({ hasText: 'Filtrer par cette colonne' }).locator('[aria-label="gear icon"]').first().click();
  await mb.attendre(page, 1200);
  const top = (await page.getByTestId('qb-header').boundingBox());
  const y = top.y + top.height;
  await mb.capturer(page, { x: 0, y, width: 1216, height: 717 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
