// Modèle issu d'un CSV importé (Ventes Magasins, carte 45 sur 3003) : survol de l'icône d'import, infobulle.
const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/append-data.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 700 });
  page.setDefaultTimeout(60000);
  await page.goto(mb.url('/model/45')); await mb.attendre(page, 2500);
  const btn = page.getByRole('button', { name: /mporter|Uploader|éléverser/i }).or(page.locator('[data-testid="qb-header-action-panel"] .Icon-upload, [data-testid="qb-header-action-panel"] svg[class*=upload]').locator('xpath=ancestor::button[1]')).first();
  await btn.hover(); await page.waitForTimeout(1200);
  const tip = await page.getByRole('tooltip').first().boundingBox();
  const b = await btn.boundingBox(); console.log(b, tip);
  const x0 = 1440 - 794, y0 = 0;
  await mb.capturer(page, { x: x0, y: y0, width: 794, height: Math.max(119, b.y + b.height + 14) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
