// next-steps : options de comportement au clic (mode édition, copie FR d'E-commerce Insights)
const mb = require('../../mb.js'); const { execFileSync } = require('child_process');
const LOC = 'cdn.metabase.com/learn/images/next-steps/click-behavior.webp';
(async () => {
  const id = execFileSync('node', [__dirname + '/ecommerce-fr.js']).toString().trim();
  execFileSync('node', [__dirname + '/ecommerce-carte12.js', id]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${id}`)); await mb.attendre(page, 3000);
  await page.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await mb.attendre(page, 1000);
  const card = page.locator('[data-testid="dashcard"]').filter({ hasText: 'Chiffre d’affaires et commandes dans le temps' }).first();
  await card.hover(); await page.waitForTimeout(600);
  const labels = await card.locator('[aria-label]').evaluateAll(bs => bs.map(b => b.getAttribute('aria-label'))); console.log(labels.join(' | '));
  await card.locator('[aria-label*="lic" i]').first().click(); await mb.attendre(page, 1000);
  await page.mouse.move(1450, 880); await page.waitForTimeout(400);
  const f = await page.getByText('Période', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 22, width: 1512, height: 640 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
