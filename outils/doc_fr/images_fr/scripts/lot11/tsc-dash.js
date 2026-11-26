// time-series-comparisons : period-comparison-dashboard — tendance + tableau d'écarts à gauche, barres d'une année sur l'autre à droite
const mb = require('../../mb.js'); const ids = require('./tsc-ids.json');
const LOC = 'cdn.metabase.com/learn/images/time-series-comparisons/period-comparison-dashboard.png';
(async () => {
  let d = (await mb.api('GET', '/collection/5/items?models=dashboard')).data.find(x => x.name === 'Comparaison de périodes');
  if (!d) {
    d = await mb.api('POST', '/dashboard', { name: 'Comparaison de périodes', collection_id: 5 });
    await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [
      { id: -1, card_id: ids.trendB, row: 0, col: 0, size_x: 9, size_y: 4, parameter_mappings: [], visualization_settings: {} },
      { id: -2, card_id: ids.chg, row: 4, col: 0, size_x: 9, size_y: 5, parameter_mappings: [], visualization_settings: {} },
      { id: -3, card_id: ids.yoy2, row: 0, col: 9, size_x: 15, size_y: 9, parameter_mappings: [], visualization_settings: {} } ] });
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 3000); await page.mouse.move(2, 890);
  const cards = page.getByTestId('dashcard');
  const bx = []; for (let i = 0; i < await cards.count(); i++) bx.push(await cards.nth(i).boundingBox());
  const x0 = Math.min(...bx.map(b => b.x)), y0 = Math.min(...bx.map(b => b.y)), x1 = Math.max(...bx.map(b => b.x + b.width)), y1 = Math.max(...bx.map(b => b.y + b.height));
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await mb.capturer(page, { x: x0 - 6, y: y0 - 6, width: x1 - x0 + 12, height: y1 - y0 + 12 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
