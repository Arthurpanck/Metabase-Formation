const { mb } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/ltv-with-metabase/ltv-table.webp';
const L = [['January',15000,60,0,250,null],['February',17500,75,0.11,233.33,2121.21],['March',25000,95,0.13,263.16,2024.29],['April',28000,120,0.08,233.33,2916.67],
 ['May',33000,135,0.07,244.44,3492.06],['June',35500,160,0.07,221.88,3169.64],['July',40000,185,0.08,216.22,2702.7],['August',42000,220,0.07,190.91,2727.27],
 ['September',45000,245,0.06,183.67,3061.22],['October',52000,290,0.06,179.31,2988.51],['November',61000,330,0.05,184.85,3696.97],['December',70000,400,0.04,175,4375]];
const SQL = L.map((r, i) => `SELECT ${i + 1} AS n, '${r[0]}' AS "Month", ${r[1]} AS "Total Revenue", ${r[2]} AS "Subscriptions Total", ${r[3]} AS "Churn Rate", ${r[4]} AS "ARPC", ${r[5] === null ? 'NULL' : r[5]} AS "LTV"`).join('\nUNION ALL ');
(async () => {
  const card = await mb.api('POST', '/card', { name: 'LTV client', display: 'table', collection_id: null,
    visualization_settings: { 'table.columns': ['Month','Total Revenue','Subscriptions Total','Churn Rate','ARPC','LTV'].map(n => ({ name: n, enabled: true })).concat([{ name: 'n', enabled: false }]),
      column_settings: { '["name","Total Revenue"]': { number_separators: '.' } } },
    dataset_query: { database: 1, type: 'native', native: { query: `SELECT * FROM (${SQL}) ORDER BY n`, 'template-tags': {} } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 760, hauteur: 900 });
  try {
    await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 2000);
    const h = await page.getByTestId('qb-header').boundingBox();
    const f = await page.getByTestId('view-footer').boundingBox();
    await mb.capturer(page, { x: 0, y: h.y, width: 760, height: Math.min(f.y - h.y, 680) }, LOC, { largeurMax: 1460 });
    console.log(mb.comparer(LOC));
  } finally { await fermer(); await mb.api('PUT', `/card/${card.id}`, { archived: true }); }
})().catch(e => { console.error(e); process.exit(1); });
