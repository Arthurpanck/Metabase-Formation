const mb = require('../../mb.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800, echelle: 1 });
  await page.goto(mb.url('/data-studio')); await mb.attendre(page, 2000);
  await page.getByText('Data actions').first().click(); await mb.attendre(page, 2000);
  console.log(page.url());
  await page.getByText('Nouveau', { exact: true }).first().click(); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/images_fr/v2p_da0.png' });
  await page.getByRole('menuitem').filter({ hasText: 'Table' }).first().click(); await mb.attendre(page, 1500);
  const dlg = page.getByRole('dialog');
  await dlg.getByText('Base Postgres (échantillon)').click(); await page.waitForTimeout(1200);
  await dlg.getByText('Products', { exact: true }).first().click(); await page.waitForTimeout(600);
  await dlg.getByRole('button', { name: 'Continuer' }).click(); await mb.attendre(page, 2500);
  console.log(page.url());
  await page.screenshot({ path: '/tmp/images_fr/v2p_da1.png' });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
