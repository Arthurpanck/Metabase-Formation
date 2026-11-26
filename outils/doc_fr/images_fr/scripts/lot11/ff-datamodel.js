// field-filters : data-model-field-settings — Products.Category, menu « Filtrage » ouvert (échelle 1 comme l'original)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/field-filters-create-smart-filter-widgets-for-sql-questions/data-model-field-settings.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1098, hauteur: 1126, echelle: 1 });
  await page.goto(mb.url('/admin/datamodel/database/1/schema/1:PUBLIC/table/3/field/18')); await mb.attendre(page, 1200);
  const f = page.getByText('Filtrage', { exact: true }).first();
  await f.scrollIntoViewIfNeeded();
  const v = await page.evaluate(() => [...document.querySelectorAll('input')].map(i => i.value).filter(Boolean).join(' | '));
  console.log(v);
  await page.locator('input[value="Une liste de toutes les valeurs"], input[value="Liste de toutes les valeurs"]').first().click({ timeout: 5000 }).catch(() => console.log('select ?'));
  await page.waitForTimeout(700);
  if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return fermer(); }
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
