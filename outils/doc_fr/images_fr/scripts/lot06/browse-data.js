const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/browse-data.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/browse/models')); await mb.attendre(page, 1500);
  await page.evaluate(() => { for (const el of document.querySelectorAll('[data-testid="sidebar-collection-link-root"]')) {
    if (!['Nos analyses', 'Votre collection personnelle', 'Examples'].includes(el.innerText.trim())) (el.closest('li') || el).style.display = 'none'; } });
  await page.mouse.move(1290, 790); await page.waitForTimeout(300);
  const bar = await page.getByTestId('app-bar').boundingBox();
  await page.screenshot({ path: '/tmp/images_fr/lot06_bd.png' });
  const m = await page.getByTestId('main-navbar-root').getByText('Métriques').boundingBox();
  await mb.capturer(page, { x: 0, y: bar.height, width: 1144, height: m.y + m.height + 25 - bar.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
