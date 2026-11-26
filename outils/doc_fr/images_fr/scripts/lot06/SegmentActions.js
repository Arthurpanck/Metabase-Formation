const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/SegmentActions.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1250, hauteur: 800 });
  await page.goto(mb.url('/admin/datamodel/segments')); await mb.attendre(page, 1500);
  await page.getByText('Filtrer par table').click(); await page.waitForTimeout(700);
  await page.screenshot({ path: '/tmp/images_fr/lot06_as.png' });
  await page.locator('[data-position]').last().getByText('Orders', { exact: true }).click(); await mb.attendre(page, 1200);
  const g = await page.getByText('Grosses commandes').boundingBox();
  const bs = await page.locator('button').all(); let menuBtn;
  for (const b of bs) { const bb = await b.boundingBox().catch(() => null); if (bb && Math.abs(bb.y + bb.height / 2 - g.y - g.height / 2) < 15 && bb.x > 1000) menuBtn = b; }
  await menuBtn.click(); await page.waitForTimeout(700);
  const mb1 = await menuBtn.boundingBox(); const menu = await page.getByRole('menu').boundingBox().catch(() => page.locator('[data-position]').last().boundingBox());
  console.log(await page.getByRole('menu').innerText().catch(() => ''));
  await mb.capturer(page, { x: menu.x - 20, y: mb1.y - 15, width: Math.max(menu.width, mb1.x + mb1.width - menu.x) + 40, height: menu.y + menu.height + 20 - mb1.y + 15 }, LOC);
  console.log(mb.comparer(LOC)); await fermer(); return;
  const f = await page.getByText('Orders', { exact: true }).filter({ visible: true }).last().boundingBox();
  const btn = await page.getByText('Nouveau segment').boundingBox();
  const vide = await page.getByText('Grosses commandes').boundingBox();
  console.log(vide);
  const x0 = f.x - 24, y0 = btn.y - 16;
  await mb.capturer(page, { x: x0, y: y0, width: btn.x + btn.width + 25 - x0, height: (vide ? vide.y + vide.height + 30 : y0 + 260) - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
