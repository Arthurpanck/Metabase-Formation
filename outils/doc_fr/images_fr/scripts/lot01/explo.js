// outils communs explorateur de métriques
const { mb } = require('./commun.js');
const ids = require('./metriques-ids.json');
async function ouvrirExplorateur(opts = {}) {
  const o = await mb.ouvrir({ largeur: 1466, hauteur: 810, ...opts });
  await o.page.goto(mb.url('/explore#' + Buffer.from(JSON.stringify({ f: [{ t: 'metric', i: ids.commandes }] })).toString('base64'))); await mb.attendre(o.page, 1500);
  return o;
}
async function ajouter(page, texte, choix) {
  const zone = page.locator('.cm-content').first();
  await zone.click(); await page.keyboard.press('End');
  await page.keyboard.type(texte, { delay: 60 }); await page.waitForTimeout(1200);
  if (choix) { await page.getByRole('option', { name: choix }).first().click().catch(async () => { await page.getByText(choix, { exact: true }).last().click(); }); await mb.attendre(page, 1500); }
}
// état de l'explorateur par URL : f = liste de sources {t:'metric', i:id}
async function ouvrirEtat(etat, opts = {}) {
  const o = await mb.ouvrir({ largeur: 1466, hauteur: 862, ...opts });
  await o.page.goto(mb.url('/explore#' + Buffer.from(JSON.stringify(etat)).toString('base64'))); await mb.attendre(o.page, 1800);
  return o;
}
module.exports = { ouvrirEtat, ids, ouvrirExplorateur, ajouter };
