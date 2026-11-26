// sélecteur de colonne de regroupement avec sous-menu de granularité / d'intervalles
const { mb, adhocNotebook } = require('./commun.js');
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
async function picker(nom, table, colonne, ouvrirSousMenu = true) {
  const LOC = `docs/latest/getting-started/images/${nom}.png`;
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 1000 });
  await page.goto(adhocNotebook({ 'source-table': table, aggregation: [['count']] }));
  await mb.attendre(page, 1200);
  await page.getByTestId('breakout-step').getByText(/Choisissez une colonne/).click();
  await mb.attendre(page, 800);
  const item = page.getByTestId('dimension-list-item').filter({ has: page.getByText(colonne, { exact: true }) }).last();
  const pop = page.locator('[data-position]').filter({ has: item }).last();
  await item.hover();
  await page.waitForTimeout(500);
  await page.screenshot({ path: S + nom + '1.png' });
  const p1 = await pop.boundingBox(); const ib = await item.boundingBox();
  if (ouvrirSousMenu) {
    await item.getByTestId('dimension-list-item-binning').click();
    await mb.attendre(page, 600);
    const boites = await page.locator('[data-position]').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }));
    const p2 = boites.filter(r => Math.abs(r.x - p1.x) > 5 && r.width > 50).pop();
    const x0 = p1.x - 6, y0 = ib.y - 145, x1 = p2.x + p2.width + 10;
    await mb.capturer(page, { x: x0, y: y0, width: x1 - x0, height: 329 }, LOC);
  } else {
    await page.mouse.move(p1.x + 60, ib.y + ib.height / 2);
    await page.waitForTimeout(400);
    await mb.capturer(page, { x: p1.x - 6, y: p1.y - 4, width: p1.width + 120, height: ib.y + 75 + ib.height - p1.y }, LOC);
  }
  console.log(mb.comparer(LOC));
  await fermer();
}
module.exports = { picker };
