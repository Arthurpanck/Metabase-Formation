const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/models/actions/images/update-record.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 600 });
  await page.goto(mb.url('/model/49')); await mb.attendre(page, 3000);
  await page.getByTestId('detail-shortcut').nth(1).click({ force: true }).catch(async () => { await page.getByRole('gridcell', { name: '2', exact: true }).first().click(); });
  await mb.attendre(page, 2000);
  await page.screenshot({ path: '/tmp/images_fr/v2p_ur0.png', scale: 'css' });
  await page.getByLabel('Actions').last().click(); await page.waitForTimeout(800);
  await page.getByRole('menuitem').first().hover(); await page.waitForTimeout(400);
  const d = await page.getByRole('dialog').first().boundingBox();
  const clip = { x: d.x - 110, y: Math.max(0, d.y - 70), width: d.width + 220, height: 0 }; clip.height = Math.min(600, d.y + d.height + 70) - clip.y;
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
