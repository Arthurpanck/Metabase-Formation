// embedding/public-links : fenêtre Lien public d'une question avec formats d'export
const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'docs/latest/embedding/images/public-export.png';
(async () => {
  await mb.api('DELETE', `/card/${ids.moyCat}/public_link`).catch(() => {});
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 700 });
  await page.goto(mb.url(`/question/${ids.moyCat}`)); await mb.attendre(page);
  await page.getByLabel('Part', { exact: true }).click(); await page.waitForTimeout(500);
  await page.getByText('Créer un lien public', { exact: true }).click(); await page.waitForTimeout(1500);
  const pop = page.locator('[data-position]').filter({ hasText: 'CSV' }).last();
  await page.getByText('Lien public', { exact: true }).hover(); await page.waitForTimeout(600);
  const m = await pop.boundingBox();
  const f = await page.getByRole('button', { name: 'Filtre' }).boundingBox();
  const h = await page.getByTestId('qb-header').boundingBox();
  const x = Math.min(f.x, m.x) - 40;
  await mb.capturer(page, { x, y: h.y + 4, width: h.x + h.width - x, height: m.y + m.height + 40 - h.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
