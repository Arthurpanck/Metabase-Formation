// metabot-conversation-sidebar.png : barre latérale de chat Metabot ouverte (état vide) sur un graphique linéaire
// Nombre de commandes par mois et par catégorie de produit.
const mb = require('../../mb.js');
const LOC = 'docs/latest/ai/images/metabot-conversation-sidebar.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }], ['field', 18, { 'source-field': 14 }]] } },
    display: 'line', displayIsLocked: true, visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1490, hauteur: 930 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2500);
  await page.keyboard.press('Control+e'); await page.waitForTimeout(2500); await mb.attendre(page, 1500);
  const ed = page.locator('[data-testid="metabot-chat-input"] [contenteditable="true"]');
  if (process.argv[2] !== 'vide') { await ed.click(); await page.keyboard.type('Quelle catégorie progresse le plus ?'); }
  await page.mouse.move(1300, 400); await page.waitForTimeout(800);
  const hb = await page.getByTestId('app-bar').boundingBox();
  const h = await page.getByTestId('qb-header').boundingBox().catch(() => null);
  const y0 = h ? h.y + h.height : hb.y + hb.height;
  await mb.capturer(page, { x: 0, y: y0, width: 1490, height: 930 - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
