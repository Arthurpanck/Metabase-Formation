const { mb, LOT, carte } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/set-to-bar-chart.png';
(async () => {
  const p = await carte('Nombre de personnes', { 'source-table': 1, aggregation: [['count']] }, 'scalar');
  const o = await carte('Nombre de commandes', { 'source-table': 2, aggregation: [['count']] }, 'scalar');
  const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord élégant', collection_id: 9 });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [{ id: -1, card_id: p.id, row: 0, col: 0, size_x: 12, size_y: 6, parameter_mappings: [], visualization_settings: {} }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1291, hauteur: 709 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('dashcard').first().hover();
  await page.getByLabel('Visualiser autrement').first().click();
  await mb.attendre(page, 1500);
  const dlg = page.getByRole('dialog').first();
  if (process.argv[2]) console.log(await page.evaluate(() => [...document.querySelectorAll('[role=dialog] [aria-label], [role=dialog] [data-testid]')].map(e => e.getAttribute('aria-label') + '|' + e.getAttribute('data-testid')).filter(x => !/null\|null/.test(x)).join('\n')));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
