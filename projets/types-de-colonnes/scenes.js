/**
 * « Les types de colonnes dans Metabase » (création originale, ≈ 3 min), Metabase 0.65.9.2 FR, base d'exemple, compte
 * administrateur neuf (la scène « modifier » ouvre « Métadonnées des tables »).
 *
 * Pas de vidéo d'origine : le tempo vient de storyboard.json (outils_projet/storyboard.py, 14 car./s). Chaque geste est
 * calé sur un MOT du texte : W(id, motif) = instant estimé du mot (position dans la réplique) ; si une voix est générée
 * plus tard, temps.json (outils_projet/temps.py) donnera l'instant réel de chaque mot, sans toucher à ce fichier.
 *
 * Plans : Orders (accroche) / Orders, « Filtre » par type / Accounts, texte et booléen / Orders, « Résumer » /
 * Orders, en-têtes, clé étrangère / People, lien, degrés, carte / Orders, Total sans type / « Métadonnées des tables » :
 * Total → « Devise » / Orders, « Total ($) » / récapitulatif (carte fixe posée au montage).
 */
const fs = require('fs');
const path = require('path');

const SB = JSON.parse(fs.readFileSync(path.join(__dirname, 'storyboard.json')));
const lire = (f) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f))); } catch (e) { return null; } };
const TEMPS = lire('temps.json');
const SCRIPT = lire('script_fr.json');
const IDS = lire('ids.json');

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
    return ((r && (r.texte_oral || r.texte)) || SB.phrases[id - 1].intention).replace(/[«»]/g, '');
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
    if (pos < 0) { log(`MOT INTROUVABLE (estimation) ${id} /${motif}/ #${k}`); return T(id, off); }
    return +(p.t + (p.fin - p.t) * pos / txt.length + off).toFixed(2);
  }

  // ---------------------------------------------------------------- page : traduction, masques
  /** caractères de contrôle de la traduction 0.65 (« alerté\u000f? ») remplacés dans le catalogue servi à la page */
  async function corrigerTraduction(page) {
    const origine = new URL(base).origin;
    const corrige = (x) => x.replace(/\u0000([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/([A-Za-zé])\u0000([A-Za-zé])/g, '$1’$2').replace(/\u0000([?!:;»])/g, ' $1').replace(/\u0000/g, ' ')
      .replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f]/g, ' ').replace(/''/g, '’');
    await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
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
  /** IA hors sujet : boutons Metabot ; durée d'exécution (« 0▯9ms ») */
  const MASQUES = () => {
    if (window.__masques) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('button, [role=button]').forEach(b => {
        const n = (b.getAttribute('aria-label') || '') + ' ' + b.textContent;
        if (/Metabot/.test(n) && b.style.display !== 'none') b.style.display = 'none';
      });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA/.test(e.textContent)) e.style.display = 'none'; });
      document.querySelectorAll('[aria-label^="Durée d"]').forEach(e => { e.style.visibility = 'hidden'; });
      // notifications (« enregistré », annuler) : coupées au bord du zoom, hors sujet
      document.querySelectorAll('[data-testid^="toast"], [data-testid="undo-list"], [class*="UndoList"], [class*="Toast"]').forEach(e => { e.style.visibility = 'hidden'; });
      // onglet « IA » de la barre d'administration
      document.querySelectorAll('a, [role=tab]').forEach(e => { if (e.textContent.trim() === 'IA' && e.style.display !== 'none') e.style.display = 'none'; });
    };
    const go = () => { f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  };

  /** coupe franche calée sur la grille 30 i/s (PIÈGES v22/v31/v66/v68) : aucune image entre l'ancienne et la nouvelle page */
  const grille = (t) => { const k = Math.ceil(30 * t - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  /** clic qui charge une page ou un résultat : ancre a juste après le clic, ancre b (même image 30 i/s) une fois le
   *  chargement fini (plus de « On fait de la science… ») : coupe sèche, aucune image de chargement (QA 2) */
  const science = () => P().getByText(/On fait de la science/).filter({ visible: true }).first();
  async function chargeSec(t, attendre) {
    const [a, b] = grille(t);
    anchor(a);
    await attendre();
    for (let i = 0; i < 40 && await vis(science()); i++) await sleep(100);
    await sleep(300); await peint();
    anchor(b);
  }
  async function coupe(t, ouvrir) {
    const [a, b] = grille(t);
    await at(t - 0.05); anchor(a);
    await ouvrir();
    await peint();
    anchor(b); M.recaler(b);
  }

  // ---------------------------------------------------------------- Metabase
  const REPOS = { x: 720, y: 470 };
  /** Orders : à droite de Quantity, hors des cellules (aucune ligne surlignée) */
  const REPOS_O = { x: 1240, y: 470 };
  async function table(nom, attendre) {
    const page = P();
    await page.goto(`${base}/question#?db=${IDS.db}&table=${IDS.tables[nom]}`);
    await page.getByTestId('header-cell').getByText(attendre, { exact: true }).first().waitFor({ timeout: 30000 });
    await page.getByText(/Affichage des/).first().waitFor({ timeout: 20000 }).catch(() => {});
    await sleep(900);
  }
  const entete = (txt) => P().getByTestId('header-cell').getByText(txt, { exact: true }).first();
  const pop = () => P().getByRole('dialog').filter({ visible: true }).last();
  const btn = (re) => P().getByRole('button', { name: re }).filter({ visible: true }).first();
  /** élément de la liste des colonnes du filtre */
  const colFiltre = (nom) => pop().getByText(nom, { exact: true }).first();
  /** élément de la liste « Regrouper par » de la barre latérale */
  const dimension = (re) => P().getByRole('listitem').filter({ hasText: re }).filter({ visible: true }).first();
  /** ferme les fenêtres surgissantes (Échap jusqu'à ce qu'il n'y en ait plus) */
  async function fermer() {
    const page = P();
    for (let i = 0; i < 4 && await vis(page.getByRole('dialog').filter({ visible: true }).first()); i++) { await page.keyboard.press('Escape'); await sleep(250); }
  }
  /** frappe régulière de txt entre t0 et t1 */
  async function taper(t0, t1, txt) {
    const page = P();
    await at(t0); anchor(t0);
    const ms = Math.min(350, Math.max(30, ((t1 - t0) * 1000) / txt.length)), st = Date.now();
    for (let i = 0; i < txt.length; i++) {
      await page.keyboard.insertText(txt[i]);
      if (!M.DEBUG) { const w = st + (i + 1) * ms - Date.now(); if (w > 0) await sleep(w); }
    }
    anchor(Math.max(t1, t0 + 0.05));
  }

  return {
    // ================================================================ accroche : Orders
    async accroche() {
      const page = P();
      await corrigerTraduction(page);
      await page.addInitScript(MASQUES);
      await table('ORDERS', 'Total');
      await moveTo(REPOS_O.x, REPOS_O.y, 0.05);
      await sleep(500);
      M.recaler(0); anchor(0); await shot('orders');
      await hoverAt(W(1, 'filtres'), entete('Total'), { dur: 0.8 });
      await hoverAt(W(1, 'calculs'), entete('Created At'), { dur: 0.8 });
      await hoverAt(W(1, 'graphique'), entete('Quantity'), { dur: 0.8 });
      await hoverAt(W(1, 'affichage'), entete('Product ID'), { dur: 0.9 });
      await hoverAt(W(2, 'donnees'), entete('Total'), { dur: 0.8 });          // fiche : nombre, moyenne
      await hoverAt(W(2, 'semantique'), entete('Discount ($)'), { dur: 0.8 }); // fiche : « Remise »
      await hoverAt(W(2, 'Voyons'), null, { xy: REPOS_O, dur: 0.8 });
      await at(F(2, 0.2)); await shot('accroche');
    },

    // ================================================================ type de données : icônes et filtres
    async donnees() {
      const page = P();
      await clickAt(W(3, 'donnees'), btn(/Filtre$/), { dur: 0.9 });
      await colFiltre('Subtotal').waitFor({ timeout: 10000 }); await peint(); anchor(W(3, 'donnees', 0, 0.3));
      // une ligne survolée remplace son icône par ⓘ : on ne survole jamais la colonne dont on montre l'icône
      await hoverAt(W(3, 'nombre'), colFiltre('Subtotal'), { dur: 0.6, ox: 0.1 });
      await hoverAt(W(3, 'date'), colFiltre('Discount'), { dur: 0.6, ox: 0.1 });
      await shot('liste_filtre');
      await hoverAt(T(4, 0.2), pop().getByPlaceholder('Rechercher...').first(), { dur: 0.7 });
      await hoverAt(W(4, 'diese'), colFiltre('Total'), { dur: 0.7, ox: 0.1 });
      await hoverAt(W(4, 'calendrier'), colFiltre('Quantity'), { dur: 0.7, ox: 0.1 });
      // nombre : Entre, Min / Max
      await clickAt(W(5, 'Total'), colFiltre('Total'), { dur: 0.7 });
      await pop().getByPlaceholder('Min').waitFor({ timeout: 10000 }); await peint(); anchor(W(5, 'Total', 0, 0.3));
      await hoverAt(W(5, 'Entre'), pop().getByText('Entre', { exact: true }).first(), { dur: 0.6 });
      await hoverAt(W(5, 'minimum'), pop().getByPlaceholder('Min'), { dur: 0.6 });
      await hoverAt(W(5, 'maximum'), pop().getByPlaceholder('Max'), { dur: 0.5 });
      await shot('entre');
      // date : raccourcis
      await clickAt(T(6, 0.1), pop().getByRole('button', { name: 'Retour' }).first(), { dur: 0.6 });
      await colFiltre('Created At').waitFor({ timeout: 10000 }); await peint(); anchor(T(6, 0.4));
      await clickAt(W(6, 'raccourcis', 0, -0.4), colFiltre('Created At'), { dur: 0.6 });
      const d30 = pop().getByText('30 derniers jours', { exact: true }).first();
      await d30.waitFor({ timeout: 10000 }); await peint(); anchor(W(6, 'raccourcis', 0, -0.1));
      await hoverAt(W(6, '30'), d30, { dur: 0.6 });
      await shot('dates');
      // texte : coupe vers Accounts
      await coupe(T(7, -0.45), async () => { await fermer(); await table('ACCOUNTS', 'Email'); await moveTo(900, 792, 0.05); });
      await clickAt(W(7, 'texte'), btn(/Filtre$/), { dur: 0.8 });
      await colFiltre('Email').waitFor({ timeout: 10000 }); await peint(); anchor(W(7, 'texte', 0, 0.3));
      await clickAt(W(7, 'mail'), colFiltre('Email'), { dur: 0.6 });
      const op = pop().getByRole('button', { name: 'Opérateur de filtre' }).first();
      await op.waitFor({ timeout: 10000 }); await peint(); anchor(W(7, 'mail', 0, 0.3));
      await clickAt(W(7, 'compte', 0, 0.35), op, { dur: 0.35 });
      const opt = (n) => page.getByRole('option', { name: n, exact: true }).or(page.getByText(n, { exact: true })).filter({ visible: true }).first();
      await opt('Contient').waitFor({ timeout: 10000 }); await peint(); anchor(W(7, 'compte', 0, 0.65));
      await hoverAt(W(7, 'Contient'), opt('Contient'), { dur: 0.35 });
      await hoverAt(W(7, 'Commence'), opt('Commence par'), { dur: 0.5 });
      await hoverAt(W(7, 'termine'), opt('Se termine par'), { dur: 0.5 });
      await shot('operateurs');
      // booléen
      const B = (o) => W(8, '^(boul|bool)', 0, o);
      await at(T(8, -0.3)); await fermer(); await peint(); anchor(T(8, -0.1));
      await clickAt(B(0), btn(/Filtre$/), { dur: 0.6 });
      const cherche = pop().getByPlaceholder('Rechercher...').first();
      await cherche.waitFor({ timeout: 10000 }); anchor(B(0.25));
      await taper(B(0.3), B(0.65), 'act');
      await clickAt(W(8, 'simplement', 0, 0.1), colFiltre('Active Subscription'), { dur: 0.5 });
      const vrai = pop().getByText('Vrai', { exact: true }).first();
      await vrai.waitFor({ timeout: 10000 }); await peint(); anchor(W(8, 'simplement', 0, 0.45));
      await hoverAt(W(8, 'Vrai'), vrai, { dur: 0.35 });
      await hoverAt(W(8, 'Faux'), pop().getByText('Faux', { exact: true }).first(), { dur: 0.5, ox: 1.3, oy: 0.5 });
      await at(F(8, 0.2)); await shot('booleen');
    },

    // ================================================================ type de données : calculs et regroupements
    async calculs() {
      const page = P();
      await coupe(T(9, -0.45), async () => { await fermer(); await table('ORDERS', 'Total'); await moveTo(REPOS_O.x, REPOS_O.y, 0.05); });
      await clickAt(W(9, 'decide'), btn(/Résumer$/), { dur: 0.8 });
      const nombre = page.getByText('Nombre', { exact: true }).filter({ visible: true }).first();
      await nombre.waitFor({ timeout: 10000 }); await peint(); anchor(W(9, 'decide', 0, 0.3));
      await clickAt(W(9, 'calculs', 0, 0.1), nombre, { dur: 0.6 });
      const somme = page.getByText('Somme de ...', { exact: true }).filter({ visible: true }).first();
      await somme.waitFor({ timeout: 10000 }); await peint(); anchor(W(9, 'calculs', 0, 0.4));
      await clickAt(W(9, 'Somme', 0, 0.15), somme, { dur: 0.4 });
      await pop().getByText('Quantity', { exact: true }).first().waitFor({ timeout: 10000 }); await peint(); anchor(W(9, 'Somme', 0, 0.45));
      await hoverAt(W(9, 'propose'), pop().getByText('Subtotal', { exact: true }).first(), { dur: 0.5, ox: 0.1 });
      await hoverAt(W(9, 'numeriques'), pop().getByText('Quantity', { exact: true }).first(), { dur: 0.6, ox: 0.1 });
      await shot('somme');
      // regrouper : Created At, granularités
      await at(T(10, -0.3)); await fermer(); await peint(); anchor(T(10, -0.1));
      const ca = dimension(/^Created At/);
      await hoverAt(W(10, 'date'), ca, { dur: 0.8, ox: 0.25 });
      const gran = ca.getByRole('button', { name: 'Compartiment temporel' });
      await gran.waitFor({ timeout: 10000 });
      await clickAt(W(10, 'decoupe', 0, 0.2), gran, { dur: 0.5 });
      const g = (n) => page.getByText(n, { exact: true }).filter({ visible: true }).last();
      await g('Trimestre').waitFor({ timeout: 10000 }); await peint(); anchor(W(10, 'decoupe', 0, 0.5));
      await hoverAt(W(10, 'jour'), g('Jour'), { dur: 0.5 });
      await hoverAt(W(10, 'semaine'), g('Semaine'), { dur: 0.4 });
      await hoverAt(W(10, '^moi'), g('Mois'), { dur: 0.4 });
      await hoverAt(W(10, 'annee'), g('Année'), { dur: 0.4 });
      await shot('granularites');
      await clickAt(W(11, '^moi'), g('Mois'), { dur: 0.5 });
      await chargeSec(W(11, '^moi', 0, 0.2), async () => {
        await page.locator('[data-testid="query-visualization-root"] svg, .LineAreaBarChart, [data-element-id="line"], canvas').filter({ visible: true }).first().waitFor({ timeout: 20000 }).catch(() => log('courbe non détectée'));
        await sleep(300);
      });
      await hoverAt(W(11, 'courbe'), null, { xy: { x: 520, y: 420 }, dur: 0.8 });
      await at(F(11, 0.2)); await shot('courbe');
    },

    // ================================================================ type sémantique : affichage, liens, cartes
    async semantique() {
      const page = P();
      await coupe(T(12, -0.45), async () => { await fermer(); await table('ORDERS', 'Total'); await moveTo(REPOS_O.x, REPOS_O.y, 0.05); });
      await hoverAt(W(12, 'montant'), entete('Discount ($)'), { dur: 0.8 });
      await hoverAt(W(12, 'identifiant'), entete('Product ID'), { dur: 0.9 });
      await hoverAt(W(13, 'Discount'), entete('Discount ($)'), { dur: 0.8 });
      await shot('discount');
      const produit = page.getByText('Sleek Steel Table', { exact: true }).filter({ visible: true }).first();
      await hoverAt(W(14, 'cle'), entete('Product ID'), { dur: 0.8 });   // fiche de l'en-tête : « Clé étrangère »
      await at(W(14, 'survol', 0, 0.6)); await shot('fk_entete');
      // le zoom sort avant le clic (montage.py) : le menu s'ouvre en plan large
      await hoverAt(W(14, 'Ici', 0, 0.1), produit, { dur: 0.7 });
      await clickAt(W(14, 'produit'), produit, { dur: 0.3 });
      const details = page.getByText('Afficher les détails', { exact: true }).filter({ visible: true }).first();
      await details.waitFor({ timeout: 10000 }); await peint(); anchor(W(14, 'produit', 0, 0.3));
      await clickAt(W(14, 'clic', 0, 0.1), details, { dur: 0.6 });
      // fiche chargée (titre du produit en grand) : coupe sèche, la page « On fait de la science... » n'est pas montrée
      await chargeSec(W(14, 'clic', 0, 0.3), async () => {
        await page.getByText('Gizmo', { exact: true }).or(page.getByText(/Ean/)).filter({ visible: true }).first().waitFor({ timeout: 15000 }).catch(() => log('fiche ?'));
      });
      await at(F(14, 0.2)); await shot('fiche');
      // People
      await coupe(T(15, -0.45), async () => { await page.keyboard.press('Escape'); await table('PEOPLE', 'Email'); await moveTo(900, 792, 0.05); });
        const email = page.getByText(/@(yahoo|gmail|hotmail)\.com$/).filter({ visible: true }).nth(2);
      await hoverAt(W(15, 'mail'), email, { dur: 0.8 });
      const lon = page.getByText(/° W$/).filter({ visible: true }).nth(2);
      await hoverAt(W(15, 'longitude'), lon, { dur: 0.8 });
      await shot('people');
      await hoverAt(W(16, 'State'), entete('State'), { dur: 0.8 });
      await clickAt(W(16, '^regroup', 0, -0.4), btn(/Résumer$/), { dur: 0.8 });
      const st = dimension(/^State$/);
      await st.waitFor({ timeout: 10000 }); await peint(); anchor(W(16, '^regroup', 0, -0.1));
      await clickAt(W(16, 'State', 1), st, { dur: 0.6, ox: 0.25 });
      await chargeSec(W(16, 'State', 1, 0.2), async () => {
        await page.locator('svg path').filter({ visible: true }).nth(20).waitFor({ timeout: 20000 }).catch(() => log('carte ?'));
        await sleep(300);
      });
      await hoverAt(W(16, 'carte'), null, { xy: { x: 300, y: 360 }, dur: 0.8 });
      await at(F(16, 0.2)); await shot('carte');
    },

    // ================================================================ modifier le type sémantique (administration)
    async modifier() {
      const page = P();
      await coupe(T(17, -0.45), async () => { await fermer(); await table('ORDERS', 'Total'); await moveTo(REPOS_O.x, REPOS_O.y, 0.05); });
      await hoverAt(W(17, 'Total'), entete('Total'), { dur: 0.65 });
      await hoverAt(W(17, '^corrig'), entete('Total'), { dur: 0.7 });
      await shot('total_sans_type');
      await coupe(T(18, -0.45), async () => {
        await page.goto(`${base}/admin/datamodel/database/${IDS.db}`);
        await page.getByText('Orders', { exact: true }).first().waitFor({ timeout: 30000 });
        await moveTo(REPOS.x, REPOS.y, 0.05);
        await sleep(800);
      });
      await hoverAt(W(18, '^metadonn'), page.getByText('Métadonnées des tables', { exact: true }).first(), { dur: 0.8 });
      await clickAt(W(18, 'Orders', 0, -0.15), page.getByText('Orders', { exact: true }).first(), { dur: 0.8 });
      const champ = page.getByText('The total billed amount.', { exact: true }).filter({ visible: true }).first();
      await champ.waitFor({ timeout: 15000 }); await peint(); anchor(W(18, 'Orders', 0, 0.1));
      // la carte « Total » est au bas de la liste des champs : défilement à la molette, curseur sur la liste
      await hoverAt(W(18, 'Orders', 0, 0.5), null, { xy: { x: 760, y: 560 }, dur: 0.4 });
      for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 60); await sleep(M.DEBUG ? 20 : 45); }
      await sleep(300); await peint(); anchor(W(18, 'champ'));
      // nom et description sont des champs modifiables : clic dans la partie vide de la carte, à droite du nom
      const bd = await champ.boundingBox();
      await clickAt(W(18, 'Total', 0, 0.45), null, { xy: { x: bd.x + 470, y: bd.y - 12 }, dur: 0.55 });
      const st = page.getByRole('textbox', { name: 'Type sémantique' });
      await st.waitFor({ timeout: 15000 }); await sleep(300); await peint(); anchor(W(18, 'Total', 0, 0.8));
      await hoverAt(W(19, 'DOUBLE'), page.getByText('DOUBLE PRECISION', { exact: true }).first(), { dur: 0.8 });
      await hoverAt(W(19, 'base'), st, { dur: 0.7 });
      await clickAt(W(19, 'semantique', 0, 0.1), st, { dur: 0.3 });
      await page.getByRole('option').filter({ visible: true }).first().waitFor({ timeout: 10000 }); await peint(); anchor(W(19, 'semantique', 0, 0.4));
      await page.keyboard.press('Control+A');
      await taper(W(19, 'semantique', 0, 0.6), W(19, 'choisit'), 'Dev');
      const devise = page.getByRole('option', { name: /Devise/ }).filter({ visible: true }).first();
      await devise.waitFor({ timeout: 10000 }); await peint();
      await clickAt(W(19, 'Devise', 0, -0.25), devise, { dur: 0.45 });
      await sleep(600); await peint(); anchor(W(19, 'Devise', 0, 0.5));
      const val = await st.inputValue().catch(() => '?');
      if (val !== 'Devise') throw new Error('type sémantique non enregistré : ' + val);
      await shot('devise');
      await hoverAt(W(20, 'Convertir'), page.getByText('Convertir en un type de données spécifique', { exact: true }).first(), { dur: 0.9 });
      await at(F(20, 0.2)); await shot('convertir');
      await coupe(T(21, -0.45), async () => { await table('ORDERS', 'Total ($)'); await moveTo(REPOS_O.x, REPOS_O.y, 0.05); });
      await hoverAt(W(21, 'Total'), entete('Total ($)'), { dur: 0.9, ox: 0.15, oy: 1.0 });
      await at(F(21, 0.2)); await shot('total_devise');
    },

    // ================================================================ récapitulatif (carte fixe posée au montage)
    async recap() {
      await hoverAt(T(22, 0.3), null, { xy: REPOS_O, dur: 0.8 });
      await at(F(23, 1.5)); anchor(F(23, 1.5)); await shot('fin');
    },
  };
};
