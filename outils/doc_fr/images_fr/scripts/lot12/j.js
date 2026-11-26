const mb = require('../../mb.js'); const lot = require('../../lots/lot12.json');
const [i, s, n] = process.argv.slice(2); const loc = isNaN(i) ? i : lot[+i].loc;
if (s === 'impossible' || s === 'restaurer') mb.restaurer(loc);
mb.journal('lot12', loc, s === 'restaurer' ? 'impossible' : s, n || ''); console.log('ok', loc, s);
