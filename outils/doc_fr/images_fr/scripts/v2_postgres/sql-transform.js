const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/sql-transform.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1480, hauteur: 780 });
  await page.goto(mb.url('/data-studio/transforms/6')); await mb.attendre(page, 1500);
  await page.mouse.click(273, 36); await page.waitForTimeout(600);
  await page.getByText('Modifier la définition').click(); await mb.attendre(page, 1500);
  await page.locator('.cm-content').click(); await page.keyboard.press('Control+Enter');
  await mb.attendre(page, 2500);
  // référence des données (icône livre) puis table accounts
  const ed = page.locator('.cm-content').boundingBox();
  await page.getByLabel('En savoir plus sur vos données').click();
  await mb.attendre(page, 1200);
  await page.screenshot({ path: '/tmp/images_fr/v2p_sql0.png' });
  await page.screenshot({ path: '/tmp/images_fr/v2p_sql0.png' }); await page.getByText(/^accounts$/).first().click(); await mb.attendre(page, 1200);
  await page.screenshot({ path: '/tmp/images_fr/v2p_sql1.png' });
  const h = await page.getByText('Activité des comptes – enrichie').last().boundingBox();
  const clip = { x: h.x - 30, y: h.y - 22, width: 1480 - 22 - (h.x - 30), height: 0 };
  clip.height = 760 - clip.y;
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
