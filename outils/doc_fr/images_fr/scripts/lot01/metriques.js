const { mb, COL } = require('./commun.js'); const fs = require('fs');
(async () => {
  const m = async (name, query) => (await mb.api('POST', '/card', { name, type: 'metric', display: 'line', collection_id: COL, visualization_settings: {}, dataset_query: { database: 1, type: 'query', query } })).id;
  const ids = {
    commandes: await m('Nombre de commandes', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }),
    ca: await m('Chiffre d’affaires', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }),
    avis: await m('Nombre d’avis', { 'source-table': 4, aggregation: [['count']], breakout: [['field', 55, { 'temporal-unit': 'month' }]] }),
    panier: await m('Panier moyen', { 'source-table': 2, aggregation: [['avg', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }) };
  fs.writeFileSync(__dirname + '/metriques-ids.json', JSON.stringify(ids)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
