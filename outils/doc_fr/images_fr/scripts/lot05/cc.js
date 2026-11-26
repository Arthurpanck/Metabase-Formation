// colonnes personnalisées sur Analytic Events (getting-started/custom-columns)
const { mb, adhocNotebook } = require('./commun.js');
const EX = {
  'Hour of day': ['get-hour', ['field', 35, null]],
  // SQLite (base d'exemple de cette instance) : pas de regexextract -> replace() pour les données de l'aperçu
  'URL Path': ['replace', ['field', 49, null], 'www.piespace.example', ''],
  'Days since creation': ['datetime-diff', ['field', 31, { 'source-field': 45 }], ['field', 35, null], 'day'],
  'Weeks since creation': ['/', ['expression', 'Days since creation'], 7],
  'Account status': ['case', [[['<', ['expression', 'Weeks since creation'], 52], 'New']], { default: 'Existing' }],
};
function requete(n, extra = {}) {
  const expressions = {}; Object.keys(EX).slice(0, n).forEach(k => expressions[k] = EX[k]);
  return { 'source-table': 7, expressions, ...extra };
}
async function cadre(page, box) {   // annotation : cadre bleu arrondi
  await page.evaluate(b => { const d = document.createElement('div');
    Object.assign(d.style, { position: 'fixed', left: b.x + 'px', top: b.y + 'px', width: b.width + 'px', height: b.height + 'px',
      border: '2px solid #509EE3', borderRadius: '10px', zIndex: 99999, pointerEvents: 'none' }); document.body.appendChild(d); }, box);
}
// cadre autour d'une colonne de l'aperçu (en-tête -> bas de l'aperçu)
async function cadreColonne(page, nom, basY) {
  const h = await page.getByTestId('step-preview-button').locator('xpath=ancestor::*[1]').first().boundingBox().catch(() => null);
  const th = await page.locator('[data-testid="header-cell"], [role="columnheader"]').filter({ hasText: nom }).last().boundingBox();
  await cadre(page, { x: th.x - 4, y: th.y - 6, width: th.width + 8, height: basY - th.y + 8 });
}
// écran « étape Colonne personnalisée + aperçu (+ éditeur ouvert) + cadre sur la colonne »
async function ecranCC(LOC, n, { editer = false, saisie = null, largeur = 1350, clip } = {}) {
  const { page, fermer } = await mb.ouvrir({ largeur, hauteur: 1000 });
  await page.goto(adhocNotebook(requete(n)));
  await mb.attendre(page);
  const step = page.getByTestId('step-expression-0-0');
  await step.getByTestId('step-preview-button').click();
  await mb.attendre(page, 2000);
  const nom = Object.keys(EX)[n - 1];
  const prev = await page.getByTestId('preview-root').boundingBox();
  await cadreColonne(page, nom, prev.y + prev.height - 4);
  if (editer) {
    await step.getByTestId('notebook-cell-item').filter({ hasText: nom }).first().click();
    await mb.attendre(page, 800);
    if (saisie) {
      const ed = page.locator('.cm-content').first();
      await ed.click(); await page.keyboard.press('Control+A'); await page.keyboard.type(saisie);
      await page.waitForTimeout(800);
    }
  }
  const sb = await step.boundingBox();
  await mb.capturer(page, clip ? clip(sb, prev) : { x: sb.x - 20, y: sb.y - 40, width: largeur - sb.x + 20 - 20, height: prev.y + prev.height + 10 - (sb.y - 40) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
}
module.exports = { ecranCC, mb, adhocNotebook, EX, requete, cadre, cadreColonne };
const reqFinale = () => requete(5, {
  filter: ['and', ['=', ['expression', 'Account status', { 'base-type': 'type/Text' }], 'New'], ['not-empty', ['expression', 'URL Path', { 'base-type': 'type/Text' }]]],
  aggregation: [['count']], breakout: [['expression', 'Hour of day'], ['expression', 'URL Path']] });
module.exports.reqFinale = reqFinale;
