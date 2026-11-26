const { mb, P, tag, tagExtrait } = require('./commun.js');
const ids = require('./extraits-ids.json');
const LOC = P + 'query-preview.png';
(async () => {
  const q = 'select * FROM {{snippet: Filtrer les commandes par catégorie}}';
  const t = tag('category', { 'display-name': 'Catégorie' });
  const tags = { ...tagExtrait('Filtrer les commandes par catégorie', ids.fc), category: t };
  const card = { dataset_query: { database: 1, type: 'native', native: { query: q, 'template-tags': tags } }, display: 'table', visualization_settings: {},
    parameters: [{ id: t.id, type: 'category', target: ['variable', ['template-tag', 'category']], name: 'Catégorie', slug: 'category' }] };
  const { page, fermer } = await mb.ouvrir({ largeur: 1251, hauteur: 640 });
  await page.goto(mb.url('/question?category=Widget#' + Buffer.from(JSON.stringify(card)).toString('base64'))); await mb.attendre(page, 1200);
  await page.getByTestId('run-button').filter({ visible: true }).first().click().catch(() => {}); await mb.attendre(page, 1500);
  await page.getByLabel('Prévisualiser la requête').click(); await mb.attendre(page, 1500);
  const e = await page.getByTestId('native-query-editor-container').boundingBox();
  await mb.capturer(page, { x: 0, y: e.y, width: 1251, height: 486 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
