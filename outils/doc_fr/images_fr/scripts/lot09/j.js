// usage: node j.js <index|loc> <statut> <note>
const mb = require('../../mb.js'); const d = require('../../lots/lot09.json');
const [k, s, n] = process.argv.slice(2); const loc = /^\d+$/.test(k) ? d[+k].loc : k;
mb.journal('lot09', loc, s, n || ''); console.log('ok', loc, s);
