// Libellés réels de l'écran (pour glossaire.py verifier --ecran) : éditeur SQL avec une variable texte, panneau des
// variables, option « Plusieurs valeurs », puis variable de type Date (valeur par défaut). Écrit *.aria.yml + *.png.
// Usage : node ecran.js dossier_sortie   (Metabase sur localhost:3000, session dans outils/metabase/session.txt)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const sid = fs.readFileSync(path.join(__dirname, '../../../outils/metabase/session.txt'), 'utf8').trim();
let n = 0;
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1411, height: 780 }, locale: 'fr-FR' });
  await ctx.addCookies([{ name: 'metabase.SESSION', value: sid, domain: 'localhost', path: '/' }]);
  const page = await ctx.newPage();
  const shot = async nom => { n++; const f = path.join(out, `${String(n).padStart(2, '0')}_${nom}`);
    fs.writeFileSync(f + '.aria.yml', await page.locator('body').ariaSnapshot()); await page.screenshot({ path: f + '.png' }); };
  const q = { type: 'native', database: 1, native: { query: 'SELECT *\nFROM PRODUCTS\nWHERE CATEGORY IN ({{CATEGORY}})',
    'template-tags': { CATEGORY: { id: 'a1b2c3d4-0000-4000-8000-000000000001', name: 'CATEGORY', 'display-name': 'Category', type: 'text' } } } };
  const h = Buffer.from(JSON.stringify({ dataset_query: q, display: 'table', visualization_settings: {} })).toString('base64');
  await page.goto('http://localhost:3000/question#' + h); await page.waitForTimeout(4000);
  await shot('editeur');
  const btn = page.getByRole('img', { name: 'variable icon' }).first();
  if (await btn.count()) { await btn.click().catch(() => {}); await page.waitForTimeout(1200); }
  await shot('variables');
  const pv = page.getByText('Plusieurs valeurs', { exact: true });
  if (await pv.count()) { await pv.first().click().catch(() => {}); await page.waitForTimeout(800); }
  await shot('plusieurs_valeurs');
  // type Date : réglages de la valeur par défaut (vérification « date du jour »)
  const typ = page.getByTestId('variable-type-select');
  if (await typ.count()) { await typ.click(); await page.waitForTimeout(500); await page.getByRole('option', { name: 'Date', exact: true }).click().catch(() => {}); await page.waitForTimeout(800); }
  await shot('type_date');
  const def = page.getByText(/Sélectionner une valeur par défaut|valeur par défaut/i).last();
  if (await def.count()) { await def.click().catch(() => {}); await page.waitForTimeout(1000); }
  await shot('date_defaut');
  await b.close();
})();
