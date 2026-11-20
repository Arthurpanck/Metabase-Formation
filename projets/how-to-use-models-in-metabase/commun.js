/**
 * Outils communs aux quatre parties du scénario (scenes_a.js … scenes_d.js) de « How to use models in Metabase » (056).
 * Repris des projets précédents (PIÈGES v15, v22, v31, v32, v34, v41, v43).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const P = () => M.page;
  const { at, anchor, sleep, log } = M;
  const ids = () => JSON.parse(fs.readFileSync(path.join(M.projetDir || __dirname, 'ids.json')));
  const N = JSON.parse(fs.readFileSync(path.join(__dirname, 'noms.json')));

  /** Fautes de la traduction 0.65 (« Aujourd''hui » : apostrophes doublées) corrigées à l'affichage (PIÈGES v15).
   *  À installer une fois, avant le premier goto. */
  async function corrigerTraduction() {
    if (M.__corrige || process.env.TRADUCTION_BRUTE === '1') return;   // une seule route, quelle que soit la partie qui l'installe
    M.__corrige = true;
    const page = P(), origine = new URL(M.cfg.base).origin;
    await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json);
            for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(x => x.replace(/''/g, "'"));
            }
            // texte de la persistance des modèles resté en anglais en 0.65.6.2 : la clé officielle porte « $${ 0 } » (partie D)
            const tr = j.translations || {};
            for (const msgs of Object.values(tr)) for (const [k, v] of Object.entries(msgs)) {
              if (/^This will create a table for each of your models/.test(k) && k.includes('$${ 0 }')) {
                const k2 = k.replace('$${ 0 }', '${ 0 }');
                const v2 = { ...v, msgid: k2, msgstr: (v.msgstr || []).map(x => x.replace('$${ 0 }', '${ 0 }')) };
                msgs[k2] = v2; (tr[''] = tr[''] || {})[k2] = v2;
              }
            }
            return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
          } catch (e) { return m; }
        });
      await route.fulfill({ response: rep, body: html });
    });
  }

  /** Fonctions d'IA de la 0.65 absentes de l'original (Metabot, « Exploration IA », « Document », aide de l'éditeur SQL),
   *  et bulles d'URL de Chrome au survol des liens (href retiré pendant le survol, remis au clic : cliquerLien).
   *  L'observateur meurt avec la page : à rappeler après CHAQUE goto. */
  const nettoyer = () => P().evaluate(() => {
    const f = () => {
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|^.{0,20}Document$/.test(e.textContent.trim())) e.style.display = 'none'; });
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '')) b.style.display = 'none'; });
      document.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; });
      document.querySelectorAll('[role=tooltip]').forEach(e => { if (/^Ctrl\+clic pour ouvrir/.test(e.textContent.trim())) e.style.visibility = 'hidden'; });
      document.querySelectorAll('a[href]:not([data-href])').forEach(a => { a.dataset.href = a.getAttribute('href'); a.removeAttribute('href'); });
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  });
  /** clic sur un lien dont nettoyer() a retiré le href : on remet le href juste avant le clic */
  async function cliquerLien(loc) {
    await loc.evaluate(e => { const a = e.closest('a') || e; if (a.dataset && a.dataset.href) a.setAttribute('href', a.dataset.href); });
    await loc.click({ timeout: 15000 });
  }
  /** ancres d'une coupe calées sur la grille 30 i/s (PIÈGES v22, v31) : [avant le goto, après le rendu] */
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  /** coupe franche vers une URL à l'instant t : anchor avant le goto, mise en place (await prep()), anchor après le rendu,
   *  puis recalage du tempo (PIÈGES v33) */
  async function coupe(t, url, prep) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    await P().goto(M.cfg.base + url);
    await nettoyer();
    if (prep) await prep();
    anchor(b); M.recaler(b);
  }
  /** clic « souris » réel (titres de cartes de tableau de bord : href="#", navigation sur un vrai geste) */
  async function clicSouris() { await P().mouse.down(); await sleep(80); await P().mouse.up(); }
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  /** URL d'une question ad hoc */
  const adhoc = (dataset_query, display = 'table', vs = {}, prefix = '/question') =>
    prefix + '#' + Buffer.from(JSON.stringify({ dataset_query, display, displayIsLocked: true, visualization_settings: vs })).toString('base64');

  return { P, ids, N, corrigerTraduction, nettoyer, cliquerLien, grille, coupe, clicSouris, dlg, adhoc };
};
