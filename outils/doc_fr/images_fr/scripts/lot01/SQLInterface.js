const { mb, P, sql } = require('./commun.js');
const LOC = P + 'SQLInterface.png';
(async () => {
  const { page, fermer } = await sql('SELECT\n  sum(subtotal),\n  created_at\nFROM\n  orders\nGROUP BY\n  created_at;', {}, { largeur: 925, hauteur: 800 });
  await page.mouse.move(5, 795);
  const e = await page.getByTestId('native-query-editor-container').boundingBox();
  await mb.capturer(page, { x: e.x, y: e.y, width: 920, height: 497 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
