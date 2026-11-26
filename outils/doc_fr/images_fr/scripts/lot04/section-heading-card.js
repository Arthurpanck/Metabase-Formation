const { mb, LOT, texte, titre, carte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/section-heading-card.png';
(async () => {
  const cat = ['field', 18, { 'source-field': 14 }], tit = ['field', 17, { 'source-field': 14 }];
  const c1 = await carte('Répartition des produits', { 'source-table': 2, aggregation: [['count']], breakout: [cat, tit] }, 'pie',
    { 'pie.dimension': ['CATEGORY', 'TITLE'], 'pie.slice_threshold': 0 });
  const c2 = await carte('Distribution de la valeur des commandes par catégorie', { 'source-table': 2, aggregation: [['avg', ['field', 5, null]]],
    breakout: [cat, tit], filter: ['=', cat, 'Gizmo', 'Widget'] }, 'boxplot',
    { 'graph.dimensions': ['CATEGORY'], 'graph.x_axis.labels_enabled': false, 'graph.metrics': ['avg'], 'graph.y_axis.title_text': 'Valeur des commandes, $' });
  const d = await tableau('Les chiffres que le patron regarde vraiment', [
    { row: 0, col: 0, x: 24, y: 1, vs: titre('Les chiffres que le patron regarde vraiment', { 'dashcard.background': false }) },
    { row: 1, col: 0, x: 24, y: 1, vs: texte('Voici la répartition des produits et leurs performances, filtrée pour l’instant sur Gizmo et Widget', { 'dashcard.background': false }) },
    { card_id: c1.id, row: 2, col: 0, x: 12, y: 8 }, { card_id: c2.id, row: 2, col: 12, x: 12, y: 8 }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 2000);
  const a = await page.getByTestId('dashcard').nth(0).boundingBox(), b = await page.getByTestId('dashcard').nth(3).boundingBox();
  await mb.capturer(page, { x: a.x - 8, y: a.y - 8, width: b.x + b.width - a.x + 16, height: b.y + b.height - a.y + 12 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
