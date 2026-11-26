// Tableau de bord d'exemple E-commerce Insights (collection Examples, contenu d'exemple livré en anglais)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/example-dashboard.webp';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1400 });
  await page.goto(mb.url('/dashboard/1'));
  await mb.attendre(page, 3000);
  const tab = await page.getByRole('tab', { name: 'Overview' }).boundingBox();
  const carte = await page.getByTestId('dashcard').filter({ hasText: 'Revenue by product category' }).first().boundingBox();
  const x = tab.x - 16, y = tab.y - 8;
  await mb.capturer(page, { x, y, width: carte.x + carte.width + 8 - x, height: carte.y + carte.height + 8 - y }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
