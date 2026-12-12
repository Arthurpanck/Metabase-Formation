/**
 * « Les briques du SQL dans Metabase » (Avancé 03, création), Metabase 0.65.9.4 en français, base d'exemple SQLite.
 * Pas de vidéo d'origine : chaque instant vient de la VOIX.
 *   T(n, d)        = début de la réplique n (temps.json) + d ;
 *   W(n, re, d, k) = début du k-ième mot de la réplique n qui correspond à re (mots.json, Whisper de la voix finale) ;
 *                    avant la voix : estimation par la position du mot dans le texte (storyboard.json).
 * Le motion design (répliques « anim: ») est rendu à part (anim/rendre.js) et posé plein cadre au montage : pendant ces
 * passages, Metabase prépare hors champ la démo suivante.
 * Démos : filtrer (4-12) → résumer (15-16) → joindre (20-22) → catégoriser (24-25) → pont « Afficher le SQL » (27).
 */
const fs = require('fs'), path = require('path');
const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
const SB = lire('storyboard.json'), TEMPS = lire('temps.json'), MOTS = lire('mots.json'), IDS = lire('ids.json');

// ------------------------------------------------------------------ requêtes
const Q_PRODUITS = "SELECT TITLE, CATEGORY, PRICE\nFROM PRODUCTS";
const Q_GROUP = "SELECT USER_ID, COUNT(*), SUM(TOTAL), AVG(TOTAL)\nFROM ORDERS\nGROUP BY USER_ID";
const Q_INNER = "SELECT PRODUCTS.TITLE, REVIEWS.RATING\nFROM PRODUCTS\nINNER JOIN REVIEWS ON REVIEWS.PRODUCT_ID = PRODUCTS.ID";
const Q_CASE = "SELECT ID, TOTAL,\n  CASE WHEN TOTAL >= 100 THEN 'Grande'\n       WHEN TOTAL >= 50 THEN 'Moyenne'\n       ELSE 'Petite'\n  END AS TAILLE\nFROM ORDERS";

module.exports = (M) => {
  const { at, shot, sleep, log, vis } = M;
  const P = () => M.page;
  const B = M.cfg.base;
  const VW = M.cfg.viewport.w, VH = M.cfg.viewport.h;
  const HAUT_EDITEUR = 300;   // bas de l'éditeur SQL (px CSS) : 7 lignes de code, ~6 lignes de résultat

  // ------------------------------------------------------------------ temps
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));
  const ORDRE = SB.phrases.map(p => p.id);
  const suivante = (n) => ORDRE[ORDRE.indexOf(n) + 1];
  const debut = (n) => (TEMPS && TEMPS[n] != null) ? TEMPS[n] : PH[n].t;
  const finP = (n) => (suivante(n) != null ? debut(suivante(n)) : M.cfg.montage.duree);
  const finVoix = (n) => (TEMPS && TEMPS['fin_' + n] != null) ? TEMPS['fin_' + n] : PH[n].fin;
  const T = (n, d = 0) => +(debut(n) + d).toFixed(3);
  const F = (n, d = 0) => +(finVoix(n) + d).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function W(n, re, d = 0, k = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const m = MOTS.filter(([w, s]) => s >= a && s <= b && re.test(norm(w)));
      if (m[k]) return +(m[k][1] + d).toFixed(3);
      log(`MOT INTROUVABLE ${n} ${re} #${k}`);
      return T(n, d);
    }
    const txt = norm(PH[n].texte); let pos = -1, de = 0;
    for (let i = 0; i <= k; i++) { const r = txt.slice(de).search(re); if (r < 0) { pos = -1; break; } pos = de + r; de = pos + 1; }
    if (pos < 0) { log(`(estimation) mot absent ${n} ${re}`); return T(n, d); }
    return +(PH[n].t + (PH[n].fin - PH[n].t) * pos / txt.length + d).toFixed(3);
  }

  // ------------------------------------------------------------------ ancres élastiques (un geste part au plus tôt après la dernière ancre)
  let DERN = -1; const RETARDS = [];
  function anchor(t) { if (t < DERN + 0.02) t = DERN + 0.02; DERN = t; M.anchor(t); return t; }
  function noter(t0, t1, quoi) { RETARDS.push({ voulu: +t0.toFixed(2), reel: +t1.toFixed(2), retard: +(t1 - t0).toFixed(2), quoi }); }
  let POS = { x: VW * 0.8, y: VH * 0.3 };
  const duree = (p) => { const d = Math.hypot(p.x - POS.x, p.y - POS.y); return d < 30 ? 0.25 : Math.min(1.1, Math.max(0.35, d / 900)); };
  async function cible(loc, o) { if (o.xy) return o.xy; const p = await M.box(loc, o.ox, o.oy); return { x: p.x + (o.dx || 0), y: p.y + (o.dy || 0) }; }
  /** survol : le curseur ARRIVE à t */
  async function hoverAt(t, loc, o = {}) {
    const p = await cible(loc, o); const dur = o.dur ?? duree(p);
    const t2 = Math.max(t, DERN + 0.05 + dur); if (t2 - t > 0.3) noter(t, t2, 'survol ' + (o.nom || ''));
    await at(t2 - dur); await M.moveTo(p.x, p.y, M.DEBUG ? 0.01 : dur); POS = p; anchor(t2);
  }
  /** clic à t (arrêt de 0,3 s avant le clic) ; mod = touche maintenue (Shift) */
  async function clickAt(t, loc, o = {}) {
    const arret = o.arret ?? 0.3;
    const p = await cible(loc, o); const dur = o.dur ?? duree(p);
    const t2 = Math.max(t, DERN + 0.05 + dur + arret); if (t2 - t > 0.3) noter(t, t2, 'clic ' + (o.nom || ''));
    await at(t2 - arret - dur); await M.moveTo(p.x, p.y, M.DEBUG ? 0.01 : dur); POS = p; anchor(t2 - arret);
    await at(t2); anchor(t2);
    if (o.mod) await P().keyboard.down(o.mod);
    await P().mouse.click(p.x, p.y, { clickCount: o.double ? 2 : 1, delay: 60 });
    if (o.mod) await P().keyboard.up(o.mod);
    // clic dans le code : le pointeur s'écarte à droite pour ne pas cacher le texte tapé
    if (o.ecarter) { const q = { x: Math.max(p.x + 220, 600), y: p.y + 24 }; await M.moveTo(q.x, q.y, M.DEBUG ? 0.01 : 0.35); POS = q; anchor(t2 + 0.36); }
  }
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});

  // ------------------------------------------------------------------ page
  /** IA hors sujet (consigne) : boutons Metabot ; aide de l'éditeur vide ; durée d'exécution (traduction « 0▯9ms ») */
  const MASQUES = () => {
    if (window.__masques) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('button, [role=button]').forEach(b => {
        const n = (b.getAttribute('aria-label') || '') + ' ' + b.textContent;
        if (/Metabot/.test(n) && b.style.display !== 'none') b.style.display = 'none';
      });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA/.test(e.textContent)) e.style.display = 'none'; });
      document.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; });
      document.querySelectorAll('[aria-label^="Durée d"]').forEach(e => { e.style.visibility = 'hidden'; });
      // apostrophes doublées de la traduction (« C''est ici que vos résultats apparaîtront »)
      { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.includes("''") && !n.parentElement.closest('.cm-content')) n.nodeValue = n.nodeValue.replace(/''/g, '’'); }
      // traduction 0.65.9.4 défectueuse : « Affichage des 2 000 lignes premiers » -> « … premières lignes »
      document.querySelectorAll('[aria-label="Nombre de lignes"]').forEach(e => {
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) if (/lignes premiers/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/([\d\s\u202f\u00a0]+)lignes premiers/, '$1premières lignes');
      });
    };
    const go = () => { f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  };
  const ed = () => P().locator('.cm-content').filter({ visible: true }).first();
  const sql = () => ed().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => l.textContent).join('\n'));
  const texteNb = () => P().evaluate(() => { const e = [...document.querySelectorAll('[aria-label="Nombre de lignes"]')].find(x => x.offsetParent); return e ? e.textContent : ''; }).catch(() => '');
  async function fermerReference() {
    const page = P();
    const panneau = page.getByRole('complementary').filter({ hasText: /\d+ tables/ }).first();
    for (let i = 0; i < 30 && !(await vis(panneau)); i++) await sleep(200);
    if (!(await vis(panneau))) return;
    const livre = page.getByRole('img', { name: 'reference icon' }).filter({ visible: true }).first();
    const croix = panneau.getByRole('button', { name: 'Fermer' }).first();
    if (await vis(croix)) await croix.dispatchEvent('click');
    else if (await vis(livre)) await livre.click();
    await panneau.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('panneau de référence toujours ouvert'));
  }
  /** éditeur SQL moins haut (poignée entre l'éditeur et les résultats tirée vers le haut) : plus de lignes de résultat */
  async function hauteurEditeur() {
    const page = P();
    const h = await page.evaluate(() => { const e = document.querySelector('.cm-editor'); const r = e && e.closest('[class*=resizable], [class*=Resizable]'); const b = (r || e).getBoundingClientRect(); return { bas: b.bottom, cls: r ? r.className : '' }; });
    const poignee = await page.locator('.react-resizable-handle').filter({ visible: true }).first().boundingBox().catch(() => null);
    const y0 = poignee ? poignee.y + poignee.height / 2 : h.bas - 2, x = poignee ? poignee.x + poignee.width / 2 : VW / 2;
    await page.mouse.move(x, y0); await page.mouse.down(); await page.mouse.move(x, y0 - 40, { steps: 4 }); await page.mouse.move(x, HAUT_EDITEUR, { steps: 6 }); await page.mouse.up();
    await sleep(300);
    const apres = await page.evaluate(() => document.querySelector('.cm-editor').closest('[class*=resizable], [class*=Resizable]')?.getBoundingClientRect().bottom || document.querySelector('.cm-editor').getBoundingClientRect().bottom);
    log('éditeur : bas ' + Math.round(h.bas) + ' -> ' + Math.round(apres) + ' ' + h.cls.slice(0, 40));
  }
  /** éditeur SQL ouvert sur `requete` (hors champ) ; exécutée si `lancer` */
  async function editeur(requete, lancer) {
    const page = P();
    const q = { dataset_query: { database: IDS.db, type: 'native', native: { query: requete, 'template-tags': {} } }, display: 'table', visualization_settings: {} };
    await page.goto(B + '/question#' + Buffer.from(JSON.stringify(q)).toString('base64'));
    await ed().waitFor({ timeout: 20000 });
    await fermerReference();
    await hauteurEditeur();
    if (lancer) { await ed().click({ position: { x: 5, y: 5 } }); await executer(null); }
    await M.moveTo(VW * 0.72, VH * 0.74, 0.01); POS = { x: VW * 0.72, y: VH * 0.74 };   // zone vide des résultats
    await sleep(500); await peint();
  }
  /** ferme la liste d'autocomplétion de CodeMirror si elle est ouverte */
  async function fermerListe(attente = 250) {
    const page = P(), liste = page.getByRole('listbox').filter({ visible: true }).first();
    if (attente) await sleep(attente);
    for (let i = 0; i < 3 && await vis(liste); i++) { await page.keyboard.press('Escape'); await sleep(120); }
  }
  async function nouvelleLigne() {
    const page = P();
    if (await vis(page.getByRole('listbox').first())) await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    for (let i = 0; i < 12; i++) {
      const l = await page.evaluate(() => { const s = getSelection(); const n = s.anchorNode; const ln = n && (n.nodeType === 3 ? n.parentElement : n).closest('.cm-line'); return ln ? ln.textContent : null; });
      if (l && /^\s+$/.test(l)) await page.keyboard.press('Backspace'); else break;
    }
  }
  const FERMANTE = { '(': ')', "'": "'" };
  /** frappe régulière entre t0 et t1 (lignes séparées par \n) ; fermantes automatiques de CodeMirror retirées */
  async function taper(t0, t1, txt) {
    const page = P();
    const d0 = Math.max(0, DERN + 0.05 - t0); if (d0 > 0.3) noter(t0, t0 + d0, 'frappe'); t0 += d0; t1 += d0;
    await at(t0); anchor(t0);
    const n = txt.length, ms = Math.min(110, Math.max(25, ((t1 - t0) * 1000) / n)), st = Date.now();
    for (let i = 0; i < n; i++) {
      const c = txt[i];
      if (c === '\n') await nouvelleLigne();
      else {
        await page.keyboard.insertText(c);
        if (FERMANTE[c]) {
          const apres = await page.evaluate(() => { const s = getSelection(); const n = s.anchorNode; return n && n.nodeType === 3 ? n.textContent.slice(s.anchorOffset, s.anchorOffset + 1) : ''; });
          if (apres === FERMANTE[c] && txt[i + 1] !== FERMANTE[c]) await page.keyboard.press('Delete');
        }
      }
      if (!M.DEBUG) { const w = st + (i + 1) * ms - Date.now(); if (w > 0) await sleep(w); }
    }
    await fermerListe(M.DEBUG ? 300 : 150);
    anchor(Math.max(t0 + n * ms / 1000, t0 + 0.05));
  }
  /** position (px CSS) du `k`-ième passage de `motif` dans la ligne n : {x0, x1, y} */
  async function posTexte(n, motif, k = 0) {
    return ed().evaluate((e, [n, motif, k]) => {
      const l = e.querySelectorAll('.cm-line')[n - 1];
      const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); let tout = '', noeuds = [];
      for (let x = w.nextNode(); x; x = w.nextNode()) { noeuds.push([x, tout.length]); tout += x.nodeValue; }
      let i = -1, de = 0; for (let j = 0; j <= k; j++) { i = tout.indexOf(motif, de); de = i + 1; }
      if (i < 0) return null;
      const point = (off) => { for (let j = noeuds.length - 1; j >= 0; j--) if (off >= noeuds[j][1]) return [noeuds[j][0], Math.min(off - noeuds[j][1], noeuds[j][0].nodeValue.length)]; };
      const r = document.createRange(); r.setStart(...point(i)); r.setEnd(...point(i + motif.length));
      const b = r.getBoundingClientRect(), lb = l.getBoundingClientRect();
      return { x0: b.left, x1: b.right, y: lb.top + lb.height / 2 };
    }, [n, motif, k]);
  }
  async function pointFinLigne(n) {
    return ed().evaluate((e, n) => {
      const l = e.querySelectorAll('.cm-line')[n - 1]; const r = document.createRange(); r.selectNodeContents(l);
      const b = r.getBoundingClientRect(), lb = l.getBoundingClientRect();
      return { x: Math.max(b.right, lb.left) + 12, y: lb.top + lb.height / 2 };
    }, n);
  }
  async function finLigne(t, n, ecarter = true) { await fermerListe(0); await clickAt(t, null, { xy: await pointFinLigne(n), nom: 'fin ligne ' + n, ecarter }); await P().keyboard.press('End'); }
  /** place le curseur de texte juste après (ou avant) `motif` de la ligne n */
  /** motif 'IS| NULL' : le curseur de texte va à la place de « | » */
  async function apres(t, n, motif, avant = false) {
    const [g, d] = motif.split('|'); const m = g + (d || '');
    const p = await posTexte(n, m); if (!p) throw new Error(`« ${m} » absent de la ligne ${n}`);
    const x = d !== undefined ? p.x0 + (p.x1 - p.x0) * g.length / m.length : (avant ? p.x0 : p.x1);
    await fermerListe(0); await clickAt(t, null, { xy: { x, y: p.y }, nom: m, ecarter: true });
  }
  /** sélectionne de `m0` (ligne n0, début) à `m1` (ligne n1, fin) par clic puis Maj + clic */
  async function selection(t, n0, m0, n1, m1) {
    const a = await posTexte(n0, m0), b = m1 === null ? await pointFinLigne(n1) : await posTexte(n1, m1);
    await fermerListe(0);
    await clickAt(t, null, { xy: { x: a.x0, y: a.y }, nom: 'sélection' });
    await clickAt(t + 0.5, null, { xy: { x: b.x1 ?? b.x - 12, y: b.y }, mod: 'Shift', dur: 0.4, arret: 0.15, ecarter: true });
  }
  async function verifier(attendu) {
    const s = await sql();
    if (s !== attendu) throw new Error('SQL inattendu :\n' + s + '\n--- attendu :\n' + attendu);
  }
  /** exécution (Ctrl + Entrée) à t ; attend le résultat ; ancre t + 0,3 */
  async function executer(t, attendu = null) {
    const page = P();
    if (t != null) { const t2 = Math.max(t, DERN + 0.05); if (t2 - t > 0.3) noter(t, t2, 'exécution'); t = t2; await at(t); anchor(t); }
    await fermerListe(0);
    const avant = await texteNb();
    await page.keyboard.press('Control+Enter');
    for (let i = 0; i < 120; i++) {
      await sleep(100);
      const txt = await texteNb();
      const charge = await vis(page.getByText(/^(Chargement|Exécution)/).first());
      if (!charge && txt && (txt !== avant || i > 20)) break;
    }
    await sleep(200); await peint();
    if (t != null) anchor(t + 0.35);
    const r = await texteNb(); log('résultat', r);
    if (attendu && !attendu.test(r)) throw new Error(`résultat inattendu : ${r} (attendu ${attendu})`);
  }
  /** coupe franche sous une animation : ancre avant, mise en place sans tempo, ancre et horloge recalées */
  const grille = (t) => { const k = Math.ceil(30 * t - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  async function coupe(t, ouvrir) {
    const [a, b] = grille(t);
    await at(t - 0.05); anchor(a);
    await ouvrir(); await peint();
    DERN = -1; anchor(b); M.recaler(b);
  }
  /** zone (px CSS) relevée pendant la prise -> zones.json (montage.py) */
  const ZONES = lire('zones.json') || {};
  async function zone(nom, loc) {
    const b = await loc.boundingBox().catch(() => null);
    if (!b) { log('zone ' + nom + ' introuvable'); return; }
    ZONES[nom] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    fs.writeFileSync(path.join(__dirname, M.DEBUG ? 'zones.debug.json' : 'zones.json'), JSON.stringify(ZONES, null, 1));
  }
  const repos = (t) => hoverAt(t, null, { xy: { x: VW * 0.72, y: VH * 0.74 }, nom: 'repos' });   // zone vide des résultats

  return {
    async depart() {
      await P().addInitScript(MASQUES);
      await editeur(Q_PRODUITS, true);
      M.recaler(0); anchor(0); await shot('depart');
    },

    // ================================================================ filtrer (4-12)
    async filtrer() {
      await zone('editeur', P().locator('.cm-editor').filter({ visible: true }).first());
      await zone('pied', P().getByLabel('Nombre de lignes').filter({ visible: true }).first());
      await hoverAt(W(4, /produits/, 0.1), null, { xy: { x: 640, y: 470 } });   // zone vide des résultats (pas d'en-tête : infobulle de colonne, QA A1)
      // 5 : WHERE CATEGORY = 'Gizmo'
      await finLigne(W(5, /where/, -0.6), 2);
      await nouvelleLigne();
      await taper(W(5, /where/, 0), W(5, /condition/, 0.2), "WHERE CATEGORY = 'Gizmo'");
      await verifier(Q_PRODUITS + "\nWHERE CATEGORY = 'Gizmo'");
      await executer(W(5, /gizmo/, -0.1), /51 lignes/); await shot('gizmo');
      // 6 : AND PRICE < 30
      await finLigne(W(6, /and/, -0.5), 3); await nouvelleLigne();
      await taper(W(6, /and/, 0.1), W(6, /vrai/, 0), "  AND PRICE < 30");
      await executer(W(6, /moins/, 0), /9 lignes/); await shot('and');
      // 7 : OR CATEGORY = 'Widget' (sans parenthèses : 56)
      await finLigne(W(7, /^or/, -0.4), 3); await nouvelleLigne();
      await taper(W(7, /^or/, 0.1), W(7, /widget/, 0.2), "   OR CATEGORY = 'Widget'");
      await verifier(Q_PRODUITS + "\nWHERE CATEGORY = 'Gizmo'\n   OR CATEGORY = 'Widget'\n  AND PRICE < 30");
      await executer(W(7, /widget/, 0.5), /56 lignes/); await shot('or56');
      await zone('resultats', P().locator('main').filter({ visible: true }).first());
      // 8 : parenthèses (14)
      await apres(W(8, /parentheses/, -0.3), 3, 'WHERE |CATEGORY');
      await taper(W(8, /parentheses/, 0), W(8, /parentheses/, 0.1), '(');
      await finLigne(W(8, /imposent/, 0), 4);
      await taper(W(8, /imposent/, 0.4), W(8, /imposent/, 0.5), ')');
      await verifier(Q_PRODUITS + "\nWHERE (CATEGORY = 'Gizmo'\n   OR CATEGORY = 'Widget')\n  AND PRICE < 30");
      await executer(W(8, /voulu/, 0.2), /14 lignes/); await shot('par14');
      // 9 : IN (14)
      await selection(W(9, /^(in|un)\W*$/, -0.9), 3, 'WHERE', 4, null);
      await taper(W(9, /^(in|un)\W*$/, 0), W(9, /valeurs/, 0.4), "WHERE CATEGORY IN ('Gizmo', 'Widget')");
      await verifier(Q_PRODUITS + "\nWHERE CATEGORY IN ('Gizmo', 'Widget')\n  AND PRICE < 30");
      await executer(W(9, /meme/, 0), /14 lignes/); await shot('in14');
      // 10 : LIKE '%Wallet%' (11)
      await selection(W(10, /like/, -0.9), 3, 'WHERE', 4, null);
      await taper(W(10, /like/, 0), W(10, /caract/, 0.2), "WHERE TITLE LIKE '%Wallet%'");
      await verifier(Q_PRODUITS + "\nWHERE TITLE LIKE '%Wallet%'");
      await executer(W(10, /wallet/, 0.2), /11 lignes/); await shot('like');
      // 11 : DISCOUNT = NULL (aucun résultat)
      await clickAt(W(11, /vides/, 0), null, { xy: await pointFinLigne(3), nom: 'éditeur', ecarter: true });
      await P().keyboard.press('Control+a');
      await taper(W(11, /discount/, -0.3), W(11, /remise/, 0.2), "SELECT ID, TOTAL, DISCOUNT\nFROM ORDERS\nWHERE DISCOUNT = NULL");
      await verifier("SELECT ID, TOTAL, DISCOUNT\nFROM ORDERS\nWHERE DISCOUNT = NULL");
      await executer(W(11, /egal/, 0.1), /0 ligne/); await shot('null');
      // 12 : IS NULL, puis IS NOT NULL (1 915)
      await selection(W(12, /vide/, 0.3, 1), 3, '=', 3, 'NULL');
      await taper(W(12, /^is/, -0.3), W(12, /^is/, 0.1), 'IS NULL');
      await executer(W(12, /^is/, 0.6), /2 000/); await shot('isnull');
      await zone('colonnes_null', P().getByText('DISCOUNT', { exact: true }).filter({ visible: true }).last());
      await apres(W(12, /not/, -0.8), 3, 'IS| NULL');
      await taper(W(12, /not/, -0.2), W(12, /not/, 0.2), ' NOT');
      await verifier("SELECT ID, TOTAL, DISCOUNT\nFROM ORDERS\nWHERE DISCOUNT IS NOT NULL");
      await executer(W(12, /inverse/, 0), /1.915 lignes/); await shot('isnotnull');
      await repos(F(12, 0.3));
    },

    // ================================================================ résumer (15-16)
    async resumer() {
      await coupe(T(13, 1.0), () => editeur(Q_GROUP, false));
      await hoverAt(W(15, /client/, 0), null, { xy: await posTexte(1, 'USER_ID').then(p => ({ x: p.x1 + 3, y: p.y })) });
      await hoverAt(W(15, /nombre/, 0), null, { xy: await posTexte(1, 'COUNT(*)').then(p => ({ x: p.x1 + 3, y: p.y })) });
      await hoverAt(W(15, /total/, 0), null, { xy: await posTexte(1, 'SUM(TOTAL)').then(p => ({ x: p.x1 + 3, y: p.y })) });
      await hoverAt(W(15, /panier/, 0), null, { xy: await posTexte(1, 'AVG(TOTAL)').then(p => ({ x: p.x1 + 3, y: p.y })) });
      await clickAt(W(15, /ligne/, -0.6), null, { xy: await pointFinLigne(3), ecarter: true });
      await executer(W(15, /ligne/, 0), /1.746 lignes/); await shot('group');
      await hoverAt(W(16, /select/, 0), null, { xy: await posTexte(1, 'USER_ID').then(p => ({ x: p.x1 + 3, y: p.y })) });
      await hoverAt(W(16, /group/, 0), null, { xy: await posTexte(3, 'USER_ID').then(p => ({ x: p.x1 + 3, y: p.y })) });
      await hoverAt(W(16, /calcul/, 0), null, { xy: await posTexte(1, 'COUNT(*)').then(p => ({ x: p.x1 + 3, y: p.y })) });
      await repos(F(16, 0.3));
    },

    // ================================================================ joindre (20-22)
    async joindre() {
      await coupe(T(17, 1.0), () => editeur(Q_INNER, false));
      await clickAt(W(20, /inner/, -0.5), null, { xy: await pointFinLigne(3), ecarter: true });
      await executer(W(20, /inner/, 0.4), /1.112 lignes/); await shot('inner');
      // 21 : INNER -> LEFT
      const p = await posTexte(3, 'INNER');
      await clickAt(W(21, /left/, -0.7), null, { xy: { x: (p.x0 + p.x1) / 2, y: p.y }, double: true, ecarter: true });
      await taper(W(21, /left/, -0.2), W(21, /left/, 0.1), 'LEFT');
      await verifier(Q_INNER.replace('INNER', 'LEFT'));
      await executer(W(21, /join/, 0.3), /1.136 lignes/); await shot('left');
      // 22 : WHERE REVIEWS.ID IS NULL (24)
      await finLigne(W(22, /isol/, -0.3), 3); await nouvelleLigne();
      await taper(W(22, /isol/, 0.3), W(22, /null/, 0), 'WHERE REVIEWS.ID IS NULL');
      await verifier(Q_INNER.replace('INNER', 'LEFT') + '\nWHERE REVIEWS.ID IS NULL');
      await executer(W(22, /null/, 0.4), /24 lignes/); await shot('leftnull');
      await repos(F(22, 1.0));
    },

    // ================================================================ catégoriser (24-25)
    async categoriser() {
      await coupe(T(23, 1.0), () => editeur(Q_CASE, false));
      await clickAt(W(24, /taille/, -0.6), null, { xy: await pointFinLigne(6), ecarter: true });
      await executer(W(24, /taille/, 0), /2 000/); await shot('case');
      await hoverAt(W(24, /grande/, 0), null, { xy: await posTexte(2, "'Grande'").then(p => ({ x: p.x1 + 3, y: p.y })) });
      await hoverAt(W(24, /moyenne/, 0), null, { xy: await posTexte(3, "'Moyenne'").then(p => ({ x: p.x1 + 3, y: p.y })) });
      await hoverAt(W(24, /petite/, 0), null, { xy: await posTexte(4, "'Petite'").then(p => ({ x: p.x1 + 3, y: p.y })) });
      // 25 : SELECT CASE … END AS TAILLE, COUNT(*) … GROUP BY TAILLE
      await selection(T(25, -0.9), 1, ' ID', 1, null);
      await P().keyboard.press('Backspace');
      await finLigne(W(25, /colonne/, -0.1), 5);
      await taper(W(25, /colonne/, 0.3), W(25, /regroupe/, 0.2), ', COUNT(*)');
      await finLigne(W(25, /comme/, 0), 6); await nouvelleLigne();
      await taper(W(25, /comme/, 0.4), W(25, /trois/, -0.1), 'GROUP BY TAILLE');
      await verifier(Q_CASE.replace('SELECT ID, TOTAL,', 'SELECT').replace('END AS TAILLE', 'END AS TAILLE, COUNT(*)') + '\nGROUP BY TAILLE');
      await executer(W(25, /tailles/, 0.3), /3 lignes/); await shot('casegroup');
      await repos(F(25, 0.8));
    },

    // ================================================================ pont (27)
    async pont() {
      const page = P();
      await coupe(T(26, 1.5), async () => {
        await page.goto(`${B}/question/${IDS.q_taille}/notebook`);
        await page.getByRole('switch', { name: 'Afficher le SQL' }).waitFor({ timeout: 20000 });
        await page.getByText('Discount est vide').first().waitFor({ timeout: 10000 });
        // le bloc « Résumer » (Nombre par Taille) entièrement visible : la voix en parle
        // (défilement : le titre « Colonne personnalisée » en haut de la zone)
        await page.getByText('Colonne personnalisée', { exact: true }).filter({ visible: true }).first().evaluate(e => {
          let p = e.parentElement; while (p && !(p.scrollHeight > p.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
          if (p) p.scrollTop += e.getBoundingClientRect().top - 132;
        });
        await M.moveTo(VW * 0.45, 86, 0.01); POS = { x: VW * 0.45, y: 86 };   // barre du titre : aucun survol
        await sleep(1000);
      });
      await shot('notebook');
      const sw = page.getByRole('switch', { name: 'Afficher le SQL' });
      await clickAt(W(27, /sql/, 0.2), sw);
      await hoverAt(W(27, /sql/, 0.75), null, { xy: { x: VW * 0.45, y: 86 }, dur: 0.35, nom: 'après clic' });   // pas d'infobulle « Masquer le SQL » (QA M9)
      await page.getByText('SQL pour cette question').waitFor({ timeout: 10000 });
      await page.locator('.cm-content').filter({ visible: true }).last().waitFor({ timeout: 10000 });
      await sleep(300); await peint(); anchor(W(27, /sql/, 0.7)); await shot('sql');
      await zone('panneau_sql', page.locator('.cm-content').filter({ visible: true }).last());
      const ligne = (re) => page.locator('.cm-line').filter({ visible: true }).filter({ hasText: re }).first();
      /** pointe juste à droite du texte d'une ligne du panneau SQL (les .cm-line font toute la largeur, PIÈGES) */
      const finTexte = (re) => ligne(re).evaluate(l => { const r = document.createRange(); r.selectNodeContents(l); const b = r.getBoundingClientRect(); return { x: b.right + 5, y: b.top + b.height / 2 }; });
      await hoverAt(W(27, /taille/, -0.1), page.getByText('Taille', { exact: true }).filter({ visible: true }).first(), { ox: 0.2, nom: 'Taille' });
      await hoverAt(W(27, /case/, 0), null, { xy: await finTexte(/^\s*CASE\s*$/), nom: 'CASE' });
      await hoverAt(W(27, /vide/, -0.1), page.getByText('Discount est vide').first(), { ox: 0.3, nom: 'est vide' });
      await hoverAt(W(27, /^is$/, 0), null, { xy: await finTexte(/IS NULL/), nom: 'IS NULL' });
      await hoverAt(W(27, /count/, 0), null, { xy: await finTexte(/COUNT\(\*\)/), nom: 'COUNT' });
      await hoverAt(W(27, /group/, 0), null, { xy: await finTexte(/^\s*GROUP BY\s*$/), nom: 'GROUP BY' });
      await at(F(27, 0.8)); await shot('pont_fin');
      fs.writeFileSync(path.join(__dirname, M.DEBUG ? 'retards.debug.json' : 'retards.json'), JSON.stringify(RETARDS, null, 1));
      await at(M.cfg.montage.duree);
    },
  };
};
