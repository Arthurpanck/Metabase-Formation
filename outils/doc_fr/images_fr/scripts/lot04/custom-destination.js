const { mb, LOT, editionEvenements } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/custom-destination.png';
(async () => {
  const { page, fermer } = await editionEvenements({ nomCarte: 'Types d’événements', largeur: 1182, hauteur: 800, x: 24, y: 6 });
  const dc = page.getByTestId('dashcard').first();
  await dc.hover();
  await page.waitForTimeout(500);
  await page.getByLabel('Comportement au clic').first().click();
  await page.waitForTimeout(1000);
  if ('custom-destination' === 'custom-destination') { await page.getByText('Aller vers une destination personnalisée').click(); await page.waitForTimeout(800); }
  const f = await page.getByTestId('edit-dashboard-parameters-widget-container').boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 4, width: 1182, height: 432 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
