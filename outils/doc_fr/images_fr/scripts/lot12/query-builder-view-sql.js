const { mb, carte } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/sql-introduction/query-builder-view-sql.webp';
(async () => {
  const c = { id: 77 } || await carte('Produits Gadget et Gizmo par mois', 'line', { 'source-table': 3, aggregation: [['count']],
    filter: ['=', ['field', 18, null], 'Gadget', 'Gizmo'], breakout: [['field', 63, { 'temporal-unit': 'month' }]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url(`/question/${c.id}/notebook`)); await mb.attendre(page, 1500);
  await page.getByLabel('Afficher le SQL').first().click(); await mb.attendre(page, 1500);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  const y0 = haut.y - 20;
  await mb.capturer(page, { x: 0, y: y0, width: 1300, height: bas.y + bas.height + 30 - y0 }, LOC, { largeurMax: 1225 });
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
