// searching-tables : data-model-info — Reviews.Product ID : Filtrage = Zone de recherche, valeurs d'affichage = clé étrangère > Title
// has_field_values passé temporairement à « search » puis remis à sa valeur d'origine.
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/searching-your-tables-and-questions/data-model-info.png';
(async () => {
  const avant = await mb.api('GET', '/field/65');
  await mb.api('PUT', '/field/65', { has_field_values: 'search' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1400 });
  try {
    await page.goto(mb.url('/admin/datamodel/database/1/schema/1:PUBLIC/table/4/field/65')); await mb.attendre(page, 1200);
    const h = await page.getByText('Filtrage', { exact: true }).first().boundingBox();
    if (process.argv[2] === 'x') { await page.screenshot({ path: '/tmp/images_fr/explore.png' }); return; }
    await mb.capturer(page, { x: h.x - 30, y: h.y - 16, width: 515, height: 296 }, LOC);
    console.log(mb.comparer(LOC));
  } finally { await mb.api('PUT', '/field/65', { has_field_values: avant.has_field_values }); await fermer(); }
})().catch(e => { console.error(e); process.exit(1); });
