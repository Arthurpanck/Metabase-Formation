const { mb, P, carte, notebook, union, pad } = require('./commun.js');
const LOC = P + 'preview-table.png';
(async () => {
  const c = await carte('Commandes du jour par catégorie', { 'source-table': 2,
    filter: ['time-interval', ['field', 13, null], 'current', 'day'], aggregation: [['count']],
    breakout: [['field', 18, { 'source-field': 14 }]], 'order-by': [['desc', ['aggregation', 0]]] }, 'bar');
  const { page, fermer } = await notebook(c.id, { largeur: 1240 });
  const st = page.locator('[data-testid^="step-summarize"]').first();
  await st.hover(); await st.getByTestId('step-preview-button').click();
  await mb.attendre(page, 1500);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const so = await page.locator('[data-testid^="step-sort"]').first();
  const sb = await so.boundingBox(); const ab = await so.getByTestId('action-buttons').boundingBox().catch(() => null);
  const basY = ab ? ab.y - 8 : sb.y + sb.height;
  await mb.capturer(page, { x: haut.x - 16, y: haut.y - 16, width: 1240 - (haut.x - 16) - 2, height: basY + 16 - (haut.y - 16) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
