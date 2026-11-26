const { adhoc, q295, vueQuestion } = require('./commun.js');
vueQuestion('docs/latest/getting-started/images/sorted-chart.png',
  adhoc({ ...q295, 'order-by': [['desc', ['aggregation', 0]]] }, 'bar')).catch(e => { console.error(e); process.exit(1); });
