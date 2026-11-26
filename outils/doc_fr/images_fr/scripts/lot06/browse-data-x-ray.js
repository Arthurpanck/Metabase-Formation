const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/browse-data-x-ray.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1690, hauteur: 700 });
  await page.goto(mb.url('/browse/databases/1')); await mb.attendre(page, 1500);
  await page.evaluate(() => { for (const el of document.querySelectorAll('[data-testid="sidebar-collection-link-root"]')) {
    if (!['Nos analyses', 'Votre collection personnelle', 'Examples'].includes(el.innerText.trim())) (el.closest('li') || el).style.display = 'none'; } });
  const card = page.getByTestId('browse-card').first();
  await card.hover(); await page.waitForTimeout(300);
  await card.getByLabel('X-ray de cette table').hover(); await page.waitForTimeout(700);
  const bar = await page.getByTestId('app-bar').boundingBox();
  const last = await page.getByTestId('browse-card').last().boundingBox();
  await mb.capturer(page, { x: 0, y: bar.height, width: 1690, height: last.y + last.height + 20 - bar.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
