const { mb, LOT, carte, texte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/dashboard-with-link-cards.png';
const lien = link => ({ virtual_card: { name: null, display: 'link', visualization_settings: {}, dataset_query: {}, archived: false }, link });
(async () => {
  const cible = await tableau('Analyses e-commerce', []);
  const q1 = await carte('Total des commandes par catégorie de produit', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }]] }, 'pie');
  const q2 = await carte('Tous les abonnements en vue tableau', { 'source-table': 6 }, 'table');
  const nb = { 'dashcard.background': false, 'text.align_vertical': 'middle' };
  const d = await tableau('Tableau de bord important', [
    { row: 0, col: 0, x: 8, y: 3, vs: texte('## Indicateurs clés de l’entreprise\nCommencez par ces tableaux de bord et questions :', nb) },
    { row: 0, col: 8, x: 8, y: 1, vs: lien({ entity: { id: cible.id, name: 'Analyses e-commerce', model: 'dashboard' } }) },
    { row: 1, col: 8, x: 8, y: 1, vs: lien({ entity: { id: q1.id, name: q1.name, model: 'card', display: 'pie' } }) },
    { row: 2, col: 8, x: 8, y: 1, vs: lien({ entity: { id: 3, name: 'Products', model: 'table', db_id: 1 } }) },
    { row: 3, col: 0, x: 16, y: 1, vs: texte('---', { 'dashcard.background': false }) },
    { row: 4, col: 0, x: 8, y: 3, vs: texte('## Autres ressources\nQuelques questions qui pourraient vous être utiles :', nb) },
    { row: 4, col: 8, x: 8, y: 1, vs: lien({ entity: { id: q2.id, name: q2.name, model: 'card', display: 'table' } }) },
    { row: 5, col: 8, x: 8, y: 1, vs: lien({ url: 'https://www.metabase.com/docs/latest/' }) },
    { row: 6, col: 8, x: 8, y: 1, vs: lien({ url: 'https://youtu.be/j_4vI2bm6-8' }) }], [], { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1027, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1200);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1027, height: 410 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
