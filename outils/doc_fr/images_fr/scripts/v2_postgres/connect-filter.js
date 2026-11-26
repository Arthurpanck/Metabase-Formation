const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/action-dashboard/connect-filter-to-model-card.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 700 });
  await page.goto(mb.url('/dashboard/3')); await mb.attendre(page, 2500);
  await page.getByLabel('Modifier le tableau de bord').click(); await mb.attendre(page, 1500);
  await page.getByTestId('edit-dashboard-parameters-widget-container').getByText('ID').first().click(); await mb.attendre(page, 1200);
  await page.screenshot({ path: '/tmp/images_fr/v2p_cf0.png', scale: 'css' });
  await page.getByText(/Sélectionner…|Sélectionner\.\.\./).first().click(); await page.waitForTimeout(1000);
  await page.screenshot({ path: '/tmp/images_fr/v2p_cf1.png', scale: 'css' });
  await mb.capturer(page, { x: 0, y: 48, width: 1300, height: 640 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
