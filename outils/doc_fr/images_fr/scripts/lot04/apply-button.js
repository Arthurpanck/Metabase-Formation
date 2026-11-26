const { mb, LOT, carte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/apply-button.png';
(async () => {
  const c = await carte('Boutons cliqués', { 'source-table': 7, aggregation: [['count']], breakout: [['field', 29, null]], filter: ['not-null', ['field', 29, null]] }, 'bar');
  const d = await tableau('Tableau de bord élégant', [{ card_id: c.id, row: 0, col: 0, x: 24, y: 9, mappings: [
      { parameter_id: 'p04d', card_id: c.id, target: ['dimension', ['field', 35, null]] },
      { parameter_id: 'p04e', card_id: c.id, target: ['dimension', ['field', 29, null]] }] }],
    [{ id: 'p04d', name: 'Date', slug: 'date', type: 'date/all-options', sectionId: 'date' },
     { id: 'p04e', name: 'Type d’événement', slug: 'type', type: 'string/=', sectionId: 'string' }], { auto_apply_filters: false });
  const { page, fermer } = await mb.ouvrir({ largeur: 1123, hauteur: 808 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByTestId('parameter-widget').filter({ hasText: 'Date' }).click();
  await page.waitForTimeout(600);
  if (process.argv[2]) { console.log(await page.locator('[data-position]').last().innerText()); }
  await page.getByText(process.env.DATEOPT || 'Mois précédent', { exact: true }).click();
  await page.waitForTimeout(600);
  await page.getByTestId('parameter-widget').filter({ hasText: 'Type d’événement' }).click();
  await page.waitForTimeout(800);
  if (process.argv[2]) { console.log(await page.locator('[data-position]').last().innerText()); }
  await page.locator('[data-position]').last().getByText('Create Item', { exact: true }).click();
  await page.getByRole('button', { name: /Ajouter un filtre|Mettre à jour le filtre/ }).click();
  await page.waitForTimeout(1200);
  const h = await page.getByTestId('dashboard-header').boundingBox();
  await mb.capturer(page, { x: 0, y: h.y, width: 1123, height: 808 - h.y }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
