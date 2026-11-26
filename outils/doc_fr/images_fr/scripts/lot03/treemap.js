const { mb, carte } = require('./_commun.js');
const deux = process.argv[2] !== 'une';
const LOC = deux ? 'docs/latest/questions/images/treemap.png' : 'docs/latest/questions/images/treemap-one-dimension.png';
(async () => {
  const br = [['field', 18, null]]; if (deux) br.push(['field', 34, null]);
  const card = await carte(deux ? 'Produits par catégorie et fournisseur' : 'Produits par catégorie', 'treemap', { 'source-table': 3, aggregation: [['count']], breakout: br });
  const { page, fermer } = await mb.ouvrir({ largeur: 1540, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1500);
  await mb.capturer(page, page.getByTestId('query-visualization-root'), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
