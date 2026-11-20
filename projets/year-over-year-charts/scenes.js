/**
 * Scénario de « Year over year charts | Metabase tutorial » (050), rejoué dans Metabase 0.65 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json).
 * 0-36 s : tableau de bord « Performance du chiffre d'affaires » (tour caméra au montage), ouverture de la question
 * « Chiffre d'affaires sur un an » ; 36,4 : accueil ; 39,4 : Nouveau → Question → Orders ; Somme de Total par Created At: Mois,
 * aperçu ; 63,15-67,5 : coup d'œil à la question enregistrée (l'original passe d'une fenêtre macOS à l'autre : ici une coupe
 * vers la question puis retour à l'éditeur, aperçu rouvert entre deux ancres) ; agrégation Offset(Sum([Total]), -1)
 * « Il y a 1 mois » puis -12 « Il y a 1 an » ; Visualiser, tableau ; filtre après le résumé « cette année » ; barres ;
 * réglages : axe Y non divisé, série renommée, séries réordonnées ; 259,05 : écran de fin (montage.fin_logo).
 */
const fs = require('fs');
const path = require('path');

/** Faute de la traduction Metabase 0.65.6.1 visible ici (« Aujourd''hui » du sélecteur de dates) : apostrophes doublées
 *  corrigées à l'affichage (reprise de projets/how-to-use-dashboard-filters/scenes_c.js, PIÈGES v15). TRADUCTION_BRUTE=1 : sans. */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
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
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const TXT = JSON.parse(fs.readFileSync(path.join(__dirname, 'noms.json')));
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const lecture = (k) => P().getByRole('button', { name: 'play icon' }).nth(k);   // ▶ « Aperçu » de l'étape k
  const visualiser = () => P().getByRole('button', { name: 'Visualiser', exact: true }).filter({ visible: true }).last();

  /** fonctions d'IA de la 0.65 absentes de l'original (menu Nouveau, Metabot) : masquées ; à réinstaller après chaque goto */
  const sansIA = () => P().evaluate(() => {
    const f = () => {
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|Document/.test(e.textContent)) e.style.display = 'none'; });
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '') || /Metabot/.test(b.textContent)) b.style.display = 'none'; });
      document.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; });
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  });
  /** clic « souris » (titre de carte de tableau de bord : href="#", navigation sur un vrai geste) */
  async function clicSouris() { await P().mouse.down(); await sleep(80); await P().mouse.up(); }
  /** frappe régulière de « texte » entre t0 et t1 (vrais événements clavier) */
  async function taper(t0, t1, texte) {
    await at(t0); anchor(t0);
    const n = [...texte].length, st = Date.now();
    let i = 0;
    for (const ch of texte) {
      await P().keyboard.type(ch);
      i++;
      if (!M.DEBUG) { const w = st + (i / n) * (t1 - t0) * 1000 - Date.now(); if (w > 0) await sleep(w); }
    }
    anchor(t1);
  }
  /** graphique rendu (chemins SVG présents dans la zone de visualisation) */
  async function graphique() {
    await P().waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 10, null, { timeout: 20000 }).catch(() => log('graphique non détecté'));
    await sleep(300);
  }
  const contenu = () => P().locator('.cm-content').first().innerText();
  // même question ad hoc que celle construite (Somme de Total par Created At: Mois), rouverte après le coup d'œil
  const urlEditeur = '/question/notebook#' + Buffer.from(JSON.stringify({ dataset_query: { database: 1, type: 'query', query: {
    'source-table': ids.orders, aggregation: [['sum', ['field', ids.champs.TOTAL, null]]],
    breakout: [['field', ids.champs.CREATED_AT, { 'temporal-unit': 'month' }]] } }, display: 'table', visualization_settings: {} })).toString('base64');
  const titreResumer = () => P().getByText('Résumer', { exact: true }).filter({ visible: true }).first();
  const editeur = () => P().locator('.cm-content').filter({ visible: true }).first();
  const nomExpr = () => P().getByRole('textbox', { name: /^Donnez un nom/ }).filter({ visible: true }).first();
  const valider = () => P().getByRole('button', { name: /^(Terminé|Mettre à jour)$/ }).filter({ visible: true }).last();
  /** cellule (ligne, colonne) du tableau visible ; les en-têtes comptent dans cell-data (PIÈGES v27) */
  function cellule(l, c) {
    return P().getByRole('row').filter({ has: P().getByRole('gridcell') }).filter({ visible: true }).nth(l).getByRole('gridcell').nth(c);
  }
  /** positions des barres du graphique (haut de chaque barre), triées par x */
  async function barresPos() {
    return await P().evaluate(() => {
      const svg = [...document.querySelectorAll('svg')].sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
      const r = [];
      for (const p of svg.querySelectorAll('path')) {
        const b = p.getBoundingClientRect();
        if (b.width > 8 && b.width < 60 && b.height > 2 && p.getAttribute('fill') && p.getAttribute('fill') !== 'none' && p.getAttribute('fill') !== 'transparent')
          r.push({ x: b.x + b.width / 2, y: b.y, h: b.height });
      }
      return r.sort((a, b) => a.x - b.x);
    });
  }
  /** « Actualiser » de l'aperçu (0.65), puis attente des données */
  async function actualiser(t) {
    const page = P();
    const bt = page.getByRole('button', { name: /^Actualiser$/ }).filter({ visible: true }).first();
    if (await bt.waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) {
      await hoverAt(t - 0.15, bt, { dur: 0.9 });
      await clickAt(t, bt, { dur: 0.1 });
    } else { log('pas de bouton Actualiser : aperçu déjà à jour'); await at(t); }
    await page.getByText(/^avril 2025$/).filter({ visible: true }).first().waitFor({ timeout: 20000 });
    await sleep(150); anchor(t + 0.35); await shot('apercu_' + t);
  }

  return {
    async tableau() {
      const page = P();
      if (process.env.TRADUCTION_BRUTE !== '1') await corrigerTraduction(page, M.cfg.base);
      // récents du compte neuf (« Éléments récents » du sélecteur de données) : la table Orders et la question
      await page.goto(M.cfg.base + `/question/${ids.cartes.barres}`); await sleep(2500);
      await page.goto(M.cfg.base + `/question#` + Buffer.from(JSON.stringify({ dataset_query: { database: 1, type: 'query', query: { 'source-table': ids.orders } }, display: 'table', visualization_settings: {} })).toString('base64'));
      await sleep(2500);
      await page.goto(M.cfg.base + `/dashboard/${ids.dashboard}`);
      await sansIA();
      await page.getByText(TXT.yoy).first().waitFor({ timeout: 30000 });
      await page.waitForFunction(() => document.querySelectorAll('[data-testid="dashcard"] svg path').length > 20, null, { timeout: 30000 }).catch(() => {});
      await moveTo(1, 560, 0.05); await page.evaluate(() => window.__fcSet && window.__fcSet(-60, 560)); await sleep(1500);   // curseur hors de la fenêtre, comme l'original
      M.recaler(0); anchor(0); await shot('tableau');

      // 16,7 → 18,0 : le curseur entre par la gauche et monte vers le titre de la carte ; 18,85 : clic
      // titres de cartes = liens : sans href pendant le survol (bulle d'URL de Chrome, PIÈGES v32) ; la navigation se fait par goto
      await page.evaluate(() => { const f = () => document.querySelectorAll('[data-testid="dashcard"] a[href]').forEach(a => a.removeAttribute('href'));
        f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); });
      const titre = page.getByTestId('dashcard').filter({ hasText: TXT.yoy }).getByText(TXT.yoy, { exact: true }).first();
      await hoverAt(18.0, titre, { dur: 1.3, ox: 0.3 });
      await at(18.85); anchor(18.85); await clicSouris();
      await page.goto(M.cfg.base + `/question/${ids.cartes.barres}`); await sansIA();
      await page.waitForURL(/\/question\//, { timeout: 15000 });
      await graphique();
      await sleep(300); anchor(20.25); await shot('question');
      await hoverAt(20.9, null, { xy: { x: 1368, y: 190 }, dur: 0.6 });   // marge droite, hors des boutons (pas d'infobulle)
      await page.evaluate(() => window.__fcSet && window.__fcSet(1440, 190));   // puis hors du cadre, comme l'original (curseur disparu)

      // 36,4 : retour à l'accueil (coupe)
      const [a, b] = grille(36.4);
      await at(a); anchor(a);
      await page.goto(M.cfg.base + '/'); await sansIA();
      await page.getByRole('button', { name: /Nouveau/ }).first().waitFor({ timeout: 20000 });
      await sleep(400); anchor(b); M.recaler(b); await shot('accueil');
    },

    async question() {
      const page = P();
      const nouveau = page.getByRole('button', { name: /Nouveau/ }).first();
      await hoverAt(38.0, nouveau, { dur: 1.0 });
      await clickAt(39.4, nouveau, { dur: 0.1 });
      const q = page.getByRole('menuitem', { name: /Question/ }).first();
      await q.waitFor(); anchor(39.55); await shot('menu_nouveau');
      // l'entrée « Question » est un lien : sans href pendant le survol (bulle d'URL de Chrome), navigation par goto au clic
      const lienQ = await q.evaluate(e => { const a = e.closest('a') || e.querySelector('a') || e; const h = a.getAttribute('href'); a.removeAttribute('href'); return h; });
      await hoverAt(40.1, q, { dur: 0.5 });
      if (lienQ) { await at(40.35); anchor(40.35); await sleep(80); await page.goto(M.cfg.base + lienQ); await sansIA(); }
      else await clickAt(40.35, q, { dur: 0.1 });
      // 0.65 : petit sélecteur (Sample Database / Nos analyses / Parcourir tout) au lieu de la fenêtre « récents » : un clic de plus
      const base = page.getByRole('menuitem', { name: /Sample Database/ }).first();
      await base.waitFor({ timeout: 15000 }); anchor(40.75); await shot('selecteur');
      await hoverAt(41.0, base, { dur: 0.5 });
      await clickAt(41.15, base, { dur: 0.1 });
      const orders = page.getByRole('menuitem', { name: /Orders/ }).first();
      await orders.waitFor({ timeout: 15000 }); anchor(41.35); await shot('tables');
      await hoverAt(41.9, orders, { dur: 0.5 });
      await clickAt(42.35, orders, { dur: 0.1 });
      const metrique = page.getByText('Choisissez une fonction ou une métrique', { exact: true }).filter({ visible: true }).first();
      await metrique.waitFor({ timeout: 15000 }); anchor(42.75); await shot('editeur');

      // 44,0 métrique ; 45,0 « Somme de … » ; 46,0 « Total » ; 47,0 regrouper ; 48,0 « Created At »
      await hoverAt(43.6, metrique, { dur: 0.8 });
      await clickAt(44.0, metrique, { dur: 0.1 });
      const somme = dlg().getByText(/^Somme de/).first();
      await somme.waitFor(); anchor(44.2); await shot('fonctions');
      await hoverAt(44.75, somme, { dur: 0.5 });
      await clickAt(45.0, somme, { dur: 0.1 });
      const total = dlg().getByText('Total', { exact: true });
      await total.waitFor(); anchor(45.2);
      await hoverAt(45.75, total, { dur: 0.5 });
      await clickAt(46.0, total, { dur: 0.1 });
      const grp = page.getByText('Choisissez une colonne pour regrouper par', { exact: true }).filter({ visible: true }).first();
      await grp.waitFor(); anchor(46.3);
      await hoverAt(46.6, grp, { dur: 0.5 });
      await clickAt(47.0, grp, { dur: 0.1 });
      const ca = dlg().getByText('Created At', { exact: true }).first();
      await ca.waitFor(); anchor(47.2); await shot('regrouper');
      await hoverAt(47.75, ca, { dur: 0.5 });
      await clickAt(48.0, ca, { dur: 0.1 });
      await page.getByRole('button', { name: /^Created At: Mois/ }).first().waitFor(); anchor(48.3); await shot('etape1');
      // 49,6 : ▶ aperçu de l'étape Résumer
      await hoverAt(49.2, lecture(1), { dur: 0.9 });
      await clickAt(49.6, lecture(1), { dur: 0.1 });
      await page.getByText(/^avril 2025$/).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await sleep(150); anchor(50.2); await shot('apercu');
      // 50,5-52,0 : le carnet défile pour montrer l'aperçu (étape Résumer en haut)
      await at(50.5); anchor(50.5);
      await titreResumer().evaluate(e => e.scrollIntoView({ block: 'start', behavior: 'smooth' }));
      await sleep(M.DEBUG ? 300 : 1400); anchor(52.0);
      // 53,15-60 (zoom 2) : survol des cellules de l'aperçu
      await hoverAt(54.1, cellule(3, 1), { dur: 0.9 });
      await hoverAt(56.1, cellule(6, 1), { dur: 0.9, dx: 160 });
      await hoverAt(58.0, cellule(8, 1), { dur: 0.9, dx: 220 });
    },

    async coupOeil() {
      // 63,15 : coup d'œil à la question enregistrée (l'original change de fenêtre) ; 67,5 : retour à l'éditeur
      const page = P();
      let [a, b] = grille(63.15);
      await at(a); anchor(a);
      await page.goto(M.cfg.base + `/question/${ids.cartes.barres}`); await sansIA();
      await graphique();
      await sleep(500); anchor(b); M.recaler(b); await shot('coup_oeil');
      const barres = await barresPos();
      await hoverAt(63.6, null, { xy: { x: barres[9].x, y: barres[9].y + 30 }, dur: 0.3 });    // mai, « Cette année »
      await hoverAt(64.7, null, { xy: { x: barres[9].x + 2, y: barres[9].y + 60 }, dur: 0.4 });
      await hoverAt(65.2, null, { xy: { x: barres[8].x, y: barres[8].y + 10 }, dur: 0.4 });     // mai, « Il y a 1 an »
      await hoverAt(66.4, null, { xy: { x: barres[8].x + 2, y: barres[8].y + 14 }, dur: 0.4 });
      [a, b] = grille(67.5);
      await at(a); anchor(a);
      await page.goto(M.cfg.base + urlEditeur); await sansIA();
      await lecture(1).waitFor({ timeout: 20000 });
      await lecture(1).dispatchEvent('click');
      await page.getByText(/^avril 2025$/).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await titreResumer().evaluate(e => e.scrollIntoView({ block: 'start' }));
      await moveTo(1250, 140, 0.05);
      await sleep(600); anchor(b); M.recaler(b); await shot('retour');
    },

    async decalage() {
      const page = P();
      await hoverAt(68.6, cellule(4, 1), { dur: 0.6 });
      await hoverAt(70.5, cellule(8, 1), { dur: 0.8 });
      await hoverAt(71.2, cellule(9, 1), { dur: 0.4 });
      // 74,5 : « + » de l'agrégation
      const plus = P().getByRole('button', { name: /^Somme de Total close icon$/ }).locator('xpath=following::*[@aria-label="add icon"][1]');
      await hoverAt(74.0, plus, { dur: 1.4 });
      await clickAt(74.5, plus, { dur: 0.1 });
      const perso = dlg().getByText('Expression personnalisée', { exact: true }).first();
      await perso.waitFor(); anchor(74.7); await shot('liste_plus');
      await hoverAt(76.2, dlg().getByText(/^Décompte cumulatif/).first(), { dur: 0.9 });
      await hoverAt(76.5, dlg().getByText(/^Maximum de/).first(), { dur: 0.25 });
      await hoverAt(76.9, perso, { dur: 0.3 });
      await clickAt(77.15, perso, { dur: 0.1 });
      await editeur().waitFor(); anchor(77.3); await shot('editeur_expr');
      await clickAt(78.7, editeur(), { dur: 0.8, ox: 0.3 });
      await taper(79.1, 86.1, 'Offset(Sum([Total]), -1)');
      const e1 = (await contenu()).replace(/\s+/g, ' ').trim();
      log('expression', e1);
      if (e1 !== 'Offset(Sum([Total]), -1)') throw new Error('expression inattendue : ' + e1);
      await shot('expr1');
      await clickAt(86.4, nomExpr(), { dur: 0.3, ox: 0.12 });
      await taper(87.3, 88.3, TXT.il_y_a_1_mois);
      await hoverAt(89.4, valider(), { dur: 0.7 });
      await clickAt(89.55, valider(), { dur: 0.1 });
      await P().getByRole('button', { name: new RegExp('^' + TXT.il_y_a_1_mois + ' close icon$') }).waitFor(); anchor(89.75); await shot('puce1');
      await actualiser(90.95);
      await hoverAt(95.7, cellule(0, 1), { dur: 0.9 });
      await hoverAt(96.3, cellule(1, 2), { dur: 0.5 });
      await hoverAt(97.7, cellule(1, 2), { dur: 0.3, dx: 6 });
      await hoverAt(98.7, cellule(0, 1), { dur: 0.6 });
      // 106,85 : la puce « Il y a 1 mois » → -12, « Il y a 1 an »
      const puce = P().getByRole('button', { name: new RegExp('^' + TXT.il_y_a_1_mois + ' close icon$') }).getByText(TXT.il_y_a_1_mois, { exact: true });
      await hoverAt(106.5, puce, { dur: 0.9 });
      await clickAt(106.85, puce, { dur: 0.1 });
      await editeur().waitFor(); anchor(107.05); await shot('edition');
      // curseur texte à droite de « -1 » (avant la parenthèse fermante)
      await clickAt(108.0, editeur(), { dur: 0.6, ox: 0.9 });
      await page.keyboard.press('End'); await page.keyboard.press('ArrowLeft');
      await at(112.0); anchor(112.0); await page.keyboard.press('Backspace');
      await taper(112.6, 114.0, '12');
      const e2 = (await contenu()).replace(/\s+/g, ' ').trim();
      log('expression', e2);
      if (e2 !== 'Offset(Sum([Total]), -12)') throw new Error('expression inattendue : ' + e2);
      await clickAt(115.5, nomExpr(), { dur: 0.6, ox: 0.12 });
      await page.keyboard.press('Control+A');
      await taper(116.5, 118.0, TXT.il_y_a_1_an);
      await hoverAt(120.3, valider(), { dur: 0.9 });
      await clickAt(120.5, valider(), { dur: 0.1 });
      await P().getByRole('button', { name: new RegExp('^' + TXT.il_y_a_1_an + ' close icon$') }).waitFor(); anchor(120.95); await shot('puce2');
      await actualiser(121.45);
      await hoverAt(122.6, cellule(8, 2), { dur: 0.8 });
      await hoverAt(124.5, cellule(9, 2), { dur: 0.6 });
    },

    async visualisation() {
      const page = P();
      // 126,1 : Visualiser → courbes ; 129,85 : bascule vers le tableau
      await hoverAt(125.6, visualiser(), { dur: 0.9 });
      await clickAt(126.1, visualiser(), { dur: 0.1 });
      await page.getByRole('img', { name: 'Basculer vers les données' }).waitFor({ timeout: 20000 });
      await graphique();
      await sleep(200); anchor(126.7); await shot('courbes');
      const donnees = page.getByRole('img', { name: 'Basculer vers les données' });
      await hoverAt(129.5, donnees, { dur: 1.2 });
      await clickAt(129.85, donnees, { dur: 0.1 });
      await page.getByText(/^avril 2026$/).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await sleep(150); anchor(130.0); await shot('tableau_resultats');
      // 134,3-146 : avril 2026 (valeur réelle) puis la colonne voisine (valeur d'avril 2025)
      const ligne = page.getByRole('row').filter({ hasText: /^avril 2026/ }).filter({ visible: true }).first();
      await hoverAt(134.3, ligne.getByRole('gridcell').nth(1), { dur: 0.8 });
      await hoverAt(135.6, ligne.getByRole('gridcell').nth(2), { dur: 0.6 });
      await hoverAt(140.0, ligne.getByRole('gridcell').nth(1), { dur: 0.6 });
      await hoverAt(143.6, ligne.getByRole('gridcell').nth(2), { dur: 0.6 });
      const avril25 = page.getByRole('row').filter({ hasText: /^avril 2025/ }).filter({ visible: true }).first();
      await hoverAt(145.0, avril25.getByRole('gridcell').nth(1), { dur: 0.7 });

      // 161,3 → 162,45 : « Éditeur » ; 163,5 : Filtre ; 165,1 : Created At: Mois ; 166,55 : Dates relatives… ; Actuel → Année
      const editeurBt = page.getByRole('button', { name: /Éditeur$/ }).filter({ visible: true }).first();
      await hoverAt(161.9, editeurBt, { dur: 1.6 });
      await clickAt(162.45, editeurBt, { dur: 0.1 });
      const filtre = page.getByRole('button', { name: /^Filtre$/ }).filter({ visible: true }).last();
      await filtre.waitFor({ timeout: 15000 }); anchor(162.8); await shot('editeur2');
      await hoverAt(163.3, filtre, { dur: 0.45 });
      await clickAt(163.5, filtre, { dur: 0.1 });
      const ca = dlg().getByText(/^Created At: Mois$/).first();
      await ca.waitFor(); anchor(163.67); await shot('colonnes_filtre');
      await hoverAt(164.7, ca, { dur: 0.6 });
      await clickAt(165.1, ca, { dur: 0.1 });
      const rel = dlg().getByRole('button', { name: /^Plage de dates relative/ }).first();
      await rel.waitFor(); anchor(165.33); await shot('dates');
      await hoverAt(166.4, rel, { dur: 0.9 });
      await clickAt(166.55, rel, { dur: 0.1 });
      const actuel = dlg().getByText('Actuel', { exact: true }).first();
      await actuel.waitFor(); anchor(166.7); await shot('relatives');
      await clickAt(167.1, actuel, { dur: 0.35 });
      const annee = dlg().getByText(/^Année$/).first();
      await annee.waitFor(); anchor(167.25); await shot('actuel');
      await clickAt(167.9, annee, { dur: 0.5 });
      await page.getByRole('button', { name: /Created At: Mois est cette année/ }).first().waitFor({ timeout: 10000 }).catch(() => log('puce du filtre non trouvée par son nom'));
      anchor(168.33); await shot('filtre');
      await hoverAt(169.1, visualiser(), { dur: 0.6 });
      await clickAt(169.4, visualiser(), { dur: 0.1 });
      await page.getByText(/^janvier 2026$/).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await sleep(150); anchor(170.0); await shot('filtre_resultats');
      await hoverAt(172.0, editeurBt, { dur: 1.2 });
      await clickAt(172.45, editeurBt, { dur: 0.1 });
      await visualiser().waitFor(); anchor(172.67); await shot('editeur3');
      // 173-187 : le curseur montre le bloc Filtre, après Résumer
      const puceFiltre = page.getByRole('button', { name: /Created At: Mois est/ }).first();
      await hoverAt(174.5, puceFiltre, { dur: 1.2, ox: 0.3 });
      await hoverAt(177.5, puceFiltre, { dur: 1.0, ox: 0.7 });
      await hoverAt(180.5, page.getByRole('button', { name: /^Somme de Total close icon$/ }), { dur: 1.2 });
      await hoverAt(184.0, puceFiltre, { dur: 1.2, ox: 0.5 });
      await hoverAt(187.4, visualiser(), { dur: 1.4 });
      await clickAt(187.8, visualiser(), { dur: 0.1 });
      await page.getByText(/^janvier 2026$/).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await sleep(150); anchor(188.1);
    },

    async barres() {
      const page = P();
      // 189,2 : « Visualisation » ; 190,85 : Barres
      const visu = page.getByRole('button', { name: 'Visualisation', exact: true }).filter({ visible: true }).first();
      await hoverAt(188.9, visu, { dur: 0.7 });
      await clickAt(189.2, visu, { dur: 0.1 });
      const bar = page.getByRole('button', { name: 'bar icon' }).filter({ visible: true }).first();
      await bar.waitFor({ timeout: 10000 }); anchor(189.67); await shot('types');
      await hoverAt(190.6, bar, { dur: 0.8 });
      await clickAt(190.85, bar, { dur: 0.1 });
      await graphique();
      await sleep(200); anchor(191.0); await shot('barres');
      await hoverAt(203.0, null, { xy: { x: 466, y: 620 }, dur: 2.0 });   // à gauche des barres : pas d'infobulle en allant vers la roue
      // 213,3 : roue de « Barres » ; 214,4 : onglet Axes ; 217,3 : « Diviser l'axe Y » désactivé
      const roue = page.getByRole('option', { name: /Barres/ }).getByRole('button', { name: 'gear icon' }).first();
      await hoverAt(212.9, roue, { dur: 1.2 });
      await clickAt(213.3, roue, { dur: 0.1 });
      const axes = page.getByRole('radio', { name: 'Axes' }).or(page.getByRole('tab', { name: 'Axes' })).or(page.getByText('Axes', { exact: true })).filter({ visible: true }).first();
      await axes.waitFor({ timeout: 10000 }); anchor(213.5); await shot('options');
      await hoverAt(214.2, axes, { dur: 0.6 });
      await clickAt(214.4, axes, { dur: 0.1 });
      await sleep(300); anchor(214.83); await shot('axes');
      const diviser = page.getByText(/^Séparer l.axe des ordonnées/).filter({ visible: true }).first();
      await at(215.5); anchor(215.5);
      await diviser.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      await sleep(M.DEBUG ? 300 : 700); anchor(216.2);
      const inter = page.getByRole('switch', { name: /^Séparer l.axe des ordonnées/ });
      // piste visible de l'interrupteur (l'input est couvert : PIÈGES v10)
      await inter.evaluate(e => { const t = e.parentElement.querySelector('[class*="track"], label') || e.nextElementSibling || e.parentElement; t.setAttribute('data-piste-split', '1'); });
      const piste = page.locator('[data-piste-split]').first();
      await hoverAt(217.0, piste, { dur: 0.8 });
      await clickAt(217.3, piste, { dur: 0.1 });
      await sleep(400); anchor(218.3); await shot('axe_unique');
      // 221,8 : retour ; 223,8 : roue (onglet Données) ; 225,4 : menu de la série ; 226,2 : Style ; renommage
      const retour = page.getByText(/^Options Barres$/).filter({ visible: true }).first();
      await hoverAt(221.4, retour, { dur: 1.2 });
      await clickAt(221.8, retour, { dur: 0.1 });
      await roue.waitFor(); anchor(222.33);
      await hoverAt(223.5, roue, { dur: 0.6 });
      await clickAt(223.8, roue, { dur: 0.1 });
      const serie = page.getByRole('button', { name: /^grabber icon #[0-9A-F]{6} Somme de Total( chevrondown icon)? ellipsis icon close icon$/i }).first();
      await serie.waitFor({ timeout: 10000 }); anchor(224.0); await shot('donnees');
      const menu = serie.getByRole('img', { name: 'ellipsis icon' });
      await hoverAt(225.1, menu, { dur: 0.8 });
      await clickAt(225.4, menu, { dur: 0.1 });
      await sleep(300); anchor(225.67); await shot('menu_serie');
      const style = page.getByText('Style', { exact: true }).filter({ visible: true }).first();
      if (await style.waitFor({ timeout: 2500 }).then(() => true).catch(() => false)) {
        await clickAt(226.2, style, { dur: 0.4 });
        await sleep(200); anchor(226.4);
      } else log('pas d\'onglet Style');
      await page.evaluate(() => { const i = [...document.querySelectorAll('input')].find(e => e.value === 'Somme de Total' && !e.disabled && e.offsetParent); if (i) i.setAttribute('data-nom-serie', '1'); });
      const champ = page.locator('[data-nom-serie]').first();
      await clickAt(226.9, champ, { dur: 0.4, ox: 0.6 });
      await page.keyboard.press('Control+A');
      await taper(228.0, 229.6, TXT.cette_annee);   // QA : frappe de l'original 228,1-229,6
      await shot('renomme');
      await clickAt(230.8, null, { xy: { x: 200, y: 620 }, dur: 0.8 });   // zone vide du panneau : ferme la fenêtre de la série
      await sleep(300); anchor(231.0);
      // 232,7 → 233,9 : « Il y a 1 an » glissé au-dessus
      const s1 = page.getByRole('button', { name: new RegExp('^grabber icon #[0-9A-F]{6} ' + TXT.il_y_a_1_an) }).first();
      const s0 = page.getByRole('button', { name: /^grabber icon #[0-9A-F]{6} (Somme de Total|Cette année)/ }).first();   // la liste garde « Somme de Total »
      const g1 = await box(s1.getByRole('img', { name: 'grabber icon' }));
      const b0 = await s0.boundingBox();
      await M.dragAt(231.9, g1, { x: g1.x, y: b0.y + 4 }, 0.9);   // QA : ligne déplacée à 233,2 dans l'original
      await sleep(300); anchor(233.9); await shot('ordre');
      await hoverAt(240.0, null, { xy: { x: 200, y: 650 }, dur: 2.0 });   // zone vide du panneau (pas d'infobulle de barre)
      // 249,5 : éditeur ; 256,1 : Visualiser
      const editeurBt = page.getByRole('button', { name: /Éditeur$/ }).filter({ visible: true }).first();
      await hoverAt(249.2, editeurBt, { dur: 1.5 });
      await clickAt(249.5, editeurBt, { dur: 0.1 });
      await visualiser().waitFor(); anchor(249.67); await shot('editeur_final');
      await hoverAt(252.0, page.getByRole('button', { name: /Created At: Mois est/ }).first(), { dur: 1.5 });
      await hoverAt(255.3, visualiser(), { dur: 1.5 });
      await clickAt(256.1, visualiser(), { dur: 0.1 });
      await graphique();
      await sleep(150); anchor(256.3); await shot('final');
      await hoverAt(257.5, null, { xy: { x: 200, y: 760 }, dur: 1.0 });
      await at(259.5); anchor(259.5);
    },
  };
};
