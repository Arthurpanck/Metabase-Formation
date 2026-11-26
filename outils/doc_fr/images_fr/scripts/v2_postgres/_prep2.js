const mb = require('../../mb.js'); const fs = require('fs');
const IDS = '/tmp/images_fr/v2p_ids.json'; const ids = JSON.parse(fs.readFileSync(IDS));
(async () => {
  const noms = { daily: 'quotidien', hourly: 'toutes les heures', weekly: 'hebdomadaire', monthly: 'mensuel' };
  let tags = await mb.api('GET', '/transform-tag');
  for (const t of tags) if (t.built_in_type && noms[t.built_in_type] && t.name !== noms[t.built_in_type]) await mb.api('PUT', '/transform-tag/' + t.id, { name: noms[t.built_in_type] });
  async function tag(name) { let t = tags.find(x => x.name === name); if (!t) t = await mb.api('POST', '/transform-tag', { name }); return t.id; }
  ids.tag_lundi = await tag('Lundi 9 h'); ids.tag_produit = await tag('produit'); ids.tag_semaine = await tag('semaine_5h');
  ids.tag_quot = tags.find(x => x.built_in_type === 'daily').id; ids.tag_mens = tags.find(x => x.built_in_type === 'monthly').id;
  ids.tag_hebdo = tags.find(x => x.built_in_type === 'weekly').id;
  const jobs = await mb.api('GET', '/transform-job');
  async function job(name, corps) { let j = jobs.find(x => x.name === name); if (!j) j = await mb.api('POST', '/transform-job', { name, ...corps }); else j = await mb.api('PUT', '/transform-job/' + j.id, corps); return j.id; }
  ids.job_lundi = await job('Lundi 9 h', { schedule: '0 0 9 ? * 2 *', tag_ids: [ids.tag_lundi], ui_display_type: 'cron/builder' });
  ids.job_etl = await job('ETL analyse produit', { schedule: '0 45 5 ? * 2-6 *', tag_ids: [ids.tag_produit, ids.tag_semaine], ui_display_type: 'cron/raw' });
  // tags des transformations
  const tt = { t_actifs: [ids.tag_lundi, ids.tag_mens], t_pages: [ids.tag_lundi], t_sessions: [ids.tag_lundi], t_produits: [ids.tag_produit, ids.tag_semaine], t_factures: [ids.tag_mens], t_activite: [ids.tag_quot] };
  for (const [k, v] of Object.entries(tt)) await mb.api('PUT', '/transform/' + ids[k], { tag_ids: v });
  fs.writeFileSync(IDS, JSON.stringify(ids, null, 1)); console.log(ids);
})().catch(e => { console.error(e); process.exit(1); });
