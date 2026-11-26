// time-series-comparisons : remplace le filtre « année en cours » (2026, données incomplètes un an avant) par l'année 2027
const mb = require('../../mb.js'); const ids = require('./tsc-ids.json');
(async () => {
  for (const k of ['yoy1', 'yoy2', 'chg']) {
    const c = await mb.api('GET', `/card/${ids[k]}`);
    const s = JSON.stringify(c.dataset_query);
    if (!c.dataset_query.query) { console.log(k, 'format', s.slice(0, 300)); continue; }
    c.dataset_query.query.filter = ['between', ['field', 'CREATED_AT', { 'base-type': 'type/DateTime' }], '2027-01-01', '2027-12-31'];
    await mb.api('PUT', `/card/${ids[k]}`, { dataset_query: c.dataset_query });
    const r = await mb.api('POST', `/card/${ids[k]}/query`, {}); console.log(k, r.status, JSON.stringify(r.data.rows.slice(0, 2)));
  }
})().catch(e => { console.error(e.message.slice(0, 800)); process.exit(1); });
