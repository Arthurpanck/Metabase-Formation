const { mb, LOT } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/foreign-key-linked-filters.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1114, hauteur: 1000 });
  await page.goto(mb.url('/admin/datamodel/database/1/schema/1:PUBLIC/table/2/field/11'));
  await mb.attendre(page, 1500);
  const sel = page.getByRole('textbox').filter({ hasText: '' }).and(page.locator('input[value="Clé étrangère"]'));
  await sel.first().click();
  await page.waitForTimeout(800);
  const b = await sel.first().boundingBox();
  const lb = await page.getByRole('listbox').last().boundingBox();
  console.log(JSON.stringify(b), JSON.stringify(lb));
  const y0 = b.y - 200;
  await mb.capturer(page, { x: 0, y: y0, width: 1114, height: 498 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
