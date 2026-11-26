const { mb, P, sql, union, pad } = require('./commun.js');
const LOC = P + 'snippet-button.png';
(async () => {
  const { page, fermer } = await sql('SELECT\n  *\nFROM\n  orders', {}, { largeur: 1010, hauteur: 600, executer: false });
  const btn = page.locator('[data-testid="native-query-editor-action-buttons"] .Icon-snippet').first();
  await btn.hover(); await page.waitForTimeout(900);
  const bar = await page.getByTestId('native-query-editor-action-buttons').boundingBox();
  const tip = await page.getByRole('tooltip').boundingBox();
  const b = await btn.boundingBox();
  const cx = b.x + b.width / 2;
  await mb.capturer(page, { x: cx - 231 * 0.35 - 60, y: tip.y - 3, width: 462, height: 112 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
