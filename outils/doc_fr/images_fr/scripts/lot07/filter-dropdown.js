const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/metabase-and-your-db/filter-dropdown.webp';
(async () => {
  const card = await carte('Commandes par catégorie de produit', { 'source-table': 2, aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }]] }, 'bar');
  const d = await tableau('Ventes par catégorie', [{ card_id: card.id, row: 0, col: 0, size_x: 12, size_y: 6,
    parameter_mappings: [{ parameter_id: 'cat1', card_id: card.id, target: ['dimension', ['field', 18, { 'source-field': 14 }]] }] }],
    [{ id: 'cat1', name: 'Catégorie de produit', slug: 'categorie', type: 'string/=', sectionId: 'string' }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 800 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1500);
  const w = page.getByTestId('parameter-widget').first();
  await w.click();
  await page.waitForTimeout(800);
  for (const v of ['Gadget', 'Widget']) { await page.getByRole('checkbox', { name: v }).click().catch(async () => page.getByText(v, { exact: true }).last().click()); await page.waitForTimeout(300); }
  await page.mouse.move(5, 790);
  const pop = page.locator('[data-position]').filter({ visible: true }).last();
  const wb = await w.boundingBox(), pb = await pop.boundingBox();
  await mb.capturer(page, { x: wb.x - 8, y: wb.y - 8, width: Math.max(pb.x + pb.width, wb.x + wb.width) - wb.x + 16, height: pb.y + pb.height - wb.y + 16 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
