// Ajoute stage-number 0 aux cibles des filtres des tableaux de bord déjà créés
const mb = require('../../mb.js');
(async () => { for (const id of process.argv.slice(2)) {
  const d = await mb.api('GET', '/dashboard/' + id);
  const dashcards = d.dashcards.map(c => ({ ...c, parameter_mappings: c.parameter_mappings.map(m => ({ ...m, target: [m.target[0], m.target[1], { 'stage-number': 0 }] })) }));
  await mb.api('PUT', '/dashboard/' + id, { dashcards }); console.log('ok', id);
} })().catch(e => { console.error(e); process.exit(1); });
