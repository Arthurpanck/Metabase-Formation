const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/detail-view.png';
(async () => {
  const card = await carte('Avis', 'table', { 'source-table': 4 });
  const { page, fermer } = await mb.ouvrir({ largeur: 1253, hauteur: 640 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1500);
  await page.getByTestId('detail-shortcut').nth(1).dispatchEvent('click'); await mb.attendre(page, 1000);
  await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.mouse.move(300, 400); await page.waitForTimeout(800);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
