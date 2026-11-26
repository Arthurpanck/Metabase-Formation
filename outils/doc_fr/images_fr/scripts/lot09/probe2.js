const mb = require('../../mb.js');
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url('/'));
  await mb.attendre(page, 2000);
  await page.getByRole('button', { name: /Nouveau/ }).click(); await page.waitForTimeout(500); await page.getByText('Exploration IA').click(); console.log(page.url());
  await mb.attendre(page, 1500);
  await page.screenshot({ path: SC + 'probe.png' });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
