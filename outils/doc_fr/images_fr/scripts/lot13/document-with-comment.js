// documents/introduction : document avec un graphique combiné commenté, barre latérale des commentaires ouverte
const mb = require('../../mb.js');
const { carte, COLL } = require('./_commun.js');
const LOC = 'docs/latest/documents/images/document-with-comment.png';
const ID_GRAPH = '6f1c2a3e-1b2c-4d5e-9f00-1a2b3c4d5e61';
(async () => {
  const combo = await carte('Chiffre d’affaires et commandes dans le temps', { display: 'combo',
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['sum', ['field', 5, null]], ['count']],
      breakout: [['field', 13, { 'temporal-unit': 'quarter' }]],
      filter: ['between', ['field', 13, null], '2026-01-01', '2028-12-31'] } },
    visualization_settings: { 'graph.show_values': true, 'graph.x_axis.labels_enabled': false, 'graph.y_axis.labels_enabled': false,
      'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['sum', 'count'],
      series_settings: { sum: { display: 'line', color: '#88BF4D', title: 'Chiffre d’affaires' }, count: { display: 'bar', color: '#7172AD', title: 'Commandes' } } } });
  const doc = { type: 'doc', content: [
    { type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Ceci est une citation.' }] }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Voici du texte qui présente un graphique :' }] },
    { type: 'resizeNode', attrs: { height: 400 }, content: [{ type: 'cardEmbed', attrs: { id: combo.id, _id: ID_GRAPH } }] },
    { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'Titre d’une nouvelle section' }] },
    { type: 'metabot', content: [] },
    { type: 'paragraph' } ] };
  const nom = 'Joli document';
  const ex = (await mb.api('GET', `/collection/${COLL}/items?models=document`)).data.find(x => x.name === nom);
  const d = ex ? await mb.api('PUT', `/document/${ex.id}`, { document: doc }) : await mb.api('POST', '/document', { name: nom, document: doc, collection_id: COLL });
  // commentaire d'une personne du lot 13 (créée au besoin)
  const email = 'camille.lot13@example.com', mdp = 'Lot13-Camille!2026';
  const users = (await mb.api('GET', '/user?query=camille.lot13')).data;
  if (!users.length) await mb.api('POST', '/user', { first_name: 'Camille', last_name: 'Martin', email, password: mdp });
  const sess = (await (await fetch(mb.BASE + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: email, password: mdp }) })).json()).id;
  const comms = await mb.api('GET', `/comment?target_type=document&target_id=${d.id}`);
  if (!comms.comments.length) {
    const r = await fetch(mb.BASE + '/api/comment', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Metabase-Session': sess },
      body: JSON.stringify({ target_type: 'document', target_id: d.id, child_target_id: ID_GRAPH,
        content: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Voici un commentaire sur un graphique.' }] }] } }) });
    console.log('commentaire', r.status, (await r.text()).slice(0, 200));
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1700, hauteur: 1030 });
  await page.goto(mb.url(`/document/${d.id}/comments/${ID_GRAPH}`));
  await mb.attendre(page, 3000);
  // l'éditeur normalise le contenu au chargement (bouton « Sauvegarder ») : on sauvegarde puis on recharge
  const sv = page.getByRole('button', { name: 'Sauvegarder' });
  if (await sv.isVisible().catch(() => false)) { await sv.click(); await mb.attendre(page, 1500); await page.reload(); await mb.attendre(page, 3000); }
  if (process.argv[2] === 'voir') await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/l13/v.png' });
  else { await mb.capturer(page, { x: 0, y: 50, width: 1700, height: 1029 - 50 }, LOC); console.log(mb.comparer(LOC)); }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
