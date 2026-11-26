const { mb, LOT, carte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/drill-through-menu.png';
(async () => {
  const c = await carte('Types d’événements', { 'source-table': 7, aggregation: [['count']], breakout: [['field', 29, null]], filter: ['not-null', ['field', 29, null]] }, 'bar');
  const i = await carte('Invoices', { 'source-table': 8, aggregation: [['count']], breakout: [['field', 71, { 'temporal-unit': 'month' }]] }, 'line');
  const d = await tableau('Tableau de bord élégant', [
    { card_id: c.id, row: 0, col: 0, x: 12, y: 8, mappings: [{ parameter_id: 'p04df', card_id: c.id, target: ['dimension', ['field', 35, null]] }] },
    { card_id: i.id, row: 0, col: 12, x: 12, y: 8, mappings: [{ parameter_id: 'p04df', card_id: i.id, target: ['dimension', ['field', 71, null]] }] }],
    [{ id: 'p04df', name: 'Filtre de date', slug: 'filtre_de_date', type: 'date/all-options', sectionId: 'date' }], { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1418, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1500);
  const bars = page.getByTestId('dashcard').first().locator('path[fill], rect').filter({ visible: true });
  const dc = await page.getByTestId('dashcard').first().boundingBox();
  // clic sur la 3e barre (Invite)
  await page.mouse.click(dc.x + dc.width * 0.535, dc.y + dc.height * 0.3);
  await page.waitForTimeout(1000);
  const f = await page.getByTestId('parameter-widget').first().boundingBox();
  const c2 = await page.getByTestId('dashcard').nth(1).boundingBox();
  await mb.capturer(page, { x: f.x - 20, y: f.y - 14, width: c2.x + c2.width - f.x + 36, height: c2.y + c2.height - f.y + 34 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
