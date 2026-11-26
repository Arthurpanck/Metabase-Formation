// crée les cartes Offset partagées par 4 images ; écrit leurs ids dans offset-ids.json
const { mb, carte } = require('./commun.js');
const fs = require('fs');
(async () => {
  const sum = ['sum', ['field', 5, null]];
  const off = n => ['offset', { 'lib/uuid': require('crypto').randomUUID() }, sum, n];
  const prev = ['aggregation-options', off(-1), { name: 'Période précédente', 'display-name': 'Période précédente' }];
  const a = await carte('Somme des totaux d’une année sur l’autre', { 'source-table': 2, aggregation: [sum, prev], breakout: [['field', 13, { 'temporal-unit': 'year' }]] });
  const roll = ['aggregation-options', ['/', ['+', ['+', sum, off(-1)], off(-2)], 3], { name: 'Moyenne glissante sur les 3 dernières périodes', 'display-name': 'Moyenne glissante sur les 3 dernières périodes' }];
  const b = await carte('Moyenne glissante des totaux', { 'source-table': 2, aggregation: [roll], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const S = ['field', 'sum', { 'base-type': 'type/Float' }], PP = ['field', 'Période précédente', { 'base-type': 'type/Float' }];
  const c = await carte('Différence et variation en pourcentage', { 'source-query': { 'source-table': 2, aggregation: [sum, prev], breakout: [['field', 13, { 'temporal-unit': 'year' }]] },
    expressions: { 'Différence': ['-', S, PP], 'Différence en pourcentage': ['*', ['/', ['expression', 'Différence'], PP], 100] } });
  fs.writeFileSync(__dirname + '/offset-ids.json', JSON.stringify({ yoy: a.id, roll: b.id, diff: c.id }));
  for (const id of [a.id, b.id, c.id]) { const r = await mb.api('POST', `/card/${id}/query`, {}); console.log(id, r.status, r.error || '', JSON.stringify(r.data && r.data.rows.slice(0, 3))); }
})().catch(e => { console.error(e); process.exit(1); });
