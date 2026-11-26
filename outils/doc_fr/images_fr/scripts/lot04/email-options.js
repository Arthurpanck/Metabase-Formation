const { mb, LOT, siteWeb } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/email-options.png';
(async () => {
  const { d, tab3 } = await siteWeb();
  const { page, fermer } = await mb.ouvrir({ largeur: 1461, hauteur: 1010 });
  await page.goto(mb.url(`/dashboard/${d.id}?tab=${tab3}`));
  await mb.attendre(page, 1500);
  await page.getByTestId('dashboard-subscriptions-button').click();
  await mb.attendre(page, 1000);
  if (process.argv[2]) console.log(await page.locator('aside, [data-testid=sidebar-right]').last().innerText().catch(() => ''));
  await page.getByText('Envoyez par e-mail', { exact: true }).first().click().catch(e => console.log('pas E-mail'));
  await mb.attendre(page, 1000);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1461, height: 1010 - h.y }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
