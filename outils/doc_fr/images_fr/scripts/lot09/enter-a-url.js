// Fenêtre « Saisir une URL… » : comportement au clic de la carte Nom du produit (Product Detail 42) vers une URL
const mb = require('../../mb.js'); const edition = require('./edition.js');
const LOC = 'cdn.metabase.com/learn/images/custom-destinations-choose-what-happens-when-people-click-on-charts-in-your-dashboard/enter-a-url.png';
(async () => {
  const o = await edition(42, { largeur: 1200, hauteur: 700 });
  const carte = o.carte('Nom du produit');
  await carte.hover(); await o.page.waitForTimeout(400);
  await carte.locator('[aria-label="Comportement au clic"]').click(); await mb.attendre(o.page, 1000);
  const sb = o.page.getByTestId('click-behavior-sidebar');
  await sb.getByText(/destination personnalisée/).first().click(); await o.page.waitForTimeout(600);
  await sb.getByText('URL', { exact: true }).click(); await o.page.waitForTimeout(800);
  const dlg = o.page.getByRole('dialog');
  await dlg.getByRole('textbox').first().fill('https://www.metabase.com/search.html?query={{Title}}');
  await o.page.waitForTimeout(500);
  const b = await dlg.boundingBox();
  await mb.capturer(o.page, { x: b.x - 120, y: b.y - 60, width: 885, height: 463 }, LOC);
  console.log(mb.comparer(LOC));
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
