const { mb, P, COL, sql } = require('./commun.js');
const LOC = P + 'search-dropdown.png';
(async () => {
  for (const id of [367, 368]) await mb.api('PUT', `/card/${id}`, { archived: true }).catch(() => {});
  const { page, fermer } = await sql('SELECT\n  *\nFROM\n  ', {}, { largeur: 1000, hauteur: 600, executer: false });
  const ed = page.locator('.cm-content').first(); await ed.click(); await page.keyboard.press('Control+End');
  await page.keyboard.type('{{#kiosq', { delay: 120 }); await page.waitForTimeout(900);
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  const l1 = await page.locator('.cm-line').first().boundingBox();
  await mb.capturer(page, { x: 0, y: l1.y - 8, width: 799, height: 149 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
