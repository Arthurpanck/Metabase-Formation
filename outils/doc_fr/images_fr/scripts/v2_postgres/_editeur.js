// usage: node _editeur.js dropdown|appearance
const mb = require('../../mb.js');
const mode = process.argv[2];
const LOC = 'docs/latest/data-modeling/models/actions/images/' + mode + '.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url('/model/49/detail/actions/10')); await mb.attendre(page, 2500);
  const dlg = page.getByRole('dialog').last();
  const carte = dlg.getByText('Plan', { exact: true }).first().locator('xpath=ancestor::*[.//*[contains(@aria-label,"list") or contains(@aria-label,"liste")]][1]');
  if (mode === 'dropdown') {
    const lab = await page.evaluate(() => [...document.querySelectorAll('[role=dialog] [aria-label]')].map(e => e.getAttribute('aria-label')).join(' | '));
    console.log(lab);
    await dlg.locator('[aria-label*="list"], [aria-label*="liste"], [aria-label*="option"]').first().click(); await page.waitForTimeout(1000);
    const b = await page.getByRole('dialog').first().boundingBox();
    await mb.capturer(page, b, LOC);
  } else {
    const inp = dlg.locator('input[placeholder], input').filter({ hasNot: page.locator('[type=radio]') });
    await page.screenshot({ path: '/tmp/images_fr/v2p_ed1.png', scale: 'css' });
    const plan = dlg.getByText('Plan', { exact: true }).nth(1);
    const pb = await plan.boundingBox();
    await page.mouse.click(pb.x + 200, pb.y + 34); await page.waitForTimeout(800);
    await page.getByRole('option', { name: 'Premium' }).hover(); await page.waitForTimeout(500);
    const t = await dlg.getByText('Paramètres d’action').boundingBox();
    const md = await page.getByRole('dialog').first().boundingBox(); const clip = { x: md.x + md.width - 842, y: md.y, width: 842, height: 525 };
    await mb.capturer(page, clip, LOC);
  }
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
