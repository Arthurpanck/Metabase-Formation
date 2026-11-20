/**
 * « New in Metabase 64: Transform indexes, lookback windows, and more » (059, 150,3 s) rejoué en français
 * (Metabase 0.65.6.2, édition libre, thème sombre). Instants = vidéo d'origine (storyboard.json, relevés à 10 i/s).
 *
 * 0 → 12,8      : face cam de l'original → carte titre FR (montage.cartes), l'accueil est déjà à l'écran dessous.
 * 12,8 → 61,7   : menu des applications → Studio de données → Transformation des données → « Mart » → Index →
 *                 « Créer un index » (nom collé, B-Tree, colonne customer) → En attente → Exécuter → Index : Réussi.
 * 61,7 → 98,7   : Transformations → « Staging » → Paramètres → transformation incrémentale (Commandée le, fenêtre de
 *                 lookback 3 jours, clé de fusion ID de commande) → Exécuter maintenant.
 * 98,7 → 123,6  : Transformations → « Mart » ; onglet Dépendances (Metabase Pro, absent de l'édition libre) → schéma
 *                 animé de la chaîne (montage.cartes) ; Exécuter → menu de « Exécuter maintenant » → en amont → Tout exécuter.
 * 123,6 → 135,9 : Paramètres du Studio de données → interrupteur « Transformations » (survolé, non cliqué).
 * 135,9 → 150,3 : face cam → carte FR, puis carte de fin (montage.cartes).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep, clickAt, hoverAt, box, moveTo, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const B = M.cfg.base;
  const MART = 'Mart : rapport des crimes contre la pizza', STAGING = 'Staging : commandes nettoyées';
  // ancres posées sur la grille des images (30 i/s) : la coupe tient dans une image
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  async function coupe(t, url, pret) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    if (url) { await P().goto(B + url); await masques(); }
    if (pret) await pret();
    anchor(b); M.recaler(b);
  }
  async function attendre(loc, ms = 20000) { await loc.first().waitFor({ state: 'visible', timeout: ms }); }

  /** fonctions de la 0.65 absentes de l'original (Metabot, IA) ; bulles d'URL de Chrome : href retirés (remis au clic) */
  const masques = () => P().evaluate(() => {
    if (window.__masques) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '')) b.style.visibility = 'hidden'; });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|^Document$/.test(e.textContent.trim())) e.style.display = 'none'; });
      document.querySelectorAll('a[href]').forEach(a => { a.dataset.h = a.getAttribute('href'); a.removeAttribute('href'); });
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
    // un clic sur un lien sans href : navigation par le routeur (history) vers son ancienne cible
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[data-h]');
      if (!a || e.defaultPrevented) return;
      e.preventDefault();
      window.history.pushState({}, '', a.dataset.h); window.dispatchEvent(new PopStateEvent('popstate'));
    }, true);
  }).catch(() => {});

  // liens sans href (masques) : plus de rôle « link », visés par leur texte dans leur conteneur
  const lienNav = (txt) => P().getByText(txt, { exact: true }).filter({ visible: true }).last();
  const onglet = (txt) => P().getByRole('main').getByRole('navigation').getByText(txt, { exact: true }).first();
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const ligneTransfo = (nom) => P().getByRole('row').filter({ hasText: nom }).filter({ visible: true }).first();
  const cellule = (nom) => ligneTransfo(nom).getByText(nom, { exact: true }).first();
  const filAriane = () => P().getByText('Transformations', { exact: true }).filter({ visible: true }).first();
  const executer = () => P().getByRole('button', { name: /Exécuter maintenant/ }).filter({ visible: true }).first();

  return {
    // ====================================================================================== 0 → 37,9 : index
    async index() {
      const page = P();
      await masques();
      await attendre(page.getByText(/^Voici quelques explorations/), 30000);
      const grilleApps = page.getByRole('banner').getByRole('button', { name: 'Paramètres', exact: true });
      const b0 = await box(grilleApps);
      await moveTo(b0.x - 260, b0.y + 380, 0.01); await sleep(300);
      M.recaler(0); anchor(0); if (M.DEBUG) await shot('accueil');
      // 14,7 : menu des applications → 16,0 : Studio de données
      await clickAt(14.7, grilleApps, { dur: 1.2 });
      const studio = page.getByRole('menuitem', { name: /Studio de données/ });
      await attendre(studio);
      await hoverAt(15.4, page.getByRole('menuitem').filter({ visible: true }).first(), { dur: 0.4 });
      await clickAt(16.0, studio, { dur: 0.45 });
      await attendre(page.getByText('Transformation des données', { exact: true }));
      await masques(); await sleep(300); anchor(16.5);
      if (M.DEBUG) await shot('studio');
      await clickAt(18.2, page.getByText('Transformation des données', { exact: true }).first(), { dur: 0.9 });
      await attendre(ligneTransfo(MART));
      await sleep(200); anchor(18.6);
      await hoverAt(20.9, cellule(MART), { dur: 1.2 });
      const bm = await box(cellule(MART));
      await clickAt(21.2, cellule(MART), { dur: 0.2 });
      await hoverAt(21.45, null, { xy: { x: bm.x, y: bm.y + 70 }, dur: 0.2 });   // pas d'infobulle du nom tronqué
      await attendre(onglet('Index'));
      await attendre(page.locator('.cm-content').filter({ hasText: 'SELECT' }), 20000);
      await sleep(300); anchor(21.5);
      await hoverAt(22.4, page.locator('.cm-content, [data-testid="native-query-editor"]').filter({ visible: true }).first(), { dur: 0.5, ox: 0.3, oy: 0.2 }).catch(() => {});
      await clickAt(22.8, onglet('Index'), { dur: 0.4 });
      await hoverAt(23.05, onglet('Index'), { dur: 0.2, dy: 55 });   // pas d'infobulle « Index »
      const creer = page.getByRole('button', { name: 'Créer un index', exact: true }).filter({ visible: true }).first();
      await attendre(creer); anchor(23.0);
      if (M.DEBUG) await shot('index_vide');
      await clickAt(24.3, creer, { dur: 0.6 });
      await attendre(dlg());
      const nom = dlg().getByRole('textbox', { name: /Donnez un nom/ });
      await attendre(nom); anchor(24.6);
      if (M.DEBUG) await shot('fenetre_index');
      // 27,4 : nom collé (Ctrl+V de l'original)
      await at(27.4);
      await nom.focus();
      await page.keyboard.insertText('idx_pizza_crimes_customer');
      anchor(27.45);
      // 30,2 : Type d'index → B-Tree
      const type = dlg().getByRole('textbox', { name: /Type d.index/ });
      await clickAt(30.2, type, { dur: 0.8, ox: 0.3 });
      const btree = page.getByRole('listbox', { name: /Type d.index/ }).getByRole('option', { name: /^B-Tree/ }).filter({ visible: true }).first();
      await attendre(btree);
      await hoverAt(31.9, btree, { dur: 0.6 });
      await clickAt(32.3, btree, { dur: 0.2 });
      // 33,4 : Colonnes → customer
      const cols = dlg().getByPlaceholder('Sélectionner des colonnes');
      await hoverAt(32.8, dlg().getByText(/Imposer l.unicité/), { dur: 0.4 });
      await clickAt(33.4, cols, { dur: 0.5, ox: 0.3 });
      const optClient = page.getByRole('option', { name: 'Client', exact: true }).filter({ visible: true }).first();
      await attendre(optClient);
      await hoverAt(35.3, optClient, { dur: 0.9 });
      await clickAt(35.7, optClient, { dur: 0.2 });
      await hoverAt(36.1, page.getByRole('option').filter({ visible: true }).nth(2), { dur: 0.3 }).catch(() => {});
      // 36,5 : clic sur le champ pour refermer la liste
      await clickAt(36.5, dlg().getByText('Colonnes', { exact: true }), { dur: 0.3 });
      if (M.DEBUG) await shot('fenetre_remplie');
      await clickAt(37.3, dlg().getByRole('button', { name: 'Créer un index', exact: true }), { dur: 0.4 });
      // coupe 37,933 : tableau des index (attente de l'original supprimée)
      await coupe(37.933, null, async () => {
        await attendre(page.getByText('idx_pizza_crimes_customer', { exact: true }));
        await sleep(300);
      });
      if (M.DEBUG) await shot('index_en_attente');
    },
    // ====================================================================================== 37,9 → 61,7 : exécution
    async execution() {
      const page = P();
      await hoverAt(40.2, page.getByText('En attente', { exact: true }).filter({ visible: true }).first(), { dur: 1.2 }).catch(() => {});
      await clickAt(42.6, onglet('Exécuter'), { dur: 0.9 });
      await attendre(executer()); anchor(42.9);
      await clickAt(44.1, executer(), { dur: 0.9, ox: 0.4 });
      await hoverAt(45.2, null, { xy: { x: 1150, y: 520 }, dur: 0.8 });
      await attendre(page.getByText(/Dernière exécution réussie/), 30000);
      anchor(47.5);
      if (M.DEBUG) await shot('execute');
      await clickAt(51.9, onglet('Index'), { dur: 1.0 });
      await hoverAt(52.15, onglet('Index'), { dur: 0.2, dy: 55 });
      await attendre(page.getByText('Réussi', { exact: true }), 20000).catch(() => log('statut Réussi absent'));
      anchor(52.2);
      await hoverAt(54.5, page.getByText('Réussi', { exact: true }).filter({ visible: true }).first(), { dur: 1.4 }).catch(() => {});
      if (M.DEBUG) await shot('index_reussi');
    },
    // ====================================================================================== 61,7 → 98,7 : incrémental
    async incremental() {
      const page = P();
      await clickAt(61.7, filAriane(), { dur: 1.0 });
      await attendre(ligneTransfo(STAGING)); anchor(62.0);
      await hoverAt(63.3, page.getByRole('main').getByText('Exécutions', { exact: true }).filter({ visible: true }).first(), { dur: 0.8 }).catch(() => {});
      await clickAt(64.3, cellule(STAGING), { dur: 0.8 });
      await attendre(onglet('Paramètres')); anchor(64.6);
      await hoverAt(65.2, null, { xy: { x: 640, y: 330 }, dur: 0.5 });
      await clickAt(66.3, onglet('Paramètres'), { dur: 0.7 });
      await hoverAt(66.55, onglet('Paramètres'), { dur: 0.2, dy: 55 });
      const inter = page.getByText('Traiter uniquement les nouvelles données', { exact: true });
      await attendre(inter); anchor(66.5);
      if (M.DEBUG) await shot('parametres');
      // la section « Transformation incrémentale » est en bas de la fenêtre, comme l'original (défilement doux)
      await hoverAt(68.5, page.getByText('Transformation incrémentale', { exact: true }), { dur: 1.2 });
      await clickAt(70.7, page.getByRole('switch').filter({ visible: true }).last().locator('xpath=..'), { dur: 1.0 });
      const champ = page.getByRole('textbox', { name: /Champ à vérifier/ }).filter({ visible: true }).first();
      await attendre(champ);
      anchor(71.0);
      await page.evaluate(() => {
        const el = [...document.querySelectorAll('*')].find(e => e.textContent.trim() === 'Transformation incrémentale' && e.children.length === 0);
        el && el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
      await sleep(900); anchor(72.0);
      if (M.DEBUG) await shot('incremental_on');
      await clickAt(73.9, champ, { dur: 1.2, ox: 0.4 });
      const ordered = page.getByRole('option', { name: 'Commandée le', exact: true }).filter({ visible: true }).first();
      await attendre(ordered);
      await hoverAt(75.4, ordered, { dur: 0.9 });
      await clickAt(75.7, ordered, { dur: 0.2 });
      const fenetre = page.getByRole('textbox', { name: 'Quantité de lookback' }).filter({ visible: true }).first();
      await attendre(fenetre, 10000).catch(() => log('fenêtre de lookback absente'));
      await hoverAt(77.0, null, { xy: { x: 760, y: 860 }, dur: 0.8 });
      if (M.DEBUG) await shot('champ_choisi');
      await hoverAt(80.0, fenetre, { dur: 1.5, ox: 0.4 });
      await clickAt(81.8, fenetre, { dur: 0.5, ox: 0.4 });
      await at(83.4); anchor(83.4);
      await page.keyboard.type('3', { delay: 20 });
      anchor(83.5);
      await hoverAt(84.6, page.getByRole('textbox', { name: 'Unité de lookback' }), { dur: 0.8 }).catch(() => {});
      const fusion = page.getByRole('textbox', { name: 'Clé de fusion' });
      await clickAt(86.15, fusion, { dur: 1.2, ox: 0.3 });
      const orderId = page.getByRole('option', { name: 'ID de commande', exact: true }).filter({ visible: true }).first();
      await attendre(orderId);
      await hoverAt(87.1, orderId, { dur: 0.6 });
      await clickAt(87.45, orderId, { dur: 0.2 });
      await hoverAt(88.6, null, { xy: { x: 1240, y: 780 }, dur: 0.8 });
      await page.keyboard.press('Escape').catch(() => {});
      if (M.DEBUG) await shot('incremental_regle');
      await clickAt(91.6, onglet('Exécuter'), { dur: 1.2 });
      await attendre(executer()); anchor(91.9);
      await clickAt(92.7, executer(), { dur: 0.6, ox: 0.4 });
      await hoverAt(93.6, null, { xy: { x: 1000, y: 520 }, dur: 0.6 });
      await attendre(page.getByText(/Dernière exécution réussie/), 30000);
      anchor(94.9);
      if (M.DEBUG) await shot('staging_execute');
    },
    // ====================================================================================== 98,7 → 135,9 : en amont
    async amont() {
      const page = P();
      await clickAt(99.15, filAriane(), { dur: 0.6 });
      await attendre(ligneTransfo(MART)); anchor(99.5);
      await hoverAt(101.2, cellule(MART), { dur: 1.0 });
      const bm = await box(cellule(MART));
      await clickAt(101.75, cellule(MART), { dur: 0.3 });
      await hoverAt(102.0, null, { xy: { x: bm.x, y: bm.y + 70 }, dur: 0.2 });
      await attendre(onglet('Index'));
      await attendre(page.locator('.cm-content').filter({ hasText: 'SELECT' }), 20000); anchor(102.3);
      // 103,9 → 110,3 : onglet Dépendances (Pro) → schéma animé de la chaîne, posé au montage par-dessus la fenêtre
      await hoverAt(103.6, onglet('Index'), { dur: 1.0, dx: 60 });
      await at(103.9); anchor(103.9);
      if (M.DEBUG) await shot('mart_avant_schema');
      await hoverAt(109.9, null, { xy: { x: 560, y: 260 }, dur: 0.5 });
      await clickAt(110.7, onglet('Exécuter'), { dur: 0.7 });
      await attendre(executer()); anchor(111.0);
      await hoverAt(111.6, page.getByPlaceholder('Ajouter des tags').filter({ visible: true }).first(), { dur: 0.6, ox: 0.3 }).catch(() => {});
      const caret = executer().locator('xpath=following-sibling::button[1]');
      await hoverAt(112.4, executer(), { dur: 0.6, ox: 0.5 });
      await clickAt(112.9, caret, { dur: 0.4 });
      const amont = page.getByRole('menuitem', { name: /en amont/ }).filter({ visible: true }).first();
      const aval = page.getByRole('menuitem', { name: /en aval/ }).filter({ visible: true }).first();
      await attendre(amont);
      if (M.DEBUG) await shot('menu_executer');
      await hoverAt(115.0, amont, { dur: 0.8, ox: 0.3 });
      await hoverAt(116.4, aval, { dur: 0.5, ox: 0.3 });
      await hoverAt(117.8, amont, { dur: 0.5, ox: 0.3 });
      await hoverAt(119.0, aval, { dur: 0.5, ox: 0.3 });
      await hoverAt(119.9, amont, { dur: 0.4, ox: 0.3 });
      await clickAt(120.8, amont, { dur: 0.3, ox: 0.3 });
      const tout = dlg().getByRole('button', { name: 'Tout exécuter', exact: true });
      await attendre(tout);
      if (M.DEBUG) await shot('confirmation');
      await hoverAt(122.0, dlg().getByText(STAGING).first(), { dur: 0.6 }).catch(() => {});
      await clickAt(123.1, tout, { dur: 0.6 });
      // coupe 123,567 : fin du zoom, page Exécuter non zoomée
      await coupe(123.567, null, async () => { await dlg().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {}); await sleep(300); });
      await hoverAt(124.4, null, { xy: { x: 900, y: 760 }, dur: 0.6 });
      if (M.DEBUG) await shot('tout_execute');
      // 130,3 : Paramètres du Studio de données
      await hoverAt(129.5, null, { xy: { x: 220, y: 820 }, dur: 1.2 });
      const reglages = page.locator('a[data-h$="/settings"], a[href$="/data-studio/settings"]').filter({ visible: true }).first();
      await clickAt(130.3, reglages, { dur: 0.5 });
      const titre = page.getByText('Transformations', { exact: true }).filter({ visible: true }).last();
      await attendre(page.getByText(/Lorsque cette option est activée/)); anchor(130.7);
      await hoverAt(132.0, titre, { dur: 1.0 });
      await hoverAt(133.2, page.getByText(/Lorsque cette option est activée/), { dur: 0.9 });
      await hoverAt(134.4, page.getByRole('switch').filter({ visible: true }).first().locator('xpath=..'), { dur: 0.9 });
      if (M.DEBUG) await shot('parametres_studio');
      await at(150.3); anchor(150.3);
    },
  };
};
