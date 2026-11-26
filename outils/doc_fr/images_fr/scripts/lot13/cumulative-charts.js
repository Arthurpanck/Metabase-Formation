// learn cumulative-charts : total cumulé des commandes par jour du trimestre (T2 2027, 2028, 2029 en cours),
// totaux quotidiens, et version à une seule série. Une seule mise en place, quatre images (argv[2] = laquelle).
const mb = require('../../mb.js');
const { carte, COLL } = require('./_commun.js');
const base = `with d as (select strftime('%Y', CREATED_AT) as annee,
  cast(julianday(date(CREATED_AT)) - julianday(strftime('%Y', CREATED_AT) || '-04-01') as integer) + 1 as jour,
  sum(TOTAL) as total from ORDERS
  where substr(CREATED_AT, 6, 2) in ('04', '05', '06') and CREATED_AT >= '2027-01-01' group by 1, 2)`;
const nat = q => ({ database: 1, type: 'native', native: { query: q } });
const couleurs = { 2027: '#88BF4D', 2028: '#7FB7EA', 2029: '#F08B37' };
const series = (annees) => Object.fromEntries(annees.map(a => [a, { color: couleurs[a], 'line.size': a === '2029' ? 'L' : 'S', 'line.marker_enabled': false }]));
const monnaie = col => ({ [JSON.stringify(['name', col])]: { number_style: 'currency', currency: 'USD', currency_style: 'symbol', decimals: 0 } });
const commun = { 'graph.x_axis.labels_enabled': false, 'graph.y_axis.labels_enabled': false, 'graph.x_axis.scale': 'linear',
  'graph.dimensions': ['jour', 'annee'], 'graph.series_order_dimension': null };
(async () => {
  const quoi = process.argv[2] || 'multi';
  const A = await carte('Total cumulé des commandes', { display: 'line', dataset_query: nat(base +
    ` select jour, annee, sum(total) over (partition by annee order by jour) as cumul from d order by jour, annee`),
    visualization_settings: { ...commun, 'graph.metrics': ['cumul'], 'graph.show_goal': true, 'graph.goal_value': 130000, 'graph.goal_label': ' ',
      series_settings: series(['2027', '2028', '2029']), column_settings: monnaie('cumul') } });
  const B = await carte('Totaux quotidiens des ventes', { display: 'line', dataset_query: nat(base +
    ` select jour, annee, total from d order by jour, annee`),
    visualization_settings: { ...commun, 'graph.metrics': ['total'], series_settings: series(['2027', '2028', '2029']), column_settings: monnaie('total') } });
  const C = await carte('Total cumulé des commandes (année en cours)', { display: 'line', dataset_query: nat(base +
    ` select jour, annee, sum(total) over (partition by annee order by jour) as cumul from d where annee = '2029'
      union all select 91, '2029', null order by 1`),
    visualization_settings: { ...commun, 'graph.metrics': ['cumul'], 'graph.show_goal': true, 'graph.goal_value': 130000, 'graph.goal_label': ' ',
      'card.title': 'Total cumulé des commandes', 'graph.line.missing': 'none',
      series_settings: series(['2029']), column_settings: monnaie('cumul') } });
  // tableau de bord : A | B, puis C
  const dashs = (await mb.api('GET', `/collection/${COLL}/items?models=dashboard`)).data;
  let d = dashs.find(x => x.name === 'Graphiques cumulatifs') || await mb.api('POST', '/dashboard', { name: 'Graphiques cumulatifs', collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [
    { id: -1, card_id: A.id, row: 0, col: 0, size_x: 12, size_y: 8, parameter_mappings: [], visualization_settings: {} },
    { id: -2, card_id: B.id, row: 0, col: 12, size_x: 12, size_y: 8, parameter_mappings: [], visualization_settings: {} },
    { id: -3, card_id: C.id, row: 8, col: 0, size_x: 12, size_y: 8, parameter_mappings: [], visualization_settings: {} } ] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1130, hauteur: 1100 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 2500);
  const cartes = page.getByTestId('dashcard');
  const bA = await cartes.nth(0).boundingBox(), bB = await cartes.nth(1).boundingBox(), bC = await cartes.nth(2).boundingBox();
  const LOCS = { multi: 'cdn.metabase.com/learn/images/data-visualization/cumulative-charts-multi.webp',
    single: 'cdn.metabase.com/learn/images/data-visualization/cumulative-charts-single.webp',
    comparaison: 'cdn.metabase.com/learn/images/data-visualization/cumulative-sum-comparison.webp' };
  const zone = { multi: bA, single: bC, comparaison: { x: bA.x, y: bA.y, width: bB.x + bB.width - bA.x, height: bA.height } }[quoi];
  if (process.argv[3] === 'voir') { await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l13/t.png' }); console.log(bA, bB, bC); }
  else { await mb.capturer(page, zone, LOCS[quoi]); console.log(mb.comparer(LOCS[quoi])); }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
