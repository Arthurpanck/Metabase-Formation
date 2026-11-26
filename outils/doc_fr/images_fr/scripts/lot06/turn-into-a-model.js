const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/turn-into-a-model.png';
(async () => {
  let c = (await mb.api('GET', '/collection/7/items?models=card')).data.find(x => x.name === 'Produits');
  if (!c) c = await mb.api('POST', '/card', { name: 'Produits', display: 'table', collection_id: 7, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 3 } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 700 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 2000);
  const btns = page.getByTestId('qb-header-action-panel').locator('button');
  await btns.last().click(); await page.waitForTimeout(700);
  const it = page.getByRole('menuitem', { name: /modèle/ });
  console.log(await page.getByRole('menu').innerText());
  await it.hover(); await page.waitForTimeout(400);
  const m = await page.getByRole('menu').boundingBox();
  await mb.capturer(page, { x: m.x + m.width + 15 - 600, y: m.y - 52, width: 600, height: Math.max(390, m.height + 90) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
