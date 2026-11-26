// filters (SQL) : captures des tableaux de bord. node sf.js <mode> [x]
const mb = require('../../mb.js'); const ids = require('./sf-ids.json');
const D = 'cdn.metabase.com/learn/images/adding-filters-to-dashboards-with-sql-questions/';
(async () => {
  const [mode, x] = process.argv.slice(2);
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 800 });
  const shot = async (loc, clip) => { if (x) { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return; } await mb.capturer(page, clip, D + loc); console.log(mb.comparer(D + loc)); };
  const edit = async () => { await page.getByLabel('Modifier le tableau de bord').or(page.getByRole('button', { name: /Modifier le tableau de bord/ })).first().click(); await page.waitForTimeout(1000); };
  if (mode === 'six') {
    await page.goto(mb.url(`/dashboard/${ids.dA}?filtre_de_date=past6months`)); await mb.attendre(page, 1500);
    await shot('dashboard-with-filter-widget.webp', { x: 38, y: 60, width: 1124, height: 490 });
  }
  if (mode === 'sixpop') {
    await page.goto(mb.url(`/dashboard/${ids.dA}?filtre_de_date=past6months`)); await mb.attendre(page, 1500);
    await page.getByTestId('parameter-value-widget-target').first().click(); await page.waitForTimeout(800);
    await shot('orders-last-six-months.png', { x: 38, y: 122, width: 1127, height: 418 });
  }
  if (mode === 'drop') {
    await page.goto(mb.url(`/dashboard/${ids.dB}?category=Gizmo`)); await mb.attendre(page, 1500);
    await page.getByTestId('parameter-value-widget-target').first().click(); await page.waitForTimeout(800);
    await shot('dropdown-example.png', { x: 30, y: 60, width: 1145, height: 471 });
  }
  if (mode === 'add') {
    await page.goto(mb.url(`/dashboard/${ids.dC}`)); await mb.attendre(page, 1500); await edit();
    await page.getByLabel('Ajouter un filtre').or(page.getByRole('button', { name: /Ajouter un filtre/ })).first().click(); await page.waitForTimeout(700);
    await page.getByText('Texte ou catégorie', { exact: true }).first().hover(); await page.waitForTimeout(400);
    await shot('add-a-dashboard-filter-text-or-category.png', { x: 0, y: 0, width: 1200, height: 520 });
  }
  if (mode === 'ddf') {
    await page.goto(mb.url(`/dashboard/${ids.dB}`)); await mb.attendre(page, 1500); await edit();
    await page.getByTestId('editing-parameter-widget').or(page.getByText('Category', { exact: true })).first().click(); await page.waitForTimeout(900);
    const inconnu = page.getByText('Champ inconnu', { exact: true });
    if (await inconnu.count()) {
      await inconnu.first().click(); await page.waitForTimeout(800);
      if (x === 'y') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
      await page.getByRole('dialog').filter({ visible: true }).last().getByText('Category', { exact: true }).first().click(); await page.waitForTimeout(800);
    }
    await page.mouse.move(5, 700);
    await shot('dashboard-dropdown-filter.png', { x: 0, y: 44, width: 1200, height: 752 });
  }
  if (mode === 'col') {
    await page.goto(mb.url(`/dashboard/${ids.dD}`)); await mb.attendre(page, 1500); await edit();
    await page.getByText('Filtre de date', { exact: true }).first().click(); await page.waitForTimeout(900);
    await page.getByText('Sélectionner…', { exact: true }).or(page.getByText('Sélectionner...', { exact: true })).first().click(); await page.waitForTimeout(800);
    await shot('column-to-filter-on.png', { x: 0, y: 0, width: 1200, height: 612 });
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
