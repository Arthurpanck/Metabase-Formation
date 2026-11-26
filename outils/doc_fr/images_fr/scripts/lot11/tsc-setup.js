// time-series-comparisons : questions (chiffre d'affaires mensuel, tendance, offset, d'une année sur l'autre) -> tsc-ids.json
const mb = require('../../mb.js'); const fs = require('fs');
const COL = 5; let u = 0; const uid = () => `7e57${String(++u).padStart(4, '0')}-0000-4000-8000-000000000000`;
const somme = ['sum', ['field', 5, null]];
const nom = (a, n) => ['aggregation-options', a, { name: n, 'display-name': n }];
const off = (k, n) => nom(['offset', { 'lib/uuid': uid() }, somme, k], n);
const mois = [['field', 13, { 'temporal-unit': 'month' }]];
const q = (aggs, extra = {}) => ({ database: 1, type: 'query', query: { 'source-table': 2, aggregation: aggs, breakout: mois, ...extra } });
const annee = (inner, more = {}) => ({ database: 1, type: 'query', query: { 'source-query': inner.query, filter: ['between', ['field', 'CREATED_AT', { 'base-type': 'type/DateTime' }], '2027-01-01', '2027-12-31'], ...more } });
(async () => {
  const mk = (name, display, dq, vs = {}) => mb.api('POST', '/card', { name, collection_id: COL, display, dataset_query: dq, visualization_settings: vs });
  const avant = ['<', ['field', 13, null], '2026-11-01'];
  const ids = {};
  ids.trend = (await mk('Tendance du chiffre d’affaires', 'smartscalar', q([somme], { filter: avant }))).id;
  ids.trend2 = (await mk('Tendance du chiffre d’affaires', 'smartscalar', q([somme], { filter: avant }),
    { 'scalar.comparisons': [{ id: 'c1', type: 'previousPeriod' }, { id: 'c2', type: 'periodsAgo', value: 12 }] })).id;
  ids.prev = (await mk('Mois précédent', 'table', q([somme, off(-1, 'Mois précédent')]))).id;
  const y1 = q([nom(somme, 'Année en cours'), off(-12, 'Il y a 1 an')]);
  ids.yoy1 = (await mk('Chiffre d’affaires d’une année sur l’autre', 'bar', annee(y1), { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['Il y a 1 an', 'Année en cours'] })).id;
  const y2 = q([nom(somme, 'Année en cours'), off(-12, 'Il y a 1 an'), off(-24, 'Il y a 2 ans')]);
  ids.yoy2 = (await mk('Chiffre d’affaires d’une année sur l’autre', 'bar', annee(y2), { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['Il y a 2 ans', 'Il y a 1 an', 'Année en cours'] })).id;
  const chg = annee(y1, { expressions: { 'Écart sur 1 an': ['-', ['field', 'Année en cours', { 'base-type': 'type/Float' }], ['field', 'Il y a 1 an', { 'base-type': 'type/Float' }]],
    'Écart en %': ['/', ['-', ['field', 'Année en cours', { 'base-type': 'type/Float' }], ['field', 'Il y a 1 an', { 'base-type': 'type/Float' }]], ['field', 'Il y a 1 an', { 'base-type': 'type/Float' }]] } });
  ids.chg = (await mk('Chiffre d’affaires supplémentaire', 'table', chg, { column_settings: { '["name","Écart en %"]': { number_style: 'percent' } } })).id;
  for (const k of ['prev', 'yoy1', 'chg']) { const r = await mb.api('POST', `/card/${ids[k]}/query`, {}); console.log(k, r.status, r.error || '', r.data && r.data.cols.map(c => c.display_name).join(' | '), r.data && JSON.stringify(r.data.rows.slice(0, 2))); }
  fs.writeFileSync(__dirname + '/tsc-ids.json', JSON.stringify(ids)); console.log(ids);
})().catch(e => { console.error(e.message.slice(0, 800)); process.exit(1); });
