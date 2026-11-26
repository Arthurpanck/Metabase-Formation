const { mb, carte, union, pad } = require('./_c.js');
const LOC = 'docs/latest/questions/images/joining-on-multiple-columns.png';
(async () => {
  const card = await carte('Commandes et produits sur deux colonnes', 'table', { 'source-table': 2, joins: [
    { alias: 'Products', 'source-table': 3, fields: 'all', strategy: 'left-join', condition: ['and',
      ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]],
      ['=', ['field', 13, { 'temporal-unit': 'month' }], ['field', 63, { 'join-alias': 'Products', 'temporal-unit': 'month' }]]] }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const a = await page.getByTestId('step-data-0-0').boundingBox();
  const j = page.getByTestId('step-join-0-0');
  await j.hover(); await page.waitForTimeout(400);
  const b = await j.boundingBox();
  const c = await page.getByTestId('action-buttons').boundingBox();
  const u = union(a, b); if (c && c.y < u.y + u.height) u.height = c.y - 10 - u.y;
  u.width += 20;
  await mb.capturer(page, pad(u, 14), LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
