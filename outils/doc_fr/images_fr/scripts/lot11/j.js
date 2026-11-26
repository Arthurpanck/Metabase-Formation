// usage : node j.js <loc> <statut> <note>
const mb = require('../../mb.js'); mb.journal('lot11', process.argv[2], process.argv[3], process.argv[4] || '');
