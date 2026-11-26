const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/create-index.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 860 });
  await page.goto(mb.url('/data-studio/transforms/1')); await mb.attendre(page, 1500);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);
  await page.getByText('Index', { exact: true }).click(); await mb.attendre(page, 1500);
  console.log(page.url());
  await page.screenshot({ path: '/tmp/images_fr/v2p_ci0.png' });
  await page.getByRole('button', { name: 'Créer un index' }).first().click(); await mb.attendre(page, 1000);
  const dlg = page.getByRole('dialog');
  await dlg.locator('input').first().fill('ID produit');
  await dlg.getByRole('switch').click({ force: true });
  await dlg.getByPlaceholder('Sélectionner des colonnes').click(); await page.waitForTimeout(700);
  await page.getByRole('option', { name: /^ID$/ }).first().click(); await page.waitForTimeout(700);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400); await dlg.locator('input').first().focus(); await dlg.locator('input').first().blur(); await page.waitForTimeout(700);
  await page.screenshot({ path: '/tmp/images_fr/v2p_ci1.png' });
  const b = await dlg.locator('section, .mb-mantine-Modal-content').first().boundingBox().catch(() => null) || await dlg.boundingBox();
  console.log(b);
  const clip = { x: b.x - 92, y: 0, width: b.width + 184, height: b.y + b.height + 70 };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  if (process.argv[2] === 'creer') { await dlg.getByRole('button', { name: 'Créer un index' }).click(); await mb.attendre(page, 2000); }

  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
