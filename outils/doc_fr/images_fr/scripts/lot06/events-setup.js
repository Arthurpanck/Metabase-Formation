// crée collections, chronologies et événements ; écrit ids dans events-ids.json
const mb = require('../../mb.js'); const fs = require('fs');
async function coll(name, parent_id) {
  const all = await mb.api('GET', '/collection');
  return all.find(c => c.name === name && !c.archived) || mb.api('POST', '/collection', { name, parent_id });
}
async function tl(name, collection_id, events) {
  const tls = await (await mb.api('GET', '/timeline?include=events')).filter(x => x.collection_id === collection_id);
  let t = tls.find(x => x.name === name);
  if (!t) { t = await mb.api('POST', '/timeline', { name, collection_id, icon: events[0].icon, default: false }); t.events = []; }
  for (const e of events) if (!t.events.find(x => x.name === e.name))
    await mb.api('POST', '/timeline-event', { timeline_id: t.id, time_matters: false, timezone: 'Europe/Paris', ...e });
  return t.id;
}
(async () => {
  const ids = {};
  const spat = await coll('Recherche spatiale', 7); ids.spat = spat.id;
  ids.tSpat = await tl('Événements de Recherche spatiale', spat.id, [
    { name: 'L’anomalie', description: 'Nous essayons toujours de comprendre le signal reçu.', timestamp: '2027-04-04T00:00:00Z', icon: 'star' }]);
  const prod = await coll('Équipe produit', 7); ids.prod = prod.id;
  ids.tProd = await tl('Lancements', prod.id, [
    { name: 'Lancement du produit', description: '', timestamp: '2028-09-04T00:00:00Z', icon: 'cake' }]);
  ids.t1 = await tl('Communications galactiques', 7, [
    { name: 'L’anomalie', description: 'Nous essayons toujours de comprendre le signal reçu.', timestamp: '2027-04-04T00:00:00Z', icon: 'star' },
    { name: 'Satellite réparé', description: 'Batterie remplacée, panneaux solaires et propulseurs améliorés.', timestamp: '2027-02-28T00:00:00Z', icon: 'bell' }]);
  ids.t2 = await tl('Grands événements historiques', 7, [
    { name: 'Fête nationale', description: '', timestamp: '2027-07-14T00:00:00Z', icon: 'cloud' }]);
  fs.writeFileSync(__dirname + '/events-ids.json', JSON.stringify(ids)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
