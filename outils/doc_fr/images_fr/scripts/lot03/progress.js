const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/progress.png';
(async () => {
  const card = await carte('Chiffre d’affaires total', 'progress', { 'source-table': 2,
    aggregation: [['aggregation-options', ['sum', ['field', 5, null]], { name: 'CA', 'display-name': 'Chiffre d’affaires total' }]] },
    { 'progress.goal': 2000000, 'progress.color': '#509EE3', column_settings: { '["name","CA"]': { number_style: 'currency', currency: 'USD', prefix: 'Chiffre d’affaires total ' } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 760, hauteur: 420 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 1200);
  const v = await page.getByTestId('query-visualization-root').boundingBox();
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  await mb.capturer(page, page.getByTestId('query-visualization-root'), LOC);
  console.log(v, mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
