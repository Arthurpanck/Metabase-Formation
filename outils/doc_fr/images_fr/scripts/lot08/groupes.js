// node groupes.js creer|supprimer : groupes Canoes et Sailboats (temporaires, supprimés après les captures)
const mb = require('../../mb.js');
(async () => {
  const gs = await mb.api('GET', '/permissions/group');
  if (process.argv[2] === 'creer') { for (const n of ['Canoes', 'Sailboats']) if (!gs.find(g => g.name === n)) await mb.api('POST', '/permissions/group', { name: n }); }
  else for (const g of gs.filter(g => ['Canoes', 'Sailboats'].includes(g.name))) await mb.api('DELETE', `/permissions/group/${g.id}`);
  console.log((await mb.api('GET', '/permissions/group')).map(g => g.id + ':' + g.name).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
