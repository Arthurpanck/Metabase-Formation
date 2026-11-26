const mb = require('../../mb.js');
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: +process.argv[3] || 1440, hauteur: +process.argv[4] || 900 });
  await page.goto(mb.url(process.argv[2]));
  await mb.attendre(page, 2500);
  await page.screenshot({ path: SC + 'probe.png' });
  console.log(page.url());
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
