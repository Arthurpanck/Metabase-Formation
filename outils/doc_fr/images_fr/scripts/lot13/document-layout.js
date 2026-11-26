// documents/introduction : disposition d'un document (jauge + graphique en lignes côte à côte, titre, texte, citation)
const mb = require('../../mb.js');
const LOC = 'docs/latest/documents/images/document-layout.png';
const { carte, COLL } = require('./_commun.js');
(async () => {
  const g = await carte('Note moyenne des produits', { display: 'gauge', dataset_query: { database: 1, type: 'query', query: { 'source-table': 3, aggregation: [['avg', ['field', 16, null]]] } },
    visualization_settings: { 'gauge.segments': [{ min: 0, max: 1, color: '#ED6E6E', label: '' }, { min: 1, max: 2, color: '#F2A86F', label: '' }, { min: 2, max: 3, color: '#F9D45C', label: '' }, { min: 3, max: 4, color: '#A6D07C', label: '' }, { min: 4, max: 5, color: '#689636', label: '' }] } });
  const r = await carte('Produits les plus vendus', { display: 'row', dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 17, { 'source-field': 14 }]], 'order-by': [['desc', ['aggregation', 0]]], limit: 9 } },
    visualization_settings: { 'graph.show_values': true, 'graph.x_axis.labels_enabled': false, 'graph.y_axis.labels_enabled': false, series_settings: { count: { color: '#9B9BD1' } } } });
  const doc = { type: 'doc', content: [
    { type: 'resizeNode', attrs: { height: 470 }, content: [{ type: 'flexContainer', attrs: { columnWidths: [35, 65] }, content: [
      { type: 'cardEmbed', attrs: { id: g.id } }, { type: 'cardEmbed', attrs: { id: r.id } }] }] },
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Ceci est un titre' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Je suis du texte courant.' }] },
    { type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Les citations sont en italique.' }] }] } ] };
  const ex = (await mb.api('GET', `/collection/${COLL}/items?models=document`)).data.find(x => x.name === 'Mise en page d’un document');
  const d = ex ? await mb.api('PUT', `/document/${ex.id}`, { document: doc }) : await mb.api('POST', '/document', { name: 'Mise en page d’un document', document: doc, collection_id: COLL });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1000 });
  await page.goto(mb.url(`/document/${d.id}`));
  await mb.attendre(page, 2500);
  const c = await page.locator('[data-type="resizeNode"]').first().boundingBox();
  const q = await page.locator('.ProseMirror blockquote').first().boundingBox();
  await mb.capturer(page, { x: c.x - 12, y: c.y - 12, width: c.width + 24, height: q.y + q.height + 20 - (c.y - 12) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
