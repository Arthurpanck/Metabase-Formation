const { mb, P, carte, notebook } = require('./commun.js');
const LOC = P + 'cumulative-no-datetime-order.png';
(async () => {
  const c = await carte('Nombre cumulé par catégorie et source, tri inversé', { 'source-table': 2, filter: ['=', ['field', 30, { 'source-field': 11 }], 'Affiliate', 'Google', 'Organic'],
    aggregation: [['count'], ['aggregation-options', ['cum-count'], { name: 'Nombre cumulé', 'display-name': 'Nombre cumulé' }]],
    breakout: [['field', 18, { 'source-field': 14 }], ['field', 30, { 'source-field': 11 }]], 'order-by': [['desc', ['field', 30, { 'source-field': 11 }]]] });
  const { page, fermer } = await notebook(c.id, { largeur: 960, hauteur: 1500 });
  const st = page.locator('[data-testid^="step-sort"]').first();
  await st.hover(); await st.getByTestId('step-preview-button').click();
  await mb.attendre(page, 1500); await page.mouse.move(5, 1490);
  const V = '#88BF4D', B = '#509EE3', M = '#7172AD';
  await require('./commun.js').annoter(page, [
    { rows: [0, 0], cols: [0, 2], couleur: V }, { rows: [4, 4], cols: [0, 2], couleur: V },
    { rows: [8, 8], cols: [0, 2], cible: [8, 3], couleur: V, fleche: false },
    { rows: [1, 1], cols: [0, 2], couleur: B }, { rows: [5, 5], cols: [0, 2], couleur: B },
    { rows: [9, 9], cols: [0, 2], cible: [9, 3], couleur: B, fleche: false }], '[data-testid^="step-sort"]');
  await page.waitForTimeout(300);
  const h = await page.getByText('Résumer', { exact: true }).filter({ visible: true }).first().boundingBox();
  const b = await require('./commun.js').etape(page, 'step-sort');
  await mb.capturer(page, { x: h.x - 12, y: h.y - 12, width: 960 - (h.x - 12) - 4, height: b.y + b.height + 12 - (h.y - 12) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
