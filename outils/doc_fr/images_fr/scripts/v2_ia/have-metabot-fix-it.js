// have-metabot-fix-it.png : requête SQL en erreur, avec le bouton « Laissez Metabot le corriger ».
const mb = require('../../mb.js');
const LOC = 'docs/latest/ai/images/have-metabot-fix-it.png';
const SQL = `-- Les dix produits les mieux notés
SELECT
    id,
    title,
    category,
    price,
    rating
FROM products
 rating IS NOT NULL  -- Exclure les produits sans note
ORDER BY rating DESC
LIMIT 10;`;
(async () => {
  const q = { dataset_query: { database: 1, type: 'native', native: { query: SQL, 'template-tags': {} } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2500);
  await page.getByTestId('run-button').first().click(); await mb.attendre(page, 2500);
  const bouton = page.getByRole('button', { name: /Laissez Metabot/ });
  await bouton.waitFor({ timeout: 30000 });
  await page.mouse.move(1050, 880); await page.waitForTimeout(500);
  const ed = await page.getByTestId('native-query-top-bar').boundingBox();
  const b = await bouton.boundingBox();
  const y0 = ed.y + ed.height;
  await mb.capturer(page, { x: 0, y: y0, width: 1100, height: b.y + b.height + 50 - y0 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
