// same-page : segments proposés comme filtres (table Products, bouton Filtrer)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/same-page/segments.png';
(async () => {
  const defs = [
    ['Marge élevée', ['>', ['field', 44, null], 75]],
    ['Les mieux notés', ['>=', ['field', 16, null], 4.5]],
    ['Nouveaux produits', ['time-interval', ['field', 63, null], -30, 'day']],
  ];
  const segs = [];
  for (const [name, f] of defs) segs.push(await mb.api('POST', '/segment', { name, table_id: 3, description: 'Segment de démonstration (lot08)',
    definition: { database: 1, type: 'query', query: { 'source-table': 3, filter: f } } }));
  try {
    const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 3 } }, display: 'table', visualization_settings: {} };
    const { page, fermer } = await mb.ouvrir({ largeur: 1492, hauteur: 761 });
    await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2000);
    await page.getByText('Filtre', { exact: true }).first().click(); await page.waitForTimeout(1000);
    await page.getByText('Les mieux notés').hover(); await page.waitForTimeout(400);
    await mb.capturer(page, null, LOC);
    console.log(mb.comparer(LOC)); await fermer();
  } finally {
    for (const s of segs) await mb.api('PUT', `/segment/${s.id}`, { archived: true, revision_message: 'capture terminée' });
  }
})().catch(e => { console.error(e); process.exit(1); });
