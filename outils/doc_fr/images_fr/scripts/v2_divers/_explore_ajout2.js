const mb = require('../../mb.js');
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 800, echelle: 1 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url('/collection/15')); await mb.attendre(page, 2500);
  await page.mouse.move(1208, 100); await page.waitForTimeout(1200);
  await page.screenshot({ path: S + 'tip.png', clip: { x: 900, y: 50, width: 540, height: 150 } });
  await page.getByText('Ajoutez vos données').click(); await page.waitForTimeout(2000);
  await page.getByText('CSV', { exact: true }).click(); await page.waitForTimeout(2000);
  await page.screenshot({ path: S + 'ajoutcsv.png' });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
