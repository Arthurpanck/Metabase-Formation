const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/data-reference.png';
(async () => {
  const t = await mb.api('GET', '/table/3');
  const avant = { points_of_interest: t.points_of_interest, caveats: t.caveats };
  await mb.api('PUT', '/table/3', { points_of_interest: 'Elle contient tous les produits jamais vendus par Sample Company.',
    caveats: 'Cette table est une réplique de notre table de production, mise à jour chaque nuit. Les produits ajoutés aujourd’hui n’apparaissent que le lendemain.' });
  try {
    const { page, fermer } = await mb.ouvrir({ largeur: 1330, hauteur: 800 });
    await page.goto(mb.url('/reference/databases/1/tables/3')); await mb.attendre(page, 1500);
    await page.getByTestId('sidebar-toggle').click(); await page.mouse.move(5, 795); await mb.attendre(page);
    const bar = await page.getByTestId('app-bar').boundingBox();
    await page.screenshot({ path: '/tmp/images_fr/lot06_dr.png', fullPage: true });
    await mb.capturer(page, { x: 0, y: bar.height + 5, width: 1330, height: 600 }, LOC);
    console.log(mb.comparer(LOC));
    await fermer();
  } finally { await mb.api('PUT', '/table/3', avant); console.log('restauré', avant); }
})().catch(e => { console.error(e); process.exit(1); });
