/**
 * « Une question, plusieurs vues sur un tableau de bord » (Débutant), Metabase 0.65.9 FR, plein cadre 1600×900 CSS.
 * Création sans vidéo d'origine : la VOIX donne le tempo (méthode de filtres-tableau-section-question, RETEX §89).
 *   T(n, d)       = début de la réplique n (temps.json) + d secondes
 *   W(n, re, d)   = début du premier mot de la réplique n qui correspond à re (mots.json, Whisper de la voix finale) ;
 *                   à défaut T(n, d). Chaque geste tombe sur le mot qui le décrit.
 * Démonstration : tableau de bord « Suivi des ventes » → crayon → « Visualiser autrement » sur « Commandes par mois et
 * par catégorie » → Aire, Courbe → date retirée → Camembert → titre « Commandes par catégorie » → Sauvegarder (fenêtre),
 * Sauvegarder (tableau de bord) → clic sur le titre de la carte : la question s'ouvre, toujours en barres → retour.
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const SB = lire('storyboard.json'), TEMPS = lire('temps.json'), MOTS = lire('mots.json');
  const ORDRE = SB.phrases.map(p => p.id);
  const debut = (n) => (TEMPS && TEMPS[n] != null) ? TEMPS[n] : SB.phrases.find(p => p.id === n).t;
  const finP = (n) => { const s = ORDRE[ORDRE.indexOf(n) + 1]; return s != null ? debut(s) : M.cfg.montage.duree; };
  const T = (n, d = 0) => +(debut(n) + d).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function W(n, re, d = 0, apres = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const m = MOTS.find(([w, s]) => s >= a + apres && s <= b && re.test(norm(w)));
      if (m) return +m[1].toFixed(3);
      log(`mot ${re} absent de la réplique ${n} : défaut`);
    }
    return T(n, d);
  }
  const B = M.cfg.base;
  const carte = () => P().getByTestId('dashcard').filter({ hasText: /^Commandes par (mois et par )?catégorie/ }).first();
  const dlg = () => P().getByRole('dialog');

  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  let dernier = 0;
  const ANC = (t) => { anchor(t); if (t > dernier) dernier = t; };
  async function ancrePeinte(t) { await peint(); ANC(t); }
  /* Règle 7 : trajet ≥ 0,6 s, arrêt ≈ 0,4 s avant l'appui ; clic(t) : l'APPUI tombe à t, geste décalé plus tard s'il
     ne reste pas la place d'un trajet complet depuis la dernière ancre. Rend l'instant (vidéo) de l'appui. */
  const PAUSE = 0.4, TRAJET = 0.6;
  let pos = { x: 800, y: 120 };
  async function duree(loc, o) {
    let p = o.xy;
    if (!p && loc) { try { p = await M.box(loc, o.ox ?? 0.5, o.oy ?? 0.5); } catch (e) { p = null; } }
    const d = p ? Math.hypot(p.x - pos.x, p.y - pos.y) : 0;
    if (p) pos = p;
    return Math.max(o.dur ?? 0.8, TRAJET, 0.4 + d / 1800);
  }
  async function clic(t, loc, o = {}) {
    const dur = await duree(loc, o);
    const ta = Math.max(t - PAUSE, dernier + dur + 0.05);
    if (ta > t - PAUSE + 0.05) log(`clic décalé de ${(ta - t + PAUSE).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await clickAt(ta, loc, { ...o, dur, pause: PAUSE * 1000 });
    dernier = ta;
    return +(ta + PAUSE).toFixed(3);
  }
  async function survol(t, loc, o = {}) {
    const dur = await duree(loc, o);
    const ta = Math.max(t, dernier + dur + 0.05);
    if (ta > t + 0.05) log(`survol décalé de ${(ta - t).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await hoverAt(ta, loc, { ...o, dur });
    dernier = ta; return ta;
  }
  /** appui qui recharge la page, avec coupe sèche (deux ancres à 0,023 s encadrant une image, RETEX §89 piège 8) */
  async function clicCoupe(t, loc, o = {}, attendre = async () => {}) {
    const dur = await duree(loc, o);
    const ta = Math.max(t - PAUSE, dernier + dur + 0.05);
    if (ta > t - PAUSE + 0.05) log(`clic décalé de ${(ta - t + PAUSE).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await hoverAt(ta, loc, { ...o, dur }); dernier = ta;
    const f = Math.ceil((ta + PAUSE + 0.02) * 30) / 30;
    await at(f - 0.03);
    const b = await loc.boundingBox();
    ANC(+(f - 0.026).toFixed(3));
    await loc.click({ position: { x: b.width * (o.ox ?? 0.5), y: b.height * (o.oy ?? 0.5) }, delay: 70, timeout: 15000 });
    await attendre();
    await peint(); ANC(+(f - 0.003).toFixed(3));
    return +(f - 0.026).toFixed(3);
  }
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        document.querySelectorAll('button').forEach(e => { if (/^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip, [role=tooltip]').forEach(e => { if (/^(Ajouter un titre|Supprimer$)/.test((e.textContent || '').trim())) e.style.display = 'none'; });
      };
      // aucun geste ne vise un point de graphique : survol des graphiques neutralisé (infobulles et surbrillances
      // quand le curseur traverse un graphique pour aller ailleurs)
      // (style en ligne : un <style> injecté est bloqué par la CSP de Metabase)
      const g = () => document.querySelectorAll('[_echarts_instance_], [aria-label="Légende"]').forEach(e => { if (e.style.pointerEvents !== 'none') e.style.setProperty('pointer-events', 'none', 'important'); });
      g(); if (!window.__net2) { window.__net2 = new MutationObserver(g); window.__net2.observe(document.body, { childList: true, subtree: true }); }
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  async function cartesPretes(n = 3) {
    await P().waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length >= n
      && document.querySelectorAll('[data-testid=dashcard] svg, [data-testid=dashcard] canvas').length >= 2
      && !document.querySelector('[data-testid=loading-indicator], [data-testid=loading-spinner]'), n, { timeout: 30000, polling: 100 })
      .catch(() => log('cartes pas toutes prêtes'));
    await sleep(M.DEBUG ? 300 : 700);
  }
  async function garer(t, xy) { await at(t); await M.moveTo(xy.x, xy.y, M.DEBUG ? 0.05 : 0.4); pos = xy; }
  const type = (nom) => dlg().getByRole('img', { name: nom, exact: true });
  async function choisirType(t, nom) {
    const c = await clic(t, type(nom), { dur: 0.7 });
    await P().waitForFunction((v) => !!document.querySelector(`input[value="${v}"]:checked`),
      { line: 'line', area: 'area', pie: 'pie', bar: 'bar' }[{ Courbe: 'line', Aire: 'area', Camembert: 'pie', Barres: 'bar' }[nom]],
      { timeout: 10000 }).catch(() => log('type non coché ?', nom));
    if (nom === 'Camembert') await P().waitForFunction(() => document.querySelectorAll('[role=dialog] svg path').length >= 3, null, { timeout: 10000 }).catch(() => log('camembert pas dessiné ?'));
    await sleep(nom === 'Camembert' ? 400 : 250); await ancrePeinte(c + 0.15);   // pas de zone vide avant le camembert (QA M2)
    return c;
  }

  return {
    async attente() {
      const page = P();
      page.setDefaultTimeout(20000);
      await page.goto(B + `/dashboard/${ids.dash}`);
      await nettoyer();
      await cartesPretes();
      await M.moveTo(1180, 760, 0.05); pos = { x: 1180, y: 760 };
      await sleep(500);
      anchor(0);
    },

    // ------------------------------------------------------------------ 0. la carte, en lecture
    async lecture() {
      await survol(W(1, /carte/, 3.5), carte(), { dur: 1.2, ox: 0.5, oy: 0.04 });
      await shot('ouverture');
      await survol(W(2, /commandes/, 0.4), carte().getByRole('link').first(), { dur: 0.9, ox: 0.3, oy: 0.5 });
      await survol(W(2, /categorie/, 2.3), null, { xy: { x: 560, y: 690 }, dur: 1.0 });   // sous les barres (pas d'infobulle)
      await shot('barres');
    },

    // ------------------------------------------------------------------ 1. ouvrir « Visualiser autrement »
    async ouvrir() {
      const page = P();
      const crayon = page.getByLabel('Modifier le tableau de bord');
      const tc = await clicCoupe(W(3, /edition/, 1.3), crayon, { dur: 0.9 },
        () => page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).first().waitFor({ timeout: 15000 }));
      await shot('edition');
      await survol(tc + 0.5, null, { xy: { x: 1000, y: 140 }, dur: 0.6 });   // hors du bouton « T » (QA M5)
      // survol de la carte (barre d'outils), arrêt sous la barre d'outils, puis l'icône
      await survol(Math.max(W(4, /survole/, 0.3), tc + 0.9), carte(), { dur: 0.9, ox: 0.62, oy: 0.10 });
      const icone = carte().getByRole('img', { name: 'lineandbar icon' });
      await icone.waitFor({ timeout: 10000 });
      await survol(W(4, /visualiser/, 2.0) - 0.2, icone, { dur: 0.7 });
      await shot('infobulle');
      const c = await clic(W(4, /autrement/, 3.0) + 0.1, icone, { dur: 0.6 });
      await dlg().getByText('Gérer les données').waitFor({ timeout: 15000 });
      await type('Aire').waitFor({ timeout: 15000 });
      await sleep(400); await ancrePeinte(c + 0.6);
      await shot('fenetre');
      await survol(W(5, /bas/, 0.4), null, { xy: { x: 590, y: 738 }, dur: 1.0 });   // au-dessus de la barre des types, sans cacher d'icône (QA M4)
    },

    // ------------------------------------------------------------------ 2. type, puis dimension retirée
    async vues() {
      await choisirType(W(6, /^(aire|r|air)\W*$/, 1.6), 'Aire');
      await shot('aire');
      await choisirType(W(6, /courbe/, 3.4), 'Courbe');
      await shot('courbe');
      const pastille = dlg().getByRole('button', { name: 'Date de commande: Mois Supprimer', exact: true });
      await survol(W(7, /dimension/, 2.2), pastille, { dur: 1.0, ox: 0.4, oy: 0.5 });
      const c = await clic(W(7, /date/, 3.6), pastille.getByRole('button', { name: 'Supprimer' }), { dur: 0.6 });
      await pastille.waitFor({ state: 'detached', timeout: 10000 }).catch(() => log('pastille date encore là ?'));
      await ancrePeinte(c + 0.2);
      await choisirType(W(8, /camembert/, 0.6), 'Camembert');
      await shot('camembert');
      await survol(W(8, /part/, 2.0), null, { xy: { x: 820, y: 640 }, dur: 0.9 });   // à côté de la légende des parts (sans la survoler)
    },

    // ------------------------------------------------------------------ 3. renommer, sauvegarder
    async sauver() {
      const page = P();
      const titre = dlg().getByRole('textbox', { name: 'Ajouter un titre' });
      const c1 = await clic(W(9, /renomme/, 0.5), titre, { dur: 0.8, ox: 0.7 });
      await page.keyboard.press('ControlOrMeta+a');
      ANC(c1 + 0.15);
      const nom = 'Commandes par catégorie';
      for (const ch of nom) { await page.keyboard.insertText(ch); if (!M.DEBUG) await sleep(35); }
      await page.keyboard.press('Enter');
      await ancrePeinte(c1 + 0.15 + nom.length * 0.04 + 0.1);
      await shot('renomme');
      const sv = dlg().getByRole('button', { name: 'Sauvegarder', exact: true });
      await clicCoupe(W(9, /sauvegarder/, 2.6), sv, { dur: 0.8 },
        async () => { await dlg().waitFor({ state: 'detached', timeout: 15000 }); await cartesPretes(); });
      await shot('carte_camembert');
      const sd = page.getByRole('button', { name: 'Sauvegarder', exact: true });
      await clicCoupe(W(10, /enregistre/, 0.8), sd, { dur: 1.0 },
        async () => { await page.getByLabel('Modifier le tableau de bord').waitFor({ timeout: 20000 }); await nettoyer(); await cartesPretes(); });
      await survol(W(10, /tableau/, 1.8) + 0.3, null, { xy: { x: 1180, y: 760 }, dur: 0.9 });
      await shot('tableau_enregistre');
    },

    // ------------------------------------------------------------------ 4. la question n'a pas changé
    async question() {
      const page = P();
      const lien = carte().getByRole('link', { name: 'Commandes par catégorie' });
      await survol(W(11, /carte/, 0.8), lien, { dur: 0.9, ox: 0.4 });
      await clicCoupe(W(11, /question/, 2.6), lien, { dur: 0.6, ox: 0.4 },
        async () => { await page.getByRole('link', { name: 'Retour à Suivi des ventes' }).waitFor({ timeout: 20000 });
                      await page.locator('[data-testid=query-visualization-root] svg, [data-testid=query-visualization-root] canvas').first().waitFor({ timeout: 20000 }).catch(() => log('graphique de la question ?'));
                      await nettoyer(); await sleep(M.DEBUG ? 300 : 900); });
      await survol(dernier + 0.75, null, { xy: { x: 1250, y: 795 }, dur: 0.7 });   // hors du graphique et de la légende
      await shot('question_barres');
      const retour = page.getByRole('link', { name: 'Retour à Suivi des ventes' });
      await clicCoupe(T(12, 0.2), retour, { dur: 1.0 },
        async () => { await page.getByLabel('Modifier le tableau de bord').waitFor({ timeout: 20000 }); await nettoyer(); await cartesPretes(); });
      await survol(W(12, /vues/, 2.2), null, { xy: { x: 1180, y: 760 }, dur: 1.0 });
      await shot('fin');
      const FIN = M.cfg.montage.duree; await at(FIN - 0.5); anchor(FIN - 0.5);
    },
  };
};
