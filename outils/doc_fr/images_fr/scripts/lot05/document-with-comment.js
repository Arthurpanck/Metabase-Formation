// concepts : document avec un graphique commenté, barre latérale des commentaires ouverte (méthode reprise du lot 13)
const { mb, COLL } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/document-with-comment.png';
const ID_GRAPH = '0f5c2a3e-1b2c-4d5e-9f00-1a2b3c4d5e05';
(async () => {
  const k = await mb.api('GET', '/card/12');
  const combo = await mb.api('POST', '/card', { name: 'Chiffre d’affaires et commandes dans le temps', display: 'combo', collection_id: COLL,
    dataset_query: k.dataset_query, visualization_settings: { ...k.visualization_settings,
      series_settings: { ...(k.visualization_settings.series_settings || {}) } } });
  const doc = { type: 'doc', content: [
    { type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ceci est une citation.', marks: [{ type: 'italic' }] }] }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Ceci est un texte qui présente un graphique :' }] },
    { type: 'resizeNode', attrs: { height: 442 }, content: [{ type: 'cardEmbed', attrs: { id: combo.id, _id: ID_GRAPH } }] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Titre d’une nouvelle section' }] },
    { type: 'paragraph' }] };
  const d = await mb.api('PUT', '/document/1', { name: 'Un beau document', document: doc });
  const email = 'dominique.lot05@example.com', mdp = 'Lot05-Dominique!2026';
  if (!(await mb.api('GET', '/user?query=dominique.lot05')).data.length)
    await mb.api('POST', '/user', { first_name: 'Dominique', last_name: 'Bernard', email, password: mdp });
  const sess = (await (await fetch(mb.BASE + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: email, password: mdp }) })).json()).id;
  const comms = await mb.api('GET', `/comment?target_type=document&target_id=${d.id}`);
  if (!comms.comments.some(c => c.child_target_id === ID_GRAPH)) {
    const r = await fetch(mb.BASE + '/api/comment', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Metabase-Session': sess },
      body: JSON.stringify({ target_type: 'document', target_id: d.id, child_target_id: ID_GRAPH,
        content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ceci est un commentaire sur un graphique.' }] }] } }) });
    console.log('commentaire', r.status);
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1700, hauteur: 1030 });
  await page.goto(mb.url(`/document/${d.id}/comments/${ID_GRAPH}`));
  await mb.attendre(page, 3000);
  const sv = page.getByRole('button', { name: 'Sauvegarder' });
  if (await sv.isVisible().catch(() => false)) { await sv.click(); await mb.attendre(page, 1500); await page.reload(); await mb.attendre(page, 3000); }
  await mb.capturer(page, { x: 0, y: 50, width: 1700, height: 1029 - 50 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
