// node journal.js <nom-fichier> <statut> <note>
const mb = require('../../mb.js');
const lot = require('../../lots/lot02.json');
const [, , nom, s, ...n] = process.argv;
const it = lot.find(i => i.loc.endsWith('/' + nom) || i.loc.endsWith('/' + nom + '.png'));
if (!it) throw new Error('inconnu ' + nom);
mb.journal('lot02', it.loc, s, n.join(' '));
console.log('ok', it.loc, s);
