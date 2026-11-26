const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/freeze-columns.png';
(async () => {
  const card = await carte('Comptes', 'table', { 'source-table': 6 });
  const { page, fermer } = await reglages(card.id, 'Affichage', { largeur: 1500, hauteur: 860, sansEntete: true });
  const side = page.getByTestId('chartsettings-sidebar');
  const lb = await side.getByText('Figer les colonnes', { exact: true }).boundingBox();
  const sb = await side.boundingBox();
  await page.mouse.click(sb.x + sb.width - 40, lb.y + lb.height / 2); await page.waitForTimeout(800);
  const inp = side.locator('input[type=text], input[inputmode], input[type=number]').filter({ visible: true }).first();
  await inp.fill('2'); await inp.press('Tab'); await page.waitForTimeout(800);
  await inp.focus(); await page.waitForTimeout(300);
  await page.getByTestId('table-scroll-container').evaluate(e => { e.scrollLeft = 300; }); await page.waitForTimeout(800);
  await mb.capturer(page, await zoneReglages(page, 1485, 791), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
