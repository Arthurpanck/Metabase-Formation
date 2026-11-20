/**
 * « New in Metabase 59: Transforms » (055, 144,9 s) rejoué en français (Metabase 0.65.6.2, édition libre).
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s par le sous-agent Analyse).
 *
 * 0 → 29,6      : face cam + incrustations de l'original → anim/anim.html plein écran (titre, tables brutes, aperçu
 *                 d'événements, schéma du pipeline, « tout dans Metabase »).
 * 29,6 → 91,5   : Studio de données : nouvelle transformation SQL « Événements transformés », exécution, transformation
 *                 incrémentale, table produite, « Comptes - enrichis » qui s'appuie dessus, graphe de dépendances (Pro :
 *                 page de présentation), étiquette personnalisée, exécution planifiée « Jours ouvrés 9 h » (cron).
 * 91,5 → 97,13  : face cam → carte « En SQL… ou en Python ».
 * 97,13 → 99,25 : menu « Nouveau » (pas de script Python dans l'édition libre) ; 99,25 → 107,8 : illustration Python (Pro).
 * 107,8 → 125,77: carte « Pas besoin de tout coder » puis illustration d'une conversation avec Metabot (il faut lui
 *                 connecter un modèle d'IA ; absent de l'éditeur de transformation sans modèle).
 * 125,77 → 128,2: carte « Studio de données » ; 128,2 → 136,73 : menu des applications → Studio de données → outils.
 * 136,73 → 144,9: carte « Et bien plus encore… », écran de fin (sans « Subscribe »).
 */
const fs = require('fs');
const path = require('path');

const SQL_EVENEMENTS = `SELECT
  ae.id AS id,
  ae.account_id AS account_id,
  ae.event AS event,
  ae.timestamp AS timestamp,
  SPLIT_PART(ae.page_url, '/', 2) AS page_path,
  COALESCE(
    SPLIT_PART(ae.page_url, '/', 2),
    ae.button_label
  ) AS target,
  a.email AS acc_email
FROM
  {{analytic_events}} AS ae JOIN {{accounts}} AS a ON ae.account_id = a.id
WHERE
  a.legacy_plan = FALSE`;
/** SQL collé à 35,1 s (celui de l'original) ; après l'enregistrement, ses tables deviennent des variables de table
 *  (SQL_EVENEMENTS) : l'édition libre n'accepte l'incrémental en SQL natif qu'avec des variables de table */
const SQL_COLLE = SQL_EVENEMENTS.replace('{{analytic_events}}', 'analytic_events').replace('{{accounts}}', 'accounts');

module.exports = (M) => {
  const { at, anchor, shot, sleep, clickAt, hoverAt, box, moveTo, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const DIR = path.join(__dirname, 'anim');
  const B = M.cfg.base;
  const TYPES = { html: 'text/html; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', json: 'application/json' };
  // ancres posées sur la grille des images (30 i/s) : la coupe tient dans une image
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  async function coupe(t, url, pret) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    if (url) await P().goto(B + url);
    if (pret) await pret();
    anchor(b); M.recaler(b);
  }
  async function api(m, p, corps) {
    const r = await P().request.fetch(B + '/api' + p, { method: m, data: corps, headers: { 'Content-Type': 'application/json' } });
    if (!r.ok()) throw new Error(`${m} ${p} -> ${r.status()} ${(await r.text()).slice(0, 200)}`);
    const t = await r.text(); return t && /^[\[{]/.test(t) ? JSON.parse(t) : t;
  }
  // ---------------------------------------------------------------------------------------- animation (anim.html)
  let animInstallee = false;
  async function installerAnim() {
    if (animInstallee) return; animInstallee = true;
    const page = P();
    const textes = fs.readFileSync(path.join(DIR, 'textes_fr.json'), 'utf8');
    await page.route(B + '/anim-fr/**', r => {
      const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', ''));
      const f = path.join(DIR, rel);
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[rel.split('.').pop()] || 'application/octet-stream' });
    });
    await page.addInitScript(([t, dbg]) => { if (location.pathname.startsWith('/anim-fr/')) { window.TEXTES = JSON.parse(t); window.ANIM_DEBUG = dbg; } }, [textes, M.DEBUG]);
  }
  async function ouvrirAnim(etat = []) {
    await installerAnim();
    await P().goto(B + '/anim-fr/anim.html');
    await P().waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 15000 });
    for (const n of etat) await P().evaluate(x => window.etape(x), n);
    await sleep(500);
  }
  async function etape(t, nom) { await at(t); await P().evaluate(n => window.etape(n), nom); anchor(t); if (M.DEBUG) await shot('anim_' + nom); }
  const curseur = (on) => P().evaluate(v => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, on).catch(() => {});

  // ---------------------------------------------------------------------------------------- Metabase
  const nav = () => P().getByRole('navigation').first();
  const lienNav = (txt) => P().getByRole('link', { name: txt, exact: true }).filter({ visible: true }).first();
  const onglet = (txt) => P().getByRole('main').getByRole('navigation').getByRole('link', { name: txt, exact: true }).first();
  const bouton = (txt) => P().getByRole('button', { name: txt, exact: true }).filter({ visible: true }).last();
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const ligneTransfo = (nom) => P().getByRole('row').filter({ hasText: nom }).filter({ visible: true }).first();
  /** pas de bulle d'URL de Chrome sur les liens survolés : href retirés du tableau des transformations et de la navigation */
  const sansBulles = () => P().evaluate(() => {
    const f = () => document.querySelectorAll('a[href]').forEach(a => { if (!a.dataset.h) { a.dataset.h = a.getAttribute('href'); } });
    f();
  }).catch(() => {});
  async function attendre(loc, ms = 20000) { await loc.first().waitFor({ state: 'visible', timeout: ms }); }
  /** adresse technique du compte neuf (metabotNNN@example.com) remplacée à l'affichage par une adresse neutre (QA) */
  const adresseNeutre = () => P().evaluate(() => {
    const f = () => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (/metabot\d+@example\.com/.test(n.data)) n.data = n.data.replace(/metabot\d+@example\.com/g, 'admin@exemple.fr'); };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
  }).catch(() => {});

  return {
    // ====================================================================================== 0 → 29,6 : animation
    async intro() {
      const page = P();
      await installerAnim();
      await ouvrirAnim(['titre']);
      await curseur(false);
      M.recaler(0); anchor(0); if (M.DEBUG) await shot('anim_titre');
      await etape(9.833, 'brut');
      await etape(12.5, 'apercu');
      await etape(17.367, 'vide');
      await etape(17.7, 'dag');
      await etape(26.4, 'metabase');
    },
    // ====================================================================================== 29,6 → 91,5 : démo
    async studio() {
      const page = P();
      // coupe vers l'accueil, menu des applications déjà ouvert (l'original démarre zoomé sur ce menu)
      await coupe(29.6, '/', async () => {
        await attendre(page.getByText(/^Voici quelques explorations/), 30000);
        if (await page.getByRole('link', { name: 'Accueil' }).isVisible().catch(() => false)) await page.keyboard.press('[');
        await adresseNeutre();
        await curseur(true);
        await page.getByRole('banner').getByRole('button', { name: 'Paramètres', exact: true }).click();
        await attendre(page.getByRole('menuitem', { name: /Studio de données/ }));
        const b0 = await box(page.getByRole('menuitem', { name: /Studio de données/ }));
        await moveTo(b0.x + 60, b0.y - 70, 0.01);
        await sleep(400);
      });
      if (M.DEBUG) await shot('menu_applis');
      await clickAt(30.45, page.getByRole('menuitem', { name: /Studio de données/ }), { dur: 0.35 });
      await attendre(page.getByText('Transformation des données', { exact: true }));
      anchor(30.65);
      await clickAt(31.7, page.getByText('Transformation des données', { exact: true }).first(), { dur: 0.35 });
      await attendre(ligneTransfo("Entonnoir d'événements"));
      await sleep(200); anchor(32.0);
      await hoverAt(32.6, ligneTransfo('Pages vues'), { dur: 0.4, ox: 0.25 });
      // + Nouveau → Requête SQL
      await clickAt(33.4, page.getByRole('button', { name: 'Créer une transformation' }), { dur: 0.6 });
      await attendre(page.getByRole('menuitem', { name: /Requête SQL/ }));
      await clickAt(34.5, page.getByRole('menuitem', { name: /Requête SQL/ }), { dur: 0.45 });
      const ed = page.locator('.cm-content').filter({ visible: true }).first();
      await attendre(ed);
      await clickAt(34.85, ed, { dur: 0.25, ox: 0.3, oy: 0.1 });
      await at(35.1);
      await page.keyboard.press('Control+A');
      await page.keyboard.insertText(SQL_COLLE);
      anchor(35.1);
      await sleep(300); if (M.DEBUG) await shot('sql_colle');
      await clickAt(36.4, page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first(), { dur: 0.6 });
      // coupe 36,6 : fenêtre d'enregistrement déjà remplie (comme l'original)
      await coupe(36.6, null, async () => {
        await attendre(dlg());
        const d = dlg();
        const nom = d.getByLabel(/^Nom/).first();
        await nom.fill('Événements transformés');
        const table = d.getByLabel(/Nom de la table|Table/).first();
        await table.fill('events_transform');
        await sleep(300);
        if (M.DEBUG) await shot('modale');
      });
      await clickAt(37.05, dlg().getByRole('button', { name: 'Sauvegarder', exact: true }), { dur: 0.3 });
      // coupe 37,267 : transformation enregistrée ; variables de table typées par l'API (incrémental possible)
      await coupe(37.267, null, async () => {
        await page.waitForURL(/\/data-studio\/transforms\/\d+/, { timeout: 20000 });
        const id = +page.url().match(/transforms\/(\d+)/)[1];
        const t = await api('GET', `/transform/${id}`);
        const tags = {};
        for (const [n, tid] of [['analytic_events', ids.tables.analytic_events], ['accounts', ids.tables.accounts]])
          tags[n] = { id: 'v_' + n, name: n, 'display-name': n, type: 'table', 'table-id': tid };
        await api('PUT', `/transform/${id}`, { source: { type: 'query', query: { database: ids.db, type: 'native', native: { query: SQL_EVENEMENTS, 'template-tags': tags } } } });
        M.idEvenements = id;
        await page.reload();
        await attendre(onglet('Exécuter'));
        await sleep(400);
      });
      if (M.DEBUG) await shot('enregistree');
      // Exécuter → Exécuter maintenant
      await clickAt(38.35, onglet('Exécuter'), { dur: 0.6 });
      await attendre(page.getByRole('button', { name: /Exécuter maintenant/ }));
      await clickAt(39.6, page.getByRole('button', { name: /Exécuter maintenant/ }).first(), { dur: 0.7 });
      await clickAt(41.3, onglet('Paramètres'), { dur: 0.8 });
      const cible = page.getByRole('link', { name: 'events_transform' }).first();
      await attendre(page.getByText('Transformation incrémentale', { exact: true }));
      // l'interrupteur est en bas de page, sous la notification « … mis à jour » : défilement doux (≈ 200 px) avant le survol
      await at(41.6); anchor(41.6);
      for (let k = 0; k < 5; k++) { await page.mouse.wheel(0, 40); await sleep(M.DEBUG ? 10 : 40); }
      await sleep(250); anchor(41.95);
      await hoverAt(42.5, cible, { dur: 0.5 });
      const inter = page.getByText('Traiter uniquement les nouvelles données', { exact: true });
      await clickAt(44.3, null, { dur: 0.8, xy: await box(inter, 0.75, 0.5) });
      await sleep(400); if (M.DEBUG) await shot('incremental_on');
      await clickAt(45.4, null, { dur: 0.3, xy: await box(inter, 0.8, 0.5) });
      await sleep(400); if (M.DEBUG) await shot('incremental_off');
      await hoverAt(46.8, cible, { dur: 0.8 });
      // la table produite s'ouvre comme n'importe quelle table
      await clickAt(47.55, cible, { dur: 0.3 });
      await attendre(page.getByTestId('cell-data').nth(10), 30000);
      anchor(48.0);
      await hoverAt(48.6, page.getByTestId('cell-data').filter({ hasText: /^Page Viewed$/ }).nth(9), { dur: 0.6 });
      if (M.DEBUG) await shot('table');
      // retour au Studio de données → liste des transformations → « Comptes - enrichis »
      await coupe(51.3, '/data-studio/transforms', async () => {
        if (M.idEvenements) await api('PUT', `/transform/${M.idEvenements}`, { tag_ids: [ids.tags.daily] });
        await attendre(ligneTransfo('Comptes - enrichis')); await sleep(300);
      });
      await hoverAt(51.55, page.getByText('Transformation des données', { exact: true }).first(), { dur: 0.2 });
      await clickAt(52.6, ligneTransfo('Comptes - enrichis').getByText('Comptes - enrichis'), { dur: 0.8 });
      await attendre(page.locator('.cm-content').filter({ hasText: 'events_transform' }));
      anchor(53.0);
      const mot = await page.evaluate(() => {
        const cm = document.querySelector('.cm-content'); const w = document.createTreeWalker(cm, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) { const i = n.data.indexOf('events_transform'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 16); const b = r.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; } }
        return null;
      });
      await hoverAt(53.4, null, { xy: { x: mot.x + 40, y: mot.y + 46 }, dur: 0.4 });
      await at(54.25); await moveTo(mot.x, mot.y, M.DEBUG ? 0.05 : 0.35); anchor(54.6);
      await page.mouse.dblclick(mot.x, mot.y);
      await sleep(200); if (M.DEBUG) await shot('double_clic');
      // graphe de dépendances (Metabase Pro : page de présentation)
      await hoverAt(57.5, page.getByText('Graphe de dépendances', { exact: true }), { dur: 0.9 });
      await clickAt(59.0, page.getByText('Graphe de dépendances', { exact: true }), { dur: 0.2 });
      await attendre(page.getByText(/Voir comment tout se connecte/));
      anchor(59.4);
      await hoverAt(60.5, null, { xy: { x: 1300, y: 760 }, dur: 0.9 });
      if (M.DEBUG) await shot('graphe');
      // retour à « Comptes - enrichis » → Exécuter → étiquette personnalisée
      await coupe(66.4, `/data-studio/transforms/${ids.transforms['Comptes - enrichis']}`, async () => { await attendre(onglet('Exécuter')); await sleep(300); });
      await clickAt(67.2, onglet('Exécuter'), { dur: 0.6 });
      const champTags = page.getByPlaceholder('Ajouter des tags').filter({ visible: true }).first();
      await attendre(champTags);
      await clickAt(68.8, champTags, { dur: 1.0, ox: 0.2 });
      await attendre(page.getByRole('option', { name: 'quotidien' }));
      await hoverAt(70.5, page.getByRole('option', { name: 'quotidien' }), { dur: 0.8 });
      await at(71.75); anchor(71.75);
      await page.keyboard.type('jours_ouvres_9h', { delay: M.DEBUG ? 0 : 14 });
      anchor(72.0);
      const creer = page.getByRole('option', { name: /jours_ouvres_9h/ }).first();
      await attendre(creer);
      await clickAt(73.05, creer, { dur: 0.5 });
      await sleep(300); if (M.DEBUG) await shot('tag_cree');
      await hoverAt(73.6, page.getByRole('option', { name: 'quotidien' }).filter({ visible: true }).first(), { dur: 0.3 }).catch(() => {});
      // exécutions planifiées (« Jobs » de l'original) : onglet « Exécutions » de la page des transformations
      await clickAt(74.75, page.getByText('Transformation des données', { exact: true }).first(), { dur: 0.9 });
      const ongletJobs = page.getByRole('link', { name: 'Exécutions', exact: true }).filter({ has: page.getByRole('img', { name: 'clock icon' }) }).first();
      await attendre(ongletJobs);
      await clickAt(75.4, ongletJobs, { dur: 0.45 });
      await attendre(page.getByText('Job horaire', { exact: true }));
      await clickAt(76.3, page.getByRole('link', { name: 'add icon Nouveau' }), { dur: 0.6 });
      const titre = page.getByRole('textbox').filter({ visible: true }).first();
      await attendre(page.getByText('Planification', { exact: true }));
      await clickAt(77.3, page.getByRole('textbox', { name: 'Nom', exact: true }), { dur: 0.6, ox: 0.4 });
      await at(77.5); anchor(77.5);
      await page.keyboard.press('Control+A');
      await page.keyboard.type('Jours ouvrés 9 h', { delay: M.DEBUG ? 0 : 12 });
      anchor(77.75);
      const freq = page.locator('input[value="tous les jours"]').filter({ visible: true }).first();
      await clickAt(78.05, freq, { dur: 0.3 });
      await attendre(page.getByRole('option', { name: 'personnalisé' }));
      await clickAt(78.85, page.getByRole('option', { name: 'personnalisé' }), { dur: 0.45 });
      const cron = page.getByPlaceholder(/\*/).filter({ visible: true }).first();
      await attendre(cron);
      await hoverAt(79.2, cron, { dur: 0.3 });
      await at(79.7); anchor(79.7);
      await at(79.75); await cron.fill('0 9 ? * MON-FRI');
      anchor(80.1);
      if (M.DEBUG) await shot('cron');
      const tagsJob = page.getByPlaceholder('Ajouter des tags').filter({ visible: true }).first();
      await clickAt(80.6, tagsJob, { dur: 0.5, ox: 0.2 });
      await attendre(page.getByRole('option', { name: 'jours_ouvres_9h' }));
      await clickAt(82.1, page.getByRole('option', { name: 'jours_ouvres_9h' }), { dur: 0.7 });
      await hoverAt(82.7, null, { xy: { x: 1000, y: 470 }, dur: 0.5 });
      await page.keyboard.press('Escape');
      await clickAt(85.15, page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first(), { dur: 0.75 });
      const ordre = page.getByText(/exécutées dans cet ordre/);
      await attendre(ordre);
      await attendre(page.getByRole('row', { name: /Comptes - enrichis/ }));
      anchor(85.6);
      // la liste « Transformations » est sous le pli : défilement doux pour la montrer (l'original l'a en bas de fenêtre)
      await hoverAt(86.2, null, { xy: { x: 900, y: 600 }, dur: 0.5 });
      for (let k = 0; k < 8; k++) { await page.mouse.wheel(0, 40); await sleep(M.DEBUG ? 10 : 45); }
      await sleep(400); anchor(86.9);
      await hoverAt(87.6, page.getByRole('row', { name: /Événements transformés/ }), { dur: 0.7, ox: 0.3 });
      if (M.DEBUG) await shot('job_ordre');
    },
    // ====================================================================================== 91,5 → 128,2
    async python() {
      const page = P();
      await coupe(91.5, null, async () => { await ouvrirAnim(['sqlpython']); await curseur(false); });
      if (M.DEBUG) await shot('anim_sqlpython');
      await coupe(97.133, '/data-studio/transforms', async () => {
        await attendre(ligneTransfo('Événements transformés')); await curseur(true);
        const b0 = await box(page.getByRole('button', { name: 'Créer une transformation' }));
        await moveTo(b0.x - 60, b0.y + 50, 0.01); await sleep(300);
      });
      await clickAt(97.65, page.getByRole('button', { name: 'Créer une transformation' }), { dur: 0.4 });
      await attendre(page.getByRole('menuitem', { name: /Requête SQL/ }));
      await hoverAt(98.4, page.getByRole('menuitem', { name: /Requête SQL/ }), { dur: 0.5 });
      await hoverAt(99.0, page.getByRole('menuitem', { name: /Copie d'une question/ }), { dur: 0.45 });
      if (M.DEBUG) await shot('menu_nouveau');
      await coupe(99.25, null, async () => { await ouvrirAnim(['python']); await curseur(false); });
      await etape(100.4, 'python_code');
      await etape(103.85, 'python_fleche');
      await etape(104.8, 'python_table');
      await etape(107.8, 'aide');
      await etape(111.167, 'metabot');
      await etape(114.1, 'mb_ouvrir');
      await etape(116.3, 'mb_taper1');
      await etape(117.4, 'mb_envoyer1');
      await etape(117.9, 'mb_reponse1');
      await etape(121.4, 'mb_accepter1');
      await etape(122.5, 'mb_taper2');
      await etape(123.1, 'mb_envoyer2');
      await etape(123.3, 'mb_reponse2');
      await etape(125.55, 'mb_accepter2');
      await etape(125.767, 'studio');
    },
    // ====================================================================================== 128,2 → 136,73
    async outils() {
      const page = P();
      const grilleApps = () => page.getByRole('banner').getByRole('button', { name: 'Paramètres', exact: true });
      await coupe(128.2, '/', async () => {
        await attendre(page.getByText(/^Voici quelques explorations/), 30000);
        if (await page.getByRole('link', { name: 'Accueil' }).isVisible().catch(() => false)) await page.keyboard.press('[');
        await adresseNeutre();
        await curseur(true);
        const b0 = await box(grilleApps());
        await moveTo(b0.x - 150, b0.y + 120, 0.01); await sleep(300);
      });
      await clickAt(128.7, grilleApps(), { dur: 0.3 });
      await attendre(page.getByRole('menuitem', { name: /Studio de données/ }));
      await hoverAt(129.4, page.getByRole('menuitem', { name: /Appli principale/ }), { dur: 0.4 });
      await hoverAt(129.85, page.getByRole('menuitem', { name: /Studio de données/ }), { dur: 0.3 });
      await clickAt(130.75, page.getByRole('menuitem', { name: /Studio de données/ }), { dur: 0.3 });
      await attendre(page.getByText('Glossaire', { exact: true }));
      await attendre(page.getByText('Sample Database', { exact: true }), 30000).catch(() => {});
      await sleep(300);
      anchor(130.85);
      await hoverAt(132.1, page.getByText('Glossaire', { exact: true }), { dur: 0.8 });
      await clickAt(133.9, page.getByText('Graphe de dépendances', { exact: true }), { dur: 0.7 });
      await clickAt(135.1, page.getByText('Explorateur de schéma', { exact: true }), { dur: 0.6 });
      await hoverAt(136.0, page.getByText('Transformation des données', { exact: true }).first(), { dur: 0.6 });
      if (M.DEBUG) await shot('outils');
    },
    // ====================================================================================== 136,73 → 144,9
    async fin() {
      await coupe(136.733, null, async () => { await ouvrirAnim(['plus']); await curseur(false); });
      if (M.DEBUG) await shot('anim_plus');
      await etape(139.4, 'fin');
      await at(144.9); anchor(144.9);
    },
  };
};
