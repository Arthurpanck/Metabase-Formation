const { mb, LOT, carte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/use-filter.png';
(async () => {
  const c = await carte('Commandes', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'day' }]] }, 'line');
  const d = await tableau('Utilisation d’un filtre', [{ card_id: c.id, row: 0, col: 0, x: 24, y: 6,
    mappings: [{ parameter_id: 'p04df', card_id: c.id, target: ['dimension', ['field', 13, null]] }] }],
    [{ id: 'p04df', name: 'Filtre de date', slug: 'filtre_de_date', type: 'date/all-options', sectionId: 'date', default: '2023-06-01~2023-06-16' }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  const b = await page.getByTestId('parameter-widget').first().boundingBox();
  await mb.capturer(page, { x: b.x - 28, y: b.y - 16, width: 584, height: 66 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
