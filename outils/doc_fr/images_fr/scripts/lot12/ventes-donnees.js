// crée la question SQL « Données de ventes » (série synthétique quotidienne) ; affiche son id
const { mb, COLL } = require('./commun.js');
const SQL = `WITH RECURSIVE d(n) AS (SELECT 0 UNION ALL SELECT n + 1 FROM d WHERE n < 91),
b AS (SELECT n, date('2025-09-01', '+' || n || ' days') AS jour, ((n * 37 + 11) % 23 - 11) AS bruit, sin(2 * pi() * n / 7) AS saison FROM d)
SELECT jour AS "Date",
  ROUND(18000 + 290 * n + 9000 * saison + 650 * bruit) AS "Ventes",
  ROUND(72000 - 330 * n + 11000 * sin(2 * pi() * n / 7 + 1) + 600 * bruit) AS "Ventes en baisse",
  ROUND(73000 + 11000 * sin(2 * pi() * n / 6.5 + 2) + 900 * bruit) AS "Ventes stables",
  ROUND((18000 + 290 * n + 9000 * saison + 650 * bruit) / (37 - 0.135 * n)) AS "Unités",
  AVG(ROUND(18000 + 290 * n + 9000 * saison + 650 * bruit)) OVER (ORDER BY n ROWS 9 PRECEDING) AS "Moyenne mobile",
  ROUND((18000 + 290 * n + 9000 * saison + 650 * bruit) / ROUND((18000 + 290 * n + 9000 * saison + 650 * bruit) / (37 - 0.135 * n)), 2) AS "Prix unitaire"
FROM b ORDER BY n`;
(async () => {
  const c = await mb.api('POST', '/card', { name: 'Données de ventes', display: 'table', collection_id: COLL, visualization_settings: {},
    dataset_query: { database: 1, type: 'native', native: { query: SQL, 'template-tags': {} } } });
  console.log(c.id);
})().catch(e => { console.error(e); process.exit(1); });
