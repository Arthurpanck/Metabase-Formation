const { mb, JOIN_P, carte, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/custom-expressions-in-the-notebook-editor/wool-cotton-notebook.webp';
(async () => {
  const T = ['field', 17, { 'join-alias': 'Products' }];
  const q = { 'source-table': 2, joins: [JOIN_P], expressions: { 'Unit price': ['/', ['field', 10, null], ['field', 2, null]] },
    filter: ['and', ['or', ['contains', T, 'Wool'], ['contains', T, 'Cotton']], ['between', ['field', 13, null], '2025-01-01', '2025-12-31']],
    aggregation: [['aggregation-options', ['avg', ['-', ['expression', 'Unit price'], ['/', ['field', 44, { 'join-alias': 'Products' }], 2]]], { name: 'Entrée nette moyenne par unité vendue', 'display-name': 'Entrée nette moyenne par unité vendue' }]],
    breakout: [['field', 13, { 'temporal-unit': 'month' }]] };
  const c = await carte('Entrée nette moyenne mensuelle 2025 : produits en laine et en coton', q, 'line');
  const { page, fermer } = await ouvrirSur(`/question/${c.id}/notebook`, { largeur: 1100, hauteur: 1300 });
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: bas.y + bas.height + 20 - 48 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
