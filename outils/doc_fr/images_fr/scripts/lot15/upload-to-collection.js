// databases/uploads : infobulle « Uploader des données vers <collection> »
const mb = require('../../mb.js'); const fs = require('fs');
const LOC = process.argv[2] === 'racine' ? 'docs/latest/databases/images/upload-icon.png' : 'docs/latest/databases/images/upload-to-collection.png';
(async () => {
  let cid = 'root';
  if (process.argv[2] !== 'racine') {
    const F = __dirname + '/ids_upload.json';
    cid = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)).col : (await mb.api('POST', '/collection', { name: 'Collection d’exemple', description: 'Collection pour stocker les données importées.', parent_id: null })).id;
    fs.writeFileSync(F, JSON.stringify({ col: cid }));
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 700 });
  await page.goto(mb.url(`/collection/${cid}`)); await mb.attendre(page, 1200);
  await page.getByLabel('Importer des données').first().hover(); await page.waitForTimeout(800);
  const t = await page.getByTestId('collection-name-heading').or(page.locator('main h1, main [data-testid="collection-caption"]')).first().boundingBox();
  const tip = await page.getByRole('tooltip').boundingBox();
  const more = await page.locator('main').getByLabel('Plus d’infos').boundingBox();
  const x = t.x - 26, y = t.y - 26;
  await mb.capturer(page, { x, y, width: Math.max(tip.x + tip.width, more.x + 80) + 20 - x, height: (process.argv[2] === 'racine' ? tip.y + tip.height + 14 : Math.max(tip.y + tip.height + 40, t.y + 120)) - y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
