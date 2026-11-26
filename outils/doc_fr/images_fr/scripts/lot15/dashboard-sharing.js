// embedding/public-links : bouton Partager d'un tableau de bord survolé (infobulle)
const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'docs/latest/embedding/images/dashboard-sharing.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${ids.dash}?tab=4`)); await mb.attendre(page);
  await page.evaluate(() => document.querySelectorAll('[data-testid="app-bar"]').forEach(e => e.style.visibility = 'hidden'));
  const b = page.getByLabel('Part', { exact: true });
  await b.hover(); await page.waitForTimeout(700);
  const t = await page.getByTestId('dashboard-name-heading').first().boundingBox();
  const more = await page.getByLabel('Déplacer, mettre à la corbeille, et plus…').boundingBox();
  const tip = await page.getByRole('tooltip').boundingBox().catch(() => null);
  console.log('tip', tip);
  const x = t.x - 20, y = Math.min(t.y - 22, tip ? tip.y - 12 : 1e9);
  const card = await page.getByText('Objectif de chiffre d’affaires du trimestre', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x, y, width: more.x + more.width + 18 - x, height: card.y + 26 - y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
