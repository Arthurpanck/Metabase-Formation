/**
 * « New in Metabase 59: Library » (057, 105,17 s) rejoué en français (Metabase 0.65.6.3, édition libre, thème sombre).
 * Instants = vidéo d'origine (storyboard.json, clics relevés à 4 i/s).
 *
 * La Bibliothèque est une fonction Pro (jeton de l'édition libre : library: false). Le Studio de données, « Données
 * connectées », le panneau de la table (Détails, Champs, Segments, Mesures), l'appli principale, le menu « Nouveau » et le
 * sélecteur de données sont RÉELS. Les écrans propres à la Bibliothèque (page « Couche sémantique », fenêtre de
 * publication, onglet « Dépendances », section « Bibliothèque » de l'appli principale, Bibliothèque dans le sélecteur,
 * « Dépublier ») sont recomposés par illus.js à partir de vrais composants Metabase capturés sur d'autres pages
 * (modeles()), avec les libellés officiels de la traduction et un badge « Illustration · Metabase Pro ».
 *
 * 0 → 11,45     face cam de l'original -> carte de titre (montage.cartes) ; le navigateur est déjà sur l'accueil.
 * 11,45 → 16,1  accueil, menu des applications, Studio de données (« Données connectées »), « Couche sémantique ».
 * 16,1 → 38,3   Bibliothèque vide, survols, « Publier une table » : Sample Database > Products > Publier ; notification.
 * 38,3 → 54,4   Products : Détails, Champs (défilement), Segments, Mesures, Dépendances (13 questions, liste).
 * 54,4 → 72,4   appli principale : Bibliothèque > Données, « + Nouveau » > Question, liste courte, « Parcourir tout ».
 * 72,4 → 95,07  Studio, Couche sémantique, Products, « … » > Dépublier, fenêtre, Bibliothèque vide, notification,
 *               survols de « Synchronisation à distance » et de « Métriques ». 95,07 → fin : carte de fin (montage).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, recaler, sleep, clickAt, hoverAt, moveTo, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const BASE = M.cfg.base || 'http://localhost:3000';
  const K = 1677 / M.cfg.viewport.w;                               // px de l'original -> px CSS
  const css = (x, y) => ({ x: (x - 120) / K, y: (y - 153) / K });
  const URL_TABLE = `/data-studio/data/database/${ids.db}/schema/${ids.db}:${ids.schema}/table/${ids.tables.products}`;
  const QUESTIONS = [   // questions de la collection « Exemples » qui utilisent Products (liste de l'original, noms FR de 001)
    ['Commandes par catégorie de produit', 'line'], ['Total des commandes par catégorie de produit', 'pie'],
    ['Chiffre d\'affaires par catégorie de produit', 'bar'], ['Chiffre d\'affaires et commandes dans le temps', 'area'],
    ['Produits les plus vendus', 'list'],
  ];

  const ev = (f, a) => P().evaluate(f, a);
  const ill = (nom, ...a) => ev(([n, a]) => window.ILL[n](...a), [nom, a]).then(r => { if (r && r !== 'ok' && r !== 'deja') log('ILL', nom, r); return r; });
  const peint = async () => { await ev(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {}); await sleep(40); };
  const sel = (s) => P().locator(s).filter({ visible: true }).first();
  const boutonApps = () => P().getByRole('button', { name: 'Paramètres', exact: true }).filter({ visible: true }).last();
  const itemMenu = (n) => P().getByRole('menuitem', { name: n }).filter({ visible: true }).first();
  const lienStudio = (n) => P().locator('a, [role=link]').filter({ hasText: new RegExp('^' + n + '$') }).filter({ visible: true }).first();
  const dbg = async (n) => { if (M.DEBUG) await M.shot(n); };

  /** modèles : composants réels capturés dans un navigateur sans tête à part (même session), sans toucher la page filmée */
  async function modeles() {
    const { chromium } = require('playwright');
    const b = await chromium.launch();
    const ctx = await b.newContext({ viewport: { width: M.cfg.viewport.w, height: M.cfg.viewport.h }, locale: 'fr-FR', colorScheme: 'dark' });
    await ctx.addCookies(await P().context().cookies());
    const p = await ctx.newPage();
    const T = { icons: {}, styles: [] };
    T.links = [];
    const styles = async () => {
      for (const l of await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map(x => x.getAttribute('href')))) if (!T.links.includes(l)) T.links.push(l);
      for (const s of await p.evaluate(() => [...document.querySelectorAll('style')].map(x => x.textContent).filter(t => /__m__/.test(t)))) if (!T.styles.includes(s)) T.styles.push(s); };
    const svgDe = (loc) => loc.locator('svg').first().evaluate(s => s.outerHTML);
    log('modèles 1');
    // 1. Extraits SQL : contenu de la page (arborescence de la Bibliothèque), bouton « Nouveau », icônes de la barre latérale
    await p.goto(BASE + '/data-studio/snippets'); await p.getByRole('treegrid').waitFor(); await sleep(800);
    T.snipContenu = await p.evaluate(() => {
      let e = document.querySelector('[role=treegrid]');
      while (e.parentElement && e.parentElement.getBoundingClientRect().width < window.innerWidth - 2) e = e.parentElement;
      return e.outerHTML;
    });
    T.btnContour = await p.getByRole('button', { name: 'Nouveau' }).first().evaluate(e => e.outerHTML);
    T.icons.snippet = await svgDe(p.locator('a').filter({ hasText: /^Extraits SQL$/ }).first());
    T.icons.library = await svgDe(p.locator('a').filter({ hasText: /^Couche sémantique$/ }).first());
    T.icons.gem = await p.locator('a').filter({ hasText: /^Couche sémantique$/ }).first().locator('svg').last().evaluate(s => s.outerHTML);
    await styles();
    log('modèles 2');
    // 2. page Pro : bouton plein (« Passer à Pro »)
    await p.goto(BASE + '/data-studio/library'); await p.getByText('Passer à Pro').first().waitFor(); await sleep(500);
    T.btnPlein = await p.evaluate(() => { const e = [...document.querySelectorAll('a,button')].find(x => x.textContent.trim() === 'Passer à Pro'); return e ? e.outerHTML : null; });
    await styles();
    log('modèles 3');
    // 3. panneau de la table : icônes table, chevron, lien externe ; date de mise à jour
    await p.goto(BASE + URL_TABLE); await p.getByText('Détails de la table').waitFor(); await sleep(800);
    Object.assign(T.icons, await p.evaluate(() => {
      const main = document.querySelector('main');
      const feuille = (t, r = main) => [...r.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === t);
      const svgCellule = (t) => { const f = feuille(t); if (!f) return null; let c = f; while (c && !c.querySelector('svg')) c = c.parentElement; return [...c.querySelectorAll('svg')].map(x => x.outerHTML); };
      const plus = [...document.querySelectorAll('button')].find(x => /Plus d.actions/.test(x.getAttribute('aria-label') || ''));
      const ext = plus && plus.parentElement.querySelector('svg');
      const sd = svgCellule('Sample Database') || [];
      const chev = document.querySelector('main svg[class*=chevrondown], main svg[class*=chevron]');
      return { table: (svgCellule('Accounts') || [null])[0], chevron: chev ? chev.outerHTML : sd[0], database: sd[1], external: ext ? ext.outerHTML : null };
    }));
    T.date = await p.evaluate(() => { const e = [...document.querySelectorAll('*')].find(x => x.children.length === 0 && x.textContent.trim() === 'Dernière mise à jour le'); return e ? e.parentElement.parentElement.innerText.replace('Dernière mise à jour le', '').trim() : ''; });
    await styles();
    log('modèles 4');
    // 4. collection « Exemples » : icônes des questions (courbe, camembert, barres, aires, liste)
    await p.goto(BASE + '/collection/2'); await p.getByText('Produits les plus vendus').first().waitFor().catch(() => {}); await sleep(800);
    const icoQ = async (nom) => p.locator('tr').filter({ hasText: nom }).first().locator('svg').first().evaluate(s => s.outerHTML).catch(() => null);
    T.icons.line = await icoQ('Commandes par catégorie de produit');
    T.icons.pie = await icoQ('Total des commandes par catégorie de produit');
    T.icons.bar = await icoQ('Chiffre d\'affaires par catégorie de produit');
    T.icons.area = await icoQ('Chiffre d\'affaires et commandes dans le temps');
    T.icons.list = await icoQ('Produits les plus vendus');
    log('modèles 5');
    // 5. accueil : icônes Métriques, dossier ; coche du menu des applications
    await p.goto(BASE + '/'); await p.locator('nav').first().waitFor(); await sleep(1000);
    T.icons.metric = await svgDe(p.locator('nav li[aria-label="Parcourir les métriques"]'));
    T.icons.libdata = await p.evaluate(() => { const s = document.querySelector('nav svg.Icon-folder'); return s ? s.outerHTML : null; });
    await p.getByRole('button', { name: 'Paramètres', exact: true }).last().click(); await sleep(600);
    T.icons.check = await svgDe(p.getByRole('menuitem', { name: 'Appli principale' }));
    await p.keyboard.press('Escape');
    log('modèles 6');
    // 6. sélecteur de données : fenêtre à colonnes (Bases de données > Sample Database > tables), icône de recherche
    await p.goto(BASE + '/question/notebook'); await p.getByText('Parcourir tout').first().click(); await sleep(1000);
    await p.getByRole('dialog').getByText('Sample Database').first().click(); await sleep(1000);
    T.picker = await p.getByRole('dialog').evaluate(d => (d.closest('.mb-mantine-Modal-root') || d.parentElement.parentElement.parentElement).outerHTML);
    T.icons.search = await svgDe(p.getByRole('dialog').locator('.mb-mantine-TextInput-section').first());
    await styles();
    await b.close();
    // classes de style « en ligne » de Mantine (__m__-rNN) : numérotées par page -> renommées pour ne pas entrer en
    // collision avec celles de la page filmée
    const ren = (x) => x && x.replace(/__m__-/g, 'illm-');
    T.snipContenu = ren(T.snipContenu); T.picker = ren(T.picker); T.btnPlein = ren(T.btnPlein); T.btnContour = ren(T.btnContour);
    T.styles = T.styles.map(ren);
    if (!T.icons.pie) T.icons.pie = T.icons.bar;
    const manq = Object.entries(T.icons).filter(([, v]) => !v).map(([k]) => k); if (manq.length) log('icônes manquantes', manq.join(','));
    // copie pour le banc d'essai (tester_illus.js) ; non versionnée
    try { fs.writeFileSync(path.join(__dirname, '../../travail/new-in-metabase-59-library/modeles.json'), JSON.stringify(T)); } catch (e) { }
    return T;
  }

  async function installer() {
    const src = fs.readFileSync(path.join(__dirname, 'illus.js'), 'utf8');
    await ev(src);
    await ev((T) => window.ILL.init(T), TPL);
  }
  let TPL;

  return {
    // ------------------------------------------------------------------------------------------- mise en place
    preparation: async () => {
      TPL = await modeles();
      await P().goto(BASE + '/'); await P().locator('nav').first().waitFor(); await sleep(1500);
      await installer();
      await ill('auto', { nav: false, redirStudio: true, ongletDep: true, iconeCollection: true, biblio: 'vide' });
      // bulles d'URL de Chrome (liens survolés en bas de l'écran) : href retirés, navigation par le routeur
      await ev(() => {
        const f = () => document.querySelectorAll('a[href]').forEach(a => { if (a.closest('.ill')) { a.removeAttribute('href'); return; } a.dataset.h = a.getAttribute('href'); a.removeAttribute('href'); });
        f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
        document.addEventListener('click', e => {
          const a = e.target.closest && e.target.closest('a[data-h]');
          if (!a || e.defaultPrevented) return;
          e.preventDefault(); window.ILL.aller(a.dataset.h);
        }, true);
      });
      await P().mouse.move(css(730, 790).x, css(730, 790).y);
      await dbg('accueil');
      anchor(0); recaler(0);
    },

    // ------------------------------------------------------------------------------------------- accueil -> Studio
    studio: async () => {
      await clickAt(13.4, boutonApps(), { dur: 0.7 });
      await dbg('menu_apps');
      await clickAt(14.6, itemMenu('Studio de données'), { dur: 0.5 });
      await P().getByPlaceholder('Rechercher des tables').first().waitFor({ timeout: 15000 }).catch(() => log('Données connectées non détectées'));
      await P().getByText('Reviews', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 15000 }).catch(() => log('arbre non affiché'));
      await peint(); anchor(14.75);
      await dbg('donnees_connectees');
      await clickAt(16.1, lienStudio('Couche sémantique'), { dur: 0.6 });
      await P().locator('.ill-biblio').waitFor({ timeout: 15000 }); await peint(); anchor(16.25);
      await dbg('bibliotheque_vide');
      await moveTo(css(900, 1010).x, Math.min(css(900, 1010).y, M.cfg.viewport.h - 20), M.DEBUG ? 0.05 : 0.8);
    },

    // ------------------------------------------------------------------------------------------- publier Products
    publier: async () => {
      await hoverAt(22.0, sel('[data-ill=publier]'), { dur: 0.5 });
      await hoverAt(23.0, sel('[data-ill=metrique]'), { dur: 0.5 });
      await hoverAt(24.5, sel('[data-ill=extrait]'), { dur: 0.6 });
      await clickAt(26.9, sel('[data-ill=publier]'), { dur: 0.7 });
      await ill('modalPublier', 0); await peint(); anchor(27.0);
      await dbg('fenetre_publier');
      await clickAt(27.9, sel('.ill-modal-publier [data-ill=sample]'), { dur: 0.6 });
      await ill('modalPublier', 1); await peint(); anchor(28.0);
      await hoverAt(29.6, sel('.ill-modal-publier [data-ill="table-People"]'), { dur: 0.5 });
      await clickAt(30.15, sel('.ill-modal-publier [data-ill="table-Products"]'), { dur: 0.35 });
      await ill('modalPublier', 2); await peint(); anchor(30.25);
      await dbg('products_choisi');
      await hoverAt(32.0, sel('.ill-modal-publier [data-ill=annuler]'), { dur: 0.9, dy: 4 });
      await hoverAt(34.6, sel('.ill-modal-publier [data-ill=publier-ok]'), { dur: 0.9, dx: -30, dy: 26 });
      await clickAt(36.0, sel('.ill-modal-publier [data-ill=publier-ok]'), { dur: 0.6 });
      await ill('modalPublier', 'fermer');
      await ev(() => { window.ILL_AUTO.biblio = 'publiee'; window.ILL.bibliotheque(true); window.ILL.toast('Publié'); });
      await peint(); anchor(36.25);
      await dbg('publiee');
    },

    // ------------------------------------------------------------------------------------------- page de Products
    products: async () => {
      await clickAt(38.3, sel('[data-ill=ligne-products]'), { dur: 0.5, ox: 0.12 });
      await ev((u) => { window.ILL.toastOff(); window.ILL.quitter(u); }, URL_TABLE);
      await P().getByText('Détails de la table').first().waitFor({ state: 'attached', timeout: 15000 });
      await P().getByText('Reviews', { exact: true }).first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => log('arbre non affiché'));
      await ev(() => window.ILL.effacer(true));
      await P().locator('[data-ill=onglet-dep]').waitFor({ timeout: 10000 }).catch(() => log('onglet Dépendances absent'));
      await peint(); anchor(38.75);
      await dbg('products_details');
      await hoverAt(39.6, P().getByText('Le catalogue de tous les produits').first(), { dur: 0.6, ox: 0.3 });
      await clickAt(41.4, P().getByRole('tab', { name: 'Champs' }), { dur: 0.8 });
      await peint(); anchor(41.5);
      await hoverAt(41.75, P().getByText('Ean', { exact: true }).filter({ visible: true }).first(), { dur: 0.3 });
      await hoverAt(42.15, P().getByText('Category', { exact: true }).filter({ visible: true }).first(), { dur: 0.35 });
      // défilement de la liste des champs vers le bas, puis retour (molette de l'original)
      await at(42.3); anchor(42.3);
      await ev(() => { const d = [...document.querySelectorAll('[role=tabpanel] *, [role=tabpanel]')].find(e => e.offsetParent && e.scrollHeight > e.clientHeight + 30 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (d) { window.__defil = d; d.scrollTo({ top: d.scrollHeight, behavior: 'smooth' }); } });
      await at(43.0); anchor(43.0);
      await ev(() => { if (window.__defil) window.__defil.scrollTo({ top: 0, behavior: 'smooth' }); });
      await dbg('champs');
      await clickAt(43.65, P().getByRole('tab', { name: 'Segments' }), { dur: 0.35 });
      await peint(); anchor(43.75);
      await dbg('segments');
      await hoverAt(44.5, null, { xy: css(1290, 600), dur: 0.5 });
      await clickAt(45.15, P().getByRole('tab', { name: 'Mesures' }), { dur: 0.5 });
      await peint(); anchor(45.25);
      await dbg('mesures');
      await clickAt(46.9, sel('[data-ill=onglet-dep]'), { dur: 0.45 });
      await ill('dependances'); await peint(); anchor(47.25);
      await dbg('dependances');
      await hoverAt(48.0, null, { xy: await (async () => { const b = await sel('.ill-noeud').boundingBox(); return { x: b.x + b.width + 30, y: b.y + b.height + 20 }; })(), dur: 0.6 });
      await clickAt(50.35, sel('[data-ill=q13]'), { dur: 0.5 });
      await ill('questions', QUESTIONS); await peint(); anchor(50.5);
      await dbg('questions');
      await hoverAt(51.6, sel('[data-ill=question] >> nth=0'), { dur: 0.6, ox: 0.9 });
      await hoverAt(52.6, sel('[data-ill=question] >> nth=1'), { dur: 0.4, ox: 0.8 });
      await hoverAt(53.4, sel('[data-ill=question] >> nth=2'), { dur: 0.4, ox: 0.8 });
    },

    // ------------------------------------------------------------------------------------------- appli principale
    appli: async () => {
      await ill('auto', { nav: true });
      await clickAt(54.65, boutonApps(), { dur: 0.45 });
      await dbg('menu_apps_2');
      await clickAt(55.6, itemMenu('Appli principale'), { dur: 0.45 });
      await P().locator('.ill-nav').waitFor({ timeout: 15000 }); await peint(); anchor(55.75);
      await dbg('accueil_bibliotheque');
      await hoverAt(57.4, sel('[data-ill=nav-donnees]'), { dur: 0.9, ox: 0.35 });
      await clickAt(59.35, sel('[data-ill=nav-donnees]'), { dur: 0.4, ox: 0.3 });
      await ev((id) => { window.ILL.navSelection(true); window.ILL.aller('/collection/' + id); }, ids.collection_donnees);
      await P().getByRole('main').getByText('Products', { exact: true }).first().waitFor({ timeout: 15000 });
      await ev(() => window.ILL.navSelection(true));
      await peint(); anchor(59.5);
      await dbg('collection_donnees');
      await hoverAt(60.5, P().getByRole('main').getByText('Products', { exact: true }).first(), { dur: 0.6 });
      await hoverAt(62.8, null, { xy: (await (async () => { const b = await P().getByRole('main').getByText('Products', { exact: true }).first().boundingBox(); return { x: b.x + 260, y: b.y + 8 }; })()), dur: 1.2 });
      await ill('auto', { mini: true, parcourir: true });
      await clickAt(64.35, P().getByRole('button', { name: /Nouveau/ }).filter({ visible: true }).first(), { dur: 0.5 });
      await dbg('menu_nouveau');
      await clickAt(65.35, itemMenu('Question'), { dur: 0.45 });
      await P().locator('.ill-mini').waitFor({ timeout: 15000 }).catch(() => log('liste courte non illustrée'));
      await peint(); anchor(65.5);
      await dbg('liste_courte');
      await hoverAt(67.2, sel('[data-ill=mini-products]'), { dur: 0.8, ox: 0.3 });
      await hoverAt(68.6, P().getByText('Parcourir tout').filter({ visible: true }).first(), { dur: 0.5, ox: 0.3 });
      await clickAt(69.85, P().getByText('Parcourir tout').filter({ visible: true }).first(), { dur: 0.4, ox: 0.3 });
      await P().locator('[role=dialog] .ill').first().waitFor({ timeout: 15000 }).catch(() => log('fenêtre Parcourir tout non illustrée'));
      await peint(); anchor(70.0);
      await dbg('parcourir_tout');
      await hoverAt(70.6, null, { xy: await (async () => { const b = await P().locator('[data-testid=item-picker-level-1]').filter({ visible: true }).first().boundingBox(); return { x: b.x + b.width * 0.5, y: b.y + b.height * 0.55 }; })(), dur: 0.4 });
      await clickAt(71.6, P().getByRole('dialog').getByRole('button', { name: /Fermer|Close/ }).first(), { dur: 0.6 });
      await ill('auto', { mini: false, parcourir: false });
      await peint(); anchor(71.7);
    },

    // ------------------------------------------------------------------------------------------- dépublier
    depublier: async () => {
      await clickAt(72.6, boutonApps(), { dur: 0.5 });
      await clickAt(73.6, itemMenu('Studio de données'), { dur: 0.45 });
      await P().getByPlaceholder('Rechercher des tables').first().waitFor({ timeout: 15000 }).catch(() => log('Données connectées non détectées'));
      await P().getByText('Reviews', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 15000 }).catch(() => log('arbre non affiché'));
      await peint(); anchor(73.75);
      await dbg('donnees_connectees_2');
      await hoverAt(74.6, null, { xy: css(1500, 450), dur: 0.5 });
      await clickAt(75.85, lienStudio('Couche sémantique'), { dur: 0.6 });
      await P().locator('.ill-biblio').waitFor({ timeout: 15000 }); await peint(); anchor(76.0);
      await clickAt(76.85, sel('[data-ill=ligne-products]'), { dur: 0.5, ox: 0.12 });
      await ev((u) => window.ILL.quitter(u), URL_TABLE);
      await P().getByText('Détails de la table').first().waitFor({ state: 'attached', timeout: 15000 });
      await P().getByText('Reviews', { exact: true }).first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => log('arbre non affiché'));
      await ev(() => window.ILL.effacer(true));
      await peint(); anchor(77.0);
      await dbg('products_2');
      await hoverAt(77.6, P().getByText('Le catalogue de tous les produits').first(), { dur: 0.5, ox: 0.15 });
      await clickAt(82.15, P().getByRole('button', { name: /Plus d.actions/ }).first(), { dur: 0.7 });
      await ill('menuDepublier'); await peint(); anchor(82.3);
      await dbg('menu_actions');
      await clickAt(83.65, sel('[data-ill=depublier]'), { dur: 0.45 });
      await P().keyboard.press('Escape').catch(() => {});
      await ill('modalDepublier', 0); await peint(); anchor(84.0);
      await dbg('fenetre_depublier');
      await clickAt(85.15, sel('[data-ill=depublier-ok]'), { dur: 0.7 });
      await ill('modalDepublier', 'envoi'); anchor(85.25);
      await sleep(M.DEBUG ? 0 : 200);
      await ev(() => { window.ILL.modalDepublier('fermer'); window.ILL.effacer(); window.ILL_AUTO.biblio = 'vide'; window.ILL.aller('/data-studio/library'); });
      await P().locator('.ill-biblio').waitFor({ timeout: 15000 }); await peint(); anchor(85.5);
      await at(86.3); await ill('toast', 'Dépublié'); anchor(86.3);
      await dbg('depubliee');
      await hoverAt(87.0, null, { xy: css(960, 905), dur: 0.6 });
      await at(89.5); await ill('toastOff');
      await hoverAt(90.2, lienStudio('Synchronisation à distance'), { dur: 0.6, ox: 0.4 });
      await hoverAt(91.4, sel('[data-ill="ligne-Métriques"]'), { dur: 0.8, ox: 0.25 });
      await hoverAt(92.6, sel('[data-ill=metrique]'), { dur: 0.6 });
      await at(95.1); anchor(95.1);
      await dbg('fin');
    },
  };
};
