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
    const H = c.annot ? 640 : 1150; ({ page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: H }));
    await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 2000);
    await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 1000);
    await page.getByRole('tab', { name: c.onglet }).or(page.getByRole('radio', { name: c.onglet })).or(page.getByText(c.onglet, { exact: true })).first().click();
    await page.waitForTimeout(800); await page.mouse.move(1195, H - 5);
    if (c.annot) {
      const row = await page.getByRole('textbox').filter({ hasText: '' }).nth(0).boundingBox().catch(() => null);
      const lib = await page.locator('input[value="Médiocre"]').first().boundingBox();
      const val = await page.getByText('3.36', { exact: true }).last().boundingBox();
      const deux = await page.locator('svg text').filter({ hasText: /^2$/ }).last().boundingBox();
      await page.evaluate(({ lib, val, deux }) => {
        const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
        Object.assign(svg.style, { position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '99999' });
        const mk = (t, at) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); svg.appendChild(e); };
        const C = '#509EE3';
        const ln = (x1, y1, x2, y2) => { mk('line', { x1, y1, x2, y2, stroke: C, 'stroke-width': 1.5 }); const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
          mk('polyline', { points: `${x2 - L * Math.cos(a - 0.45)},${y2 - L * Math.sin(a - 0.45)} ${x2},${y2} ${x2 - L * Math.cos(a + 0.45)},${y2 - L * Math.sin(a + 0.45)}`, fill: 'none', stroke: C, 'stroke-width': 1.5 }); };
        const tx = (t, x, y) => { const d = document.createElement('div'); d.textContent = t; Object.assign(d.style, { position: 'fixed', left: x + 'px', top: y + 'px', color: C, font: '15px Lato, sans-serif', zIndex: '99999', background: 'white', padding: '0 4px' }); document.body.appendChild(d); };
        document.body.appendChild(svg); const mx = deux.x - 150, my = deux.y + 45;
        ln(mx - 6, my + 12, lib.x + lib.width + 200, lib.y + lib.height / 2);
        ln(mx + 48, my + 4, deux.x - 6, deux.y + deux.height / 2);
        tx('Plage', mx - 5, my - 2);
        tx('Résultat de la requête', val.x + val.width + 10, val.y - 50);
        ln(val.x + val.width + 60, val.y - 54, val.x + val.width + 90, val.y - 95);
        ln(val.x + val.width + 30, val.y - 28, val.x + val.width + 4, val.y - 4);
      }, { lib, val, deux });
    }
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    const top = await page.getByTestId('qb-header').boundingBox();
    const foot = await page.getByTestId('view-footer').boundingBox();
    const y = top.y + top.height;
    await mb.capturer(page, { x: 0, y, width: 1200, height: foot.y - y - (c.annot ? 10 : 50) }, LOC);
  }
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
