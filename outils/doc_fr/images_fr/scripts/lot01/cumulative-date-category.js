const { mb, P, carte, notebook } = require('./commun.js');
const LOC = P + 'cumulative-date-category.png';
(async () => {
  const c = await carte('Nombre cumulé par catégorie, source et mois', { 'source-table': 2, filter: ['and', ['=', ['field', 30, { 'source-field': 11 }], 'Affiliate', 'Organic'], ['between', ['field', 13, null], '2026-07-01', '2026-09-30']],
    aggregation: [['count'], ['aggregation-options', ['cum-count'], { name: 'Nombre cumulé', 'display-name': 'Nombre cumulé' }]],
    breakout: [['field', 18, { 'source-field': 14 }], ['field', 30, { 'source-field': 11 }], ['field', 13, { 'temporal-unit': 'month' }]] });
  const { page, fermer } = await notebook(c.id, { largeur: 860, hauteur: 1500 });
  const st = page.locator('[data-testid^="step-summarize"]').first();
  await st.hover(); await st.getByTestId('step-preview-button').click();
  await mb.attendre(page, 1500); await page.mouse.move(5, 1490);
  const V = '#88BF4D', B = '#509EE3', M = '#7172AD';
  await require('./commun.js').annoter(page, [
    { rows: [0, 2], cols: [0, 3], cible: [2, 4], couleur: V },
    { rows: [3, 5], cols: [0, 3], cible: [5, 4], couleur: B },
    { rows: [6, 8], cols: [0, 3], cible: [8, 4], couleur: M }], '[data-testid^="step-summarize"]');
  await page.waitForTimeout(300);
  const h = await page.getByText('Résumer', { exact: true }).filter({ visible: true }).first().boundingBox();
  const b = await require('./commun.js').etape(page, 'step-summarize');
  await mb.capturer(page, { x: h.x - 12, y: h.y - 12, width: 860 - (h.x - 12) - 4, height: b.y + b.height + 12 - (h.y - 12) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
