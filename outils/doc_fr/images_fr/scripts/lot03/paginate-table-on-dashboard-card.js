const { mb, carte, collection } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/paginate-table-on-dashboard-card.png';
(async () => {
  const cid = await collection();
  const card = await carte('Produits', 'table', { 'source-table': 3, fields: [8, 17, 18, 34, 44, 16, 63].map(i => ['field', i, null]) });
  const d = await mb.api('POST', '/dashboard', { name: 'Beau tableau de bord', collection_id: cid });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [{ id: -1, card_id: card.id, row: 0, col: 0, size_x: 12, size_y: 10, parameter_mappings: [],
    visualization_settings: { 'table.pagination': true } }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1566, hauteur: 1103 });
  await page.goto(mb.url(`/dashboard/${d.id}`)); await mb.attendre(page, 1200);
  await page.getByRole('button', { name: /Modifier le tableau de bord/ }).click(); await mb.attendre(page);
  const dc = page.getByTestId('dashcard').first();
  await dc.hover(); await page.waitForTimeout(500);
  await dc.locator('[aria-label="Afficher les options de visualisation"]').first().click().catch(async () => {
    console.log(await dc.evaluate(e => [...e.querySelectorAll('button,[aria-label]')].map(b => b.getAttribute('aria-label')).join('|'))); });
  await mb.attendre(page, 1200);
  await mb.capturer(page, null, LOC); console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
