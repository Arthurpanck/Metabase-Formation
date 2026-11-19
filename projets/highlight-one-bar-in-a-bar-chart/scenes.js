/**
 * « Highlight one bar in a bar chart | Metabase tutorial » (026) — Metabase 0.65 en français, fenêtre sur fond clair.
 * Instants = vidéo d'origine (storyboard.json, relevés de l'agent Analyse). clickAt/hoverAt(t, …) : le curseur ARRIVE à t.
 * Démo : question « Gizmos » terminée (aperçu), puis Nouveau → Question → Products, Nombre de lignes par Category,
 * deux métriques CountIf (« Gizmos », « Hors Gizmos »), retrait de « Nombre », Empiler, couleurs des deux séries.
 */
const fs = require('fs'), path = require('path');
/** traduction Crowdin 0.65.6.1 : apostrophes doublées (« s''évaluer » dans l'aide de CountIf) corrigées dans le document HTML
 *  (même méthode que projets/how-to-use-dashboard-filters/scenes_c.js, PIEGES v15) */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs))
            if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(x => x.replace(/''/g, "'"));
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const IDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const NOM_A = 'Gizmos', NOM_B = 'Hors Gizmos';
  const COULEUR_A = process.env.COULEUR_A || '#ED8535', COULEUR_B = process.env.COULEUR_B || '#C7EAEA';

  // ---- sélecteurs ----
  const main = () => P().getByRole('main').first();
  const pop = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  const nouveau = () => P().getByRole('button', { name: 'Nouveau' }).first();
  const visualiser = () => P().getByRole('button', { name: 'Visualiser' });
  const termine = () => P().getByRole('button', { name: 'Terminé' }).filter({ visible: true }).last();
  const versTableau = () => P().getByRole('radio', { name: 'Basculer vers les données' }).locator('..');
  const versGraphique = () => P().getByRole('radio', { name: 'Basculer vers la visualisation' }).locator('..');
  const engrenageBas = () => main().getByRole('group').filter({ has: P().getByRole('button', { name: 'Visualisation', exact: true }) })
    .getByRole('button', { name: 'gear icon' });
  const side = () => P().getByRole('complementary').filter({ has: P().getByRole('tablist') });
  const onglet = (nom) => side().getByRole('tab', { name: nom, exact: true });
  const serie = (nom) => side().getByRole('button', { name: new RegExp('^grabber icon #[0-9A-F]{6} ' + nom + '( chevrondown icon)? ellipsis icon close icon$', 'i') });
  const pastilleSerie = (nom) => serie(nom).getByRole('button', { name: /^#[0-9A-F]{6}$/i });
  const radio = (nom) => side().getByRole('radio', { name: nom, exact: true });

  /** arrivée du curseur à ta, clic à tc */
  async function clic(ta, tc, loc, o = {}) {
    if (tc - ta > 0.12) {
      await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.5 });
      await clickAt(tc, loc, { ...o, dur: 0.05 });
    } else await clickAt(tc, loc, { ...o, dur: o.dur ?? 0.5 });
  }
  /** frappe régulière de t0 à t1 */
  async function taper(t0, t1, texte) {
    await at(t0); anchor(t0);
    const n = texte.length, st = Date.now(), d = Math.max(0, (t1 - t0) * 1000);
    for (let i = 0; i < n; i++) {
      await P().keyboard.insertText(texte[i]);
      if (!M.DEBUG) { const w = st + ((i + 1) / n) * d - Date.now(); if (w > 0) await sleep(w); }
    }
    if (t1 > t0 + 0.06) anchor(t1);
  }
  /** valide la suggestion d'autocomplétion surlignée (Tab) */
  async function valider(t, attendu) {
    await at(t);
    const o = P().getByRole('listbox').filter({ visible: true }).getByRole('option', { selected: true }).filter({ hasText: attendu });
    await o.first().waitFor({ timeout: 8000 }).catch(() => log('pas de suggestion « ' + attendu + ' » à ' + t));
    await sleep(200);
    await P().keyboard.press('Tab'); anchor(t);
  }
  const editeur = () => P().locator('.cm-content').filter({ visible: true }).last();
  /** centre d'une cellule du tableau : colonne repérée par son en-tête, n-ième ligne */
  async function cellule(entete, ligne) {
    const h = await P().getByTestId('header-cell').filter({ hasText: new RegExp('^' + entete + '$') }).first().boundingBox();
    const ys = [];
    for (const c of await P().locator('[data-testid="cell-data"]').all()) {
      const b = await c.boundingBox();
      if (b && b.y > h.y + 10 && Math.abs(b.x + b.width / 2 - (h.x + h.width / 2)) < h.width / 2) ys.push(Math.round(b.y + b.height / 2));
    }
    ys.sort((a, b) => a - b);
    const lignes = ys.filter((y, i) => i === 0 || y - ys[i - 1] > 4);   // une valeur par ligne (QA : 2 cellules par ligne)
    return { x: h.x + h.width / 2, y: lignes[Math.min(ligne, lignes.length - 1)] };
  }
  async function texteEditeur() { return (await editeur().innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); }

  return {
    // 0 → 26,2 s — phrases 0 à 4 : la question « Gizmos » terminée, réglages ouverts (onglet Données). 0-5,6 : carte titre.
    async apercu() {
      const page = P();
      await corrigerTraduction(page, BASE);
      await page.goto(BASE + '/question/' + IDS.gizmos);
      await main().getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(800);
      await engrenageBas().click();
      await onglet('Données').waitFor({ timeout: 15000 });
      await sleep(600);
      // ligne « Modifié il y a … par … » sous le titre (absente de l'original) : masquée
      await page.evaluate(() => { for (const e of document.querySelectorAll('main *')) if (e.children.length === 0 && /^Modifié /.test(e.textContent || '')) e.style.visibility = 'hidden'; });
      await M.moveTo(200, 600, 0.05);   // souris réelle dans le panneau (pas d'infobulle) ; curseur factice caché
      await page.evaluate(() => window.__fcSet && window.__fcSet(-100, -100));
      await sleep(500);
      M.recaler(0); anchor(0); await shot('gizmos');
    },

    // 26,2 → 41 s — phrase 5 : Nouveau → Question → Products ; Nombre de lignes par Category
    async nouvelle() {
      const page = P();
      await clic(26.95, 27.25, nouveau(), { dur: 0.7 });   // QA : arrivée ≈ 27,3 dans l'original
      const q = page.getByRole('menuitem', { name: 'Question' });
      await q.waitFor({ timeout: 10000 });
      await q.evaluate(e => { const a = e.closest('a') || e.querySelector('a') || e; if (a.getAttribute('href')) a.setAttribute('href', '/question/notebook'); }).catch(() => {});
      await shot('menu_nouveau');
      await clic(27.6, 28.2, q, { dur: 0.3 });
      const sdb = page.getByText('Sample Database', { exact: true }).first();
      await sdb.waitFor({ timeout: 20000 }); anchor(28.45); await shot('selecteur');
      // original : onglet « Tables » de la fenêtre « Pick your starting data » ; 0.65 : mini-menu Sample Database → table
      await clic(29.8, 30.0, sdb, { dur: 0.6 });
      const products = page.getByRole('menuitem', { name: 'table icon Products' }).first();
      await products.waitFor({ timeout: 10000 }); anchor(30.2); await shot('tables');
      await hoverAt(30.9, page.getByRole('menuitem', { name: 'table icon People' }).first(), { dur: 0.5, ox: 0.3 });
      await clic(31.4, 31.9, products, { dur: 0.4, ox: 0.3 });
      const metrique = page.getByText(/^Choisissez une fonction ou une métrique/).first();
      await metrique.waitFor({ timeout: 20000 }); anchor(32.1); await shot('editeur');
      await clic(33.6, 33.95, metrique, { dur: 0.6 });
      const nb = pop().getByText('Nombre de lignes', { exact: true }).first();
      await nb.waitFor({ timeout: 10000 }); anchor(34.15); await shot('metriques');
      await clic(35.0, 36.1, nb, { dur: 0.5 });
      const grp = page.getByText(/^Choisissez une colonne pour regrouper/).first();
      await grp.waitFor({ timeout: 10000 }); anchor(36.3); await shot('nombre');
      await clic(36.6, 37.3, grp, { dur: 0.5 });
      const cat = pop().getByText('Category', { exact: true }).first();
      await cat.waitFor({ timeout: 10000 }); anchor(37.5); await shot('colonnes');
      await clic(37.8, 38.1, cat, { dur: 0.3 });
      await page.getByTestId('breakout-step').getByText('Category').first().waitFor({ timeout: 10000 }).catch(() => log('regroupement ?'));
      anchor(38.3); await shot('par_category');
      await clic(40.0, 41.0, visualiser(), { dur: 0.8 });
      await main().getByText('Widget', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(300); anchor(41.3); await shot('barres_bleues');
      await hoverAt(42.0, null, { xy: await (async () => { const b = await box(P().getByRole('button', { name: 'Visualisation', exact: true })); return { x: b.x + 130, y: b.y + 8 }; })(), dur: 0.7 });
    },

    // 47,4 → 89,8 s — phrases 7 à 11 : vue tableau (Category / Nombre), curseur posé sur la bascule
    async tableau() {
      const page = P();
      await clic(47.9, 48.45, versTableau(), { dur: 0.9 });
      await page.getByTestId('cell-data').getByText('Gizmo', { exact: true }).first().waitFor({ timeout: 20000 });
      anchor(48.65); await shot('tableau_nombre');
      await hoverAt(49.2, versTableau(), { dur: 0.3, ox: 0.6 });
    },

    // 89,8 → 130,7 s — phrases 12 à 16 : éditeur, deux métriques CountIf
    async metriques() {
      const page = P();
      const ed = page.getByRole('button', { name: /Éditeur/ }).first();
      await clic(89.8, 90.5, ed, { dur: 1.0 });
      const etape = page.getByTestId('aggregate-step');
      await etape.waitFor({ timeout: 15000 }); anchor(90.7); await shot('notebook');
      const plus = () => etape.getByLabel('add icon').first();
      await clic(92.6, 93.0, plus(), { dur: 0.8 });
      const expr = () => pop().getByText('Expression personnalisée', { exact: true });
      await expr().waitFor({ timeout: 10000 }); anchor(93.15); await shot('liste_metriques');
      await clic(94.3, 94.75, expr(), { dur: 0.4 });
      await editeur().waitFor({ timeout: 10000 }); anchor(94.95); await shot('editeur_expression');
      await taper(95.4, 96.2, 'CountIf(');
      await shot('aide_countif');
      await taper(102.9, 103.6, '[Cat');       // QA : « [ » vers 103,0, Category validé vers 104,6
      await valider(104.5, 'Category');
      await taper(105.2, 108.4, ' = "Gizmo"');
      log('expression 1 :', await texteEditeur()); await shot('expression_1');
      const nom = () => page.getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
      await clic(108.8, 109.4, nom(), { dur: 0.5, ox: 0.15 });
      await taper(110.3, 111.5, NOM_A); await shot('nom_1');
      await clic(111.9, 112.4, termine(), { dur: 0.4 });
      await etape.getByText(NOM_A, { exact: true }).first().waitFor({ timeout: 10000 }); anchor(112.6); await shot('metrique_1');

      await clic(113.8, 114.5, plus(), { dur: 0.8 });
      await expr().waitFor({ timeout: 10000 }); anchor(114.7);
      await clic(115.6, 116.0, expr(), { dur: 0.4 });
      await editeur().waitFor({ timeout: 10000 }); anchor(116.2);
      await taper(116.6, 117.8, 'CountIf(');
      await taper(118.3, 118.8, '[Cat');
      await valider(119.3, 'Category');
      await taper(119.8, 122.8, ' != "Gizmo"');
      log('expression 2 :', await texteEditeur()); await shot('expression_2');
      await clic(125.9, 126.5, nom(), { dur: 0.6, ox: 0.15 });
      await taper(126.9, 129.0, NOM_B); await shot('nom_2');
      await clic(129.3, 129.6, termine(), { dur: 0.3 });
      await etape.getByText(NOM_B, { exact: true }).first().waitFor({ timeout: 10000 }); anchor(129.8); await shot('metrique_2');
      await clic(130.4, 131.2, visualiser(), { dur: 0.6 });
      await page.getByTestId('cell-data').getByText('Gizmo', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(200); anchor(131.9); await shot('tableau_3');
    },

    // 131 → 152 s — phrases 17 et 18 : survol des cellules 0 / 51 du tableau
    async cellules() {
      await hoverAt(134.0, null, { xy: await cellule(NOM_A, 0), dur: 1.2 });
      await hoverAt(136.0, null, { xy: await cellule(NOM_A, 2), dur: 0.9 });
      await hoverAt(140.0, null, { xy: await cellule(NOM_B, 1), dur: 1.2 });
      await hoverAt(142.2, null, { xy: await cellule(NOM_B, 2), dur: 0.9 }); await shot('cellules');
      const c = await cellule(NOM_B, 2);
      await hoverAt(150.0, null, { xy: { x: c.x + 10, y: c.y + 40 }, dur: 1.2 });
    },

    // 152,4 → 197 s — phrases 19 à 26 : graphique, réglages, retrait de « Nombre », Empiler, couleurs
    async reglages() {
      const page = P();
      await clic(152.9, 153.6, versGraphique(), { dur: 1.2 });
      await main().getByText('Widget', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(153.8); await shot('graphique_3');
      await clic(158.4, 159.25, engrenageBas(), { dur: 1.2 });
      await onglet('Données').waitFor({ timeout: 15000 }); anchor(159.5); await shot('reglages_donnees');
      await hoverAt(162.0, serie('Nombre').getByRole('textbox'), { dur: 1.0, ox: 0.12 });
      const croix = serie('Nombre').getByRole('button', { name: 'close icon' });
      await clic(170.5, 171.2, croix, { dur: 0.8 });
      await serie('Nombre').waitFor({ state: 'hidden', timeout: 10000 }); anchor(171.4); await shot('sans_nombre');
      const sb = await box(serie(NOM_B));
      await hoverAt(172.8, null, { xy: { x: sb.x + 20, y: sb.y + 70 }, dur: 1.0 });
      await clic(178.4, 179.2, onglet('Affichage'), { dur: 1.0 });
      await radio('Empiler').waitFor({ timeout: 10000 }); anchor(179.4); await shot('affichage');
      await clic(181.4, 183.3, radio('Empiler'), { dur: 1.0 });
      await sleep(300); anchor(183.5); await shot('empile');
      await clic(187.4, 187.8, onglet('Données'), { dur: 1.0 });
      await serie(NOM_B).waitFor({ timeout: 10000 }); anchor(188.0);
      await clic(188.6, 189.3, pastilleSerie(NOM_B), { dur: 0.6 });
      const pal = () => P().getByRole('dialog').filter({ visible: true }).last();
      await pal().getByRole('button', { name: COULEUR_B, exact: true }).first().waitFor({ timeout: 10000 }).catch(() => log('pas de ' + COULEUR_B));
      anchor(189.5); await shot('palette');
      log('palette :', (await pal().getByRole('button').evaluateAll(es => es.map(e => e.getAttribute('aria-label') || e.textContent))).join(' '));
      await clic(190.0, 191.45, pal().getByRole('button', { name: COULEUR_B, exact: true }).first(), { dur: 0.6 });
      await sleep(300); anchor(191.65); await shot('couleur_b');
      await clic(192.4, 192.8, pastilleSerie(NOM_A), { dur: 0.6 });
      await pal().getByRole('button', { name: COULEUR_A, exact: true }).first().waitFor({ timeout: 10000 }).catch(() => log('pas de ' + COULEUR_A));
      anchor(193.0);
      await clic(194.0, 194.9, pal().getByRole('button', { name: COULEUR_A, exact: true }).first(), { dur: 0.6 });
      await sleep(300); anchor(195.1); await shot('couleur_a');
      const pb = await box(side().getByRole('tablist'));
      await hoverAt(196.0, null, { xy: { x: pb.x + 150, y: pb.y + 470 }, dur: 1.0 });
      await at(213.4); anchor(213.4); await shot('fin');
    },
  };
};
