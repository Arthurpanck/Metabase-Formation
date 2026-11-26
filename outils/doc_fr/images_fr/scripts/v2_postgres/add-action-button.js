const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/action-dashboard/add-action-button.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/dashboard/3')); await mb.attendre(page, 2500);
  await page.getByLabel('Modifier le tableau de bord').click(); await mb.attendre(page, 1500);
  const lab = await page.evaluate(() => [...document.querySelectorAll('header [aria-label], [data-testid="edit-bar"] [aria-label], button[aria-label]')].map(e => e.getAttribute('aria-label') + '@' + Math.round(e.getBoundingClientRect().x) + ',' + Math.round(e.getBoundingClientRect().y)).join(' | '));
  console.log(lab);
  const b = page.getByLabel('Ajouter une action').first();
  await b.hover(); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/images_fr/v2p_aab.png' });
  const bb = await b.boundingBox();
  const tt = await page.getByRole('tooltip').boundingBox(); const sv = await page.getByRole('button', { name: 'Sauvegarder' }).boundingBox(); const droite = Math.max(bb.x + bb.width, tt.x + tt.width, sv.x + sv.width) + 14;
  const clip = { x: droite - 560, y: 0, width: 560, height: bb.y + bb.height + 26 };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
