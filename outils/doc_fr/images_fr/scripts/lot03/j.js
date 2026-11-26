// node j.js <loc> <statut> <note>
require('../../mb.js').journal('lot03', process.argv[2], process.argv[3], process.argv[4] || '');
