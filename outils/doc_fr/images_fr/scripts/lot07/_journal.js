const mb = require('../../mb.js');
const [loc, statut, note] = process.argv.slice(2);
mb.journal('lot07', loc, statut, note || '');
