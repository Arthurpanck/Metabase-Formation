/**
 * « Comprendre une requête SQL : ordre des clauses, CTE, découpage » (création originale, ≈ 6-7 min), Metabase 0.65.8 FR,
 * base « Sample Database » recopiée dans PostgreSQL (preparer_donnees.py) pour un SQL standard.
 *
 * Pas de vidéo d'origine : chaque geste est calé sur un MOT de la voix. W(id, motif) = instant du mot (temps.json, écrit par
 * outils_projet/temps.py à partir des clips et de leur transcription horodatée) ; avant la voix, estimation à partir du
 * storyboard (storyboard.json) et du texte (script_fr.json ou intention).
 *
 * Plans : animation (anim/anim.html servie sur l'origine de Metabase, plein cadre au montage) / éditeur graphique +
 * « Afficher le SQL » / animation (ordre d'écriture puis d'exécution) / éditeur SQL pas à pas / animation (CTE, méthode) /
 * éditeur SQL : découpage en CTE testées une à une / question enregistrée réutilisée avec {{#id}} / animation (résumé).
 */
const fs = require('fs');
const path = require('path');

const SB = JSON.parse(fs.readFileSync(path.join(__dirname, 'storyboard.json')));
const lire = (f) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f))); } catch (e) { return null; } };
const TEMPS = lire('temps.json');
const SCRIPT = lire('script_fr.json');
const IDS = lire('ids.json');

// ---------------------------------------------------------------- requêtes tapées
const PAS1 = 'SELECT *\nFROM orders\nLIMIT 10';
const L_SELECT2 = 'SELECT products.category, orders.total';
const L_JOIN = 'JOIN products ON orders.product_id = products.id';
const L_WHERE = 'WHERE products.rating >= 4';
const L_SELECT3 = 'SELECT products.category,\n       COUNT(*) AS commandes,\n       SUM(orders.total) AS chiffre_affaires';
const L_GROUP = 'GROUP BY products.category';
const L_AND = '  AND chiffre_affaires > 200000';
const L_HAVING = 'HAVING SUM(orders.total) > 200000';
const L_ORDER = 'ORDER BY chiffre_affaires DESC';
const SQL_PAS_FINAL = [L_SELECT3, 'FROM orders', L_JOIN, L_WHERE, L_GROUP, L_HAVING, L_ORDER].join('\n');

const D_COMMENT = '-- Clients qui dépensent plus que la moyenne';
const D_CTE1 = 'WITH depenses AS (\n  SELECT user_id, COUNT(*) AS commandes, SUM(total) AS depense\n  FROM orders\n  GROUP BY user_id\n)';
const D_TEST1 = 'SELECT * FROM depenses';
const D_CTE2 = ',\nmoyenne AS (\n  SELECT AVG(depense) AS depense_moyenne\n  FROM depenses\n)';
const D_FINALE = 'SELECT people.name, people.city, depenses.commandes, depenses.depense\nFROM depenses\nJOIN people ON depenses.user_id = people.id\n' +
  'WHERE depenses.depense > (SELECT depense_moyenne FROM moyenne)\nORDER BY depenses.depense DESC';
const SQL_DECOUPAGE = [D_COMMENT, D_CTE1 + D_CTE2, D_FINALE].join('\n');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, vis, sleep, log, moveTo } = M;
  const P = () => M.page;
  const base = M.cfg.base;
  const peint = async () => { await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {}); await sleep(80); };

  // ---------------------------------------------------------------- temps
  const ph = (id) => (TEMPS && TEMPS.phrases && TEMPS.phrases[String(id)]) || SB.phrases[id - 1];
  const T = (id, off = 0) => +(ph(id).t + off).toFixed(2);
  const F = (id, off = 0) => +(ph(id).fin + off).toFixed(2);
  const texte = (id) => {
    const r = SCRIPT && SCRIPT.repliques && (SCRIPT.repliques.find(x => x.id === id) || null);
    return (r && (r.texte_oral || r.texte)) || SB.phrases[id - 1].intention;
  };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  /** instant du k-ième mot de la réplique id qui correspond à motif (regex, sans accents) + off */
  function W(id, motif, k = 0, off = 0) {
    const p = ph(id), re = new RegExp(norm(motif), 'i');
    if (p.mots) {
      const m = p.mots.filter(w => re.test(norm(w.m)));
      if (m[k]) return +(m[k].d + off).toFixed(2);
      log(`MOT INTROUVABLE ${id} /${motif}/ #${k}`);
      return T(id, off);
    }
    const txt = norm(texte(id));
    let pos = -1, de = 0;
    for (let i = 0; i <= k; i++) { const r = txt.slice(de).search(re); if (r < 0) { pos = -1; break; } pos = de + r; de = pos + 1; }
    if (pos < 0) { if (M.DEBUG) log(`(estimation) mot absent ${id} /${motif}/`); return T(id, off); }
    return +(p.t + (p.fin - p.t) * pos / txt.length + off).toFixed(2);
  }

  // ---------------------------------------------------------------- page : traduction, masques, animation
  async function corrigerTraduction(page) {
    const origine = new URL(base).origin;
    const corrige = (x) => x.replace(/\u0000([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/([A-Za-zé])\u0000([A-Za-zé])/g, '$1’$2').replace(/\u0000([?!:;»])/g, ' $1').replace(/\u0000/g, ' ')
      .replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f]/g, ' ').replace(/''/g, '’');
    await page.route((u) => u.origin === origine && !/^\/(api|app|anim-fr)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json);
            for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(s => typeof s === 'string' ? corrige(s) : s);
            }
            return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
          } catch (e) { return m; }
        });
      await route.fulfill({ response: rep, body: html });
    });
  }
  /** IA hors sujet (consigne) : boutons Metabot, « Laissez Metabot le corriger », aide de l'éditeur vide ; durée d'exécution
   *  (« 0▯9ms », traduction défectueuse) ; menu « Exploration IA » */
  const MASQUES = () => {
    if (window.__masques || location.pathname.startsWith('/anim-fr/')) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('button, [role=button]').forEach(b => {
        const n = (b.getAttribute('aria-label') || '') + ' ' + b.textContent;
        if (/Metabot/.test(n) && b.style.display !== 'none') b.style.display = 'none';
      });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA/.test(e.textContent)) e.style.display = 'none'; });
      document.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; });
      document.querySelectorAll('[aria-label^="Durée d"]').forEach(e => { e.style.visibility = 'hidden'; });
    };
    const go = () => { f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  };
  async function routesAnim(page) {
    const DIR = path.join(__dirname, 'anim');
    await page.route(base + '/anim-fr/**', r => {
      const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', ''));
      r.fulfill({ body: fs.readFileSync(path.join(DIR, rel)), contentType: 'text/html; charset=utf-8' });
    });
  }
  async function etape(t, ...noms) {
    await at(t);
    for (const n of noms) await P().evaluate(n => window.etape(n), n);
    anchor(t);
  }
  /** coupe franche : ancre juste avant la navigation, puis mise en place sans tempo, ancre et horloge recalées (PIÈGES v66/v68) */
  /** ancres d'une coupe calées sur la grille 30 i/s (PIÈGES v22/v31) : aucune image ne tombe entre l'ancienne et la nouvelle page */
  const grille = (t) => { const k = Math.ceil(30 * t - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  async function coupe(t, ouvrir) {
    const [a, b] = grille(t);
    await at(t - 0.05); anchor(a);
    await ouvrir();
    await peint();
    anchor(b); M.recaler(b);
  }
  async function ouvrirAnim(scene) {
    await P().goto(base + '/anim-fr/anim.html');
    await P().waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 20000 });
    await P().evaluate(n => window.etape(n), scene);
    await moveTo(M.cfg.viewport.w - 4, M.cfg.viewport.h - 4, 0.05);   // curseur factice masqué par anim.html
    await sleep(300);
  }

  // ---------------------------------------------------------------- éditeur SQL
  const ed = () => P().locator('.cm-content').filter({ visible: true }).first();
  const sql = () => ed().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => l.textContent).join('\n'));
  const texteNb = () => P().evaluate(() => { const e = [...document.querySelectorAll('[aria-label="Nombre de lignes"]')].find(x => x.offsetParent); return e ? e.textContent : ''; }).catch(() => '');
  const nbLignes = () => P().getByLabel('Nombre de lignes').filter({ visible: true }).first();
  async function fermerReference() {
    const page = P();
    const panneau = page.getByRole('complementary').filter({ hasText: /\d+ tables/ }).first();
    for (let i = 0; i < 30 && !(await vis(panneau)); i++) await sleep(200);
    if (!(await vis(panneau))) return;
    const croix = panneau.getByRole('button', { name: 'Fermer' }).first();
    if (await vis(croix)) await croix.dispatchEvent('click');
    else await panneau.locator('.Icon-close').first().evaluate(e => { for (const ty of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) e.dispatchEvent(new MouseEvent(ty, { bubbles: true })); });
    await panneau.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('panneau de référence toujours ouvert'));
  }
  async function editeurVide() {
    const page = P();
    const q = { dataset_query: { database: IDS.db, type: 'native', native: { query: '', 'template-tags': {} } }, display: 'table', visualization_settings: {} };
    await page.goto(base + '/question#' + Buffer.from(JSON.stringify(q)).toString('base64'));
    await ed().waitFor({ timeout: 20000 });
    await fermerReference();
    await sleep(400);
  }
  /** ferme la liste d'autocomplétion de CodeMirror si elle est ouverte (elle peut apparaître ~200 ms après la frappe) */
  async function fermerListe(attente = 250) {
    const page = P(), liste = page.getByRole('listbox').filter({ visible: true }).first();
    if (attente) await sleep(attente);
    for (let i = 0; i < 3 && await vis(liste); i++) { await page.keyboard.press('Escape'); await sleep(120); }
  }
  /** fin de ligne : ferme l'autocomplétion, Entrée, retire l'indentation automatique (PIÈGES v35) */
  async function nouvelleLigne() {
    const page = P();
    if (await vis(page.getByRole('listbox').first())) await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    for (let i = 0; i < 12; i++) {
      const l = await page.evaluate(() => { const s = getSelection(); const n = s.anchorNode; const ln = n && (n.nodeType === 3 ? n.parentElement : n).closest('.cm-line'); return ln ? ln.textContent : null; });
      if (l && /^\s+$/.test(l)) await page.keyboard.press('Backspace'); else break;
    }
  }
  /** frappe régulière de `txt` (lignes séparées par \n) entre t0 et t1 ; parenthèse fermante automatique neutralisée */
  async function taper(t0, t1, txt) {
    const page = P();
    await at(t0); anchor(t0);
    const n = txt.length, ms = Math.min(95, Math.max(16, ((t1 - t0) * 1000) / n)), st = Date.now();
    for (let i = 0; i < n; i++) {
      const c = txt[i];
      if (c === '\n') await nouvelleLigne();
      else {
        await page.keyboard.insertText(c);
        if (c === '(' || c === '{') {   // si CodeMirror a ajouté la fermante, l'enlever : on la tape nous-mêmes
          const apres = await page.evaluate(() => { const s = getSelection(); const n = s.anchorNode; return n && n.nodeType === 3 ? n.textContent.slice(s.anchorOffset, s.anchorOffset + 1) : ''; });
          if (apres === (c === '(' ? ')' : '}')) await page.keyboard.press('Delete');
        }
      }
      if (!M.DEBUG) { const w = st + (i + 1) * ms - Date.now(); if (w > 0) await sleep(w); }
    }
    await fermerListe(M.DEBUG ? 300 : 150);
    anchor(Math.max(t1, t0 + 0.05));
  }
  /** point juste à droite du texte de la ligne n (1 = première) : un clic y place le curseur en fin de ligne */
  async function pointFinLigne(n) {
    return ed().evaluate((e, n) => {
      const l = e.querySelectorAll('.cm-line')[n - 1]; const r = document.createRange(); r.selectNodeContents(l);
      const b = r.getBoundingClientRect(), lb = l.getBoundingClientRect();
      return { x: Math.max(b.right, lb.left) + 14, y: lb.top + lb.height / 2 };
    }, n);
  }
  async function finLigne(t, n, dur = 0.5) {
    await fermerListe(0);
    await clickAt(t, null, { xy: await pointFinLigne(n), dur });
    await P().keyboard.press('End');
  }
  /** sélectionne toute la ligne n (clic en fin de ligne puis Maj + Début) */
  async function selectionLigne(t, n, dur = 0.5) {
    const page = P();
    await finLigne(t, n, dur);
    const attendu = (await sql()).split('\n')[n - 1];
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('Shift+Home');
      const s = await page.evaluate(() => getSelection().toString());
      if (s.length >= attendu.length) break;
    }
  }
  async function verifier(attendu) {
    const s = await sql();
    if (s !== attendu) throw new Error('SQL inattendu :\n' + s + '\n--- attendu :\n' + attendu);
  }
  /** exécution (Ctrl + Entrée) à t ; attend le résultat (ou l'erreur), ancre t + 0,3 */
  async function executer(t, attendre = /Affichage de/) {
    const page = P();
    await at(t); anchor(t);
    await fermerListe(0);
    const avant = await texteNb();
    await page.keyboard.press('Control+Enter');
    for (let i = 0; i < 100; i++) {
      await sleep(100);
      const err = await vis(page.getByText(/Une erreur s.est produite/).first());
      const txt = await texteNb();
      const charge = await vis(page.getByText(/^(Chargement|Exécution)/).first());
      if (!charge && (err || (txt && txt !== avant && attendre.test(txt)) || (i > 15 && txt && attendre.test(txt)))) break;
    }
    await sleep(250); await peint();
    anchor(t + 0.3);
    log('résultat', await texteNb());
  }
  const zoneVide = () => ({ x: 1000, y: 330 });   // repos du curseur dans l'éditeur, à droite du texte

  return {
    // ================================================================ 0. titre (animation)
    async titre() {
      const page = P();
      await corrigerTraduction(page);
      await page.addInitScript(MASQUES);
      await routesAnim(page);
      await ouvrirAnim('titre');
      await sleep(800);
      M.recaler(0); anchor(0); await shot('titre_vide');
      await etape(0.15, 'titre_logo');
      await etape(0.55, 'titre_h1');
      await etape(W(1, 'ordre', 1, -0.2), 'titre_p1');
      await etape(W(1, 'CTE|etapes nommees|nommees', 0, -0.2), 'titre_p2');
      await etape(W(1, 'decoup', 0, -0.2), 'titre_p3');
      await at(F(1, 0.3)); await shot('titre');
    },

    // ================================================================ 1. éditeur graphique → SQL
    async graphique() {
      const page = P();
      await coupe(T(2, -0.6), async () => {
        await page.goto(`${base}/question/${IDS.q_graphique}/notebook`);
        await page.getByRole('switch', { name: 'Afficher le SQL' }).waitFor({ timeout: 20000 });
        await page.getByText('Product → Category').first().waitFor({ timeout: 10000 });
        await moveTo(760, 120, 0.05);
        await sleep(1200);
      });
      await shot('notebook');
      const pill = (re) => page.getByRole('button', { name: re }).or(page.getByText(re)).filter({ visible: true }).first();
      await hoverAt(W(2, 'commandes'), page.getByText('Orders', { exact: true }).filter({ visible: true }).last(), { dur: 0.7 });
      await hoverAt(W(2, 'filtr'), page.getByText(/Rating est supérieur ou égal à 4/).first(), { dur: 0.6 });
      await hoverAt(W(2, 'resum'), page.getByText('Product → Category').first(), { dur: 0.6 });
      await hoverAt(W(2, 'tri'), page.getByText('Somme de Total').last(), { dur: 0.6 });
      const sw = page.getByRole('switch', { name: 'Afficher le SQL' });
      await hoverAt(W(3, 'bouton', 0, 0.1), sw, { dur: 0.8 });
      await clickAt(W(3, 'SQL', 0, 0.2), sw, { dur: 0.2 });
      await page.getByText('SQL pour cette question').waitFor({ timeout: 10000 });
      const panneau = page.locator('.cm-content').filter({ visible: true }).last();
      await panneau.waitFor({ timeout: 10000 }); await sleep(300); await peint();
      anchor(W(3, 'SQL', 0, 0.5)); await shot('sql');
      // le curseur pointe chaque clause au mot dit (lignes du panneau)
      const ligne = (re) => page.locator('.cm-line').filter({ visible: true }).filter({ hasText: re }).first();
      await hoverAt(W(3, 'base', 0, 0.1), null, { xy: { x: 1300, y: 330 }, dur: 0.6 });
      await hoverAt(W(4, 'FROM'), ligne(/^FROM$/), { dur: 0.6, ox: 0.08 });
      await hoverAt(W(4, 'JOIN'), ligne(/LEFT JOIN/), { dur: 0.5, ox: 0.08 });
      await hoverAt(W(4, 'WHERE'), ligne(/^WHERE$/), { dur: 0.6, ox: 0.08 });
      await hoverAt(W(4, 'SELECT'), ligne(/^SELECT$/), { dur: 0.7, ox: 0.08 });
      await hoverAt(W(4, 'GROUP'), ligne(/^GROUP BY$/), { dur: 0.8, ox: 0.08 });
      await hoverAt(W(4, 'ORDER'), ligne(/^ORDER BY$/), { dur: 0.6, ox: 0.08 });
      const convertir = page.getByRole('button', { name: 'Convertir cette question en SQL' }).filter({ visible: true }).first();
      await hoverAt(W(5, 'Convertir', 0, 0.1), convertir, { dur: 0.8 });   // survol seulement : la démo reste sur la question
      await hoverAt(W(6, 'ecri', 0), null, { xy: { x: 1320, y: 680 }, dur: 0.8 });
      await at(F(6, 0.2)); await shot('sql_fin');
    },

    // ================================================================ 2. ordre d'écriture puis d'exécution (animation)
    async ordre() {
      await coupe(T(7, -0.5), () => ouvrirAnim('ordre'));
      await etape(T(7, -0.3), 'o_titre');
      await etape(W(7, 'SELECT', 0, -0.15), 'o_select');
      await etape(W(7, 'FROM', 0, -0.15), 'o_from');
      await etape(W(7, 'JOIN', 0, -0.15), 'o_join');
      await etape(W(8, 'WHERE', 0, -0.15), 'o_where');
      await etape(W(8, 'GROUP', 0, -0.15), 'o_group');
      await etape(W(8, 'HAVING', 0, -0.15), 'o_having');
      await etape(W(8, 'ORDER', 0, -0.15), 'o_order');
      await etape(W(8, 'LIMIT', 0, -0.15), 'o_limit');
      await etape(W(9, 'obligatoire', 0, -0.2), 'o_oblig');
      await etape(W(9, 'facultative', 0, -0.2), 'o_facult');
      await shot('ecriture');
      await etape(T(10, -0.6), 'x_titre');
      await etape(T(10, 0.2), 'x_tri');
      await etape(W(10, '18'), 'x_from');
      await etape(W(11, '10'), 'x_where');
      await etape(W(11, '^(4|quatre)'), 'x_group');
      await etape(W(11, '^(3|trois)'), 'x_having');
      await etape(W(12, 'SELECT', 0, -0.1), 'x_select');
      await etape(W(12, 'ORDER', 0, -0.1), 'x_order');
      await etape(W(12, 'LIMIT', 0, -0.1), 'x_limit');
      await shot('execution');
      await etape(W(13, 'alias', 0, -0.2), 'r_alias');
      await etape(W(13, 'WHERE', 0, -0.2), 'r_where');
      await etape(W(13, 'ORDER', 0, -0.2), 'r_order');
      await shot('alias');
      await etape(T(14, -0.1), 'r_having');
      await etape(W(14, 'HAVING', 0, -0.2), 'r_having2');
      await at(F(14, 0.2)); await shot('having');
    },

    // ================================================================ 3. requête pas à pas (éditeur SQL)
    async pas_a_pas() {
      const page = P();
      await coupe(T(15, -0.4), async () => {
        await page.goto(base + '/');
        await page.getByRole('button', { name: 'Nouveau' }).first().waitFor({ timeout: 30000 });
        await moveTo(1100, 300, 0.05);
        await sleep(1500);
      });
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await clickAt(W(15, 'Nouveau', 0, 0.1), nouveau, { dur: 0.7 });
      const item = page.getByRole('menuitem', { name: /Requête SQL/ });
      await item.waitFor({ timeout: 5000 }); await peint(); anchor(W(15, 'Nouveau', 0, 0.3));
      await clickAt(W(15, 'Requ', 0, 0.2), item, { dur: 0.5 });
      anchor(W(15, 'Requ', 0, 0.25));   // QA : le panneau de référence ne doit durer qu'une image
      await ed().waitFor({ timeout: 15000 });
      await fermerReference();
      await peint(); anchor(W(15, 'Requ', 0, 0.29)); await shot('editeur');
      const b = await ed().boundingBox();
      await clickAt(T(16, 0.3), null, { xy: { x: b.x + 60, y: b.y + 12 }, dur: 0.6 });
      await hoverAt(T(16, 0.6), null, { xy: zoneVide(), dur: 0.3 });
      // 1. SELECT * FROM orders LIMIT 10
      await taper(W(16, 'SELECT', 0, -0.1), W(16, 'LIMIT', 0, 0.6), PAS1);
      await verifier(PAS1);
      await executer(W(16, 'Entree', 0, 0.1));
      await shot('pas1');
      // 2. JOIN products ; SELECT products.category, orders.total
      await finLigne(W(17, 'JOIN', 0, -0.5), 2);
      await taper(W(17, 'JOIN', 0, -0.05), W(17, 'produit', 1, 0.2), '\n' + L_JOIN);
      await selectionLigne(W(17, 'gardons', 0, -0.3), 1);
      await taper(W(17, 'gardons', 0, 0.1), W(17, 'total', 0, 0.3), L_SELECT2);
      await verifier([L_SELECT2, 'FROM orders', L_JOIN, 'LIMIT 10'].join('\n'));
      await executer(W(17, 'total', 0, 0.6));
      await shot('pas2');
      // 3. WHERE
      await finLigne(T(18, -0.2), 3);
      await taper(W(18, 'WHERE', 0, 0), W(18, 'plus', 0, 0), '\n' + L_WHERE);
      await executer(W(18, 'plus', 0, 0.3));
      await shot('pas3');
      // 4. regroupement : SELECT sur trois lignes, LIMIT 10 -> GROUP BY
      // QA : COUNT tapé au mot « Count » -> on n'efface que « , orders.total » puis on tape la suite
      await finLigne(W(19, 'categorie', 0, -0.5), 1);
      await at(W(19, 'categorie', 0, 0)); anchor(W(19, 'categorie', 0, 0));
      for (let i = 0; i < ', orders.total'.length; i++) { await page.keyboard.press('Backspace'); if (!M.DEBUG) await sleep(30); }
      anchor(W(19, 'categorie', 0, 0.45));
      await taper(W(19, 'COUNT', 0, -0.25), W(19, 'total', 0, 0.2), L_SELECT3.slice('SELECT products.category'.length));
      await selectionLigne(W(19, 'GROUP', 0, -0.5), 7);
      await taper(W(19, 'GROUP', 0, -0.05), W(19, 'groupes', 0, 0), L_GROUP);
      await verifier([L_SELECT3, 'FROM orders', L_JOIN, L_WHERE, L_GROUP].join('\n'));
      await executer(W(19, 'Quatre', 0, -0.2));
      await shot('pas4');
      // 5. erreur : alias dans WHERE
      await finLigne(W(20, 'WHERE', 0, -0.6), 6);
      await taper(W(20, 'WHERE', 0, -0.1), W(20, 'alias', 0, 0.2), '\n' + L_AND);
      await executer(W(20, 'Erreur', 0, -0.2), /./);
      await page.getByText(/does not exist/).first().waitFor({ timeout: 8000 });
      await hoverAt(W(20, 'colonne', 0), page.getByText(/does not exist/).first(), { dur: 0.7, ox: 0.3 });
      await shot('erreur');
      // 6. HAVING
      await selectionLigne(W(21, 'HAVING', 0, -1.2), 7);
      await at(W(21, 'HAVING', 0, -0.7)); await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace'); anchor(W(21, 'HAVING', 0, -0.65));
      await finLigne(W(21, 'HAVING', 0, -0.4), 7, 0.35);
      await taper(W(21, 'HAVING', 0, 0), W(21, 'meme', 0, 0.3), '\n' + L_HAVING);
      await verifier([L_SELECT3, 'FROM orders', L_JOIN, L_WHERE, L_GROUP, L_HAVING].join('\n'));
      await executer(W(21, 'Trois', 0, -0.2));
      await hoverAt(W(21, 'Trois', 0, 0.2), null, { xy: zoneVide(), dur: 0.4 });
      await shot('pas6');
      // 7. ORDER BY
      await finLigne(T(22, -0.1), 8);
      await taper(W(22, 'ORDER', 0, -0.1), W(22, 'decroissant', 0, 0.2), '\n' + L_ORDER);
      await verifier(SQL_PAS_FINAL);
      await executer(W(22, 'decroissant', 0, 0.5));
      await hoverAt(W(22, 'alias', 0, 0), null, { xy: zoneVide(), dur: 0.4 });
      await shot('pas7');
      // relecture : le curseur descend le long des clauses
      for (let i = 1; i <= 9; i++) {
        const p = await pointFinLigne(i);
        await hoverAt(T(23, 0.3) + (F(23) - T(23) - 1.2) * (i - 1) / 8, null, { xy: { x: p.x + 10, y: p.y }, dur: 0.45 });
      }
      await at(F(23, 0.1)); await shot('pas_fin');
    },

    // ================================================================ 4. CTE (animation)
    async cte() {
      await coupe(T(24, -0.5), () => ouvrirAnim('question'));
      await etape(T(24, -0.3), 'q_q');
      await etape(W(24, 'depense', 1, -0.2), 'q_e1');
      await etape(W(24, 'moyenne', 1, -0.2), 'q_e2');
      await etape(W(24, 'compar', 0, -0.2), 'q_e3');
      await shot('question');
      await coupe(T(25, -0.4), async () => { await P().evaluate(() => window.etape('imbrique')); await sleep(200); });
      await etape(T(25, -0.3), 'i_titre');
      await etape(W(25, 'interieur', 0, -0.1), 'i_c1');
      await etape(W(25, 'interieur', 0, 0.5), 'i_c2');
      await etape(W(25, 'exterieur', 0, -0.1), 'i_c3');
      await etape(W(25, 'deux', 0, -0.4), 'i_double');
      await shot('imbrique');
      await coupe(T(26, -0.4), async () => { await P().evaluate(() => window.etape('gabarit')); await sleep(200); });
      await etape(T(26, -0.3), 'g_titre');
      await etape(W(26, 'Common', 0, -0.1), 'g_ex');
      await etape(W(26, 'WITH', 0, -0.1), 'g1');
      await etape(W(26, 'nom', 1, -0.1), 'g2');
      await etape(W(26, 'AS', 0, -0.1), 'g3');
      await etape(W(26, 'requete', 0, -0.1), 'g4');
      await shot('gabarit');
      await coupe(T(27, -0.4), async () => { await P().evaluate(() => window.etape('cte')); await sleep(200); });
      await etape(T(27, -0.3), 'c_titre', 'c_e1');
      await etape(W(27, 'virgules', 0, -0.2), 'c_e2');
      await etape(W(27, 'precedentes', 0, -0.3), 'c_lit');
      await etape(W(27, 'finale', 0, -0.3), 'c_e3');
      await shot('cte');
      await etape(W(28, 'penses', 0, -0.1), 'c_reuse');
      await shot('reuse');
      await etape(W(29, 'temps', 0, -0.2), 'c_temp');
      await at(F(29, 0.2)); await shot('temporaire');
    },

    // ================================================================ 5. méthode (animation)
    async methode() {
      await coupe(T(30, -0.5), async () => { await P().evaluate(() => window.etape('methode')); await sleep(200); });
      await etape(T(30, -0.3), 'm_titre');
      await etape(W(30, 'question', 0, -0.2), 'm1');
      await etape(W(30, 'listez|etapes', 0, -0.2), 'm2');
      await etape(W(30, 'CTE', 0, -0.2), 'm3');
      await etape(W(30, 'testez', 0, -0.2), 'm4');
      await at(F(30, 0.2)); await shot('methode');
    },

    // ================================================================ 6. découpage en CTE (éditeur SQL)
    async decoupage() {
      const page = P();
      await coupe(T(31, -0.5), async () => {
        await editeurVide();
        await moveTo(1000, 330, 0.05);
        await sleep(600);
      });
      await shot('editeur_vide');
      const b = await ed().boundingBox();
      await clickAt(T(31, 0.4), null, { xy: { x: b.x + 60, y: b.y + 12 }, dur: 0.6 });
      await hoverAt(T(31, 0.7), null, { xy: zoneVide(), dur: 0.3 });
      await taper(W(31, 'commentaire', 0, -0.3), W(31, 'tir', 0, 0.3), D_COMMENT);
      // étape 1
      await taper(T(32, 0), F(32, -0.2), '\n' + D_CTE1);
      await taper(W(33, 'SELECT', 0, -0.1), W(33, 'depenses', 0, 0.3), '\n' + D_TEST1);
      await verifier([D_COMMENT, D_CTE1, D_TEST1].join('\n'));
      await executer(W(33, '1', 0, -0.4));
      await shot('test1');
      // étape 2 : virgule + moyenne, puis la ligne de test lit moyenne
      await finLigne(T(34, -0.1), 6);
      await taper(W(34, 'moyenne', 0, -0.1), W(34, 'teste', 0, -0.3), D_CTE2);
      await finLigne(W(34, 'teste', 0, -0.2), 11, 0.4);
      await at(W(34, 'teste', 0, 0.1));
      for (let i = 0; i < 'depenses'.length; i++) { await page.keyboard.press('Backspace'); if (!M.DEBUG) await sleep(40); }
      await taper(W(34, 'teste', 0, 0.45), W(34, 'teste', 0, 0.9), 'moyenne');
      await verifier([D_COMMENT, D_CTE1 + D_CTE2, 'SELECT * FROM moyenne'].join('\n'));
      await executer(W(34, 'environ', 0, 0.05));
      await shot('test2');
      // requête finale : la ligne de test est remplacée
      await selectionLigne(T(35, -0.2), 11);
      await taper(T(35, 0.4), F(35, -0.2), D_FINALE);
      await verifier(SQL_DECOUPAGE);
      await executer(F(35, 0.1));
      await hoverAt(T(36, 0.2), nbLignes(), { dur: 0.8, dx: -90, dy: -30 });   // QA : le curseur ne cache pas le compteur
      await shot('final');
      // astuce : tester une étape plus tard (le curseur parcourt depenses, moyenne, la requête finale)
      for (const [n, mot, k] of [[11, 'finale', 0], [2, 'etape', 0], [7, 'verifier', 0]]) {   // requête finale, puis les étapes
        const p = await pointFinLigne(n);
        await hoverAt(W(37, mot, k), null, { xy: { x: p.x + 8, y: p.y }, dur: 0.6 });
      }
      await shot('astuce');
      // mise en forme
      const fmt = page.getByRole('button', { name: 'Auto-format' }).filter({ visible: true }).first();
      await hoverAt(W(38, 'reindente', 0, -0.5), fmt, { dur: 0.8 });   // QA : infobulle « Auto-format » le moins longtemps possible
      await clickAt(W(38, 'reindente', 0, -0.1), fmt, { dur: 0.15 });
      await sleep(400); await peint(); anchor(W(38, 'reindente', 0, 0.2));
      await hoverAt(W(38, 'reindente', 0, 0.5), null, { xy: zoneVide(), dur: 0.5 });
      await at(F(38, 0.2)); await shot('formate');
    },

    // ================================================================ 7. question enregistrée réutilisée avec {{#id}}
    async bonus() {
      const page = P();
      await coupe(T(39, -0.5), async () => {
        await page.goto(`${base}/question/${IDS.q_depenses}`);
        const ouvrir = page.getByText(/Ouvrir l.éditeur/i).first();
        await ouvrir.waitFor({ timeout: 20000 }).catch(() => {});
        if (await vis(ouvrir)) await ouvrir.click();
        await ed().waitFor({ timeout: 15000 });
        await fermerReference();
        await nbLignes().waitFor({ timeout: 20000 });
        await moveTo(1000, 330, 0.05);
        await sleep(800);
      });
      await hoverAt(W(39, 'enregistree', 0, 0.2), page.getByText('Dépenses par client').first(), { dur: 0.8 });
      await shot('question_enregistree');
      await coupe(T(40, -0.4), async () => { await editeurVide(); await moveTo(1000, 330, 0.05); await sleep(300); });
      const b = await ed().boundingBox();
      await clickAt(T(40, 0.2), null, { xy: { x: b.x + 60, y: b.y + 12 }, dur: 0.5 });
      await hoverAt(T(40, 0.5), null, { xy: zoneVide(), dur: 0.3 });
      const ref = `{{#${IDS.q_depenses}}}`;
      await taper(T(40, 0.8), W(40, 'accolades', 0, -0.15), 'WITH depenses AS (');   // QA : les accolades arrivent au mot
      await taper(W(40, 'accolades', 0, -0.05), W(40, 'numero', 0, 0.4), `${ref})`);
      await taper(W(40, 'numero', 0, 0.6), W(40, 'etape', 0, 0), '\nSELECT AVG(depense) AS depense_moyenne\nFROM depenses');
      log('SQL bonus', await sql());
      await executer(W(40, 'autres', 0, -0.2));
      await shot('bonus');
      await at(F(40, 0.3));
    },

    // ================================================================ 8. résumé (animation)
    async recap() {
      await coupe(T(41, -0.5), () => ouvrirAnim('recap'));
      await etape(T(41, -0.3), 'r_titre');
      await etape(W(41, 'ecrit', 0, -0.2), 'r1');
      await etape(W(41, 'execute', 0, -0.2), 'r2');
      await etape(W(41, 'CTE', 0, -0.3), 'r3');
      await at(F(42, 1.5)); anchor(F(42, 1.5)); await shot('recap');
    },
  };
};
