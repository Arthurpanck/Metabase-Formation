/**
 * 062 « How Metabase works with your database » — passages Metabase (scenes.js les fusionne avec scenes_anim.js).
 * Metabase 0.65.6.2 en français, base d'exemple « Sample Database » (SQLite). Instants = vidéo d'origine (relevés à 4 i/s,
 * travail/how-metabase-works-with-your-database/mb_releves). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Chaque scène commence par une coupe franche (commun.js > coupe : image figée pendant le chargement, recalage) ; toute la
 * mise en place (requête ad hoc par URL, exécution, mascotte, masques) se fait dans `pret`, sans tempo.
 *   m02  62,80  accueil → Nouveau → Requête SQL ; saisie ; exécution ; mascotte (écran souriant) sur le code à 72,83
 *   m04  84,10  même éditeur, requête déjà exécutée, mascotte ; vue des résultats (zooms au montage)
 *   m06 101,43  Nouveau → Question → Sample Database → Orders ; jointure Products ; filtre Created At « 12 derniers mois » ;
 *               Nombre de lignes par Products → Category
 *   m08 118,60  même carnet ; Visualiser (tableau) ; clic sur le nombre de Doohickey → « Voir ces enregistrements »
 *   i1  128,87  incrustation : pastille du filtre « Created At est mars 2 – avr. 1, 2026 », plage choisie au calendrier
 *   m10 135,80  Products + filtre : Nombre de lignes par Category ; Visualiser → barres
 *   i2  148,47  incrustation : « Afficher le SQL » dans l'éditeur → panneau « SQL pour cette question »
 *   m12 183,80  Bases de données → Sample Database → livre « En savoir plus sur cette table » (Accounts) → « Champs de cette table »
 *   i3  197,07  incrustation : « Nombre par Created At: Mois » d'Orders filtré sur Gadget ; pastille → cocher Gizmo
 *   m14 373,77  Modèles → « Orders + People » → Éditeur → Filtre → Created At → 12 derniers mois
 * Zooms : zooms_mb.json (CSS, point fixe), repris par construire_montage.py.
 */
module.exports = (M) => {
  const { at, anchor, sleep, log, clickAt, hoverAt, moveTo, shot, box } = M;
  const P = () => M.page;
  const { coupe } = require('./commun.js')(M);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64');
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const visible = (loc, ms = 2000) => loc.waitFor({ timeout: ms }).then(() => true).catch(() => false);

  // ------------------------------------------------------------------ mise en place commune (sans tempo)
  /** Fautes de la traduction 0.65 (« C''est ici… », « Aujourd''hui ») corrigées dans le document (PIÈGES v15) ;
   *  une seule route (drapeau partagé), qui laisse passer le schéma animé (/anim-fr/). */
  async function corrigerTraduction() {
    if (M.__corrige || process.env.TRADUCTION_BRUTE === '1') return;
    M.__corrige = true;
    const origine = new URL(M.cfg.base).origin;
    await P().route((u) => u.origin === origine && !/^\/(api|app|anim-fr)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json);
            for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(x => typeof x === 'string' ? x.replace(/''/g, "'") : x);
            }
            return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
          } catch (e) { return m; }
        });
      await route.fulfill({ response: rep, body: html });
    });
  }
  const api = (m, p, b) => P().evaluate(async ([m, p, b]) => {
    const r = await fetch('/api' + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    const t = await r.text(); try { return JSON.parse(t); } catch (e) { return r.status; }
  }, [m, p, b]);
  /** identifiants (tables, champs) lus dans les métadonnées de la base d'exemple ; bannière de la page « Modèles » fermée
   *  pour le compte de la prise (absente de l'original) */
  let D = null;
  async function prep() {
    await corrigerTraduction();
    if (M.__mb062) { D = M.__mb062; return; }
    if (!/^https?:/.test(P().url())) await P().goto(M.cfg.base + '/');
    const bases = await api('GET', '/database');
    const base = (bases.data || bases).find(d => d.name === 'Sample Database');
    const meta = await api('GET', `/database/${base.id}/metadata`);
    const T = (n) => meta.tables.find(t => t.name === n);
    const F = (t, n) => T(t).fields.find(f => f.name === n).id;
    D = { db: base.id, orders: T('ORDERS').id, products: T('PRODUCTS').id,
      o_product_id: F('ORDERS', 'PRODUCT_ID'), o_created: F('ORDERS', 'CREATED_AT'),
      p_id: F('PRODUCTS', 'ID'), p_category: F('PRODUCTS', 'CATEGORY'), p_created: F('PRODUCTS', 'CREATED_AT') };
    await api('PUT', '/setting/dismissed-browse-models-banner', { value: true });
    M.__mb062 = D; log('ids', JSON.stringify(D));
  }

  /** Masques (PIÈGES v36, v39, v41, v47, v48) : fonctions d'IA de la 0.65 (Metabot, « Exploration IA », « Document »,
   *  aide de l'éditeur SQL), infobulle « Ctrl+clic… », bulles d'URL de Chrome (href déplacés en data-href, remis au clic :
   *  clic()), « is » non traduit dans une pastille de filtre (« Product → Category is Gadget »).
   *  L'observateur meurt avec la page : à rappeler après chaque goto. */
  const nettoyer = () => P().evaluate(() => {
    const f = () => {
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|^.{0,20}Document$/.test(e.textContent.trim())) e.style.display = 'none'; });
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '')) b.style.display = 'none'; });
      document.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; });
      document.querySelectorAll('[role=tooltip]').forEach(e => { if (/^Ctrl\+clic pour ouvrir|^Orders \+ People$/.test(e.textContent.trim())) e.style.visibility = 'hidden'; });
      document.querySelectorAll('a[href]:not([data-href])').forEach(a => { a.dataset.href = a.getAttribute('href'); a.removeAttribute('href'); });
      document.querySelectorAll('[data-testid="filter-pill"]').forEach(p => {
        const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) if (/ is /.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/ is /g, ' est ');
      });
    };
    // carnet ouvert par URL : les deux moitiés de la ligne « Joindre des données » sont centrées (classe posée après le rendu,
    // par un simple changement d'attribut) ; le même carnet construit au clic (m06) les aligne à gauche, comme l'original
    const aligner = () => {
      const jb = document.querySelector('button[aria-label="Changer le type de jointure"]');
      let r = jb; for (let i = 0; i < 4 && r; i++) r = r.parentElement;   // ligne de l'étape (les deux moitiés)
      if (r) r.querySelectorAll('div').forEach(e => {   // colonne flex centrée horizontalement (align-items) -> à gauche
        if (e.style.alignItems === 'flex-start') return;
        const cs = getComputedStyle(e); if (cs.flexDirection === 'column' && cs.flexWrap === 'wrap' && cs.alignItems === 'center') e.style.alignItems = 'flex-start';
      });
    };
    f(); aligner();
    if (!window.__nettoyage062) {
      window.__nettoyage062 = new MutationObserver(f); window.__nettoyage062.observe(document.body, { childList: true, subtree: true });
      setInterval(aligner, 150);
    }
  });
  /** clic (lien ou bouton) : arrivée à t, href remis juste avant le clic natif (navigation du routeur) */
  async function clic(t, loc, o = {}) {
    await hoverAt(t, loc, { dur: o.dur ?? 0.3, ox: o.ox, oy: o.oy });
    await loc.evaluate(e => { const a = e.closest('a') || e; if (a.dataset && a.dataset.href) a.setAttribute('href', a.dataset.href); });
    const b = await loc.boundingBox();
    await loc.click({ timeout: 15000, delay: 70, position: { x: b.width * (o.ox ?? 0.5), y: b.height * (o.oy ?? 0.5) } });
  }
  /** coupe franche (commun.js) ; si la page courante a déjà ce chemin (essai d'une scène seule), un goto qui ne change que
   *  le # ne recharge pas : rechargement complet dans la mise en place */
  async function couper(t, url, pret) {
    const meme = (() => { try { return new URL(P().url()).pathname === url.split('#')[0]; } catch (e) { return false; } })();
    await coupe(t, url, async () => {
      if (meme) await P().reload();
      await nettoyer();
      if (pret) await pret();
    });
  }
  /** ancre d'un changement d'écran, après deux images (le changement du DOM est alors peint). Le décalage constant de la
   *  capture (~0,27 s mesuré, curseur compris) est corrigé globalement au montage (--t0), pas ici. */
  async function vu(t) {
    await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    anchor(t);
  }
  /** curseur posé (sans tempo) en (x, y) */
  const poser = (x, y) => moveTo(x, y, 0.01);
  /** curseur hors champ (souris réelle sur une zone neutre) */
  async function cacherCurseur(x, y) {
    await P().mouse.move(x, y);
    await P().evaluate(() => window.__fcSet && window.__fcSet(-80, -80));
  }

  // ------------------------------------------------------------------ requêtes
  const SQL_L = ["SELECT count(*), CATEGORY", "FROM PRODUCTS", "WHERE created_at > '2027-01-01'", "GROUP BY category;"];
  const SQL = SQL_L.join('\n');
  const urlSql = () => '/question#' + b64({ dataset_query: { database: D.db, type: 'native', native: { query: SQL, 'template-tags': {} } },
    display: 'table', visualization_settings: {} });
  const jointure = () => [{ fields: 'all', 'source-table': D.products, alias: 'Products',
    condition: ['=', ['field', D.o_product_id, null], ['field', D.p_id, { 'join-alias': 'Products' }]] }];
  // question de m06 (Orders ⟕ Products, 12 mois, Nombre par Products → Category) ; affichage tableau verrouillé : l'original
  // (0.5x) affiche un tableau après « Visualize », la 0.65 choisirait des barres
  const qOrders = (filtre) => ({ database: D.db, type: 'query', query: { 'source-table': D.orders, joins: jointure(), filter: filtre,
    aggregation: [['count']], breakout: [['field', D.p_category, { 'join-alias': 'Products' }]] } });
  const urlCarnet = (q, display = 'table') => '/question/notebook#' + b64({ dataset_query: q, display, displayIsLocked: true, visualization_settings: {} });
  const douzeMois = () => ['time-interval', ['field', D.o_created, null], -12, 'month'];
  const qProducts = (resume) => ({ database: D.db, type: 'query', query: Object.assign({ 'source-table': D.products,
    filter: ['time-interval', ['field', D.p_created, null], -12, 'month'] },
    resume ? { aggregation: [['count']], breakout: [['field', D.p_category, null]] } : {}) });

  // ------------------------------------------------------------------ éléments
  const nouveau = () => P().getByRole('button', { name: 'Nouveau', exact: true }).first();
  const visualiser = () => P().getByRole('button', { name: 'Visualiser', exact: true }).filter({ visible: true }).last();
  const metrique = () => P().getByText('Choisissez une fonction ou une métrique', { exact: true }).filter({ visible: true }).first();
  const regrouper = () => P().getByText('Choisissez une colonne pour regrouper par', { exact: true }).filter({ visible: true }).first();
  const editeurSql = () => P().locator('.cm-content').first();
  const executer = () => P().getByTestId('run-button').filter({ visible: true }).first();
  const lignesSql = () => editeurSql().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => l.textContent));
  const pastille = (re) => P().getByTestId('filter-pill').filter({ hasText: re }).first();         // question
  const pastilleCarnet = (re) => P().getByRole('button', { name: re }).filter({ visible: true }).first();   // carnet
  const jour = (nom) => dlg().getByRole('button', { name: nom, exact: true }).filter({ visible: true }).first();
  async function graphique() {
    await P().waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 6, null, { timeout: 20000 })
      .catch(() => log('graphique non détecté'));
    await sleep(250);
  }
  /** résultat SQL affiché (4 lignes) */
  const resultatSql = () => P().getByRole('gridcell').filter({ hasText: /^Doohickey$/ }).first().waitFor({ timeout: 20000 });
  /** panneau « Sample Database / 8 tables » de l'éditeur SQL chargé (PIÈGES v41) */
  const reference = () => P().getByText('8 tables', { exact: true }).first();
  const EDITEUR_H = 304;   // hauteur de l'éditeur d'une nouvelle requête SQL (m02, viewport 1518×844)

  // ------------------------------------------------------------------ mascotte (illustration de l'original, 72,83)
  // écran bleu clair souriant, dessiné d'après l'image de l'original (corps #CBE1F8, écran #EDF6FD, traits #529DE5)
  const MASCOTTE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 465 344" width="100%" height="100%">
<rect x="5" y="5" width="455" height="334" rx="26" fill="#CBE1F8" stroke="#529DE5" stroke-width="10"/>
<rect x="55" y="47" width="355" height="210" rx="15" fill="#EDF6FD" stroke="#529DE5" stroke-width="10"/>
<circle cx="166" cy="125" r="14" fill="#529DE5"/><circle cx="295" cy="125" r="14" fill="#529DE5"/>
<path d="M211 163 Q211 187 233 187 Q255 187 255 163" fill="none" stroke="#529DE5" stroke-width="9" stroke-linecap="round"/>
<circle cx="350" cy="298" r="12" fill="none" stroke="#529DE5" stroke-width="7"/><circle cx="394" cy="298" r="12" fill="none" stroke="#529DE5" stroke-width="7"/>
</svg>`;
  /** pose la mascotte sur le code : bord gauche 11 px avant le texte, haut 13 px au-dessus du milieu de la ligne 1
   *  (mesures de l'original, 227×168 px) ; élargie si le code français dépasse */
  const poserMascotte = () => P().evaluate((svg) => {
    if (document.getElementById('mascotte062')) return 'déjà là';
    const lignes = [...document.querySelectorAll('.cm-content .cm-line')];
    if (!lignes.length) return 'pas de code';
    let gauche = Infinity, droite = 0;
    for (const l of lignes) {
      const r = document.createRange(); r.selectNodeContents(l); const b = r.getBoundingClientRect();
      if (b.width > 0) { gauche = Math.min(gauche, b.left); droite = Math.max(droite, b.right); }
    }
    const l1 = lignes[0].getBoundingClientRect();
    const w = Math.max(227, droite - gauche + 22), h = w * 168 / 227;
    const d = document.createElement('div');
    d.id = 'mascotte062';
    d.style.cssText = `position:fixed;left:${gauche - 11}px;top:${l1.top + l1.height / 2 - 13}px;width:${w}px;height:${h}px;z-index:4;pointer-events:none;`;
    d.innerHTML = svg;
    document.body.appendChild(d);
    return `${Math.round(gauche - 11)},${Math.round(l1.top + l1.height / 2 - 13)} ${Math.round(w)}×${Math.round(h)}`;
  }, MASCOTTE);

  /** frappe d'une requête, lignes étalées entre t0 et t1 (vraies touches : autocomplétion fermée par Échap avant Entrée,
   *  indentation automatique retirée) */
  async function taper(t0, t1, lignes) {
    await at(t0); anchor(t0);
    const n = lignes.join('\n').length; let k = 0;
    for (let i = 0; i < lignes.length; i++) {
      for (const ch of lignes[i]) {
        await P().keyboard.type(ch); k++;
        if (!M.DEBUG) await at(t0 + (t1 - t0) * k / n);
      }
      if (i < lignes.length - 1) {
        await P().keyboard.press('Escape'); await P().keyboard.press('Enter'); k++;
        for (let j = 0; j < 8; j++) {   // indentation automatique de CodeMirror (PIÈGES v35)
          const cur = await P().evaluate(() => { const s = window.getSelection(); const nd = s.anchorNode; const l = nd && (nd.nodeType === 1 ? nd : nd.parentElement).closest('.cm-line'); return l ? l.textContent : ''; });
          if (cur.length && !cur.trim()) await P().keyboard.press('Backspace'); else break;
        }
      }
    }
    await P().keyboard.press('Escape');
    anchor(t1);
    const L = await lignesSql();
    if (JSON.stringify(L) !== JSON.stringify(lignes)) throw new Error('SQL inattendu : ' + JSON.stringify(L));
  }

  return {
    // ================================================================ 62,80 → 78,93
    async m02() {
      await prep();
      const page = P();
      await couper(62.80, '/', async () => {
        await nouveau().waitFor({ timeout: 20000 });
        await page.getByText(/radiographies/).first().waitFor({ timeout: 20000 }).catch(() => log('accueil sans radiographies'));
        const b = await box(nouveau(), 0.4, 0.5);
        await poser(b.x, b.y);                     // l'original : curseur déjà sur « + New » à la coupe
        await sleep(300);
      });
      await shot('accueil');
      await clickAt(62.95, nouveau(), { dur: 0.1, ox: 0.4 });
      const req = page.getByRole('menuitem', { name: /Requête SQL/ }).filter({ visible: true }).first();
      await req.waitFor({ timeout: 10000 }); await vu(63.05); await shot('menu_nouveau');
      await hoverAt(63.3, req, { dur: 0.25 });
      await clic(63.55, req, { dur: 0.1 });
      await editeurSql().waitFor({ timeout: 20000 });
      await reference().waitFor({ timeout: 15000 }).catch(() => log('panneau de référence absent'));
      await vu(64.0); await shot('editeur_vide');
      await clickAt(64.15, editeurSql(), { dur: 0.15, ox: 0.08, oy: 0.3 });
      // 64,25-66,0 : saisie accélérée des 4 lignes (base d'exemple décalée de +3 ans : '2027-01-01' donne 12/21/21/17)
      await taper(64.25, 66.0, SQL_L);
      await shot('requete');
      // 66,25 le curseur sort vers la droite ; 67,0-67,3 liste des tables (ANALYTIC_EVENTS puis PRODUCTS)
      const ref = page.getByRole('complementary').filter({ hasText: '8 tables' }).last();
      await hoverAt(67.0, ref.getByText('ANALYTIC_EVENTS', { exact: true }).first(), { dur: 0.75 });
      await hoverAt(67.3, ref.getByText('PRODUCTS', { exact: true }).first(), { dur: 0.3 });
      // 67,75 survol du bouton ▶ (infobulle « Exécuter la requête (Ctrl + entrée) ») ; 68,4 clic
      await hoverAt(67.75, executer(), { dur: 0.45 });
      await shot('infobulle_executer');
      const rep = page.waitForResponse(r => /\/api\/dataset$/.test(r.url()) && r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
      await clickAt(68.4, executer(), { dur: 0.1 });
      await rep; await resultatSql(); await vu(68.75); await shot('resultat');
      // 69,75 : le curseur quitte le bouton (infobulle), hors du champ du zoom 69,7-70,4
      const ex = await box(executer());
      await hoverAt(70.3, null, { xy: { x: ex.x + 60, y: ex.y + 170 }, dur: 0.5 });
      // 72,83 : la mascotte remplace le code (« la requête SQL est une boîte noire pour Metabase »)
      await at(72.83);
      log('mascotte', await poserMascotte());
      await vu(72.83); await shot('mascotte');
      await at(78.5); anchor(78.5);
    },

    // ================================================================ 84,10 → 92,57
    async m04() {
      await prep();
      const page = P();
      await couper(84.10, urlSql(), async () => {
        await editeurSql().waitFor({ timeout: 20000 });
        // l'URL ouvre l'éditeur sans exécuter : exécution pendant la coupe (état « déjà exécuté » de l'original)
        if (!await visible(reference(), 4000)) {
          await page.getByRole('img', { name: 'reference icon' }).first().click().catch(() => log('bouton référence introuvable'));
          await reference().waitFor({ timeout: 10000 }).catch(() => log('panneau de référence absent'));
        }
        // éditeur d'une question ouverte par URL plus bas (256 px) que celui d'une nouvelle requête (m02, 304 px) : bord bas
        // (poignée de 8 px, sans sélecteur stable) tiré jusqu'à la même hauteur (l'original garde la même mise en page)
        const boite = page.locator('.react-resizable').first();
        const b0 = await boite.boundingBox();
        const dy = EDITEUR_H - b0.height;
        if (Math.abs(dy) > 2) {
          const x = b0.x + b0.width / 2, y = b0.y + b0.height - 3;
          await page.mouse.move(x, y); await sleep(200); await page.mouse.down(); await sleep(100);
          await page.mouse.move(x, y + dy, { steps: 10 }); await sleep(100); await page.mouse.up(); await sleep(300);
        }
        log('éditeur', Math.round(b0.height), '->', Math.round((await boite.boundingBox()).height));
        const rep = page.waitForResponse(r => /\/api\/dataset$/.test(r.url()) && r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
        await executer().click();
        await rep; await resultatSql();
        log('mascotte', await poserMascotte());
        await cacherCurseur(700, 760);           // l'original : pas de curseur (hors de la fenêtre)
        await sleep(300);
      });
      await shot('editeur_mascotte');
      await at(87.7); anchor(87.7); await shot('vue_entiere');
      await at(92.3); anchor(92.3); await shot('resultats');
    },

    // ================================================================ 101,43 → 115,43
    async m06() {
      await prep();
      const page = P();
      await couper(101.43, '/', async () => {
        await nouveau().waitFor({ timeout: 20000 });
        await page.getByText(/radiographies/).first().waitFor({ timeout: 20000 }).catch(() => {});
        const b = await box(nouveau(), 0.35, 0.6);
        await poser(b.x, b.y);
        await sleep(300);
      });
      await shot('accueil2');
      await clickAt(101.75, nouveau(), { dur: 0.1, ox: 0.4 });
      const q = page.getByRole('menuitem', { name: /icon Question$|^Question$/ }).filter({ visible: true }).first();
      await q.waitFor({ timeout: 10000 }); await vu(101.85);
      await clic(102.3, q, { dur: 0.4 });
      // 0.65 : petit sélecteur (Sample Database / Nos analyses / Parcourir tout) au lieu de « Pick your starting data » :
      // un clic de plus, rapide (PIÈGES v43)
      const base = page.getByRole('menuitem', { name: /Sample Database/ }).filter({ visible: true }).first();
      await base.waitFor({ timeout: 15000 }); await vu(102.5); await shot('selecteur');
      await clickAt(102.85, base, { dur: 0.25 });
      const orders = page.getByRole('menuitem', { name: /Orders/ }).filter({ visible: true }).first();
      await orders.waitFor({ timeout: 15000 }); await vu(103.0); await shot('tables');
      await hoverAt(103.3, orders, { dur: 0.25 });
      await clickAt(103.55, orders, { dur: 0.1 });
      await metrique().waitFor({ timeout: 15000 }); await vu(103.75); await shot('carnet');
      // 104,0 survol de « Joindre des données » (infobulle) ; 104,4 clic ; Sample Database → Products (un clic de plus)
      const joindre = page.getByRole('button', { name: 'Joindre des données' }).filter({ visible: true }).first();
      await hoverAt(104.0, joindre, { dur: 0.25 });
      await clickAt(104.4, joindre, { dur: 0.1 });
      const base2 = page.getByRole('menuitem', { name: /Sample Database/ }).filter({ visible: true }).first();
      await base2.waitFor({ timeout: 10000 }); await vu(104.5); await shot('jointure_selecteur');
      await clickAt(104.8, base2, { dur: 0.25 });
      const products = page.getByRole('menuitem', { name: /Products/ }).filter({ visible: true }).first();
      await products.waitFor({ timeout: 10000 }); await vu(104.9);
      await hoverAt(105.1, products, { dur: 0.15 });
      await clickAt(105.25, products, { dur: 0.1 });
      await page.getByText('Product ID', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 10000 });
      await vu(105.5); await shot('jointure');
      // 106,0 filtre ; 107,0 Created At ; 107,5 « 12 derniers mois »
      const filtre = page.getByText('Ajoutez des filtres pour affiner votre réponse', { exact: true }).filter({ visible: true }).first();
      await hoverAt(105.8, filtre, { dur: 0.25 });
      await clickAt(106.0, filtre, { dur: 0.1 });
      const ca = dlg().getByText('Created At', { exact: true }).first();
      await ca.waitFor({ timeout: 10000 }); await vu(106.25); await shot('colonnes_filtre');
      await hoverAt(106.8, ca, { dur: 0.5 });
      await clickAt(107.0, ca, { dur: 0.1 });
      const douze = dlg().getByText('12 derniers mois', { exact: true }).first();
      await douze.waitFor({ timeout: 10000 }); await vu(107.15); await shot('raccourcis_dates');
      await clickAt(107.5, douze, { dur: 0.3 });
      await pastilleCarnet(/12 mois/).waitFor({ timeout: 10000 }); await vu(107.75); await shot('filtre');
      // 108,25 fonction ; 109,6 « Nombre de lignes »
      await hoverAt(108.1, metrique(), { dur: 0.35 });
      await clickAt(108.25, metrique(), { dur: 0.1 });
      const nombre = dlg().getByText('Nombre de lignes', { exact: true }).first();
      await nombre.waitFor({ timeout: 10000 }); await vu(108.4); await shot('fonctions');
      await hoverAt(109.0, dlg().getByText(/^Somme de/).first(), { dur: 0.4 });
      await hoverAt(109.3, nombre, { dur: 0.25 });
      await clickAt(109.6, nombre, { dur: 0.1 });
      await regrouper().waitFor({ timeout: 10000 }); await vu(109.75);
      // 110,3 regroupement ; section « Products » dépliée (l'original la déplie aussi) ; 111,8 Category
      await hoverAt(110.15, regrouper(), { dur: 0.35 });
      await clickAt(110.3, regrouper(), { dur: 0.1 });
      const sectionP = dlg().getByText('Products', { exact: true }).first();
      await sectionP.waitFor({ timeout: 10000 }); await vu(110.45); await shot('colonnes_regrouper');
      await hoverAt(110.9, sectionP, { dur: 0.4 });
      await clickAt(111.05, sectionP, { dur: 0.1 });
      const cat = dlg().getByText('Category', { exact: true }).first();
      await cat.waitFor({ timeout: 10000 }); await vu(111.15); await shot('section_products');
      await hoverAt(111.5, cat, { dur: 0.3 });
      await clickAt(111.8, cat, { dur: 0.1 });
      const pCat = page.getByText('Products → Category', { exact: true }).filter({ visible: true }).first();
      await pCat.waitFor({ timeout: 10000 }); await vu(112.0); await shot('carnet_complet');
      // 112,2-113,2 : le curseur se pose à droite des pastilles (zoom 112,75-113,25), immobile jusqu'à la coupe
      const j = await box(page.getByRole('button', { name: 'Joindre des données' }).first(), 0, 0);
      await hoverAt(113.0, null, { xy: { x: j.x + 723, y: j.y + 27 }, dur: 0.8 });   // sous la condition « Product ID = ID »
      await at(115.2); anchor(115.2); await shot('fin_m06');
    },

    // ================================================================ 118,60 → 126,33
    async m08() {
      await prep();
      const page = P();
      await couper(118.60, urlCarnet(qOrders(douzeMois())), async () => {
        await visualiser().waitFor({ timeout: 20000 });
        await page.getByText('Products → Category', { exact: true }).first().waitFor({ timeout: 10000 });
        const j = await box(page.getByRole('button', { name: 'Joindre des données' }).first(), 0, 0);
        await poser(j.x + 745, j.y - 13);         // l'original : curseur immobile en haut à droite du zoom, sous la condition
        await sleep(300);
      });
      await shot('carnet_m08');
      // 120,75 Visualiser ; 121,0 clic
      await hoverAt(120.75, visualiser(), { dur: 0.6 });
      await clickAt(121.0, visualiser(), { dur: 0.1 });
      const val = page.getByRole('row').filter({ hasText: 'Doohickey' }).getByRole('gridcell').filter({ hasText: /^[\d\s,. ]+$/ }).first();
      await val.waitFor({ timeout: 30000 }); await vu(121.5); await shot('tableau');
      log('Doohickey :', await val.innerText());
      // 122,0 survol de la valeur de Doohickey ; 122,4 clic ; 123,5 « Voir ces enregistrements »
      await hoverAt(122.0, val, { dur: 0.45 });
      await clickAt(122.4, val, { dur: 0.1 });
      const voir = page.getByText('Voir ces enregistrements', { exact: true }).filter({ visible: true }).first();
      await voir.waitFor({ timeout: 10000 }); await vu(122.6); await shot('menu_valeur');
      await hoverAt(123.1, voir, { dur: 0.4 });
      await clickAt(123.5, voir, { dur: 0.1 });
      await page.getByTestId('cell-data').nth(30).waitFor({ timeout: 30000 });
      await vu(124.25); await shot('commandes');
      const vp = page.viewportSize() || { width: M.cfg.viewport.w, height: M.cfg.viewport.h };
      await hoverAt(125.0, null, { xy: { x: vp.width - 40, y: vp.height - 90 }, dur: 0.7 });
      await at(126.1); anchor(126.1);
    },

    // ================================================================ 128,87 → 133,80 (incrustation)
    async i1() {
      await prep();
      const page = P();
      const entre = ['between', ['field', D.o_created, null], '2026-03-02', '2026-04-01'];
      await couper(128.87, urlCarnet(qOrders(entre)), async () => {
        await visualiser().waitFor({ timeout: 20000 });
        const p = await box(pastilleCarnet(/^Created At/));
        await poser(p.x + 175, p.y + 6);          // l'original : curseur à droite de la pastille, qui y revient
        await sleep(300);
      });
      await shot('carnet_i1');
      const chip = pastilleCarnet(/^Created At/);
      await hoverAt(129.25, chip, { dur: 0.35, ox: 0.4 });
      await clickAt(129.6, chip, { dur: 0.1, ox: 0.4 });
      await jour('2 mars 2026').waitFor({ timeout: 10000 }); await vu(129.75); await shot('calendrier');
      // 130,5-131,0 le curseur parcourt le calendrier ; 131,5 clic sur le 2 ; 132,5 clic sur le 26 ; 133,25 « Mettre à jour »
      await hoverAt(130.5, jour('26 mars 2026'), { dur: 0.6 });
      await hoverAt(130.75, jour('11 mars 2026'), { dur: 0.25 });
      await hoverAt(131.0, jour('3 mars 2026'), { dur: 0.25 });
      await hoverAt(131.25, jour('2 mars 2026'), { dur: 0.2 });
      await clickAt(131.5, jour('2 mars 2026'), { dur: 0.1 });
      await shot('debut_plage');
      await hoverAt(132.0, jour('19 mars 2026'), { dur: 0.4 });
      await hoverAt(132.25, jour('26 mars 2026'), { dur: 0.2 });
      await clickAt(132.5, jour('26 mars 2026'), { dur: 0.1 });
      await shot('fin_plage');
      const maj = dlg().getByRole('button', { name: 'Mettre à jour le filtre' }).first();
      await hoverAt(133.3, maj, { dur: 0.6, ox: 0.3 });
      await at(133.6); anchor(133.6); await shot('mettre_a_jour');
    },

    // ================================================================ 135,80 → 142,67
    async m10() {
      await prep();
      const page = P();
      await couper(135.80, urlCarnet(qProducts(false), 'bar'), async () => {
        // carnet ouvert par URL sans résumé : étape « Résumer » vide ajoutée (l'original la montre vide, comme une
        // nouvelle question)
        await visualiser().waitFor({ timeout: 20000 });
        await page.getByRole('button', { name: 'Résumer', exact: true }).filter({ visible: true }).first().click();
        await metrique().waitFor({ timeout: 20000 });
        if (await visible(dlg(), 800)) { await page.keyboard.press('Escape'); await dlg().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {}); }
        const m = await box(metrique(), 0.45, 0.6);
        await poser(m.x, m.y);                    // l'original : curseur sur « Pick a function or metric » à la coupe
        await sleep(300);
      });
      await shot('carnet_m10');
      await clickAt(136.05, metrique(), { dur: 0.1, ox: 0.45 });
      const nombre = dlg().getByText('Nombre de lignes', { exact: true }).first();
      await nombre.waitFor({ timeout: 10000 }); await vu(136.25); await shot('fonctions_m10');
      await hoverAt(136.55, dlg().getByText(/^Nombre de valeurs distinctes/).first(), { dur: 0.3 });
      await hoverAt(137.1, nombre, { dur: 0.45 });
      await clickAt(137.25, nombre, { dur: 0.1 });
      await regrouper().waitFor({ timeout: 10000 }); await vu(137.5);
      await hoverAt(138.05, regrouper(), { dur: 0.45 });
      await clickAt(138.25, regrouper(), { dur: 0.1 });
      const cat = dlg().getByText('Category', { exact: true }).first();
      await cat.waitFor({ timeout: 10000 }); await vu(138.45); await shot('colonnes_m10');
      await hoverAt(139.25, cat, { dur: 0.6 });
      await clickAt(139.4, cat, { dur: 0.1 });
      await page.getByRole('button', { name: /^Category/ }).filter({ visible: true }).first().waitFor({ timeout: 10000 }).catch(() => {});
      await vu(139.55); await shot('resume_m10');
      await hoverAt(139.95, visualiser(), { dur: 0.35 });
      await clickAt(140.3, visualiser(), { dur: 0.1 });
      await graphique(); await vu(140.75); await shot('barres');
      await at(142.4); anchor(142.4);
    },

    // ================================================================ 148,47 → 152,23 (incrustation)
    async i2() {
      await prep();
      const page = P();
      const sqlBtn = () => page.getByRole('switch', { name: /le SQL$/ }).first();
      await couper(148.47, '/question#' + b64({ dataset_query: qProducts(true), display: 'bar', visualization_settings: {} }), async () => {
        await graphique();
        // l'original : carnet d'une question déjà visualisée (boutons « Visualization » et « View SQL ») : « Éditeur »
        await page.getByRole('button', { name: /Éditeur/ }).first().click();
        await visualiser().waitFor({ timeout: 15000 });
        await sqlBtn().waitFor({ timeout: 10000 });
        const s = await box(sqlBtn());
        await poser(s.x + 30, s.y + 95);
        await sleep(300);
      });
      await shot('carnet_i2');
      await hoverAt(149.0, sqlBtn(), { dur: 0.45 });
      await clickAt(149.3, sqlBtn(), { dur: 0.1 });
      await page.getByText('SQL pour cette question', { exact: true }).first().waitFor({ timeout: 10000 });
      await page.locator('.cm-content').filter({ hasText: 'SELECT' }).first().waitFor({ timeout: 10000 }).catch(() => log('SQL généré non visible'));
      await vu(149.5); await shot('sql_genere');
      // l'infobulle « Masquer le SQL » s'ouvre au survol ET au focus : curseur écarté, focus retiré (absente de l'original)
      const s = await box(sqlBtn());
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
      await hoverAt(149.5, null, { xy: { x: s.x - 6, y: s.y + 60 }, dur: 0.15 });
      await at(152.0); anchor(152.0); await shot('fin_i2');
    },

    // ================================================================ 183,80 → 191,03
    async m12() {
      await prep();
      const page = P();
      const carte = () => page.locator('main').getByText('Sample Database', { exact: true }).first();
      await couper(183.80, '/browse/databases', async () => {
        await carte().waitFor({ timeout: 20000 });
        const c = await box(carte(), 0.5, 0.5);
        await poser(c.x + 20, c.y - 4);           // l'original : curseur sur la carte « Sample Database »
        await sleep(300);
      });
      await shot('bases');
      await clic(184.55, carte(), { dur: 0.15 });
      const acc = page.locator('main').getByText('Accounts', { exact: true }).first();
      await acc.waitFor({ timeout: 20000 }); await vu(185.0); await shot('tables');
      await hoverAt(185.3, acc, { dur: 0.3, ox: 0.6 });
      // 186,05 icône livre « En savoir plus sur cette table » (infobulle) ; 186,6 clic → page « Détails » de la référence
      const livre = page.locator('[aria-label="En savoir plus sur cette table"]').first();
      await hoverAt(186.05, livre, { dur: 0.35 });
      await shot('infobulle_livre');
      await clic(186.6, livre, { dur: 0.1 });
      const champs = page.getByText('Champs de cette table', { exact: true }).first();
      await champs.waitFor({ timeout: 20000 });
      await page.getByText('Description', { exact: true }).first().waitFor({ timeout: 10000 }).catch(() => {});
      await vu(187.05); await shot('details');
      await hoverAt(188.05, champs, { dur: 0.6, ox: 0.4 });
      await clic(188.4, champs, { dur: 0.1, ox: 0.4 });
      await page.getByText('Nom du champ', { exact: true }).first().waitFor({ timeout: 20000 });
      await vu(188.55); await shot('champs');
      await at(190.8); anchor(190.8);
    },

    // ================================================================ 197,07 → 203,40 (incrustation)
    async i3() {
      await prep();
      const page = P();
      const q = { database: D.db, type: 'query', query: { 'source-table': D.orders,
        filter: ['=', ['field', D.p_category, { 'source-field': D.o_product_id }], 'Gadget'],
        aggregation: [['count']], breakout: [['field', D.o_created, { 'temporal-unit': 'month' }]] } };
      await couper(197.07, '/question#' + b64({ dataset_query: q, display: 'line', visualization_settings: {} }), async () => {
        await graphique();
        const p = await box(pastille(/Gadget/), 0.55, 0.5);
        await poser(p.x, p.y + 2);                // l'original : curseur déjà sur la pastille
        await sleep(300);
      });
      await shot('question_i3');
      await clickAt(198.1, pastille(/Gadget/), { dur: 0.1, ox: 0.55 });
      const gizmo = dlg().getByRole('checkbox', { name: 'Gizmo' });
      await gizmo.waitFor({ timeout: 10000 }); await vu(198.3); await shot('liste_valeurs');
      // 198,75-199,75 le curseur descend jusqu'à Gizmo ; 200,0 clic
      await hoverAt(199.2, dlg().getByText('Gadget', { exact: true }).first(), { dur: 0.45 });
      await hoverAt(199.75, gizmo, { dur: 0.45 });
      await clickAt(200.0, gizmo, { dur: 0.1 });
      await at(200.2); anchor(200.2); await shot('gizmo');
      await at(203.2); anchor(203.2);
    },

    // ================================================================ 373,77 → 389,40
    async m14() {
      await prep();
      const page = P();
      const lienModeles = () => page.locator('nav a, aside a, [data-testid="main-navbar-root"] a').filter({ hasText: /^Modèles$/ }).first();
      await couper(373.77, '/', async () => {
        await nouveau().waitFor({ timeout: 20000 });
        await lienModeles().waitFor({ timeout: 10000 });
        const c = await box(page.locator('a').filter({ hasText: /^Corbeille$/ }).first(), 0.25, 0.5);
        await poser(c.x, c.y + 45);               // l'original : curseur en bas de la barre latérale
        await sleep(300);
      });
      await shot('accueil_m14');
      // 374,55 « Modèles » ; 375,05 clic
      await hoverAt(374.55, lienModeles(), { dur: 0.7, ox: 0.25 });
      await clic(375.05, lienModeles(), { dur: 0.1, ox: 0.25 });
      const ligne = page.locator('main').getByText('Orders + People', { exact: true }).first();
      await ligne.waitFor({ timeout: 20000 }); await vu(375.3); await shot('modeles');
      await hoverAt(376.3, ligne, { dur: 0.5 });
      await clic(376.85, ligne, { dur: 0.1 });
      await page.getByTestId('cell-data').nth(20).waitFor({ timeout: 30000 });
      await vu(377.55); await shot('modele');
      // 379,4 « Éditeur » (en haut à droite) → carnet d'une question sur le modèle
      const editeur = page.getByRole('button', { name: /Éditeur/ }).first();
      await hoverAt(379.25, editeur, { dur: 0.9 });
      await clickAt(379.4, editeur, { dur: 0.1 });
      const filtreBtn = page.getByRole('button', { name: /Filtre/ }).filter({ hasText: /^Filtre$/ }).filter({ visible: true }).last();
      await visualiser().waitFor({ timeout: 20000 }); await vu(379.6); await shot('carnet_modele');
      // 380,05-381,8 le curseur longe les boutons de droite à gauche ; 381,85 « Filtre »
      const btn = (n) => page.getByRole('button', { name: n, exact: true }).filter({ visible: true }).last();
      await hoverAt(380.8, btn('Limite de lignes'), { dur: 0.9, oy: -0.6 });
      await hoverAt(381.3, btn('Colonne personnalisée'), { dur: 0.45 });
      await hoverAt(381.55, btn('Résumer'), { dur: 0.25 });
      await clickAt(381.85, filtreBtn, { dur: 0.25 });
      const ca = dlg().getByText('Created At', { exact: true }).first();
      await ca.waitFor({ timeout: 10000 }); await vu(382.05); await shot('colonnes_modele');
      // 382,8-383,55 descente dans la liste (Subtotal, Discount) ; 383,9 Created At
      await hoverAt(383.3, dlg().getByText(/^Subtotal/).first(), { dur: 0.6 });
      await hoverAt(383.55, dlg().getByText(/^Discount/).first(), { dur: 0.25 });
      await clickAt(383.9, ca, { dur: 0.3 });
      const douze = dlg().getByText('12 derniers mois', { exact: true }).first();
      await douze.waitFor({ timeout: 10000 }); await vu(384.05); await shot('raccourcis_modele');
      await clickAt(384.95, douze, { dur: 0.55 });
      await pastilleCarnet(/12 mois/).waitFor({ timeout: 10000 }); await vu(385.05); await shot('filtre_modele');
      const vz = await box(visualiser());
      await hoverAt(385.9, null, { xy: { x: vz.x + 20, y: Math.min(vz.y + 260, (page.viewportSize() || { height: 844 }).height - 40) }, dur: 0.7 });
      await at(389.1); anchor(389.1); await shot('fin_m14');
    },
  };
};
