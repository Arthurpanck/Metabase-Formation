// embedding : menu Partager d'un tableau de bord, option Intégrer survolée
const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'docs/latest/embedding/images/sharing-embed.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${ids.dash}?tab=5`)); await mb.attendre(page);
  await page.getByLabel('Part', { exact: true }).click(); await page.waitForTimeout(500);
  const integrer = page.getByRole('button', { name: 'Intégrer' }).or(page.getByText('Intégrer', { exact: true })).last();
  await integrer.hover(); await page.waitForTimeout(400);
  const t = await page.getByRole('heading', { name: 'Aperçu e-commerce' }).or(page.getByTestId('dashboard-name-heading')).first().boundingBox();
  const m = await page.locator('[data-position]').filter({ hasText: 'Créer un lien public' }).last().boundingBox();
  const x = t.x - 22, y = t.y - 22;
  await mb.capturer(page, { x, y, width: m.x + m.width + 12 - x, height: m.y + m.height + 16 - y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
