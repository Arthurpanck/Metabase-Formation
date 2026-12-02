/**
 * « Les transformations dans Metabase » : création originale (fusion des vidéos Avancé 14 et 15), mode clair.
 * Instants = storyboard.json (référence de tempo ; recalés sur la voix après sa génération).
 *
 * 0 → 19        : carte de titre + schéma (montage.cartes) ; l'accueil est dessous.
 * 19 → 58       : menu des applications → Studio de données → Transformation des données → Nouveau → Requête SQL ;
 *                 SQL collé avec {{orders}}, variable de type « Table » reliée à Orders, aperçu, enregistrement.
 * 58 → 94       : Exécuter maintenant → Paramètres → table produite ouverte → Résumer par Category.
 * 94 → 117      : « Ventes par jour » lit commandes_nettoyees → menu « en amont » → Tout exécuter (ordre).
 * 117 → 139     : tag « quotidien » → onglet Exécutions → Job quotidien, heure 6:00, ordre d'exécution.
 * 139 → 168     : « Commandes nettoyées » → Index → Créer un index (B-Tree, Created At) → En attente → Exécuter → Réussi.
 * 168 → 205     : Paramètres → incrémental (Created At, lookback 3 jours, clé de fusion ID) → Exécuter maintenant.
 * 205 → fin     : carte de résumé (montage.cartes).
 */
const fs = require('fs');
const path = require('path');

const SQL = `SELECT
  orders.id,
  orders.created_at,
  products.category,
  products.title AS product,
  orders.quantity,
  orders.total
FROM
  {{orders}}
  JOIN products ON orders.product_id = products.id`;

module.exports = (M) => {
  const { at, anchor, shot, sleep, clickAt, hoverAt, box, moveTo, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const B = M.cfg.base;
  // ancres posées sur la grille des images (30 i/s) : la coupe tient dans une image
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  async function coupe(t, url, pret) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    if (url) await P().goto(B + url);
    await masques();
    if (pret) await pret();
    anchor(b); M.recaler(b);
  }
  async function api(m, p, corps) {
    const r = await P().request.fetch(B + '/api' + p, { method: m, data: corps, headers: { 'Content-Type': 'application/json' } });
    if (!r.ok()) throw new Error(`${m} ${p} -> ${r.status()} ${(await r.text()).slice(0, 200)}`);
    const t = await r.text(); return t && /^[\[{]/.test(t) ? JSON.parse(t) : t;
  }
  async function attendre(loc, ms = 20000) { await loc.first().waitFor({ state: 'visible', timeout: ms }); }

  /** ce qui ne sert pas ici (fonctions payantes marquées d'une gemme, Metabot, outils sans rapport) est retiré de l'écran ;
   *  adresse technique du compte neuf remplacée par une adresse neutre */
  const MASQUES = () => {
    if (window.__masques) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('a').forEach(a => {
        if (a.querySelector('[aria-label="gem icon"]') || /^Data actions$/.test(a.textContent.trim())) a.style.display = 'none';
      });
      document.querySelectorAll('[role=region][aria-label="Outils"], section[aria-label="Outils"]').forEach(e => { e.style.display = 'none'; });
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '')) b.style.visibility = 'hidden'; });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/^(Monitor|Embedding hub|Exploration IA|Document)$/.test(e.textContent.trim())) e.style.display = 'none'; });
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (/camille\.durand\d+@example\.com/.test(n.data)) n.data = n.data.replace(/camille\.durand\d+@example\.com/g, 'camille.durand@exemple.fr');
    };
    const go = () => { f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  };
  let initInstalle = false;
  async function masques() {
    if (!initInstalle) { initInstalle = true; await P().addInitScript(MASQUES); }
    await P().evaluate(MASQUES).catch(() => {});
  }

  const onglet = (txt) => P().getByRole('main').getByRole('navigation').getByText(txt, { exact: true }).first();
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const ligneTransfo = (nom) => P().getByRole('row').filter({ hasText: nom }).filter({ visible: true }).first();
  const cellule = (nom) => ligneTransfo(nom).getByText(nom, { exact: true }).first();
  const executer = () => P().getByRole('button', { name: /Exécuter maintenant|Exécuté avec succès/ }).filter({ visible: true }).first();
  const lienStudio = () => P().getByRole('link', { name: 'Transformation des données', exact: true }).filter({ visible: true }).first();
  /** centre d'un mot dans l'éditeur SQL */
  const mot = (txt) => P().evaluate((txt) => {
    const cm = [...document.querySelectorAll('.cm-content')].find(e => e.offsetParent);
    for (const ligne of cm.querySelectorAll('.cm-line')) {
      const i = ligne.textContent.indexOf(txt); if (i < 0) continue;
      const w = document.createTreeWalker(ligne, NodeFilter.SHOW_TEXT); const r = document.createRange(); let pos = 0, debut = false;
      for (let n; (n = w.nextNode());) {
        const L = n.data.length;
        if (!debut && i < pos + L) { r.setStart(n, i - pos); debut = true; }
        if (debut && i + txt.length <= pos + L) { r.setEnd(n, i + txt.length - pos); break; }
        pos += L;
      }
      const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
    }
    return null;
  }, txt);
  /** défilement doux de la page du Studio (conteneur défilant) jusqu'à un texte */
  const defiler = (txt, bloc = 'start') => P().evaluate(([txt, bloc]) => {
    const el = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === txt && e.offsetParent);
    el && el.scrollIntoView({ block: bloc, behavior: 'smooth' });
  }, [txt, bloc]);

  return {
    // ====================================================================================== 0 → 58 : créer
    async creer() {
      const page = P();
      await masques();
      await attendre(page.getByText(/^Voici quelques explorations/), 30000);
      const grilleApps = page.getByRole('banner').getByRole('button', { name: 'Paramètres', exact: true });
      const b0 = await box(grilleApps);
      await moveTo(b0.x - 420, b0.y + 420, 0.01); await sleep(300);
      M.recaler(0); anchor(0); if (M.DEBUG) await shot('accueil');
      // 19,5 → 25 : menu des applications → Studio de données → Transformation des données
      await clickAt(21.4, grilleApps, { dur: 1.1 });
      const studio = page.getByRole('menuitem', { name: /Studio de données/ });
      await attendre(studio);
      await clickAt(22.9, studio, { dur: 0.6 });
      await attendre(lienStudio());
      await masques(); await sleep(300); anchor(23.3);
      await clickAt(24.6, lienStudio(), { dur: 0.8 });
      await attendre(ligneTransfo('Ventes par jour'));
      await sleep(200); anchor(25.0);
      if (M.DEBUG) await shot('liste');
      // 25,5 → 30 : Nouveau → Requête SQL
      await hoverAt(26.4, cellule('Ventes par jour'), { dur: 0.7 });
      const nouveau = page.getByRole('button', { name: 'Créer une transformation' });
      await clickAt(28.0, nouveau, { dur: 0.8 });
      const sql = page.getByRole('menuitem', { name: /Requête SQL/ });
      await attendre(sql);
      await clickAt(29.3, sql, { dur: 0.5 });
      const ed = page.locator('.cm-content').filter({ visible: true }).first();
      await attendre(ed); await sleep(300); anchor(29.7);
      if (M.DEBUG) await shot('editeur');
      // 30,5 → 37 : base de données, requête collée
      await hoverAt(31.2, page.getByText('Entrepôt de données', { exact: true }).filter({ visible: true }).first(), { dur: 0.6 });
      await clickAt(32.3, ed, { dur: 0.6, ox: 0.4, oy: 0.15 });
      await at(32.6);
      await page.keyboard.insertText(SQL);
      await page.keyboard.press('Escape');
      await sleep(600); anchor(32.8);
      if (M.DEBUG) await shot('sql_colle');
      const pJoin = await mot('JOIN products');
      await hoverAt(35.0, null, { xy: { x: pJoin.x + 60, y: pJoin.y + 12 }, dur: 0.9 });
      // 37,5 → 46 : {{orders}} = variable de type Table, reliée à Orders
      const pVar = await mot('{{orders}}');
      await hoverAt(38.6, null, { xy: { x: pVar.x, y: pVar.y + 10 }, dur: 0.8 });
      await clickAt(40.0, page.getByRole('img', { name: 'variable icon' }), { dur: 0.7 });
      const typ = page.locator('input[value="Texte"]').filter({ visible: true }).first();
      await attendre(typ);
      await clickAt(41.4, typ, { dur: 0.7, ox: 0.3 });
      const optTable = page.getByRole('option', { name: 'Table', exact: true });
      await attendre(optTable);
      await clickAt(42.3, optTable, { dur: 0.5 });
      const optOrders = page.getByText('Orders', { exact: true }).filter({ visible: true }).last();
      await attendre(optOrders);
      if (M.DEBUG) await shot('choix_table');
      await clickAt(43.8, optOrders, { dur: 0.7 });
      await sleep(300);
      if (M.DEBUG) await shot('variable_table');
      await clickAt(45.6, page.getByRole('img', { name: 'variable icon' }), { dur: 0.8 });
      // 46,5 → 51 : aperçu
      await clickAt(47.6, page.getByRole('button', { name: 'Obtenir une réponse' }).filter({ visible: true }).first(), { dur: 0.8 });
      await attendre(page.getByText('Awesome Concrete Shoes').first(), 20000);
      await sleep(200); anchor(48.2);
      await hoverAt(49.6, page.getByText('Widget', { exact: true }).filter({ visible: true }).first(), { dur: 0.9 });
      if (M.DEBUG) await shot('apercu');
      // 51,5 → 58 : enregistrer
      await clickAt(52.2, page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first(), { dur: 0.9 });
      await attendre(dlg());
      const nom = dlg().getByRole('textbox', { name: 'Nom', exact: true });
      await attendre(nom); anchor(52.5);
      await clickAt(53.4, nom, { dur: 0.5, ox: 0.3 });
      await at(53.6); anchor(53.6);
      await page.keyboard.press('Control+A');
      await page.keyboard.type('Commandes nettoyées', { delay: M.DEBUG ? 0 : 35 });
      const table = dlg().getByRole('textbox', { name: 'Nom de la table' });
      await clickAt(55.4, table, { dur: 0.6, ox: 0.3 });
      await at(55.6); anchor(55.6);
      await page.keyboard.press('Control+A');
      await page.keyboard.type('commandes_nettoyees', { delay: M.DEBUG ? 0 : 30 });
      anchor(56.3);
      if (M.DEBUG) await shot('dialogue');
      await clickAt(57.6, dlg().getByRole('button', { name: 'Sauvegarder', exact: true }), { dur: 0.7 });
      await page.waitForURL(/\/data-studio\/transforms\/\d+/, { timeout: 20000 });
      M.idCommandes = +page.url().match(/transforms\/(\d+)/)[1];
      await attendre(onglet('Exécuter'));
      await sleep(300); anchor(58.1);
      if (M.DEBUG) await shot('enregistree');
    },
    // ====================================================================================== 58 → 94 : exécuter, utiliser
    async executer() {
      const page = P();
      if (!M.idCommandes) M.idCommandes = (await api('GET', '/transform')).find(t => t.name === 'Commandes nettoyées').id;
      await hoverAt(59.6, page.locator('.cm-content').filter({ visible: true }).first(), { dur: 0.8, ox: 0.25, oy: 0.4 }).catch(() => {});
      await clickAt(61.0, onglet('Exécuter'), { dur: 0.9 });
      await attendre(executer()); anchor(61.3);
      await hoverAt(62.0, page.getByText(/n'a jamais été exécutée/).first(), { dur: 0.5 }).catch(() => {});
      await clickAt(63.2, executer(), { dur: 0.8, ox: 0.4 });
      await hoverAt(64.0, null, { xy: { x: 1150, y: 420 }, dur: 0.6 });
      await attendre(page.getByText(/Dernière exécution réussie/), 30000);
      anchor(65.2);
      if (M.DEBUG) await shot('execute');
      // table produite : nom d'affichage français (sinon « Commandes Nettoyees »)
      for (let k = 0; k < 40; k++) {
        const t = (await api('GET', `/database/${ids.db}/metadata`)).tables.find(x => x.name === 'commandes_nettoyees');
        if (t) { await api('PUT', `/table/${t.id}`, { display_name: 'Commandes nettoyées' }); break; }
        if (k === 0) await api('POST', `/database/${ids.db}/sync_schema`, {});
        await sleep(500);
      }
      await hoverAt(67.0, page.getByText(/Dernière exécution réussie/).first(), { dur: 0.8 });
      // 69 → 75 : Paramètres → cible
      await clickAt(70.4, onglet('Paramètres'), { dur: 0.9 });
      const cible = page.getByRole('link', { name: 'commandes_nettoyees' }).filter({ visible: true }).first();
      await attendre(cible); anchor(70.7);
      await hoverAt(72.6, cible, { dur: 1.0 });
      if (M.DEBUG) await shot('parametres');
      await clickAt(74.4, cible, { dur: 0.4 });
      await attendre(page.getByRole('button', { name: /Résumer/ }), 30000);
      await attendre(page.getByTestId('cell-data').nth(10), 30000);
      await masques(); await sleep(300); anchor(74.9);
      if (M.DEBUG) await shot('table');
      // 75,5 → 81 : une vraie table
      await hoverAt(77.6, page.getByTestId('header-cell').getByText('Category', { exact: true }), { dur: 1.0 });
      await hoverAt(79.6, page.getByTestId('cell-data').filter({ hasText: /^Gizmo$/ }).nth(2), { dur: 0.9 });
      // 81,5 → 93 : Résumer par Category
      await clickAt(83.2, page.getByRole('button', { name: /Résumer/ }).first(), { dur: 0.9 });
      const cat = page.getByTestId('sidebar-right').getByText('Category', { exact: true }).first();
      await attendre(cat).catch(async () => attendre(page.getByText('Regrouper par')));
      const catLoc = (await cat.isVisible().catch(() => false)) ? cat : page.getByText('Category', { exact: true }).filter({ visible: true }).last();
      await clickAt(85.4, catLoc, { dur: 0.9 });
      await attendre(page.locator('.echarts-for-react, [data-testid="query-visualization-root"] svg').filter({ visible: true }), 30000).catch(() => {});
      await sleep(600); anchor(86.2);
      if (M.DEBUG) await shot('resume');
      await clickAt(88.3, page.getByRole('button', { name: 'Terminé', exact: true }).filter({ visible: true }).first(), { dur: 0.9 });
      await sleep(400); anchor(88.8);
      await hoverAt(90.5, null, { xy: { x: 1250, y: 110 }, dur: 1.0 });   // hors des barres (pas d'infobulle)
      if (M.DEBUG) await shot('graphique');
    },
    // ====================================================================================== 94 → 117 : dépendances
    async dependances() {
      const page = P();
      await coupe(94.2, '/data-studio/transforms', async () => {
        // « Commandes nettoyées » porte aussi le tag « quotidien » (dit par la voix au moment du tag de « Ventes par jour »)
        await api('PUT', `/transform/${M.idCommandes}`, { tag_ids: [ids.tags.daily] });
        await attendre(ligneTransfo('Commandes nettoyées')); await sleep(300);
        const b = await box(cellule('Ventes par jour'));
        await moveTo(b.x + 260, b.y + 160, 0.01);
      });
      if (M.DEBUG) await shot('liste2');
      await hoverAt(95.0, cellule('Commandes nettoyées'), { dur: 0.6 });
      const bv = await box(cellule('Ventes par jour'));
      await clickAt(96.6, cellule('Ventes par jour'), { dur: 0.6 });
      await hoverAt(96.9, null, { xy: { x: bv.x + 40, y: bv.y + 90 }, dur: 0.25 });
      await attendre(page.locator('.cm-content').filter({ hasText: 'commandes_nettoyees' }), 20000);
      await sleep(300); anchor(97.2);
      const pm = await mot('commandes_nettoyees');
      await hoverAt(99.6, null, { xy: { x: pm.x, y: pm.y + 10 }, dur: 1.0 });
      if (M.DEBUG) await shot('ventes_sql');
      // 102,5 → 110 : Exécuter → menu
      await clickAt(104.0, onglet('Exécuter'), { dur: 0.9 });
      await attendre(executer()); anchor(104.3);
      const caret = page.getByRole('button', { name: /Plus d.options pour exécuter/ }).filter({ visible: true }).first();
      await hoverAt(105.6, executer(), { dur: 0.6 });
      await clickAt(106.6, caret, { dur: 0.4 });
      const amont = page.getByRole('menuitem', { name: /en amont/ }).filter({ visible: true }).first();
      await attendre(amont);
      if (M.DEBUG) await shot('menu_executer');
      await hoverAt(108.0, amont, { dur: 0.6, ox: 0.3 });
      await hoverAt(109.0, page.getByRole('menuitem', { name: /en aval/ }).filter({ visible: true }).first(), { dur: 0.4, ox: 0.3 });
      await clickAt(110.6, amont, { dur: 0.5, ox: 0.3 });
      const tout = dlg().getByRole('button', { name: 'Tout exécuter', exact: true });
      await attendre(tout); anchor(110.9);
      if (M.DEBUG) await shot('confirmation');
      await hoverAt(112.6, dlg().getByText('Commandes nettoyées').first(), { dur: 0.7 });
      await hoverAt(114.0, dlg().getByText('Ventes par jour').first(), { dur: 0.5 });
      await clickAt(116.0, tout, { dur: 0.8 });
      await dlg().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await sleep(200); anchor(116.4);
      if (M.DEBUG) await shot('tout_execute');
    },
    // ====================================================================================== 117 → 139 : tags, planification
    async planifier() {
      const page = P();
      const champTags = page.getByPlaceholder('Ajouter des tags').filter({ visible: true }).first();
      await clickAt(119.6, champTags, { dur: 1.0, ox: 0.25 });
      const quot = page.getByRole('option', { name: 'quotidien', exact: true }).filter({ visible: true }).first();
      await attendre(quot);
      if (M.DEBUG) await shot('tags');
      await clickAt(121.8, null, { dur: 0.7, xy: await box(quot, 0.15, 0.5) });   // l'option se redessine au survol
      await sleep(300);
      await hoverAt(122.6, null, { xy: { x: 1000, y: 560 }, dur: 0.5 });
      await page.keyboard.press('Escape').catch(() => {});
      if (M.DEBUG) await shot('tag_pose');
      // 124,5 → 131 : onglet Exécutions → Job quotidien
      const fil = page.getByRole('main').getByRole('link', { name: 'Transformation des données', exact: true }).filter({ visible: true }).first();
      await clickAt(125.4, fil.or(lienStudio()).first(), { dur: 0.9 });
      const ongletJobs = page.getByRole('link', { name: 'Exécutions', exact: true }).filter({ has: page.getByRole('img', { name: 'clock icon' }) }).first();
      await attendre(ongletJobs); anchor(125.7);
      await clickAt(126.9, ongletJobs, { dur: 0.7 });
      const jobQ = page.getByText('Job quotidien', { exact: true }).filter({ visible: true }).first();
      await attendre(jobQ); anchor(127.2);
      await clickAt(128.8, jobQ, { dur: 0.8 });
      const heure = page.getByRole('textbox', { name: 'Heure' }).filter({ visible: true }).first();
      await attendre(heure); await sleep(300); anchor(129.1);
      if (M.DEBUG) await shot('job');
      await hoverAt(130.4, page.locator('input[value="tous les jours"]').filter({ visible: true }).first(), { dur: 0.8 }).catch(() => {});
      // 131,5 → 139 : 6:00, puis l'ordre des transformations
      await clickAt(132.6, heure, { dur: 0.8 });
      const six = page.getByRole('option', { name: '6:00', exact: true }).filter({ visible: true }).first();
      await attendre(six);
      if (M.DEBUG) await shot('heures');
      await clickAt(134.0, six, { dur: 0.6 });
      await sleep(300);
      await hoverAt(135.0, null, { xy: { x: 1100, y: 620 }, dur: 0.6 });
      await at(135.4); anchor(135.4);
      await defiler('Transformations', 'center');
      await sleep(900); anchor(136.3);
      await hoverAt(137.6, page.getByRole('row', { name: /Commandes nettoyées/ }).filter({ visible: true }).first(), { dur: 0.8, ox: 0.2 }).catch(() => {});
      if (M.DEBUG) await shot('ordre');
    },
    // ====================================================================================== 139 → 168 : index
    async index() {
      const page = P();
      await coupe(139.4, `/data-studio/transforms/${M.idCommandes || ''}`, async () => {
        if (!M.idCommandes) throw new Error('idCommandes inconnu');
        await attendre(onglet('Index')); await sleep(300);
        const b = await box(onglet('Index'));
        await moveTo(b.x - 120, b.y + 260, 0.01);
      });
      await clickAt(142.0, onglet('Index'), { dur: 0.9 });
      await hoverAt(142.25, onglet('Index'), { dur: 0.2, dy: 70 });
      const creer = page.getByRole('button', { name: 'Créer un index', exact: true }).filter({ visible: true }).first();
      await attendre(creer); anchor(142.3);
      await clickAt(144.4, creer, { dur: 0.9 });
      const nom = dlg().getByRole('textbox', { name: /Donnez un nom/ });
      await attendre(nom); anchor(144.7);
      if (M.DEBUG) await shot('fenetre_index');
      await clickAt(145.6, nom, { dur: 0.5, ox: 0.3 });
      await at(146.6); anchor(146.6);
      await page.keyboard.type('idx_commandes_date', { delay: M.DEBUG ? 0 : 30 });
      anchor(147.2);
      await hoverAt(149.6, dlg().getByRole('textbox', { name: /Type d.index/ }), { dur: 0.9, ox: 0.3 });
      const cols = dlg().getByPlaceholder('Sélectionner des colonnes');
      await clickAt(151.6, cols, { dur: 0.8, ox: 0.3 });
      const optDate = page.getByRole('option', { name: 'Created At', exact: true }).filter({ visible: true }).first();
      await attendre(optDate);
      await clickAt(153.2, optDate, { dur: 0.6 });
      await clickAt(154.2, dlg().getByText('Colonnes', { exact: true }), { dur: 0.5 });
      if (M.DEBUG) await shot('index_rempli');
      await clickAt(155.5, dlg().getByRole('button', { name: 'Créer un index', exact: true }), { dur: 0.7 });
      const attente = page.getByText('En attente', { exact: true }).filter({ visible: true }).first();
      await attendre(attente); await sleep(200); anchor(155.9);
      await hoverAt(157.8, attente, { dur: 1.0 });
      if (M.DEBUG) await shot('en_attente');
      // 162 → 167 : exécuter, puis Réussi
      await clickAt(160.6, onglet('Exécuter'), { dur: 0.9 });
      await attendre(executer()); anchor(160.9);
      await clickAt(162.2, executer(), { dur: 0.7, ox: 0.4 });
      await hoverAt(162.9, null, { xy: { x: 1150, y: 420 }, dur: 0.5 });
      await page.getByRole('button', { name: /Exécution en cours|En cours/ }).waitFor({ state: 'hidden', timeout: 30000 }).catch(() => {});
      await attendre(page.getByText(/Dernière exécution réussie il y a quelques/), 30000);
      anchor(164.0);
      await clickAt(165.2, onglet('Index'), { dur: 0.8 });
      await hoverAt(165.45, onglet('Index'), { dur: 0.2, dy: 70 });
      const reussi = page.getByText('Réussi', { exact: true }).filter({ visible: true }).first();
      await attendre(reussi, 20000); anchor(165.6);
      await hoverAt(166.8, reussi, { dur: 0.9 });
      if (M.DEBUG) await shot('index_reussi');
    },
    // ====================================================================================== 168 → 205 : incrémental
    async incremental() {
      const page = P();
      // une notification « … mis à jour » par réglage : elles s'empilent sur les champs du bas
      await page.evaluate(() => { const st = document.createElement('style'); st.nonce = document.querySelector('[nonce]')?.nonce || '';
        st.textContent = '[aria-label="undo-list"]{visibility:hidden!important}'; document.head.appendChild(st); }).catch(() => {});
      await clickAt(170.0, onglet('Paramètres'), { dur: 1.0 });
      await hoverAt(170.25, onglet('Paramètres'), { dur: 0.2, dy: 70 });
      const titre = page.getByText('Transformation incrémentale', { exact: true }).filter({ visible: true }).first();
      await attendre(titre); anchor(170.3);
      await hoverAt(172.0, titre, { dur: 0.9 });
      const inter = page.getByRole('switch').filter({ visible: true }).last().locator('xpath=..');
      await clickAt(174.4, inter, { dur: 1.0 });
      const champ = page.getByRole('textbox', { name: /Champ à vérifier/ }).filter({ visible: true }).first();
      await attendre(champ); anchor(174.8);
      await at(175.0); anchor(175.0);
      await defiler('Transformation incrémentale', 'start');
      await sleep(900); anchor(175.9);
      if (M.DEBUG) await shot('incremental_on');
      // 176,5 → 182 : champ
      await clickAt(178.0, champ, { dur: 0.9, ox: 0.4 });
      const optDate = page.getByRole('option', { name: 'Created At', exact: true }).filter({ visible: true }).first();
      await attendre(optDate);
      if (M.DEBUG) await shot('champs');
      await clickAt(179.8, optDate, { dur: 0.7 });
      const quantite = page.getByRole('textbox', { name: 'Quantité de lookback' }).filter({ visible: true }).first();
      await attendre(quantite, 10000);
      await hoverAt(181.0, null, { xy: { x: 900, y: 860 }, dur: 0.6 });
      // 182,5 → 191 : fenêtre de lookback
      await hoverAt(184.6, page.getByText('Fenêtre de lookback', { exact: true }).filter({ visible: true }).first(), { dur: 1.0 });
      await clickAt(186.4, quantite, { dur: 0.8, ox: 0.4 });
      await at(187.2); anchor(187.2);
      await page.keyboard.type('3', { delay: 20 });
      anchor(187.3);
      await hoverAt(189.0, page.getByRole('textbox', { name: 'Unité de lookback' }).filter({ visible: true }).first(), { dur: 0.8 });
      if (M.DEBUG) await shot('lookback');
      // 191,5 → 199 : clé de fusion
      const fusion = page.getByRole('textbox', { name: 'Clé de fusion' }).filter({ visible: true }).first();
      await clickAt(193.8, fusion, { dur: 1.0, ox: 0.3 });
      const optId = page.getByRole('option', { name: 'ID', exact: true }).filter({ visible: true }).first();
      await attendre(optId);
      if (M.DEBUG) await shot('cles');
      await clickAt(195.8, optId, { dur: 0.7 });
      await sleep(300);
      await hoverAt(197.0, null, { xy: { x: 1240, y: 760 }, dur: 0.7 });
      await page.keyboard.press('Escape').catch(() => {});
      if (M.DEBUG) await shot('incremental_regle');
      // 199,5 → 204 : exécuter
      await clickAt(201.0, onglet('Exécuter'), { dur: 1.0 });
      await attendre(executer()); anchor(201.3);
      await clickAt(202.8, executer(), { dur: 0.7, ox: 0.4 });
      await hoverAt(203.6, null, { xy: { x: 1150, y: 420 }, dur: 0.6 });
      await attendre(page.getByText(/Dernière exécution réussie/), 30000).catch(() => {});
      anchor(204.6);
      if (M.DEBUG) await shot('incremental_execute');
      await at(M.cfg.montage.duree); anchor(M.cfg.montage.duree);
    },
  };
};
