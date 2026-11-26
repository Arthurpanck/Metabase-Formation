// Question non enregistrée « note IMDB moyenne par année de sortie, 50 dernières années » (table movies = 27).
const Q = (vs = {}) => ({ dataset_query: { database: 3, type: 'query', query: { 'source-table': 27,
  filter: ['time-interval', ['field', 266, null], -50, 'year'], aggregation: [['avg', ['field', 290, null]]],
  breakout: [['field', 266, { 'temporal-unit': 'year' }]] } }, display: 'line', visualization_settings: vs });
const hash = q => Buffer.from(JSON.stringify(q)).toString('base64');
async function sansBarre(page) {
  const nav = page.getByTestId('main-navbar-root');
  if (await nav.isVisible().catch(() => false)) { await page.getByTestId('sidebar-toggle').click().catch(() => {}); await page.waitForTimeout(800); }
}
module.exports = { Q, hash, sansBarre };
