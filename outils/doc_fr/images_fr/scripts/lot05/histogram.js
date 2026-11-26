const { adhoc, vueQuestion } = require('./commun.js');
vueQuestion('docs/latest/getting-started/images/histogram.png',
  adhoc({ 'source-table': 2, aggregation: [['count']], breakout: [['field', 10, { binning: { strategy: 'default' } }]] }, 'bar'), { largeur: 1512, hauteur: 803 }).catch(e => { console.error(e); process.exit(1); });
