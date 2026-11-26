const { mb, carte } = require('./_commun.js');
async function tendance(vs = {}) {
  return carte('Commandes par mois (tendance)', 'smartscalar', { 'source-table': 2, aggregation: [['count']],
    filter: ['<', ['field', 13, null], '2027-02-01'], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, vs);
}
module.exports = { tendance };
