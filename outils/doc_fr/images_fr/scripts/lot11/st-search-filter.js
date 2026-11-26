// searching-tables : create-search-filter — Filtre > Title > menu des opérateurs ouvert (popover v65 au lieu de l'ancienne modale)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/searching-your-tables-and-questions/create-search-filter.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 800 });
  await page.goto(mb.url('/table/3')); await mb.attendre(page, 1200);
  await page.getByRole('button', { name: 'Filtre' }).click(); await page.waitForTimeout(600);
  const pop = page.getByRole('dialog').filter({ visible: true }).last();
  await pop.getByText('Title', { exact: true }).click(); await page.waitForTimeout(800);
  await pop.getByRole('button', { name: 'Est' }).or(pop.getByText('Est', { exact: true })).first().click(); await page.waitForTimeout(600);
  await page.getByRole('option', { name: 'Commence par' }).or(page.getByText('Commence par', { exact: true })).first().hover(); await page.waitForTimeout(400);
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await mb.capturer(page, { x: 325, y: 52, width: 1115, height: 620 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
