const { mb, carte, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/custom-expressions-in-the-notebook-editor/finished-discount-percentage.png';
(async () => {
  const cols = ['ID', 'CREATED_AT', 'Discount %', 'DISCOUNT', 'SUBTOTAL', 'TAX', 'TOTAL', 'PRODUCT_ID', 'QUANTITY'].map(name => ({ name, enabled: true }));
  cols.push({ name: 'USER_ID', enabled: false });
  const c = await carte('Pourcentage de remise', { 'source-table': 2, expressions: { 'Discount %': ['/', ['field', 3, null], ['field', 10, null]] } }, 'table',
    { visualization_settings: { 'table.columns': cols, column_settings: { '["name","Discount %"]': { number_style: 'percent', decimals: 2 } } } });
  const { page, fermer } = await ouvrirSur(`/question/${c.id}`, { largeur: 1100, hauteur: 740, ms: 2500 });
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: 692 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
