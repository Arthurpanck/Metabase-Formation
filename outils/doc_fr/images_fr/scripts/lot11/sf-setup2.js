// filters (SQL) : variantes sans filtre (dC) et avec filtre de date non relié (dD) pour les écrans « en cours d'ajout »
const mb = require('../../mb.js'); const fs = require('fs'); const ids = require('./sf-ids.json');
(async () => {
  const dC = await mb.api('POST', '/dashboard', { name: 'Tableau de bord avec question SQL et filtre déroulant', collection_id: 5 });
  await mb.api('PUT', `/dashboard/${dC.id}`, { dashcards: [{ id: -1, card_id: ids.cProd, row: 0, col: 0, size_x: 24, size_y: 8, parameter_mappings: [], visualization_settings: {} }] });
  const dD = await mb.api('POST', '/dashboard', { name: 'Tableau de bord avec widgets de filtre', collection_id: 5 });
  const p = { id: 'd47e0002', name: 'Filtre de date', slug: 'filtre_de_date', type: 'date/all-options', sectionId: 'date' };
  await mb.api('PUT', `/dashboard/${dD.id}`, { parameters: [p], dashcards: [{ id: -1, card_id: ids.cCmd, row: 0, col: 0, size_x: 16, size_y: 7, parameter_mappings: [], visualization_settings: {} }] });
  Object.assign(ids, { dC: dC.id, dD: dD.id }); fs.writeFileSync(__dirname + '/sf-ids.json', JSON.stringify(ids)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
