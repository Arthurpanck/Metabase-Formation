/**
 * « Importer un fichier Excel ou CSV dans Metabase : préparer ses données » (création originale, Débutant 06, ≈ 7 min),
 * Metabase 0.65.9.1 FR, compte NON administrateur (groupe « Importeurs CSV »), imports activés vers la base « Entrepôt ».
 *
 * Pas de vidéo d'origine : chaque geste est calé sur un MOT de la voix. W(id, motif) = instant du mot (temps.json, écrit par
 * outils_projet/temps.py à partir des clips) ; avant la voix, estimation à partir de storyboard.json et du texte.
 *
 * Plans : animation (titre, lecture d'un fichier) / Metabase : import « tel quel » d'un export brut -> modèle inutilisable ->
 * corbeille / animation (6 règles, valeurs tirées des tests réels, TESTS_FORMATS.md) / [LibreOffice Calc : prise séparée
 * tableur/prise.py, posée au montage par plans_originaux ; ici la page reste sur l'animation] / Metabase : import du fichier
 * préparé, modèle, Résumer -> graphique / ajout d'un mois : refusé (dates jj/mm/aaaa) puis accepté / animation (à savoir,
 * résumé).
 * Le sélecteur de fichiers du système est remplacé par une fenêtre « Ouvrir » neutre injectée dans la page ; le fichier est
 * réellement envoyé à Metabase par l'événement filechooser de Playwright (comme importer-un-csv-sans-admin).
 */
const fs = require('fs');
const path = require('path');

const SB = JSON.parse(fs.readFileSync(path.join(__dirname, 'storyboard.json')));
const lire = (f) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f))); } catch (e) { return null; } };
const TEMPS = lire('temps.json');
const SCRIPT = lire('script_fr.json');
const IDS = lire('ids.json');
const DON = (n) => path.join(__dirname, 'donnees', n);
const MODELE = 'Ventes 2024';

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
    const r = SCRIPT && SCRIPT.repliques && (SCRIPT.repliques.find(x => x.id === String(id)) || null);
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
    const txt = norm(texte(id)); motif = motif.replace(/\^|\$/g, '\\b');
    const re2 = new RegExp(norm(motif), 'i');
    let pos = -1, de = 0;
    for (let i = 0; i <= k; i++) { const r = txt.slice(de).search(re2); if (r < 0) { pos = -1; break; } pos = de + r; de = pos + 1; }
    if (pos < 0) { log(`(estimation) mot absent ${id} /${motif}/`); return T(id, off); }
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
  /** IA hors sujet : boutons Metabot ; section « Bien démarrer » de la barre latérale (fait penser à l'administration) */
  const MASQUES = () => {
    if (window.__masques || location.pathname.startsWith('/anim-fr/')) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('button, [role=button]').forEach(b => {
        const n = (b.getAttribute('aria-label') || '') + ' ' + b.textContent;
        if (/Metabot/.test(n) && b.style.display !== 'none') b.style.display = 'none';
      });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA/.test(e.textContent)) e.style.display = 'none'; });
      // bandeau « Ce/Cette model est dans la corbeille. » (traduction défectueuse de la 0.65.9) : masqué
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (/^Ce\/Cette .* corbeille/.test(n.textContent.trim())) {
        let e = n.parentElement; while (e.parentElement && e.parentElement.getBoundingClientRect().height < 80) e = e.parentElement;
        if (e.style.display !== 'none') e.style.display = 'none';
      }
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
  /** ancres d'une coupe calées sur la grille 30 i/s : aucune image ne tombe entre l'ancienne et la nouvelle page */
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
  const sceneAnim = (nom) => async () => {
    if (!P().url().includes('/anim-fr/')) return ouvrirAnim(nom);
    await P().evaluate(n => window.etape(n), nom); await sleep(200);
  };

  // ---------------------------------------------------------------- Metabase : collection, import
  const iconeImport = () => P().getByRole('main').getByRole('img', { name: 'upload icon' }).last();
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const nomModele = () => P().getByRole('main').getByText(MODELE, { exact: true }).first();
  /** section « Bien démarrer » repliée (« Ajoutez vos données » ressemble à une entrée d'administration) */
  async function replier() {
    const page = P(), lien = page.getByText('Ajoutez vos données', { exact: true }).first();
    if (!(await vis(lien))) return;
    await page.getByRole('button', { name: /Bien démarrer/ }).first().click();
    await lien.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('Bien démarrer non replié'));
  }
  async function ouvrirCollection(attendre) {
    const page = P();
    await page.goto(`${base}/collection/${IDS.collection}`);
    await page.getByRole('main').getByText('Données importées').first().waitFor({ timeout: 30000 });
    if (attendre) await attendre.waitFor({ timeout: 20000 });
    await replier();
    await sleep(800);
  }
  /** fenêtre « Ouvrir » neutre (remplace le sélecteur de fichiers du système) ; dossier = 'Téléchargements' | 'Ventes' */
  async function afficherOuvrir(dossier, fichiers) {
    await P().evaluate(({ dossier, fichiers }) => {
      // CSP de Metabase : pas d'attribut style="" ; styles posés par le CSSOM (el.style.cssText)
      const h = (tag, css, txt, enfants = [], attrs = {}) => {
        const e = document.createElement(tag); e.style.cssText = css; if (txt) e.textContent = txt;
        for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
        enfants.forEach(c => e.appendChild(c)); return e;
      };
      document.getElementById('__ouvrir')?.remove();
      const police = 'font-family:Lato,"Helvetica Neue",Arial,sans-serif;';
      const grille = 'display:grid;grid-template-columns:1fr 70px 150px 150px;align-items:center;';
      const lignes = fichiers.map((f, i) => h('div', grille + 'padding:7px 14px;margin:0 6px;font-size:14px;color:#222;border-radius:4px', '', [
        h('span', '', (f.type === 'xlsx' ? '📗  ' : '📄  ') + f.nom), h('span', 'color:#666', f.taille),
        h('span', 'color:#666', f.type === 'xlsx' ? 'Classeur Excel' : 'Document CSV'), h('span', 'color:#666', f.date)],
        { class: '__f', 'data-i': String(i) }));
      const lieux = [['🏠  Dossier personnel', ''], ['🖥  Bureau', ''], ['📁  Documents', ''], ['📁  Ventes', 'Ventes'], ['⬇  Téléchargements', 'Téléchargements']];
      const lat = lieux.map(([t, d]) => h('div', d === dossier ? 'background:#d5d5d5;border-radius:4px;padding-left:4px;color:#222' : '', t));
      const chemin = dossier === 'Ventes' ? 'camille › Documents › Ventes' : 'camille › Téléchargements';
      const fen = h('div', 'width:760px;background:#f6f6f6;border-radius:10px;box-shadow:0 18px 50px rgba(0,0,0,.35);overflow:hidden;border:1px solid #c8c8c8;' + police, '', [
        h('div', 'height:40px;display:flex;align-items:center;justify-content:center;background:#e9e9e9;border-bottom:1px solid #d0d0d0;font-size:14px;font-weight:700;color:#333', 'Ouvrir'),
        h('div', 'display:flex;height:300px', '', [
          h('div', 'width:170px;background:#ececec;border-right:1px solid #d6d6d6;padding:12px 10px;font-size:13px;color:#555;line-height:28px', '', lat),
          h('div', 'flex:1;background:#fff', '', [
            h('div', 'padding:9px 20px;font-size:13px;color:#444;border-bottom:1px solid #e2e2e2;background:#fafafa', chemin),
            h('div', grille + 'padding:8px 20px 6px;font-size:12px;color:#777;border-bottom:1px solid #e2e2e2', '', ['Nom', 'Taille', 'Type', 'Modifié'].map(t => h('span', '', t))),
            h('div', 'padding-top:4px', '', lignes)])]),
        h('div', 'height:56px;display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:0 16px;border-top:1px solid #d6d6d6;background:#efefef', '', [
          h('div', 'font-size:14px;padding:6px 16px;border-radius:6px;border:1px solid #bbb;background:#fff;color:#222;cursor:pointer', 'Annuler', [], { id: '__annuler' }),
          h('div', 'font-size:14px;padding:6px 20px;border-radius:6px;border:1px solid #2f6fd6;background:#3b82f6;color:#fff;cursor:pointer', 'Ouvrir', [], { id: '__ok' })])]);
      const o = h('div', 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.12)', '', [fen], { id: '__ouvrir' });
      document.body.appendChild(o);
    }, { dossier, fichiers });
  }
  const ligneFichier = (i) => P().locator(`#__ouvrir .__f[data-i="${i}"]`);
  const choisirLigne = (i) => P().evaluate((i) => document.querySelectorAll('#__ouvrir .__f').forEach((e, j) => {
    e.style.background = j === i ? '#2f6fd6' : 'transparent'; e.querySelectorAll('span').forEach(s => s.style.color = j === i ? '#fff' : (s === e.firstElementChild ? '#222' : '#666'));
  }), i);
  /** clic sur l'icône d'import à t, fenêtre « Ouvrir », choix de la ligne i à t1, « Ouvrir » à t2 : le fichier part vers Metabase */
  async function importer(t, t1, t2, dossier, fichiers, i, fichier, o = {}) {
    const page = P();
    const fc = page.waitForEvent('filechooser', { timeout: 15000 });
    await clickAt(t, iconeImport(), { dur: o.dur || 0.6 });
    const chooser = await fc;
    await afficherOuvrir(dossier, fichiers);
    anchor(t + 0.25);
    await shot('ouvrir');
    await clickAt(t1, ligneFichier(i), { dur: 0.7, ox: 0.2 });
    await choisirLigne(i);
    await clickAt(t2, page.locator('#__ok'), { dur: 0.7 });
    await page.evaluate(() => document.getElementById('__ouvrir')?.remove());
    await chooser.setFiles(fichier);
    anchor(t2 + 0.05);
  }
  const AUJ = "Aujourd'hui, 09:12";
  const TELECH = [{ nom: 'Ventes-2024.csv', taille: '17 Ko', date: AUJ }, { nom: 'Ventes-2025-01.csv', taille: '2 Ko', date: AUJ }];
  const DOCS = [{ nom: 'Ventes-2024.csv', taille: '16 Ko', date: AUJ }, { nom: 'Ventes-2024.xlsx', taille: '15 Ko', date: AUJ, type: 'xlsx' },
    { nom: 'Ventes-2025-01.csv', taille: '2 Ko', date: AUJ }];
  /** ouvre le modèle depuis la collection (clic à t) et attend le tableau */
  async function ouvrirModele(t, o = {}) {
    const page = P();
    await nomModele().waitFor({ timeout: 60000 });
    await clickAt(t, nomModele(), { dur: o.dur || 0.8 });
    await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 });
    await sleep(500); await peint();
    anchor(t + 0.4);
  }
  const entete = (re) => P().getByTestId('header-cell').filter({ hasText: re }).first();
  /** toasts d'import (« Données ajoutées à ventes_2024_2026… » : nom technique) cachés quand ils couvriraient le tableau */
  const cacherToasts = () => P().evaluate(() => document.querySelectorAll('[role="status"]').forEach(s => { s.style.visibility = 'hidden'; })).catch(() => {});

  return {
    // ================================================================ titre (animation)
    async titre() {
      const page = P();
      await corrigerTraduction(page);
      await page.addInitScript(MASQUES);
      await routesAnim(page);
      await ouvrirAnim('titre');
      await sleep(800);
      M.recaler(0); anchor(0); await shot('titre_vide');
      await etape(0.1, 't_xlsx');
      await etape(Math.max(0.5, W(1, 'CSV', 0, -0.3)), 't_csv');
      await etape(Math.max(0.9, W(1, 'Metabase', 0, -0.2)), 't_logo');
      await etape(W(1, 'Tout', 0, -0.2), 't_h1');
      await etape(W(2, 'comprendre', 0, -0.2), 't_p1');
      await etape(W(2, 'preparer', 0, -0.2), 't_p2');
      await etape(W(2, 'importer', 0, -0.2), 't_p3');
      await at(F(2, 0.2)); await shot('titre');
    },

    // ================================================================ comment Metabase lit un fichier (animation)
    async lecture() {
      await coupe(T(3, -0.5), sceneAnim('lecture'));
      await etape(T(3, -0.3), 'l_titre');
      await etape(T(3, 0.3), 'l_csv');
      await etape(W(3, 'colonne', 0, -0.1), 'l_tab');
      await etape(W(3, '^texte', 0, -0.15), 'l_texte');
      await etape(W(3, '^nombre', 0, -0.15), 'l_nombre');
      await etape(W(3, '^date', 0, -0.15), 'l_date');
      await etape(W(3, '^vrai', 0, -0.15), 'l_bool');
      await shot('types');
      await etape(W(4, 'seule', 0, -0.1), 'l_na');
      await etape(W(4, 'texte', 0, -0.15), 'l_ko');
      await etape(W(4, 'refuse', 0, -0.3), 'l_refuse');
      await shot('na');
      await etape(T(5, -0.35), 'l_excel');
      await etape(W(5, 'part', 0, -0.1), 'l_b2');
      await etape(F(5, -0.5), 'l_b3');
      await shot('excel');
    },

    // ================================================================ premier essai : l'export tel quel (Metabase)
    async essai() {
      const page = P();
      await coupe(T(6, -0.5), async () => { await ouvrirCollection(); await moveTo(1000, 520, 0.05); });
      await shot('collection');
      await hoverAt(W(6, 'icone', 0, 0.1), iconeImport(), { dur: 0.9 });
      const t = Math.min(W(6, 'administrateur', 0, 0.2), T(7, -3.0));
      await importer(t, t + 1.1, t + 2.1, 'Téléchargements', TELECH, 0, DON('brut/Ventes-2024.csv'));
      await nomModele().waitFor({ timeout: 60000 });
      await sleep(300); await peint(); anchor(t + 2.6);
      await shot('modele_cree');
      await hoverAt(W(7, 'reussit', 0, 0.1), nomModele(), { dur: 0.8, ox: 0.3 });
      await ouvrirModele(W(7, 'ouvrons', 0, 0.2), { dur: 0.4 });
      await cacherToasts();
      await shot('modele_brut');
      await hoverAt(W(8, 'tete', 0, 0.1), entete(/Ventes 2024/), { dur: 0.8 });
      await hoverAt(W(8, 'named', 0, 0.1), entete(/Unnamed Column/), { dur: 0.8 });
      await hoverAt(W(8, 'texte', 0, 0.0), P().getByTestId('cell-data').filter({ hasText: /€/ }).first(), { dur: 0.8 });
      await shot('unnamed');
      await hoverAt(W(8, 'somme', 0, 0.0), null, { xy: { x: 1100, y: 600 }, dur: 0.9 });
      // corbeille : menu du modèle
      const menu = page.getByRole('button', { name: /Plus d.?infos|ellipsis icon|Déplacer, mettre à la corbeille/ }).last();
      await clickAt(W(9, 'corbeille', 0, -0.5), menu, { dur: 0.8 });
      await shot('menu');
      await clickAt(W(9, 'corbeille', 0, 0.3), page.getByRole('menuitem', { name: /corbeille/i }).first(), { dur: 0.6 });
      const conf = dlg().getByRole('button', { name: /corbeille/i });
      if (await vis(conf)) { await shot('confirmer'); await clickAt(W(9, 'Preparons', 0, 0), conf, { dur: 0.5 }); }
      await sleep(800); await shot('corbeille');
    },

    // ================================================================ les 6 règles (animation)
    async regles() {
      await coupe(T(10, -0.5), () => ouvrirAnim('regles'));
      await etape(T(10, -0.35), 'r_titre');
      await etape(T(10, -0.1), 'r_feuille');
      await etape(W(10, 'Premiere', 0, 0), 'r1');
      await etape(W(10, 'vide', 0, 0.3), 'r1_ok');
      await etape(W(11, 'total', 0, -0.1), 'r_total');
      await etape(F(11, -0.4), 'r_total_ok');
      await shot('r1');
      await etape(W(12, 'Deuxieme', 0, 0), 'r2');
      await etape(W(12, 'tire', 0, 0), 'r2_puce');
      await etape(W(13, 'texte', 0, -0.2), 'r2_ko');
      await shot('r2');
      await etape(W(14, 'Troisieme', 0, 0), 'r3');
      await etape(W(14, 'nom', 0, -0.1), 'r3_entete');
      await etape(F(14, -0.4), 'r3_puce');
      await shot('r3');
      await etape(W(15, 'Quatrieme', 0, 0), 'r4');
      await shot('r4');
      await etape(T(16, -0.1), 'r4_piege');
      await shot('r4_piege');
      await etape(W(17, 'Cinquieme', 0, 0), 'r5');
      await shot('r5');
      await etape(W(18, 'Sixieme', 0, 0), 'r6');
      await etape(W(18, 'vide', 0, 0.2), 'r6_ok');
      await at(F(18, 0.2)); await shot('r6');
    },

    // ================================================================ tableur : prise LibreOffice séparée (plans_originaux)
    async tableur() {
      // la page reste sur l'animation : cachée au montage par la prise LibreOffice (tableur/prise.py) de T(19) - 0,4 à F(29)
      await etape(F(18, 0.6), 'r_fin');
      await at(F(29, -0.5)); anchor(F(29, -0.5));
    },

    // ================================================================ import du fichier préparé (Metabase)
    async import() {
      const page = P();
      await coupe(T(30, -0.5), async () => { await ouvrirCollection(); await moveTo(1000, 520, 0.05); });
      await shot('collection_2');
      const t = W(30, 'importe', 0, 0.1);
      await importer(t, t + 1.0, t + 1.9, 'Ventes', DOCS, 0, DON('Ventes-2024.csv'));
      await nomModele().waitFor({ timeout: 60000 });
      await sleep(300); await peint(); anchor(t + 2.4);
      await shot('modele_cree_2');
      await hoverAt(W(31, 'modele', 0, 0.3), nomModele(), { dur: 0.8, ox: 0.3 });
      await ouvrirModele(W(31, 'Ouvrons', 0, 0.2), { dur: 0.4 });
      await cacherToasts();
      await shot('modele');
      await hoverAt(W(32, 'tetes', 0, 0.1), entete(/N° commande/i), { dur: 0.8 });
      // 8e ligne : sous la fiche de la colonne « N° Commande » (ouverte au survol de l'en-tête), elle la garderait ouverte sur les dates
      await hoverAt(W(32, 'dates', 0, 0.0), P().getByTestId('cell-data').filter({ hasText: /janvier/ }).nth(7), { dur: 0.8 });
      await hoverAt(W(32, 'montants', 0, 0.1), entete(/Montant/), { dur: 0.8 });
      await shot('types_ok');
      // Résumer : somme du montant par date (mois)
      const resumer = page.getByRole('button', { name: /Résumer$/ }).first();
      await clickAt(W(33, 'Resum', 0, 0.1), resumer, { dur: 0.7 });
      await shot('resumer');
      const barre = page.getByTestId('sidebar-right').or(page.locator('aside')).filter({ hasText: 'Résumer par' }).first();
      const metrique = page.getByText('Nombre', { exact: true }).last();
      await clickAt(W(33, 'somme', 0, -0.5), metrique, { dur: 0.6 });
      await shot('fonctions');
      await clickAt(W(33, 'somme', 0, 0.15), page.getByRole('option', { name: /^Somme de \.\.\./ }).first(), { dur: 0.5 });
      await shot('somme');
      await clickAt(W(33, 'montant', 0, 0.1), page.getByRole('option', { name: /^Montant/ }).first(), { dur: 0.6 });
      await sleep(400);
      await page.keyboard.press('Escape');   // la liste des colonnes reste ouverte après le choix
      await page.getByTestId('aggregation-column-picker').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('liste des colonnes toujours ouverte'));
      await shot('somme_montant');
      // regroupement : « Date » proposée « par semaine » -> « Mois » (le choix de la granularité ajoute le regroupement)
      const date = page.getByRole('listitem', { name: 'Date', exact: true }).last();
      await hoverAt(W(33, '^date', 0, 0.0), date, { dur: 0.7, ox: 0.2 });
      await clickAt(W(33, 'mois', 0, -0.4), date.getByText(/^par /), { dur: 0.5 });
      await shot('granularites');
      await clickAt(W(33, 'mois', 0, 0.3), page.getByRole('menuitem', { name: 'Mois', exact: true }), { dur: 0.5 });
      await sleep(600); await shot('par_date');
      await hoverAt(W(34, 'graphique', 0, 0.2), null, { xy: { x: 700, y: 420 }, dur: 1.0 });
      await shot('graphique');
      await at(F(34, 0.2));
    },

    // ================================================================ compléter : ajout refusé puis accepté (Metabase)
    async completer() {
      const page = P();
      await coupe(T(35, -0.5), async () => { await ouvrirCollection(nomModele()); await moveTo(1000, 520, 0.05); });
      await shot('collection_3');
      await hoverAt(W(35, 'ajoute', 0, 0.1), iconeImport(), { dur: 1.0 });
      const tI = W(35, 'janvier', 0, 0.3);   // la fenêtre de destination doit être là sur « ajoutez à un modèle »
      await importer(tI, tI + 0.9, tI + 1.6, 'Téléchargements', TELECH, 1, DON('brut/Ventes-2025-01.csv'));
      await page.getByText(/Sélectionner la destination/).first().waitFor({ timeout: 15000 });
      await sleep(300); anchor(tI + 2.0);
      await shot('destination');
      const radio = (n) => dlg().getByRole('radio', { name: n });
      await clickAt(Math.max(W(35, 'ajoutez', 0, 0.2), tI + 2.7), radio(/Ajouter à un modèle/), { dur: 0.7 });
      await shot('ajouter');
      await hoverAt(Math.max(W(35, 'Remplacer', 0, 0.2), tI + 3.6), radio(/Remplacer les données/), { dur: 0.7 });
      const ajouter = () => dlg().getByRole('button', { name: 'Ajouter au modèle' });
      await clickAt(Math.max(W(35, 'complet', 0, 0.3), T(36, -0.9)), ajouter(), { dur: 0.8 });
      // erreur : message dans la barre d'état des imports
      const err = page.getByText(/Erreur|n.est pas|impossible|échec/i).first();
      await err.waitFor({ timeout: 60000 }).catch(() => log('pas de message d\'erreur visible'));
      await sleep(300); await peint(); anchor(T(36, -0.1));
      await shot('erreur');
      // la fenêtre « Détails de l'erreur d'import » s'ouvre d'elle-même (0.65.9) ; sinon : lien de la barre d'état des imports
      const fenErr = page.getByRole('dialog', { name: /Détails de l.erreur/ });
      if (!(await vis(fenErr))) {
        await clickAt(W(36, 'Refuse', 0, 0.4), page.getByRole('button', { name: /Afficher les détails/ }).first(), { dur: 0.7 });
        await fenErr.waitFor({ timeout: 10000 });
      }
      await shot('details');
      const msg = fenErr.getByText(/n.est pas une date/).first();
      await hoverAt(W(36, 'date', 0, 0.0), msg, { dur: 0.8, ox: 0.15, oy: 1.6 });   // sous le message : il reste lisible
      await hoverAt(W(36, 'ajout', 0, 0.0), msg, { dur: 0.9, ox: 0.7, oy: 1.6 });
      await clickAt(F(36, -0.2), fenErr.getByRole('button', { name: 'Fermer' }), { dur: 0.6 });
      // barre d'état « Erreur lors de l'envoi… » fermée aussi
      const fermerBarre = page.getByRole('button', { name: 'Fermer' }).filter({ visible: true }).first();
      if (await vis(fermerBarre)) await fermerBarre.click().catch(() => {});
      await shot('apres_erreur');
      // le fichier préparé
      const t = T(37, 0.1);
      await importer(t, t + 0.9, t + 1.6, 'Ventes', DOCS, 2, DON('Ventes-2025-01.csv'), { dur: 0.6 });
      await page.getByText(/Sélectionner la destination/).first().waitFor({ timeout: 15000 });
      await sleep(250); anchor(t + 1.9);
      if (!(await radio(/Ajouter à un modèle/).isChecked().catch(() => false))) await clickAt(t + 2.5, radio(/Ajouter à un modèle/), { dur: 0.5 });
      await clickAt(t + 3.2, ajouter(), { dur: 0.6 });
      await page.getByText(/ajoutées|Données ajoutées/i).first().waitFor({ timeout: 60000 }).catch(() => log('pas de toast d\'ajout'));
      await sleep(300); anchor(t + 3.7);
      await shot('ajoute');
      await ouvrirModele(t + 4.6, { dur: 0.8 });
      await cacherToasts();
      const pied = page.getByText(/^Affichage de [\d  ]+ lignes$/).first();
      await hoverAt(t + 5.6, pied, { dur: 0.8, ox: 0.12, oy: 1.4 });
      log('pied', await pied.textContent().catch(() => '?'));
      await shot('266_lignes');
      await at(F(37, 0.2));
    },

    // ================================================================ à savoir (animation)
    async asavoir() {
      await coupe(T(38, -0.5), () => ouvrirAnim('asavoir'));
      await etape(T(38, -0.3), 'a_titre');
      await etape(W(38, 'codes', 0, -0.2), 'a1');
      await etape(W(38, 'lettre', 0, -0.2), 'a1b');
      await shot('a1');
      await etape(T(39, -0.2), 'a2');
      await etape(W(39, 'true', 0, -0.2), 'a2b');
      await etape(W(39, '^un$|^1$', 0, -0.2), 'a2c');
      await shot('a2');
      await etape(T(40, -0.2), 'a3');
      await etape(W(40, 'cinquante|50', 0, -0.2), 'a3b');
      await at(F(40, 0.2)); await shot('a3');
    },

    // ================================================================ résumé (animation)
    async recap() {
      await coupe(T(41, -0.5), sceneAnim('recap'));
      await etape(T(41, -0.3), 'z_titre');
      await etape(W(41, 'en-tete|entete', 0, -0.3), 'z1');
      await etape(W(41, 'dates', 0, -0.2), 'z2');
      await etape(W(41, 'nombres', 0, -0.2), 'z3');
      await etape(W(41, 'vides', 0, -0.2), 'z4');
      await etape(T(42, -0.1), 'z5');
      await at(F(42, 1.5)); anchor(F(42, 1.5)); await shot('recap');
    },
  };
};
