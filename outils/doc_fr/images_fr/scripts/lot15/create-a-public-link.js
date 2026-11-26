// embedding/public-links : menu Partager d'une question, « Créer un lien public » survolé
const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'docs/latest/embedding/images/create-a-public-link.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 700 });
  await page.goto(mb.url(`/question/${ids.parCat}`)); await mb.attendre(page);
  const labels = await page.locator('[data-testid="qb-header"] button').evaluateAll(b => b.map(x => x.getAttribute('aria-label') + '|' + x.textContent));
  console.log(labels);
  await page.getByLabel('Part', { exact: true }).click(); await page.waitForTimeout(500);
  await page.getByText('Créer un lien public', { exact: true }).hover(); await page.waitForTimeout(400);
  const h = await page.getByTestId('qb-header').boundingBox();
  const m = await page.locator('[data-position]').filter({ hasText: 'Créer un lien public' }).last().boundingBox();
  await mb.capturer(page, { x: h.x, y: h.y, width: h.width, height: m.y + m.height + 20 - h.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
