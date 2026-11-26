// Après les captures : désactive les utilisateurs, supprime les groupes et met à la corbeille la collection du lot 14
const mb = require('../../mb.js'); const E = require('./etat.json');
(async () => {
  for (const k of ['u1', 'u2', 'u3', 'u4']) await mb.api('DELETE', `/user/${E[k]}`).catch(e => console.log(e.message));
  for (const k of ['gclients', 'gmkt', 'gvip', 'gana', 'gventes']) await mb.api('DELETE', `/permissions/group/${E[k]}`).catch(e => console.log(e.message));
  await mb.api('PUT', `/collection/${E.racine}`, { archived: true }).catch(e => console.log(e.message));
  const g = await mb.api('GET', '/collection/graph');
  console.log('Tous les utilisateurs :', JSON.stringify(g.groups[1]).slice(0, 300));
  const s = await mb.api('GET', '/setting');
  console.log(s.filter(x => /^ldap-(host|user-base|group-sync|group-mappings|enabled)$/.test(x.key)).map(x => [x.key, x.value]));
})().catch(e => { console.error(e); process.exit(1); });
