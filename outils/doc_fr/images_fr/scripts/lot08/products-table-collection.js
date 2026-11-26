// serialization : collection Automatically Generated Dashboards après « Enregistrer ceci » sur la radiographie de Products
// (v65 : le tableau de bord est enregistré directement dans cette collection, avec ses questions)
const mb = require('../../mb.js'); const masquer = require('./masquer.js');
const LOC = 'cdn.metabase.com/learn/images/serialization/products-table-collection.png';
(async () => {
  const c = (await mb.api('GET', '/collection')).find(x => x.name === 'Automatically Generated Dashboards');
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 560 });
  await page.goto(mb.url(`/collection/${c.id}`)); await mb.attendre(page, 1500);
  await masquer(page, ['Nos analyses', 'Votre collection personnelle', 'Examples', 'Corbeille', 'Automatically Generated Dashboards']);
  await mb.capturer(page, { x: 0, y: 53, width: 1400, height: 507 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
