const mb = require('../../mb.js');
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 800, echelle: 1 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url('/collection/15')); await mb.attendre(page, 2500);
  const up = page.getByRole('button', { name: /mporter|éléverser|Upload/i });
  console.log(await up.count(), await up.evaluateAll(es => es.map(e => e.getAttribute('aria-label'))));
  await page.getByText('Ajoutez vos données').click(); await page.waitForTimeout(2500);
  await page.screenshot({ path: S + 'ajout.png' });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
