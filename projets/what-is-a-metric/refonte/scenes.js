/**
 * « Métriques Metabase » (refonte de l'Intermédiaire 08), Metabase 0.65.9.3 en français, plein cadre 1600×900 CSS.
 * Pas de vidéo d'origine : chaque instant vient de la VOIX.
 *   T(n, d)     = début de la réplique n (temps.json) + d secondes ;
 *   W(n, re, d) = instant du premier mot de la réplique n qui correspond à re (mots.json, Whisper de la voix finale),
 *                 à défaut T(n, d).
 * Pendant le motion design (0 → réplique 9, puis réplique 41 → fin), Metabase attend hors champ.
 * Scènes : attente → creer (9-15) → taux (16-21) → question (22-24) → ventiler (25-30) → explorer (31-36)
 *          → modifier (37-40) → fin.
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { at, shot, sleep, log } = M;
  // ---- ancres suivies : chaque geste part au plus tôt après la dernière ancre ; retards notés par réplique ----
  let DERN = -1; const RETARDS = [];
  function anchor(t) { if (t < DERN + 0.02) t = DERN + 0.02; DERN = t; M.anchor(t); return t; }
  function noter(t0, t1, quoi, mot) {
    const e = { voulu: +t0.toFixed(2), reel: +t1.toFixed(2), retard: +(t1 - t0).toFixed(2), quoi };
    if (mot) { e.mot = [mot[0], mot[1].source]; e.t_mot = +W(mot[0], mot[1], 0).toFixed(2); }
    RETARDS.push(e);
  }
  let DERNCLIC = -9;
  /** instant voulu d'un geste annoncé par un mot : début du mot + d */
  const A = (n, re, d = 0.25) => W(n, re, 0) + d;
  // ---- gestes lisibles (règle 7) : durée du trajet selon la distance, arrêt avant chaque clic, ancre au clic ----
  let POS = { x: 1480, y: 845 };
  const VPX = 1920 / 1600;                                  // px CSS -> px de sortie
  function duree(p, o) {
    const d = Math.hypot(p.x - POS.x, p.y - POS.y) * VPX;
    if (o.dur0) return o.dur0;
    if (d < 40) return 0.3;
    if (d < 200) return Math.max(0.4, d / 800);
    return Math.min(1.7, Math.max(0.6, d / 800));
  }
  async function cible(loc, o) { const p = await M.box(loc, o.ox, o.oy); return { x: p.x + (o.dx || 0), y: p.y + (o.dy || 0) }; }
  async function moveTo(x, y, d) { await M.moveTo(x, y, d); POS = { x, y }; }
  async function hoverAt(t, loc, o = {}) {
    const p = o.xy || await cible(loc, o);
    const dur = duree(p, o);
    const t2 = Math.max(t, DERN + 0.05 + dur); noter(t, t2, 'survol', o.mot);
    await M.hoverAt(t2, loc, { ...o, dur }); POS = p; DERN = Math.max(DERN, t2);
  }
  async function clickAt(t, loc, o = {}) {
    const arret = o.arret ?? 0.45;
    const p = await cible(loc, o);
    const dur = duree(p, o);
    const t2 = Math.max(t, DERN + 0.05 + dur + arret, DERNCLIC + 0.85); noter(t, t2, 'clic', o.mot); DERNCLIC = t2;
    await M.hoverAt(t2 - arret, loc, { ox: o.ox, oy: o.oy, dx: o.dx, dy: o.dy, dur }); POS = p; DERN = Math.max(DERN, t2 - arret);
    await at(t2); anchor(t2);
    const b = await loc.boundingBox();
    const pos = { x: b.width * (o.ox ?? 0.5) + (o.dx || 0), y: b.height * (o.oy ?? 0.5) + (o.dy || 0) };
    await loc.click({ position: pos, delay: 70, timeout: 15000, force: !!(o.dx || o.dy) });
  }
  const P = () => M.page;
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const SB = lire('storyboard.json');
  const TEMPS = lire('temps.json');
  const MOTS = lire('mots.json');
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));
  const ORDRE = SB.phrases.map(p => p.id);
  const suivante = (n) => ORDRE[ORDRE.indexOf(n) + 1];
  const debut = (n) => (TEMPS && TEMPS[n] != null) ? TEMPS[n] : PH[n].t;
  const finP = (n) => (suivante(n) != null ? debut(suivante(n)) : M.cfg.montage.duree);
  const T = (n, d = 0) => +(debut(n) + d).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function W(n, re, d = 0, k = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const m = MOTS.filter(([w, s]) => s >= a && s <= b && re.test(norm(w)));
      if (m[k]) return +m[k][1].toFixed(3);
      log(`mot ${re} absent de la réplique ${n} : défaut`);
    }
    return T(n, d);
  }
  const B = M.cfg.base;
  const REPOS = { x: 1480, y: 845 };
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  async function ancrePeinte(t) { await peint(); if (t < DERN + 0.02) noter(t, DERN + 0.02, 'ancre'); anchor(t); }
  const popover = () => P().locator('[data-element-id="mantine-popover"], [role=dialog]').filter({ visible: true }).last();
  const fen = () => P().getByRole('dialog').filter({ visible: true }).last();
  const bouton = (nom) => P().getByRole('button', { name: nom }).filter({ visible: true });
  const lienBarre = (re) => P().getByRole('link', { name: re }).filter({ visible: true }).first();

  /** nettoyage permanent (affichage seulement) */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        // « Exploration IA » du menu « + Nouveau » : fonction IA, non montrée (PROCÉDURE §3 bis)
        document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA/.test(e.textContent || '')) e.style.display = 'none'; });
        // infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet »
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip, [role=tooltip]').forEach(e => {
          if (/Ctrl\s*\+\s*clic|nouvel onglet/i.test(e.textContent || '')) e.style.display = 'none';
        });
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeValue.includes("''")) n.nodeValue = n.nodeValue.replace(/''/g, "'"); }
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true, characterData: true }); }
    });
  }
  async function aller(url, attendre) {
    await P().goto(B + url); await nettoyer();
    if (attendre) await attendre();
    await sleep(M.DEBUG ? 300 : 800);
  }
  /** frappe de t0 à t1, caractère par caractère (insertText) */
  async function frappe(t0, t1, texte, mot) {
    const d0 = Math.max(0, DERN + 0.05 - t0); noter(t0, t0 + d0, 'frappe', mot); t0 += d0; t1 += d0;
    await at(t0); anchor(t0);
    const n = texte.length, st = Date.now(), d = Math.max(0, (t1 - t0) * 1000);
    for (let i = 0; i < n; i++) {
      await P().keyboard.insertText(texte[i]);
      if (!M.DEBUG) { const w = st + ((i + 1) / n) * d - Date.now(); if (w > 0) await sleep(w); }
    }
    if (t1 > t0 + 0.06) anchor(t1);
  }
  /** cadre réel (px CSS) d'un élément pendant la prise -> zones.json (montage.py y centre les zooms) */
  const ZONES = lire('zones.json') || {};
  async function zone(nom, loc) {
    const b = await loc.boundingBox().catch(() => null);
    if (!b) { log('zone ' + nom + ' introuvable'); return; }
    ZONES[nom] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    if (!M.DEBUG) fs.writeFileSync(path.join(__dirname, 'zones.json'), JSON.stringify(ZONES, null, 1));
  }
  /** éditeur de métrique : choisir Sample Database > Commandes dans le sélecteur ouvert d'office */
  async function donneesCommandes(t1, t2, mot) {
    const page = P();
    await clickAt(t1, page.getByText('Sample Database', { exact: true }).filter({ visible: true }).first());
    await clickAt(t2, page.getByText('Commandes', { exact: true }).filter({ visible: true }).last(), { mot });
    await bouton('Nombre').first().waitFor({ timeout: 20000 });
  }
  /** centre de la barre verte (Chiffre d'affaires) de « Widget » dans le graphique en barres de la question */
  async function barreWidget() {
    // ECharts ne se redimensionne qu'après coup quand la barre latérale se ferme : forcer, puis attendre
    await P().evaluate(() => window.dispatchEvent(new Event('resize'))); await sleep(900);
    // lecture directe du DOM (le locator Playwright a expiré une fois en prise réelle alors que l'étiquette était là)
    const lire = () => P().evaluate(() => {
      const t = [...document.querySelectorAll('svg text')].map(e => e.getBoundingClientRect())
        .filter((r, i, a) => r.width > 0);
      const e = [...document.querySelectorAll('svg text')].filter(x => x.textContent.trim() === 'Widget')
        .map(x => x.getBoundingClientRect()).filter(r => r.width > 0 && r.height > 0).pop();
      const c = document.querySelector('[_echarts_instance_]'); const cr = c && c.getBoundingClientRect();
      return { e: e ? { x: e.x, y: e.y, width: e.width } : null, c: cr ? { x: cr.x, y: cr.y, w: cr.width, h: cr.height } : null, n: t.length };
    });
    let b = null, r = null;
    for (let i = 0; i < 120; i++) {   // position stable (le graphique se redimensionne quand la barre latérale se ferme)
      await sleep(150); r = await lire(); const c = r.e;
      if (c && b && Math.abs(c.x - b.x) < 0.5 && Math.abs(c.y - b.y) < 0.5) break; b = c;
    }
    if (b) return { x: b.x + b.width / 2 - 62, y: b.y - 220 };
    // repli : position relative dans le conteneur ECharts (mesurée par sonde : étiquette à 83,4 % × 93,3 %)
    log('étiquette Widget introuvable (' + JSON.stringify(r) + ') : repli sur le conteneur');
    if (!r || !r.c) throw new Error('graphique introuvable');
    return { x: r.c.x + 0.8338 * r.c.w - 62, y: r.c.y + 0.933 * r.c.h - 220 };
  }
  /** graphiques ECharts insensibles au pointeur (pas d'infobulle quand le curseur les traverse ; style en ligne, la CSP
   *  bloque un <style> injecté, RETEX §94), réappliqué à chaque rendu ; inerte(false) avant un survol voulu */
  async function inerte(on) {
    await P().evaluate((on) => {
      window.__inerte = on;
      const f = () => document.querySelectorAll('[_echarts_instance_]').forEach(e => e.style.setProperty('pointer-events', window.__inerte ? 'none' : 'auto', 'important'));
      f(); if (!window.__obsInerte) { window.__obsInerte = new MutationObserver(f); window.__obsInerte.observe(document.body, { childList: true, subtree: true }); }
    }, on);
  }
  async function quitterGraphique(t) {   // descendre sous l'axe avant d'aller au coin (pas d'infobulle en route)
    if (t < DERN + 0.05) t = DERN + 0.05;
    await at(t); anchor(t); await moveTo(POS.x, 868, M.DEBUG ? 0.05 : 0.5); await moveTo(REPOS.x, 868, M.DEBUG ? 0.05 : 0.8); anchor(t + 1.35);
  }
  const formule = () => P().getByText('Formule', { exact: true }).locator('xpath=..');
  const pillMetrique = () => P().locator('main').getByText("Chiffre d'affaires", { exact: true }).filter({ visible: true }).first();

  return {
    async attente() {
      await aller('/', async () => { await lienBarre(/Métriques/).waitFor({ timeout: 30000 }); });
      await moveTo(REPOS.x, REPOS.y, 0.05);
      M.recaler(0); anchor(0); await shot('accueil');
    },

    // ---------------- 9-15 : créer « Chiffre d'affaires » ----------------
    async creer() {
      const page = P();
      await at(T(9, -1.0)); await moveTo(700, 520, 0.05); await ancrePeinte(T(9, -0.9));
      await clickAt(A(9, /metrique/), lienBarre(/Métriques/), { mot: [9, /metrique/] });
      await page.getByRole('link', { name: 'Créer une nouvelle métrique' }).waitFor({ timeout: 20000 });
      await ancrePeinte(W(9, /metrique/, 1.6) + 0.4); await shot('liste_metriques');
      await clickAt(A(9, /plus/), page.getByRole('link', { name: 'Créer une nouvelle métrique' }), { mot: [9, /plus/] });
      await page.getByText('Sample Database', { exact: true }).first().waitFor({ timeout: 20000 });
      await ancrePeinte(W(9, /plus/, 3.3) + 0.5); await shot('editeur_vide');
      await zone('donnees', page.getByText('Données', { exact: true }).locator('xpath=..'));
      // 10 : données
      await donneesCommandes(A(10, /donnees/), A(10, /commande/), [10, /commande/]);
      await ancrePeinte(W(10, /commande/, 1.5) + 0.4); await shot('commandes');
      await zone('formule', formule());
      // 11 : formule
      await clickAt(A(11, /formule/), bouton('Nombre').first(), { mot: [11, /formule/] });
      await P().getByRole('option', { name: /^Somme de/ }).filter({ visible: true }).first().waitFor({ timeout: 10000 });
      await clickAt(A(11, /somme/), P().getByRole('option', { name: /^Somme de/ }).filter({ visible: true }).first(), { mot: [11, /somme/] });
      await popover().getByText('Total', { exact: true }).first().waitFor({ timeout: 10000 });
      await zone('colonnes', popover());
      await clickAt(A(11, /total/), popover().getByText('Total', { exact: true }).first(), { mot: [11, /total/] });
      await bouton('Somme de Total').first().waitFor({ timeout: 10000 });
      await ancrePeinte(W(11, /total/, 3.2) + 0.4); await shot('somme_total');
      // 12 : filtre facultatif (survol), puis aperçu du résultat
      await hoverAt(A(12, /filtre/), page.getByText('Ajoutez des filtres pour affiner votre réponse').first(), { mot: [12, /filtre/] });
      await clickAt(T(12, 2.6), bouton('Obtenir une réponse').last());
      await page.getByText(/1 510 621/).first().waitFor({ timeout: 20000 });
      await ancrePeinte(T(12, 3.0)); await shot('apercu');
      // 13 : sauvegarder sous « Chiffre d'affaires »
      await clickAt(T(13, -0.3), bouton('Sauvegarder').first());
      const nom = fen().getByRole('textbox', { name: 'Nom' });
      await nom.waitFor({ timeout: 10000 });
      await zone('fenetre_dialog', fen());
      await ancrePeinte(T(13, 0.1)); await shot('fenetre');
      await clickAt(A(13, /nom/), nom, { mot: [13, /nom/] });
      await page.keyboard.press('Control+a');
      await frappe(A(13, /chiffre/, 0), A(13, /chiffre/, 1.0), "Chiffre d'affaires", [13, /chiffre/]);
      await hoverAt(A(13, /collection/), fen().getByText('Nos analyses', { exact: true }).first(), { mot: [13, /collection/] });
      // 14 : description
      const desc = fen().getByRole('textbox', { name: 'Description' });
      await clickAt(A(14, /description/), desc, { mot: [14, /description/] });
      await frappe(A(14, /compte/, 0), A(14, /compte/, 1.4), 'Somme de Total : taxes comprises, remises déduites.');
      await shot('description');
      await clickAt(T(14) + 5.4, fen().getByRole('button', { name: 'Sauvegarder' }));
      await page.getByRole('tab', { name: 'Définition' }).or(page.getByRole('link', { name: 'Définition' })).first().waitFor({ timeout: 20000 });
      await page.getByText(/1 510 621/).first().waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.4); await shot('page_metrique');
      // 15 : sa page
      await hoverAt(A(15, /page/), page.getByText(/1 510 621/).first(), { dy: 70, mot: [15, /page/] });
    },

    // ---------------- 16-21 : un taux en expression personnalisée ----------------
    async taux() {
      const page = P();
      await clickAt(A(16, /deuxieme/), lienBarre(/Métriques/), { mot: [16, /deuxieme/] });
      await page.getByRole('link', { name: 'Créer une nouvelle métrique' }).waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.4);
      await clickAt(A(16, /remise/), page.getByRole('link', { name: 'Créer une nouvelle métrique' }));
      await page.getByText('Sample Database', { exact: true }).first().waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.4);
      // 17 : même table, « Expression personnalisée »
      await donneesCommandes(A(17, /table/, 0), A(17, /table/, 0.9), [17, /table/]);
      await ancrePeinte(DERN + 0.4);
      await clickAt(A(17, /formule/), bouton('Nombre').first(), { mot: [17, /formule/] });
      const expr = popover().getByText('Expression personnalisée', { exact: true }).first();
      await expr.waitFor({ timeout: 10000 });
      await clickAt(A(17, /expression/), expr, { mot: [17, /expression/] });
      const cm = page.locator('.cm-content').filter({ visible: true }).last();
      await cm.waitFor({ timeout: 10000 });
      await zone('expression', cm.locator('xpath=ancestor::*[@data-element-id="mantine-popover" or @role="dialog"][1]'));
      await ancrePeinte(DERN + 0.4); await shot('expr_vide');
      // 18 : la formule
      await page.keyboard.press('Control+a');
      await frappe(A(18, /formule/, 0.3), A(18, /zero|^0/, 0.3), 'Share([Remise] > 0)', [18, /formule/]);
      await shot('expr_tapee');
      // 19 : nom de l'agrégation, « Mettre à jour » ; la condition est dans la formule (survol du filtre)
      const nomAgg = page.getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
      await clickAt(W(19, /condition/, 0.4) + 0.1, nomAgg);
      await page.keyboard.press('Control+a');
      await frappe(W(19, /condition/, 0.4) + 0.3, W(19, /condition/, 0.4) + 1.3, 'Taux de commandes remisées');
      const t19 = Math.max(W(19, /formule/, 1.6) + 0.3, W(19, /condition/, 0.4) + 2.1);
      await clickAt(t19, bouton(/^(Mettre à jour|Terminé)$/).last());
      await bouton('Taux de commandes remisées').first().waitFor({ timeout: 10000 });
      await ancrePeinte(t19 + 0.3); await shot('formule_taux');
      await hoverAt(Math.max(A(19, /filtre/), t19 + 1.2), page.getByText('Ajoutez des filtres pour affiner votre réponse').first(), { mot: [19, /filtre/] });
      // 20 : nom et sauvegarde
      // fenêtre ouverte à la fin de la 19 : « Nommez-la » tombe sur le champ du nom (écart 1,6 s sinon)
      await clickAt(Math.max(DERN + 0.6, T(20, -1.2)), bouton('Sauvegarder').first());
      const nom = fen().getByRole('textbox', { name: 'Nom' }); await nom.waitFor({ timeout: 10000 });
      await ancrePeinte(DERN + 0.3);
      await clickAt(A(20, /nommez/), nom, { mot: [20, /nommez/] });
      await page.keyboard.press('Control+a');
      await frappe(A(20, /taux/, 0), A(20, /taux/, 1.0), 'Taux de commandes remisées', [20, /taux/]);
      // pas de description ici : elle était tapée sans être annoncée (QA) ; la description est montrée pour la 1re métrique
      await clickAt(A(20, /sauvegard/), fen().getByRole('button', { name: 'Sauvegarder' }), { mot: [20, /sauvegard/] });
      await page.getByText(/10,21/).first().waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.4); await shot('page_taux');
      // 21 : un peu plus de dix pour cent
      await hoverAt(A(21, /dix|10/), page.getByText(/10,21/).first(), { dy: 70, mot: [21, /dix|10/] });
    },

    // ---------------- 22-24 : la retrouver dans l'éditeur de requête ----------------
    async question() {
      const page = P();
      // chaîne longue (menu, sélecteur de données) : « Nouveau » dès « à la disposition de tous », pour que « sur Commandes »
      // suive « Nouvelle question » sans silence au milieu du groupe
      await clickAt(A(22, /disposition/, 0.2), bouton(/Nouveau/).first());
      const q = page.getByRole('menuitem', { name: /Question/ }).first();
      await q.waitFor({ timeout: 10000 });
      await clickAt(DERN + 0.6, q);   // sélecteur ouvert pendant « Nouvelle question » : seul « Commandes » attend son mot
      await page.getByText('Sample Database', { exact: true }).first().waitFor({ timeout: 20000 });
      await clickAt(DERN + 0.5, page.getByText('Sample Database', { exact: true }).filter({ visible: true }).first());
      await clickAt(A(22, /commande/, 0.6), page.getByText('Commandes', { exact: true }).filter({ visible: true }).last(), { mot: [22, /commande/] });
      const choisir = page.getByText('Choisissez une fonction ou une métrique').first();
      await choisir.waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.4); await shot('notebook');
      // 23 : « Résumer », sous « Métriques »
      await clickAt(A(23, /resum/), choisir, { mot: [23, /resum/] });
      const sect = popover().getByText('Métriques', { exact: true }).first();
      await sect.waitFor({ timeout: 10000 });
      await zone('picker', popover());
      await clickAt(A(23, /metrique/), sect, { mot: [23, /metrique/] });
      const ca = popover().getByText("Chiffre d'affaires", { exact: true }).first();
      await ca.waitFor({ timeout: 10000 });
      await hoverAt(A(23, /voila/, 0.05), ca, { mot: [23, /voila/] });
      await zone('picker2', popover()); await shot('section_metriques');
      // 24 : comme une fonction de base
      await hoverAt(A(24, /fonction/), popover().getByText('Fonctions de base', { exact: true }).first(), { mot: [24, /fonction/] });
      await clickAt(A(24, /calcul/), popover().getByText("Chiffre d'affaires", { exact: true }).first(), { mot: [24, /calcul/] });
      await page.getByText('Choisissez une colonne pour regrouper par').first().waitFor({ timeout: 10000 });
      await ancrePeinte(DERN + 0.4); await shot('ca_choisi');
    },

    // ---------------- 25-30 : ventiler dans une question ----------------
    async ventiler() {
      const page = P();
      // 25 : par mois
      await clickAt(A(25, /axe/), page.getByText('Choisissez une colonne pour regrouper par').first(), { mot: [25, /axe/] });
      const date = popover().getByText('Date de commande', { exact: true }).first();
      await date.waitFor({ timeout: 10000 });
      await clickAt(A(25, /mois/), date, { mot: [25, /mois/] });
      await bouton(/Date de commande/).first().waitFor({ timeout: 10000 });
      await shot('regroupe_date');
      await clickAt(A(25, /courbe/, 0.1), bouton('Visualiser').first(), { mot: [25, /courbe/] });
      await page.locator('[data-testid="query-visualization-root"] svg, .echarts-for-react svg, svg').first().waitFor({ timeout: 20000 });
      await page.getByRole('button', { name: /Résumer$/ }).first().waitFor({ timeout: 20000 });
      await sleep(M.DEBUG ? 600 : 900);
      await ancrePeinte(DERN + 0.5); await shot('courbe_mois');
      await moveTo(800, 860, M.DEBUG ? 0.05 : 0.6);
      // 26 : par catégorie, en changeant le regroupement (barre latérale « Résumer »)
      await clickAt(A(26, /categorie/), page.getByRole('button', { name: /Résumer$/ }).first(), { mot: [26, /categorie/] });
      const rech = page.getByPlaceholder(/^Rechercher(…|\.\.\.)$/).filter({ visible: true }).last();
      await rech.waitFor({ timeout: 10000 });
      await ancrePeinte(DERN + 0.4); await shot('barre_resumer');
      await zone('barre', page.getByText('Regrouper par', { exact: true }).locator('xpath=ancestor::*[.//button[normalize-space()="Terminé"]][1]'));
      // recherche tapée pendant « par catégorie de produit ? » : seul le clic sur la colonne attend « regroupement »
      // (tout ancrer sur « changez » rendait l'écart incompressible : 8 silences empilés, QA3 B1)
      await clickAt(DERN + 0.4, rech);
      await frappe(DERN + 0.15, DERN + 0.65, 'Catég');
      const cat = () => page.getByRole('listitem', { name: 'Catégorie' }).filter({ visible: true }).first();
      await cat().waitFor({ timeout: 10000 });
      await clickAt(A(26, /regroupement/), cat(), { ox: 0.3, mot: [26, /regroupement/] });
      await page.getByText(/par Produit → Catégorie/).first().waitFor({ timeout: 20000 });
      await sleep(M.DEBUG ? 400 : 700);
      await ancrePeinte(DERN + 0.6); await shot('par_categorie');
      // 27 : par région (État du client)
      await clickAt(A(27, /region/), rech, { mot: [27, /region/] });
      await page.keyboard.press('Control+a');
      await frappe(DERN + 0.15, DERN + 0.6, 'État');
      const etat = () => page.getByRole('listitem', { name: 'État' }).filter({ visible: true }).first();
      await etat().waitFor({ timeout: 10000 });
      await clickAt(A(27, /etat/), etat(), { ox: 0.3, mot: [27, /etat/] });
      await page.getByText(/par Client → État/).first().waitFor({ timeout: 20000 });
      await sleep(M.DEBUG ? 600 : 1000);
      await ancrePeinte(DERN + 0.8); await shot('par_etat');
      // 28 : deux axes : chaque mois, par catégorie
      // la date tapée pendant la pause, choisie sur « deux axes » : la chaîne « Catégorie » tient avant « par catégorie »
      // (sinon silence au milieu de « chaque mois, ‖ par catégorie », QA3 A3)
      await clickAt(DERN + 0.8, rech);
      await page.keyboard.press('Control+a');
      await frappe(DERN + 0.15, DERN + 0.65, 'Date de c');
      const dte = () => page.getByRole('listitem', { name: 'Date de commande' }).filter({ visible: true }).first();
      await dte().waitFor({ timeout: 10000 });
      await clickAt(A(28, /deux/), dte(), { ox: 0.3, mot: [28, /deux/] });
      await page.getByText(/par Date de commande/).first().waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.3);
      await clickAt(DERN + 0.4, rech);
      await page.keyboard.press('Control+a');
      await frappe(DERN + 0.15, DERN + 0.5, 'Catég');
      await cat().waitFor({ timeout: 10000 });
      await hoverAt(DERN + 0.4, cat(), { ox: 0.3 });
      const ajout = cat().getByRole('button', { name: 'Ajouter une dimension' });
      await clickAt(A(28, /categorie/), ajout, { mot: [28, /categorie/] });
      await page.getByText(/Date de commande: Mois et Produit → Catégorie|Mois et Produit/).first().waitFor({ timeout: 20000 }).catch(() => log('titre mois × catégorie non vu'));
      await sleep(M.DEBUG ? 600 : 1000);
      await ancrePeinte(DERN + 0.7); await shot('mois_x_categorie');
      // 29 : deux métriques côte à côte, par catégorie
      await rech.fill('');
      await sleep(300);
      await inerte(true);   // le curseur traverse le graphique : pas d'infobulles parasites (QA3 A4)
      const sel = page.getByRole('listitem').filter({ hasText: /Date de commande/ }).filter({ visible: true }).first()
        .locator('[aria-label="close icon"], [aria-label="Supprimer"], [aria-label="Retirer"]').last();
      // retrait de la date au début de « Ajoutez le taux… » (plus pendant la pause, en silence)
      await clickAt(Math.max(DERN + 1.4, A(29, /ajoutez/, -0.3)), sel);
      await page.getByText(/par Produit → Catégorie/).first().waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.4);
      const plus = bouton('Ajouter une agrégation').first();
      await clickAt(A(29, /taux/), plus, { mot: [29, /taux/] });
      const sect = popover().getByText('Métriques', { exact: true }).first();
      await sect.waitFor({ timeout: 10000 });
      await clickAt(DERN + 0.7, sect);
      const tx = popover().getByText('Taux de commandes remisées', { exact: true }).first();
      await tx.waitFor({ timeout: 10000 });
      await clickAt(A(29, /metriques/, -0.2), tx, { mot: [29, /metriques/] });
      await page.getByText(/Taux de commandes remisées par Produit/).first().waitFor({ timeout: 20000 }).catch(() => log('titre deux métriques non vu'));
      await sleep(M.DEBUG ? 600 : 1000);
      await ancrePeinte(DERN + 0.6); await shot('deux_metriques');
      // valeur « avant » : survol de la barre Chiffre d'affaires de Widget (423 667,50), barre latérale encore ouverte
      // (après sa fermeture, ECharts garde des coordonnées périmées : l'infobulle visait Gizmo)
      const bw = await barreWidget();
      await hoverAt(Math.max(DERN + 0.6, A(47, /retenez/, -1.0)), null, { xy: { x: bw.x, y: 868 } });   // sous l'axe, puis on monte
      await inerte(false);   // sous l'axe : l'infobulle de Widget est voulue
      await hoverAt(A(47, /widget/, 0), null, { xy: bw, mot: [47, /widget/] });
      await P().mouse.move(POS.x + 2, POS.y + 1, { steps: 2 }); await sleep(350); await shot('widget_avant');   // PIÈGES v31
      await inerte(true);
      await quitterGraphique(DERN + 2.0);
      await clickAt(DERN + 0.9, bouton('Terminé').last());
      await sleep(M.DEBUG ? 300 : 600);
      // 30 : sauvegarder la question
      await clickAt(A(30, /sauvegard/), bouton('Sauvegarder').first(), { mot: [30, /sauvegard/] });
      const nom = fen().getByRole('textbox', { name: 'Nom' }); await nom.waitFor({ timeout: 10000 });
      await ancrePeinte(DERN + 0.4); await shot('fenetre_question');
      await clickAt(DERN + 0.6, nom);
      await page.keyboard.press('Control+a');
      await frappe(DERN + 0.15, DERN + 0.95, 'Ventes par catégorie');
      await clickAt(A(30, /calcul/, 0.1), fen().getByRole('button', { name: 'Sauvegarder' }));
      // éventuelle proposition d'ajout à un tableau de bord : refusée
      const pasMaint = page.getByRole('button', { name: /Pas maintenant|Non merci/ }).filter({ visible: true }).first();
      await pasMaint.waitFor({ timeout: 4000 }).then(() => pasMaint.click()).catch(() => {});
      await page.getByText('Ventes par catégorie', { exact: true }).first().waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.6); await shot('question_sauvee');
      await quitterGraphique(DERN + 0.4);
    },

    // ---------------- 31-36 : depuis la page de la métrique : Dimensions, Explorer ----------------
    async explorer() {
      const page = P();
      // la question enregistrée ferme la barre latérale : la rouvrir
      if (!(await lienBarre(/Métriques/).isVisible().catch(() => false)))
        await clickAt(A(31, /facon/), bouton('Afficher/masquer la barre latérale').first(), { mot: [31, /facon/] });
      await clickAt(DERN + 0.6, lienBarre(/Métriques/));
      const lig = page.locator('main').getByText("Chiffre d'affaires", { exact: true }).first();
      await lig.waitFor({ timeout: 20000 });
      await clickAt(A(31, /page/), lig, { mot: [31, /page/] });
      const onglet = (n) => page.getByRole('tab', { name: n }).or(page.getByRole('link', { name: n, exact: true })).first();
      await onglet('Dimensions').waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.4); await shot('page_ca');
      // 32 : Dimensions -> Dimensions disponibles : Catégorie, État
      await clickAt(A(32, /dimensions/), onglet('Dimensions'), { mot: [32, /dimensions/] });
      const dispo = bouton('Dimensions disponibles').first(); await dispo.waitFor({ timeout: 20000 });
      await clickAt(A(32, /choisissez/), dispo, { mot: [32, /choisissez/] });
      const bCat = page.getByRole('button', { name: 'string icon Catégorie' }); await bCat.waitFor({ timeout: 10000 });
      await zone('dimensions', page.getByText('Ajouter des dimensions disponibles').locator('xpath=ancestor::*[.//button[normalize-space()="Terminé"]][2]'));
      await clickAt(A(32, /categorie/), bCat, { mot: [32, /categorie/] });
      const bEtat = page.getByRole('button', { name: /icon État$/ }).first();
      await bEtat.scrollIntoViewIfNeeded();
      await clickAt(A(32, /etat/), bEtat, { mot: [32, /etat/] });
      await shot('dimensions_ajoutees');
      await clickAt(DERN + 0.9, bouton('Terminé').last());
      await P().getByText(/Client - État/).first().evaluate(e => e.scrollIntoView({ behavior: 'smooth', block: 'center' })).catch(() => log('État non trouvé dans la liste'));
      await sleep(M.DEBUG ? 200 : 700);
      // 33 : À propos -> Explorer
      await clickAt(DERN + 1.2, onglet('À propos'));
      const expl = page.getByRole('link', { name: /Explorer/ }).or(page.getByRole('button', { name: /Explorer/ })).first();
      await expl.waitFor({ timeout: 20000 });
      await clickAt(A(33, /explorer/), expl, { mot: [33, /explorer/] });
      const chg = bouton('Changer de colonne').first(); await chg.waitFor({ timeout: 30000 });
      await sleep(M.DEBUG ? 600 : 1200);
      await ancrePeinte(DERN + 0.8); await shot('explorer');
      // 34 : changer d'axe : catégorie, État
      await clickAt(A(34, /clic/), chg, { mot: [34, /clic/] });
      const vCat = page.getByRole('button', { name: /Catégorie/ }).filter({ visible: true }).first();
      await vCat.waitFor({ timeout: 10000 });
      await zone('ventiler', page.getByText('Ventiler', { exact: true }).locator('xpath=ancestor::*[.//button[normalize-space()="Aucun regroupement"]][1]'));
      await clickAt(A(34, /categorie/), vCat, { mot: [34, /categorie/] });
      await sleep(M.DEBUG ? 400 : 1000); await shot('expl_categorie');
      const vEtat = page.getByRole('button', { name: /État/ }).filter({ visible: true }).first();
      if (!(await vEtat.isVisible().catch(() => false))) await chg.click();
      await clickAt(A(34, /etat/), vEtat, { mot: [34, /etat/] });
      await sleep(M.DEBUG ? 600 : 1200); await ancrePeinte(DERN + 1.0); await shot('expl_etat');
      // 35 : revenir au temps, puis « Ajouter un regroupement de série » : Catégorie
      const vDate = page.getByRole('button', { name: /Date de commande/ }).filter({ visible: true }).first();
      // retour au temps sur « ajoutez » (avant : pendant un silence, sans annonce, QA3 A9)
      await clickAt(Math.max(DERN + 1.0, T(35, 0)), vDate, { mot: [35, /ajoutez/] });
      await sleep(M.DEBUG ? 200 : 400);
      await clickAt(A(35, /dimension/, -0.4), pillMetrique(), { mot: [35, /dimension/] });
      const serie = page.getByRole('menuitem', { name: /Ajouter un regroupement de série/ }); await serie.waitFor({ timeout: 10000 });
      await clickAt(A(35, /mois/), serie, { mot: [35, /mois/] });
      const sCat = popover().getByText(/Catégorie/).first(); await sCat.waitFor({ timeout: 10000 });
      await clickAt(A(35, /categorie/), sCat, { mot: [35, /categorie/] });
      await sleep(M.DEBUG ? 600 : 1200);
      await ancrePeinte(DERN + 1.0); await shot('expl_mois_categorie');
      // 36 : même chiffre officiel
      await moveTo(REPOS.x - 400, 860, M.DEBUG ? 0.05 : 0.8);
    },

    // ---------------- 37-40 : modifier la définition une fois ----------------
    async modifier() {
      const page = P();
      await clickAt(A(37, /finance/), pillMetrique());
      const acc = page.getByRole('menuitem', { name: /page d.accueil de la métrique/ }); await acc.waitFor({ timeout: 10000 });
      await clickAt(DERN + 0.8, acc);
      await page.getByText(/1 510 621/).first().waitFor({ timeout: 20000 });
      await ancrePeinte(DERN + 0.5); await shot('accueil_metrique');
      await hoverAt(A(37, /taxe/), page.getByText(/1 510 621/).first(), { dy: 70, mot: [37, /taxe/] });
      // 38 : Définition : Somme de Total -> Somme de Sous-total, sauvegarder
      const onglet = (n) => page.getByRole('tab', { name: n }).or(page.getByRole('link', { name: n, exact: true })).first();
      await clickAt(A(38, /definition/), onglet('Définition'), { mot: [38, /definition/] });
      const st = bouton('Somme de Total').first(); await st.waitFor({ timeout: 20000 });
      await zone('definition', page.getByText('Formule', { exact: true }).locator('xpath=..'));
      await clickAt(A(38, /remplac/), st, { mot: [38, /remplac/] });
      const stt = P().getByRole('option', { name: /^Sous-total/ }).filter({ visible: true }).first(); await stt.waitFor({ timeout: 10000 });
      await clickAt(A(38, /sous/), stt, { mot: [38, /sous/] });
      await bouton('Somme de Sous-total').first().waitFor({ timeout: 10000 });
      await shot('sous_total');
      await clickAt(A(38, /sauvegard/), bouton('Sauvegarder').first(), { mot: [38, /sauvegard/] });
      await page.getByText(/mise à jour/).first().waitFor({ timeout: 20000 }).catch(() => log('notification non vue'));
      await ancrePeinte(DERN + 0.8); await shot('definition_sauvee');
      // 39 : description à jour (À propos)
      await clickAt(DERN + 1.0, onglet('À propos'));
      const d = () => page.getByRole('textbox', { name: 'Aucune description' }).or(page.getByText(/Somme de Total : taxes/)).first();
      await d().waitFor({ timeout: 20000 });
      // la page garde le résultat en cache côté navigateur : rechargement (comprimé au montage) -> nouveau montant
      if (!(await page.getByText(/1 448 188/).first().isVisible().catch(() => false))) {
        anchor(DERN + 0.3);
        await page.reload(); await nettoyer();
        await lienBarre(/Métriques/).waitFor({ timeout: 20000 }).catch(() => {});
        if (await lienBarre(/Métriques/).isVisible().catch(() => false)) await bouton('Afficher/masquer la barre latérale').first().click();
        await page.getByText(/1 448 188/).first().waitFor({ timeout: 20000 });
        await sleep(M.DEBUG ? 200 : 500);
        await ancrePeinte(DERN + 0.02);
      }
      await page.getByText(/1 448 188/).first().waitFor({ timeout: 20000 });
      const t39 = A(39, /description/);
      await clickAt(t39, d(), { mot: [39, /description/] });
      await page.keyboard.press('Control+a');
      await frappe(DERN + 0.15, DERN + 1.3, 'Somme de Sous-total : hors taxes, avant remises.');
      await hoverAt(DERN + 0.6, null, { xy: { x: 900, y: 870 } });   // trajet à durée calculée (plus de saut)
      await page.mouse.click(900, 870); anchor(DERN + 0.1);
      await shot('description_maj');
      // 40 : la question a suivi
      if (!(await lienBarre(/Nos analyses/).isVisible().catch(() => false)))
        await clickAt(DERN + 0.9, bouton('Afficher/masquer la barre latérale').first());
      await clickAt(DERN + 0.9, lienBarre(/Nos analyses/));
      const qv = page.locator('main').getByText('Ventes par catégorie', { exact: true }).first(); await qv.waitFor({ timeout: 20000 });
      await clickAt(A(40, /rouvrez/, 0.4), qv, { mot: [40, /rouvrez/] });
      await page.getByText('Ventes par catégorie', { exact: true }).first().waitFor({ timeout: 20000 });
      await page.locator('svg').first().waitFor({ timeout: 20000 });
      await sleep(M.DEBUG ? 600 : 1200);
      const t40 = DERN + 0.6;
      await ancrePeinte(t40); await shot('question_suivie');
      // valeur « après » : même barre (406 109,88)
      await inerte(true);   // pas d'infobulle en traversant le graphique jusque sous l'axe
      const bw2 = await barreWidget();
      await hoverAt(t40 + 0.5, null, { xy: { x: bw2.x, y: 868 } });
      await inerte(false);
      await hoverAt(Math.max(t40 + 1.4, A(40, /suivi/, 0)), null, { xy: bw2, mot: [40, /suivi/] });
      await P().mouse.move(POS.x + 2, POS.y + 1, { steps: 2 }); await sleep(350); await shot('widget_apres');   // PIÈGES v31 : micro-mouvement pour ECharts
    },

    async fin() {
      fs.writeFileSync(path.join(__dirname, M.DEBUG ? 'retards.debug.json' : 'retards.json'), JSON.stringify(RETARDS, null, 1));
      await at(T(41)); anchor(T(41));
      await moveTo(REPOS.x, REPOS.y, 0.05);
      const fin = M.cfg.montage.duree;
      await at(fin); anchor(fin);
    },
  };
};
