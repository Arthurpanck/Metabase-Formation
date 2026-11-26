const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/transform.webp';
(async () => {
  const ex = await mb.api('GET', '/transform');
  let t = ex.find(x => x.name === 'Commandes hebdomadaires');
  if (!t) {
    t = await mb.api('POST', '/transform', { name: 'Commandes hebdomadaires', source: { type: 'query', query: { database: 2, type: 'native', native: { query: "SELECT date_trunc('week', created_at) AS semaine, count(*) AS commandes, sum(total) AS total FROM orders GROUP BY 1" } } }, target: { type: 'table', schema: 'public', name: 'commandes_hebdomadaires' } });
    await mb.api('POST', `/transform/${t.id}/run`); await new Promise(r => setTimeout(r, 12000));
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1577, hauteur: 1000 });
  await page.goto(mb.url(`/data-studio/transforms/${t.id}/run`)); await mb.attendre(page, 2000);
  const ouv = page.getByLabel(/^Ouvrir la barre latérale/); if (await ouv.count()) { await ouv.first().click(); await page.waitForTimeout(800); }
  await page.getByPlaceholder(/Ajouter des tags/).first().click(); await page.waitForTimeout(800);
  await page.getByRole('option').first().hover(); await page.waitForTimeout(500);
  await mb.capturer(page, { x: 0, y: 0, width: 1577, height: (await page.getByRole('listbox').boundingBox()).y + (await page.getByRole('listbox').boundingBox()).height + 60 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
