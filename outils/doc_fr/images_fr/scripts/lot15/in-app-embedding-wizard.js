// embedding/chart + dashboard : assistant d'intégration d'une question (invité, publiée, paramètre verrouillé)
const mb = require('../../mb.js'); const ids = require('./ids.json'); const fs = require('fs'); const avecSiteUrl = require('./_siteurl.js');
const LOC = 'docs/latest/embedding/images/in-app-embedding-wizard.png';
(async () => {
  const F = __dirname + '/ids_wizq.json';
  let id = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)).card : null;
  if (!id) id = (await mb.api('POST', '/card', { name: 'Commandes par ID utilisateur', display: 'table', collection_id: ids.col, visualization_settings: {},
    dataset_query: { database: 1, type: 'native', native: { query: 'SELECT * FROM ORDERS WHERE {{user_id}} ORDER BY USER_ID',
      'template-tags': { user_id: { id: 'a1b2c3d4-0000-4000-8000-000000000015', name: 'user_id', 'display-name': 'ID utilisateur', type: 'dimension', dimension: ['field', 11, null], 'widget-type': 'id' } } } } })).id;
  fs.writeFileSync(F, JSON.stringify({ card: id }));
  await mb.api('PUT', `/card/${id}`, { enable_embedding: false, embedding_params: {} }).catch(() => {});
  const { page, fermer } = await mb.ouvrir({ largeur: 1651, hauteur: 961 });
  await avecSiteUrl(async () => {
    await page.goto(mb.url(`/question/${id}`)); await mb.attendre(page);
    await page.getByLabel('Part', { exact: true }).click(); await page.waitForTimeout(500);
    await page.getByText('Intégrer', { exact: true }).last().click(); await mb.attendre(page, 2500);
    await page.getByRole('button', { name: 'Publier' }).click(); await mb.attendre(page, 2500);
    const sel = page.locator('input[value="Désactivé"]').first();
    await sel.click(); await page.waitForTimeout(400);
    await page.getByRole('option', { name: 'Verrouillé' }).click(); await mb.attendre(page, 2500);
    const pm = page.getByRole('button', { name: 'Publier les modifications' });
    if (await pm.count()) { await pm.click(); await mb.attendre(page, 2500); }
    await page.locator('input[value="Verrouillé"]').first().click(); await page.waitForTimeout(500);
    await page.getByRole('option', { name: 'Verrouillé' }).hover(); await page.waitForTimeout(300);
    await mb.capturer(page, null, LOC);
  });
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
