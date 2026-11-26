const { mb, P, notebook } = require('./commun.js');
const ids = require('./offset-ids.json');
const LOC = P + 'diff-and-percentage.png';
(async () => {
  const { page, fermer } = await notebook(ids.diff, { largeur: 960, hauteur: 1100 });
  const st = page.locator('[data-testid^="step-expression"]').first();
  await st.hover(); await st.getByTestId('step-preview-button').click();
  await mb.attendre(page, 1500); await page.mouse.move(5, 1090);
  const h = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const ap = await page.getByText('Aperçu', { exact: true }).filter({ visible: true }).first();
  const tb = await ap.locator('xpath=..').boundingBox();
  const prev = await require('./commun.js').etape(page, 'step-expression');
  await page.screenshot({ path: '/tmp/images_fr/l01_dbg.png' });
  await mb.capturer(page, { x: h.x - 12, y: h.y - 12, width: 960 - (h.x - 12) - 4, height: prev.y + prev.height + 12 - (h.y - 12) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
