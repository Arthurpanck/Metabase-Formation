// node journal.js <LOC> <statut> <note>
require('../mb.js').journal('schemas', process.argv[2], process.argv[3], process.argv[4] || '');
