// Prépare les collections, groupes, utilisateurs du lot 14 (idempotent : état dans etat.json)
const mb = require('../../mb.js'); const fs = require('fs'); const F = __dirname + '/etat.json';
const E = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {};
const save = () => fs.writeFileSync(F, JSON.stringify(E, null, 1));
async function coll(cle, name, parent_id, extra = {}) { if (!E[cle]) { E[cle] = (await mb.api('POST', '/collection', { name, parent_id, ...extra })).id; save(); } return E[cle]; }
async function groupe(cle, name) { if (!E[cle]) { E[cle] = (await mb.api('POST', '/permissions/group', { name })).id; save(); } return E[cle]; }
async function user(cle, first_name, last_name, email, groups) {
  if (!E[cle]) { const u = await mb.api('POST', '/user', { first_name, last_name, email, password: 'Lot14-motdepasse!', user_group_memberships: [{ id: 1 }, ...groups.map(id => ({ id }))] });
    E[cle] = u.id; save(); } return E[cle]; }
(async () => {
  const racine = await coll('racine', 'Analyses de l’entreprise (lot 14)', null);
  await coll('inge', 'Ingénierie', racine);
  const mkt = await coll('marketing', 'Marketing', racine);
  await coll('mktus', 'Marketing États-Unis', mkt);
  const ops = await coll('ops', 'Opérations', racine);
  for (const [k, n] of [['afr', 'Afrique'], ['asie', 'Asie'], ['aus', 'Australie'], ['eur', 'Europe']]) await coll(k, n, ops);
  const an = await coll('amn', 'Amérique du Nord', ops);
  await coll('us', 'États-Unis', an);
  await coll('ams', 'Amérique du Sud', ops);
  await coll('ventes', 'Ventes', racine);
  await coll('secret', 'Secret', racine);
  await coll('bleue', 'Collection bleue', racine);
  await coll('rouge', 'Collection rouge', racine);
  const g = {};
  for (const [k, n] of [['gclients', 'Clients'], ['gmkt', 'Marketing'], ['gvip', 'VIP'], ['gana', 'Analystes de données'], ['gventes', 'Ventes']]) g[k] = await groupe(k, n);
  await user('u1', 'Chloé', 'Dubois', 'chloe.dubois@exemple.fr', [g.gmkt]);
  await user('u2', 'Hugo', 'Lefèvre', 'hugo.lefevre@exemple.fr', [g.gventes]);
  await user('u3', 'Inès', 'Moreau', 'ines.moreau@exemple.fr', [g.gclients]);
  await user('u4', 'Jules', 'Petit', 'jules.petit@exemple.fr', [g.gana]);
  console.log(E);
})().catch(e => { console.error(e); process.exit(1); });
