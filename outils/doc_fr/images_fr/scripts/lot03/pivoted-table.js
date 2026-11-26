const { mb } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/pivoted-table.png';
(async () => {
  const id = +require('fs').readFileSync(__dirname + '/.pivot_id', 'utf8');
  const c = await mb.api('GET', `/card/${id}`);
  await mb.api('PUT', `/card/${id}`, { visualization_settings: Object.assign(c.visualization_settings, { 'pivot_table.column_widths': { leftHeaderWidths: [120, 90], totalLeftHeaderWidths: 210, valueHeaderWidths: { 0: 120, 1: 75, 2: 120, 3: 75, 4: 120, 5: 75 } } }) });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 800 });
  await page.goto(mb.url(`/question/${id}`)); await mb.attendre(page, 1200);
  const t = await page.getByTestId('pivot-table').boundingBox();
  console.log(t);
  await mb.capturer(page, { x: t.x, y: t.y, width: Math.min(t.width, 838), height: 367 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
