// node _gauge.js <cas>
const { mb, carte } = require('./_c.js');
const P = 'docs/latest/questions/images/';
const seg = (min, max, color, label = '') => ({ min, max, color, label });
const CAS = {
  'gauge': { nom: 'NPS produit', sql: 'SELECT 56 AS "NPS"', tdb: true, segs: [seg(-100, 0, '#E18F8B', 'À améliorer'), seg(0, 30, '#F7E5A0', 'Bien'), seg(30, 70, '#96BD5E', 'Très bien'), seg(70, 100, '#749542', 'Excellent')] },
  'gauge-labeled': { nom: 'Note moyenne', sql: 'SELECT 3.36 AS "Note"', onglet: 'Plages', annot: true, segs: [seg(0, 2, '#EEC4C4', 'Médiocre'), seg(2, 3.5, '#C4B4DA', 'Satisfaisant'), seg(3.5, 4.5, '#F0CBA6', 'Bien'), seg(4.5, 5, '#7FC4C3', 'Excellent')] },
  'gauge-format': { nom: 'Chiffre d’affaires', sql: 'SELECT 11360 AS "Revenue"', onglet: 'Mise en forme', cs: { '["name","Revenue"]': { number_style: 'currency', currency: 'USD', number_separators: ',.', decimals: 2, scale: 0.001, prefix: 'US', suffix: 'K' } },
    segs: [seg(0, 1000, '#CFE8E7'), seg(1000, 3000, '#A6D7D6'), seg(3000, 6000, '#7FC4C3'), seg(6000, 10000, '#8460AB'), seg(10000, 15000, '#A68AC1'), seg(15000, 21000, '#C6B6D9', 'Plage cible')] },
};
(async () => {
  const k = process.argv[2], c = CAS[k], LOC = P + k + '.png';
  const vs = { 'gauge.segments': c.segs }; if (c.cs) vs.column_settings = c.cs;
  const card = await carte(c.nom, 'gauge', c.sql, vs, 'native');
  let page, fermer;
  if (c.tdb) {
    const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord NPS', collection_id: 6 });
    await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [{ id: -1, card_id: card.id, row: 0, col: 0, size_x: 12, size_y: 7, parameter_mappings: [], visualization_settings: {} }] });
    ({ page, fermer } = await mb.ouvrir({ largeur: 1600, hauteur: 900 }));
    await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 2000);
    await page.mouse.move(1590, 890);
    await mb.capturer(page, page.getByTestId('dashcard').first(), LOC);
  } else {
    ({ page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 1150 }));
    await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 2000);
    await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 1000);
    await page.getByRole('tab', { name: c.onglet }).or(page.getByRole('radio', { name: c.onglet })).or(page.getByText(c.onglet, { exact: true })).first().click();
    await page.waitForTimeout(800); await page.mouse.move(1195, 1145);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    const top = await page.getByTestId('qb-header').boundingBox();
    const foot = await page.getByTestId('view-footer').boundingBox();
    const y = top.y + top.height;
    await mb.capturer(page, { x: 0, y, width: 1200, height: foot.y - y - 50 }, LOC);
  }
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
