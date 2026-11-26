const mb = require('../../mb.js'); const edition = require('./edition.js');
const LOC = 'cdn.metabase.com/learn/images/customer-lookup-tool/click-behavior-for-address.png';
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const o = await edition(34, { largeur: 1323, hauteur: 800 });
  const carte = o.carte('Liste des clients');
  await carte.hover(); await o.page.waitForTimeout(400);
  await carte.locator('[aria-label="Comportement au clic"]').click();
  await mb.attendre(o.page, 1000);
  const sb = o.page.getByTestId('click-behavior-sidebar');
  await sb.getByText('Address', { exact: true }).click(); await o.page.waitForTimeout(600);
  await sb.getByText(/destination personnalisée/).first().click(); await o.page.waitForTimeout(600);
  await sb.getByText('URL', { exact: true }).click(); await o.page.waitForTimeout(800);
  const champ = o.page.getByRole('dialog').getByRole('textbox').first();
  await champ.fill('https://www.google.com/maps/search/?api=1&query={{address}},{{city}},{{state}},{{zip}}');
  await o.page.getByRole('dialog').getByRole('textbox').nth(1).click().catch(() => {});
  await o.page.waitForTimeout(500);
  const h = await o.page.getByTestId('dashboard-header').boundingBox();
  if (process.argv[2]) await o.page.screenshot({ path: SC + 'probe.png' });
  else { await mb.capturer(o.page, { x: 0, y: (await o.page.getByTestId('edit-dashboard-parameters-widget-container').boundingBox()).y - 14, width: 1323, height: 586 }, LOC); console.log(mb.comparer(LOC)); }
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
