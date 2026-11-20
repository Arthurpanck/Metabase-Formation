/**
 * Scénario de « Field filters: smart filters for SQL questions » (043), rejoué dans Metabase 0.65.6.2 en français.
 * Chaque temps (s) = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Base : copie PostgreSQL de la base d'exemple (« Sample Database »), voir preparer_donnees.py.
 *
 *   0 - 3,3   carte de titre (montage.intro) : capture du menu « Catégorie de produit » ouvert, Gizmo coché
 *   3,4-44,8  question SQL avec filtres : Doohickey + Gizmo, « 12 derniers mois »
 *  45,4       coupe vers « Exemple SQL - Produits créés par semaine », éditeur ouvert
 *  63 - 72    WHERE category = 'Gizmo', exécution
 *  89 -116    {{category_filter}} (variable texte), « kitten » tapé dans le widget
 * 135 -167    type « Filtre de champ » → Products → Category ; Gizmo, puis Gizmo + Gadget, puis retrait
 * 178 -223    WHERE category={{category_filter}} → erreur, correction
 * 223 -289    and {{date_filter}} → Filtre de champ Products → Created At ; type de widget ; Dates relatives → Actuel → Année
 * 305 -346    (coupe) 12 derniers mois ; retrait ; valeur par défaut « 3 derniers mois »
 * 347 -365    enregistrement « Valeurs par défaut », ouverture depuis « Nos analyses »
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log, moveTo } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };

  const ed = () => P().locator('.cm-content').first();
  /** position (CSS) d'un extrait du SQL ; fx = 0 début, 1 fin ; n = n-ième occurrence */
  const posTexte = (sub, fx = 0.5, n = 0) => P().evaluate(([sub, fx, n]) => {
    const root = document.querySelector('.cm-content');
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let txt = '', nodes = [];
    for (let x; (x = w.nextNode());) { nodes.push([x, txt.length]); txt += x.data; }
    let i = -1; for (let k = 0; k <= n; k++) { i = txt.indexOf(sub, i + 1); if (i < 0) throw new Error('texte absent : ' + sub); }
    const at = k => { for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j][1] <= k) return [nodes[j][0], k - nodes[j][1]]; };
    const r = document.createRange(); r.setStart(...at(i)); r.setEnd(...at(i + sub.length - 1)); r.setEnd(r.endContainer, r.endOffset + 1);
    const b = r.getBoundingClientRect(); return { x: b.left + b.width * fx, y: b.top + b.height * 0.5 };
  }, [sub, fx, n]);
  const sql = () => ed().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => l.textContent).join('\n'));

  /** frappe réelle (auto-fermeture des {{ }} et des ' '), caractères répartis de t0 à t1 ; Échap ferme l'autocomplétion */
  async function taper(t0, t1, texte) {
    const page = P();
    await at(t0); anchor(t0);
    const n = texte.length;
    for (let i = 0; i < n; i++) {
      await at(t0 + (t1 - t0) * i / Math.max(1, n - 1));
      const ch = texte[i];
      // caractère fermant déjà présent (auto-fermeture) : CodeMirror le « saute » à la frappe
      await page.keyboard.type(ch);
    }
    anchor(t1);
    await sleep(150);
    if (await vis(page.getByRole('listbox').first()) || await vis(page.locator('.cm-tooltip-autocomplete'))) await page.keyboard.press('Escape');
  }
  /** bouton d'exécution (triangle bleu à droite de l'éditeur, ou « Obtenir une réponse ») */
  const executer = () => P().getByRole('button', { name: /Obtenir une réponse|Exécuter|Lancer|Actualiser/ }).filter({ visible: true }).first();
  async function lancer(t) {
    const page = P();
    await clickAt(t, executer(), { dur: 0.6 });
    await page.getByText(/^Affichage de \d+ lignes?$|Une erreur s.est produite/).filter({ visible: true }).first().waitFor({ timeout: 20000 }).catch(() => {});
    await sleep(200); anchor(t + 0.5);
  }
  /** ligne « Modifié il y a quelques secondes par … » sous le titre (questions recréées par l'API à chaque --reset) : masquée */
  const masquerRevision = () => P().evaluate(() => {
    const f = () => document.querySelectorAll('main *, header *').forEach(e => {
      if (e.children.length === 0 && /^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  /** bouton « Laissez Metabot le corriger » sous l'erreur SQL (fonction IA absente de l'original) : masqué */
  const sansMetabot = () => P().evaluate(() => new MutationObserver(() => document.querySelectorAll('button').forEach(b => {
    if (/Metabot/.test(b.textContent) && b.closest('main')) b.style.visibility = 'hidden';
    if (/Metabot/.test(b.getAttribute('aria-label') || '')) b.style.display = 'none'; })).observe(document.body, { childList: true, subtree: true }));
  /** question en lecture : en 0.65, un changement de filtre ne relance pas la requête (l'original 0.50, si) :
   *  exécution invisible au clavier (Ctrl+Entrée), puis attente du résultat */
  async function relancer(t) {
    const page = P();
    const jouer = page.getByText('Ctrl + enter', { exact: false }).filter({ visible: true });
    await jouer.first().waitFor({ timeout: 3000 }).catch(() => {});
    if (await jouer.count()) await page.keyboard.press('Control+Enter');
    await jouer.first().waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
    await page.getByText(/^Affichage de \d+ lignes$/).waitFor({ timeout: 15000 });
    await sleep(150); anchor(t);
  }
  /** panneau « Sample Database / 8 tables » (référence des données) : il s'ouvre un peu après l'éditeur ; fermé */
  async function fermerReference() {
    const page = P();
    const ref = page.getByText('8 tables', { exact: true });
    await ref.waitFor({ timeout: 6000 }).catch(() => {});
    if (await vis(ref)) {
      await page.getByRole('img', { name: 'reference icon' }).first().click();   // bouton « livre » de la barre d'outils
      await ref.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }
  }
  /** « Champ à associer » : après le choix « Filtre de champ », le 1er clic sur « Sélectionner… » n'ouvre rien
   *  (il est absorbé par la liste qui vient de se fermer) : clic minuté, puis second clic natif si besoin */
  async function ouvrirChamp(t, loc, dur) {
    const page = P();
    const dlg = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Sample Database' }) }).filter({ visible: true });
    await clickAt(t, loc, { dur });
    if (!(await dlg.first().isVisible({ timeout: 600 }).catch(() => false))) {
      for (let i = 0; i < 3 && !(await vis(dlg.first())); i++) { await loc.click(); await sleep(500); }
    }
    await dlg.first().waitFor({ timeout: 5000 });
    anchor(t + 0.2);
  }
  /** lien sans bulle d'URL de Chrome : href retiré pendant l'approche, remis juste avant le clic (PIÈGES v23) */
  async function cliquerLien(t, loc, dur) {
    await loc.waitFor({ timeout: 15000 });
    await loc.evaluate(e => { e.dataset.href = e.getAttribute('href'); e.removeAttribute('href'); });
    await hoverAt(t - 0.05, loc, { dur: dur - 0.05 });
    await loc.evaluate(e => e.setAttribute('href', e.dataset.href));
    await clickAt(t, loc, { dur: 0.05 });
  }
  /** widget de paramètre de la barre (au-dessus de l'éditeur ou de la question) */
  const widget = (nom) => P().locator('[data-testid="parameter-widget"], [data-testid="parameter-value-widget-target"]').filter({ hasText: nom }).filter({ visible: true }).first();
  const pop = () => P().locator('[data-testid="parameter-value-dropdown"], [role=dialog], [data-position]').filter({ visible: true }).last();
  const caseValeur = (v) => P().getByRole('checkbox', { name: v }).filter({ visible: true }).last();
  /** panneau des variables (à droite) */
  const panneau = () => P().locator('[data-testid="tag-editor-sidebar"], [role=complementary], aside').filter({ hasText: 'Nom de variable' }).filter({ visible: true }).last();
  const bloc = (nom) => panneau().locator('div').filter({ has: P().getByRole('heading', { name: nom, exact: true }) }).filter({ hasText: 'Type de variable' }).last();

  return {
    async intro() {
      const page = P();
      // compte neuf : la barre latérale est fermée ; question avec filtres, menu « Catégorie de produit » ouvert, Gizmo coché
      await page.goto(M.cfg.base + `/question/${ids.q_filtres}`);
      await widget('Catégorie de produit').waitFor({ timeout: 30000 });
      await masquerRevision(); await sansMetabot();
      await page.getByText(/^Affichage de \d+ lignes$/).waitFor({ timeout: 20000 });
      if (await vis(page.getByRole('link', { name: /Accueil/ }))) { await page.mouse.click(800, 600); await page.keyboard.press('['); }
      await widget('Catégorie de produit').click();
      await caseValeur('Gizmo').click();
      await page.mouse.move(1500, 880, { steps: 5 });
      await sleep(600); await shot('intro');
      M.recaler(0); anchor(0);
      // derrière la carte (gel à 3,0 s) : on referme le menu sans rien appliquer
      await at(3.05); anchor(3.05);
      await caseValeur('Gizmo').click();
      await page.keyboard.press('Escape');
      await pop().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
      await sleep(200); anchor(3.1);
      await shot('q1');
    },

    async question1() {
      const page = P();
      await hoverAt(12.6, null, { xy: { x: 600, y: 360 }, dur: 1.2 });
      await hoverAt(13.0, widget('Catégorie de produit'), { dur: 0.4 });
      await clickAt(13.5, widget('Catégorie de produit'), { dur: 0.2 }); await shot('menu_categorie');
      await hoverAt(15.3, caseValeur('Gadget'), { dur: 0.8 });
      await hoverAt(15.7, caseValeur('Gizmo'), { dur: 0.3 });
      await clickAt(16.5, caseValeur('Gizmo'), { dur: 0.3 });
      await clickAt(17.5, caseValeur('Doohickey'), { dur: 0.5 });
      const ajouter = page.getByRole('button', { name: /^(Ajouter un filtre|Mettre à jour le filtre)$/ }).filter({ visible: true }).last();
      await hoverAt(18.0, ajouter, { dur: 0.45 });
      await clickAt(18.4, ajouter, { dur: 0.1 }); await shot('deux_categories');
      await relancer(18.7);
      await clickAt(21.7, widget('Plage de dates'), { dur: 0.9 }); await shot('menu_dates');
      await clickAt(24.2, page.getByText(/^12 derniers mois$/).filter({ visible: true }).first(), { dur: 0.8 }); await shot('12_mois');
      await relancer(24.5);
      await hoverAt(27.0, null, { xy: { x: 1210, y: 610 }, dur: 1.6 });
      await hoverAt(45.1, null, { xy: { x: 390, y: 75 }, dur: 1.4 });
    },

    async exemple() {
      const page = P();
      // coupe 45,4 : « Exemple SQL - Produits créés par semaine » avec l'éditeur ouvert
      const [a, b] = grille(46.07);
      await at(a); anchor(a);
      await page.goto(M.cfg.base + `/question/${ids.q_base}`);
      await masquerRevision();
      await page.getByText(/^Affichage de \d+ lignes$/).waitFor({ timeout: 30000 });
      await page.getByText(/Ouvrir l.éditeur/i).first().click();
      await ed().waitFor({ timeout: 20000 });
      // panneau de référence des données ouvert avec l'éditeur : fermé
      await fermerReference();
      await page.mouse.move(110, 420);
      await sleep(500);
      await sansMetabot();
      M.recaler(b); anchor(b);
      await shot('editeur');
      // WHERE category = 'Gizmo' (ligne 6)
      const fin5 = await posTexte('products', 1);
      await hoverAt(62.6, null, { xy: { x: fin5.x + 60, y: fin5.y }, dur: 1.2 });
      await clickAt(63.2, null, { xy: { x: fin5.x + 60, y: fin5.y }, dur: 0.3 });
      await page.keyboard.press('End');
      await at(64.2); anchor(64.2);
      await page.keyboard.press('Enter');
      // ligne 6 sans retrait (comme l'original : WHERE aligné sur FROM)
      for (let i = 0; i < 4 && /\n +\n$/.test((await sql()).split('GROUP BY')[0]); i++) await page.keyboard.press('Backspace');
      await taper(65.4, 66.3, 'WHERE ');
      await taper(66.4, 67.3, 'category');
      await taper(67.6, 68.0, ' = ');
      await taper(68.4, 70.0, "'Gizmo");
      await page.keyboard.press('End');
      await shot('where_gizmo');
      log('SQL :', JSON.stringify(await sql()));
      await lancer(71.9); await shot('resultat_gizmo');
      await hoverAt(72.9, null, { xy: { x: 900, y: 250 }, dur: 0.5 });   // pas d'infobulle « Exécuter la requête » (QA)
      const p = await posTexte("'Gizmo'", 0.5);
      await hoverAt(89.3, null, { xy: { x: p.x + 20, y: p.y + 30 }, dur: 2.0 });
    },

    async variableTexte() {
      const page = P();
      // sélection de « category = 'Gizmo' » au glisser
      const d = await posTexte('category', 0), f = await posTexte("'Gizmo'", 1);
      await hoverAt(90.75, null, { xy: d, dur: 0.6 });
      await page.mouse.down();
      await moveTo(f.x, f.y, M.DEBUG ? 0.05 : 0.25); anchor(91.0);
      await page.mouse.up();
      await at(92.9); anchor(92.9);
      await page.keyboard.press('Backspace');
      await taper(94.0, 94.3, '{{');
      await taper(97.0, 99.5, 'category_filter');
      await shot('variable_texte');
      log('SQL :', JSON.stringify(await sql()));
      await panneau().waitFor({ timeout: 10000 }); anchor(99.6);
      await shot('panneau');
      // le widget texte « Category Filter » : on y tape « kitten » (sans exécuter)
      const champ = page.getByPlaceholder('Category Filter').filter({ visible: true }).first();
      await hoverAt(108.8, champ, { dur: 1.4, ox: 0.6 });
      await clickAt(110.7, champ, { dur: 0.2, ox: 0.6 });
      await taper(111.6, 112.9, 'kitten'); await shot('kitten');
      await hoverAt(116.0, null, { xy: { x: 1000, y: 330 }, dur: 1.5 });
    },

    async filtreChamp() {
      const page = P();
      // Type de variable : Texte → Filtre de champ
      const type = panneau().getByRole('textbox', { name: 'Type de variable' }).filter({ visible: true }).first();
      await hoverAt(134.6, type, { dur: 1.2 });
      await clickAt(135.3, type, { dur: 0.3 }); await shot('types');
      await clickAt(136.2, page.getByRole('option', { name: 'Filtre de champ' }), { dur: 0.5 }); await shot('filtre_champ');
      const choisir = panneau().getByText(/^Sélectionner(…|\.\.\.)$/).filter({ visible: true }).first();
      await ouvrirChamp(138.6, choisir, 0.9); await shot('tables');
      await clickAt(140.9, page.getByText('Products', { exact: true }).filter({ visible: true }).last(), { dur: 0.7 }); await shot('champs');
      await hoverAt(141.6, page.getByText('Vendor', { exact: true }).filter({ visible: true }).last(), { dur: 0.4 });
      await clickAt(142.3, page.getByText('Category', { exact: true }).filter({ visible: true }).last(), { dur: 0.4 }); await shot('category');
      await hoverAt(143.2, panneau().getByText('category_filter', { exact: true }).first(), { dur: 0.7 });
      // widget devenu liste : Gizmo
      await clickAt(148.2, widget('Category Filter'), { dur: 1.2 }); await shot('liste_valeurs');
      await hoverAt(149.7, caseValeur('Doohickey'), { dur: 0.8 });
      await clickAt(150.7, caseValeur('Gizmo'), { dur: 0.4 });
      const ajouter = () => page.getByRole('button', { name: /^(Ajouter un filtre|Mettre à jour le filtre)$/ }).filter({ visible: true }).last();
      await clickAt(151.4, ajouter(), { dur: 0.4 });
      await lancer(152.5); await shot('gizmo');
      await hoverAt(153.5, null, { xy: { x: 900, y: 250 }, dur: 0.5 });
      await clickAt(156.8, widget('Gizmo'), { dur: 0.9 });
      await clickAt(157.9, caseValeur('Gadget'), { dur: 0.6 });
      await clickAt(159.5, ajouter(), { dur: 0.7 }); await shot('gizmo_gadget');
      await lancer(160.8);
      await hoverAt(161.8, null, { xy: { x: 900, y: 250 }, dur: 0.5 });
      const croix = widget('Category Filter').or(widget('Gizmo')).getByRole('button').or(widget('Gizmo').locator('.Icon-close')).filter({ visible: true }).last();
      await clickAt(164.4, croix, { dur: 0.9 }); await shot('vide');
      await lancer(166.4);
      await hoverAt(167.5, null, { xy: { x: 1310, y: 610 }, dur: 0.8 });
    },

    async erreur() {
      const page = P();
      const fin6 = await posTexte('}}', 1);
      await hoverAt(172.6, null, { xy: { x: fin6.x + 40, y: fin6.y }, dur: 1.5 });
      const ap = await posTexte('{{category_filter}}', 0);
      await hoverAt(178.2, null, { xy: { x: ap.x, y: ap.y }, dur: 1.0 });
      await clickAt(178.7, null, { xy: { x: ap.x - 1, y: ap.y }, dur: 0.2 });
      await taper(180.6, 182.8, 'category=');
      log('SQL :', JSON.stringify(await sql()));
      await lancer(186.4); await shot('erreur');
      await hoverAt(187.4, null, { xy: { x: 1000, y: 600 }, dur: 0.5 });
      // correction : sélection de « category= », suppression
      const d = await posTexte('category=', 0), f = await posTexte('category=', 1);
      await hoverAt(202.9, null, { xy: d, dur: 1.2 });
      await page.mouse.down(); await moveTo(f.x, f.y, M.DEBUG ? 0.05 : 0.35); anchor(203.3); await page.mouse.up();
      await at(214.3); anchor(214.3);
      await page.keyboard.press('Backspace');
      log('SQL :', JSON.stringify(await sql()));
      await lancer(214.9); await shot('corrige');
      await clickAt(216.5, widget('Category Filter'), { dur: 0.9 }); await shot('liste_vide');
      const fin = await posTexte('}}', 1);
      await hoverAt(222.2, null, { xy: { x: fin.x + 30, y: fin.y }, dur: 1.5 });
      await clickAt(223.0, null, { xy: { x: fin.x + 30, y: fin.y }, dur: 0.3 });
      if (await vis(pop())) { await page.keyboard.press('Escape'); }
      await ed().click({ position: { x: 5, y: 5 }, trial: true }).catch(() => {});
    },

    async filtreDate() {
      const page = P();
      await page.mouse.click((await posTexte('}}', 1)).x + 30, (await posTexte('}}', 1)).y);
      await page.keyboard.press('End');
      await taper(227.4, 228.0, ' and ');
      await taper(228.8, 229.0, '{{');
      await taper(229.3, 232.0, 'date_filter'); await shot('date_filter');
      log('SQL :', JSON.stringify(await sql()));
      anchor(232.2);
      const b = bloc('date_filter');
      await b.scrollIntoViewIfNeeded().catch(() => {});
      const type = b.getByRole('textbox', { name: 'Type de variable' }).first();
      await hoverAt(240.5, type, { dur: 1.8 });
      await clickAt(241.3, type, { dur: 0.3 });
      await clickAt(242.2, page.getByRole('option', { name: 'Filtre de champ' }), { dur: 0.5 });
      await ouvrirChamp(243.0, bloc('date_filter').getByText(/^Sélectionner(…|\.\.\.)$/).filter({ visible: true }).first(), 0.5);
      await clickAt(244.2, page.getByText('Products', { exact: true }).filter({ visible: true }).last(), { dur: 0.6 });
      await clickAt(245.8, page.getByText('Created At', { exact: true }).filter({ visible: true }).last(), { dur: 0.8 }); await shot('created_at');
      await hoverAt(246.5, bloc('date_filter').getByText('Champ à associer').first(), { dur: 0.6 });
      await clickAt(250.0, widget('Date Filter'), { dur: 1.4 }); await shot('widget_date');
      await clickAt(259.7, null, { xy: { x: 700, y: 330 }, dur: 0.6 });
      const tw = bloc('date_filter').getByText('Type de widget de filtre').locator('xpath=following::input[1]');
      // le champ est sous le bas du panneau : défilement doux avant le zoom 16 (QA : sinon hors champ jusqu'au clic)
      await at(262.0); anchor(262.0);
      await tw.evaluate(async (e, d) => {
        let sc = e.parentElement; while (sc && !(sc.scrollHeight > sc.clientHeight + 5 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
        if (!sc) return; const r = e.getBoundingClientRect(), rs = sc.getBoundingClientRect();
        const dy = (r.top + r.height / 2) - (rs.top + rs.height * 0.5); const y0 = sc.scrollTop, t0 = performance.now();
        sc.style.scrollBehavior = 'auto';
        await new Promise(f => { const k = n => { const p = Math.min(1, (n - t0) / d); sc.scrollTop = y0 + dy * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2); p < 1 ? requestAnimationFrame(k) : f(); }; requestAnimationFrame(k); });
      }, M.DEBUG ? 50 : 800);
      anchor(262.8);
      await hoverAt(267.5, tw, { dur: 1.5 });
      await hoverAt(269.5, bloc('date_filter').getByText('Libellé du widget de filtre').first(), { dur: 1.0 });
      await hoverAt(272.5, tw, { dur: 1.0 });
      await clickAt(274.5, tw, { dur: 0.6 }); await shot('types_widget');
      const tous = page.getByRole('option', { name: /^(Toutes les options|Filtre de date)$/ });
      await tous.scrollIntoViewIfNeeded().catch(() => {});
      await clickAt(276.9, tous, { dur: 1.0 }); await shot('toutes_options');
      await clickAt(278.4, widget('Date Filter'), { dur: 0.9 }); await shot('menu_date');
      await hoverAt(283.5, page.getByText(/^Plage de dates fixe/).filter({ visible: true }).first(), { dur: 0.6 });
      await hoverAt(283.75, page.getByText(/^Plage de dates relative/).filter({ visible: true }).first(), { dur: 0.2 });
      await clickAt(284.6, page.getByText(/^Plage de dates relative/).filter({ visible: true }).first(), { dur: 0.3 }); await shot('relatives');
      await clickAt(285.9, page.getByRole('tab', { name: 'Actuel' }), { dur: 0.6 });
      await clickAt(287.1, page.getByRole('button', { name: 'Année', exact: true }).or(page.getByText('Année', { exact: true })).filter({ visible: true }).first(), { dur: 0.6 }); await shot('cette_annee');
      await lancer(288.6);
      const dd = await posTexte('{{date_filter}}', 0.3);
      await hoverAt(290.0, null, { xy: { x: 1200, y: dd.y + 40 }, dur: 1.2 });
      await clickAt(296.5, null, { xy: dd, dur: 1.4 }); await shot('syntaxe');
    },

    async valeurDefaut() {
      const page = P();
      // coupe ~305,2 : « Cette année » → « 12 derniers mois » (action non filmée dans l'original)
      const [a, b] = grille(305.25);
      await at(a); anchor(a);
      // le widget rempli rouvre le panneau « Actuel » : on le vide d'abord (croix), puis on choisit le raccourci
      await widget('Cette année').locator('.Icon-close').first().click();
      await sleep(300);
      await widget('Date Filter').click();
      await page.getByText(/^12 derniers mois$/).filter({ visible: true }).first().click();
      await sleep(300);
      await executer().click();
      await page.getByText(/^Affichage de \d+ lignes$/).waitFor();
      await page.mouse.move(980, 530); await sleep(300);
      M.recaler(b); anchor(b); await shot('12_mois_q2');
      const croix = widget('Date Filter').locator('button, .Icon-close').filter({ visible: true }).last();
      await clickAt(313.9, croix, { dur: 0.6 }); await shot('date_vide');
      await lancer(315.0);
      await hoverAt(316.5, null, { xy: { x: 1080, y: 600 }, dur: 1.0 });
      const defaut = bloc('date_filter').getByText('Valeur par défaut du widget de filtre').locator('xpath=following::*[self::input or self::button][1]');
      await defaut.scrollIntoViewIfNeeded().catch(() => {});
      await hoverAt(337.5, defaut, { dur: 2.0 });
      await clickAt(339.0, defaut, { dur: 0.5 }); await shot('defaut_menu');
      await hoverAt(340.5, page.getByText(/^12 derniers mois$/).filter({ visible: true }).last(), { dur: 0.8 });
      await hoverAt(341.0, page.getByText(/^3 derniers mois$/).filter({ visible: true }).last(), { dur: 0.3 });
      await clickAt(341.5, page.getByText(/^3 derniers mois$/).filter({ visible: true }).last(), { dur: 0.2 }); await shot('defaut_3mois');
      await hoverAt(343.0, widget('Date Filter'), { dur: 1.2, ox: 0.15 });
      await lancer(345.8);
    },

    async enregistrer() {
      const page = P();
      await clickAt(347.9, page.getByRole('button', { name: 'Sauvegarder', exact: true }).first(), { dur: 1.2 }); await shot('modale');
      const nouvelle = page.getByRole('radio', { name: /nouvelle question/ });
      await clickAt(348.7, nouvelle, { dur: 0.5 });
      const nom = page.getByRole('dialog').getByLabel('Nom', { exact: false }).filter({ visible: true }).first();
      await clickAt(350.2, nom, { dur: 0.4 });
      await page.keyboard.press('Control+A');
      await taper(351.3, 354.5, 'Valeurs par défaut');
      // emplacement choisi explicitement (0.65 propose le dernier élément consulté)
      const ou = page.getByRole('dialog').getByRole('button', { name: /Où souhaitez-vous enregistrer/ });
      if (await vis(ou) && !(await ou.innerText()).includes('Nos analyses')) {
        await ou.click(); await page.getByText('Nos analyses', { exact: true }).filter({ visible: true }).last().click();
        await page.getByRole('button', { name: /^Sélectionner$/ }).filter({ visible: true }).last().click().catch(() => {});
      }
      await shot('nom');
      await clickAt(356.7, page.getByRole('dialog').getByRole('button', { name: /^(Enregistrer|Sauvegarder)$/ }).last(), { dur: 1.2 });
      // 0.65 : notification « Enregistré · Ajouter ceci à un tableau de bord » au lieu de la fenêtre « Saved! Add this to a
      // dashboard? » de l'original ; sa croix tient lieu de « Not now »
      const fermerToast = page.getByRole('status').filter({ hasText: 'Enregistré' }).getByRole('img', { name: 'close icon' });
      if (await fermerToast.waitFor({ timeout: 4000 }).then(() => true).catch(() => false)) {
        await clickAt(357.9, fermerToast, { dur: 0.6 });
        await fermerToast.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
      }
      await shot('enregistre');
      await cliquerLien(358.4, page.locator('a').filter({ hasText: /^Nos analyses$/ }).filter({ visible: true }).first(), 0.5);
      const ligne = page.getByRole('link', { name: 'Valeurs par défaut', exact: true }).or(page.getByText('Valeurs par défaut', { exact: true })).filter({ visible: true }).first();
      await ligne.waitFor({ timeout: 15000 }); anchor(358.9); await shot('collection');
      await cliquerLien(360.1, page.locator('a').filter({ hasText: /^Valeurs par défaut$/ }).filter({ visible: true }).first(), 0.9);
      await masquerRevision(); await sansMetabot();
      await page.getByText(/^Affichage de \d+ lignes$/).waitFor({ timeout: 20000 }); anchor(360.6);
      await hoverAt(361.2, widget('Date Filter'), { dur: 0.6, ox: 0.12 }); await shot('question_finale');
      await hoverAt(365.4, null, { xy: { x: 820, y: 300 }, dur: 0.5 });
      await at(413.5); anchor(413.5);
    },
  };
};
