// tour-of-metabase : relier un filtre aux cartes (mode édition, filtre Période sélectionné, copie FR d'E-commerce Insights)
const mb = require('../../mb.js'); const { execFileSync } = require('child_process');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/connect-filter-to-cards.webp';
(async () => {
  const id = execFileSync('node', [__dirname + '/ecommerce-fr.js']).toString().trim();
  const { page, fermer } = await mb.ouvrir({ largeur: 1569, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${id}`)); await mb.attendre(page, 3000);
  await page.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await mb.attendre(page, 1000);
  await page.getByText('Période', { exact: true }).first().click(); await mb.attendre(page, 1000);
  await page.mouse.move(1560, 890); await page.waitForTimeout(300);
  const t = await page.getByText('Vue d’ensemble', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: t.y - 14, width: 1569, height: 634 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
