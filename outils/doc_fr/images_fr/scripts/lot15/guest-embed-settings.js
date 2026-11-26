// embedding/guest-embedding : assistant d'intégration d'un tableau de bord en mode invité
const mb = require('../../mb.js'); const ids = require('./ids.json'); const fs = require('fs'); const avecSiteUrl = require('./_siteurl.js');
const LOC = 'docs/latest/embedding/images/guest-embed-settings.png';
(async () => {
  const F = __dirname + '/ids_joli.json';
  let d = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)).dash : null;
  if (!d) {
    const c1 = await mb.api('POST', '/card', { name: 'Produits par catégorie', display: 'bar', collection_id: ids.col, visualization_settings: {},
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 3, aggregation: [['count']], breakout: [['field', 18, null]] } } });
    const c2 = await mb.api('POST', '/card', { name: 'Prix des produits', display: 'bar', collection_id: ids.col, visualization_settings: {},
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 3, aggregation: [['count']], breakout: [['field', 44, { binning: { strategy: 'num-bins', 'num-bins': 8 } }]] } } });
    d = (await mb.api('POST', '/dashboard', { name: 'Joli tableau de bord', collection_id: ids.col })).id;
    const pm = cid => [{ parameter_id: 'p_cat', card_id: cid, target: ['dimension', ['field', 18, null]] }];
    await mb.api('PUT', `/dashboard/${d}`, { parameters: [{ id: 'p_cat', name: 'Catégorie', slug: 'categorie', type: 'string/=', sectionId: 'string' }],
      dashcards: [{ id: -1, card_id: c1.id, row: 0, col: 0, size_x: 12, size_y: 6, parameter_mappings: pm(c1.id), visualization_settings: {} },
                  { id: -2, card_id: c2.id, row: 0, col: 12, size_x: 12, size_y: 6, parameter_mappings: pm(c2.id), visualization_settings: {} }] });
    fs.writeFileSync(F, JSON.stringify({ dash: d, c1: c1.id, c2: c2.id }));
  }
  await mb.api('PUT', `/dashboard/${d}`, { enable_embedding: false, embedding_params: {} }).catch(() => {});
  const { page, fermer } = await mb.ouvrir({ largeur: 1506, hauteur: 1077 });
  await avecSiteUrl(async () => {
    await page.goto(mb.url(`/dashboard/${d}`)); await mb.attendre(page);
    await page.getByLabel('Part', { exact: true }).click(); await page.waitForTimeout(500);
    await page.getByText('Intégrer', { exact: true }).last().click(); await mb.attendre(page, 3000);
    await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/g1.png' });
    // paramètre Catégorie : Modifiable
    const sel = page.getByRole('textbox').filter({ hasText: '' }).and(page.locator('input[value="Désactivé"]')).first();
    if (await sel.count()) { await sel.click(); await page.waitForTimeout(400); await page.getByRole('option', { name: 'Modifiable' }).click(); await mb.attendre(page, 2500); }
    await page.mouse.move(5, 1070); await page.waitForTimeout(400);
    await mb.capturer(page, null, LOC);
  });
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
