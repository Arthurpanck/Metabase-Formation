const { mb, LOT, carte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/selectable-values.png';
(async () => {
  const p = await carte('Products', { 'source-table': 3 }, 'table');
  const c = await carte('Nombre de produits', { 'source-table': 3, aggregation: [['count']] }, 'scalar');
  const d = await tableau('Valeurs sélectionnables', [{ card_id: c.id, row: 0, col: 0, x: 8, y: 4, mappings: [
      { parameter_id: 'p04id', card_id: c.id, target: ['dimension', ['field', 8, null]] }] }],
    [{ id: 'p04id', name: 'ID', slug: 'id', type: 'id', sectionId: 'id', values_query_type: 'list', values_source_type: 'card',
       values_source_config: { card_id: p.id } }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('edit-dashboard-parameters-widget-container').getByText('ID').click();
  await page.waitForTimeout(1000);
  await page.getByText('Modifier', { exact: true }).click();
  await mb.attendre(page, 1500);
  const dlg = page.getByRole('dialog').last();
  await dlg.getByText('Choisir une colonne…').or(dlg.getByPlaceholder(/Choisir une colonne/)).first().click();
  await page.waitForTimeout(500);
  if (process.argv[2]) console.log(await page.evaluate(() => [...document.querySelectorAll('[role=option],[role=listbox],[data-position]')].map(e => e.getAttribute('role') + ':' + e.innerText.slice(0, 200)).join('\n')));
  await page.getByRole('option', { name: 'ID', exact: true }).click();
  await page.waitForTimeout(800);
  if (process.argv[2]) console.log(await dlg.innerText());
  const champs = dlg.getByRole('textbox');
  const n = await champs.count();
  await champs.nth(n - 1).click();
  await page.waitForTimeout(500);
  await page.getByRole('option', { name: 'Title', exact: true }).click();
  await mb.attendre(page, 1200);
  await mb.capturer(page, dlg, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
