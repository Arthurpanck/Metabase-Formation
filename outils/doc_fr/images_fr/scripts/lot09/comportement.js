// Mode édition, barre latérale Comportement au clic d'une carte. usage: node comportement.js <dash> <carte> <LOC|-> [etape]
const mb = require('../../mb.js'); const edition = require('./edition.js');
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
const [dash, nom, LOC, etape] = process.argv.slice(2);
(async () => {
  const o = await edition(dash, { largeur: 1200, hauteur: 680 });
  const carte = o.carte(nom);
  await carte.hover(); await o.page.waitForTimeout(400);
  await carte.locator('[aria-label="Comportement au clic"]').click();
  await mb.attendre(o.page, 1200);
  if (etape === 'colonne') { await o.page.getByTestId('click-behavior-sidebar').getByText('State', { exact: true }).click(); await o.page.waitForTimeout(800); }
  if (etape === 'types') { await o.page.getByTestId('click-behavior-sidebar').getByText(/Mettre à jour un filtre/).first().click(); await o.page.mouse.move(300, 660); await o.page.waitForTimeout(800); }
  const h = await o.page.getByTestId('dashboard-header').boundingBox();
  if (LOC === '-') await o.page.screenshot({ path: SC + 'probe.png' });
  else { await mb.capturer(o.page, { x: 0, y: h.y, width: 1200, height: 680 - h.y }, LOC); console.log(mb.comparer(LOC)); }
  await o.fermer();
})().catch(e => { console.error(e); process.exit(1); });
