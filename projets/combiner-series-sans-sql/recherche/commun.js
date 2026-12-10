// Outils communs des scripts d'exploration (recherche, partie 1) : session admin, captures PNG + arbre d'accessibilité.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const B = 'http://localhost:3000';
module.exports = async function (out, corps) {
  fs.mkdirSync(out, { recursive: true });
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1600, height: 900 }, locale: 'fr-FR' });
  await ctx.request.post(B + '/api/session', { data: { username: 'demo@example.com', password: 'Demo-Pass-2026!' } });
  const p = await ctx.newPage();
  let n = 0;
  const cap = async (nom) => { const f = path.join(out, `${String(++n).padStart(2, '0')}_${nom}`); await p.waitForTimeout(900);
    await p.screenshot({ path: f + '.png' }); fs.writeFileSync(f + '.aria.yml', await p.locator('body').ariaSnapshot().catch(e => String(e))); console.log('capture', f); };
  const dlg = () => p.getByRole('dialog').filter({ visible: true }).last();
  try { await corps({ p, cap, dlg, ids, B, ctx }); console.log('FINI'); }
  catch (e) { console.log('ÉCHEC', e.message.split('\n')[0]); await cap('echec'); }
  await br.close();
};
