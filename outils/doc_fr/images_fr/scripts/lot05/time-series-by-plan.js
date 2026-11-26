const { adhoc, f, vueQuestion } = require('./commun.js');
vueQuestion('docs/latest/getting-started/images/time-series-by-plan.png',
  adhoc({ 'source-table': 8, filter: ['and', ['>', f(64), 295], ['=', f(70), true]], aggregation: [['avg', f(64)]],
    breakout: [f(46), ['field', 71, { 'temporal-unit': 'month' }]], 'order-by': [['desc', ['aggregation', 0]], ['asc', ['field', 71, { 'temporal-unit': 'month' }]]] }, 'line')).catch(e => { console.error(e); process.exit(1); });
