/**
 * « Trouver ses données dans Metabase » — VERSION 2 (playlist Débutant, édition COMMUNAUTAIRE, ≈ 4 min 40).
 * Nouvelle prise complète dans Metabase 0.65.8 OSS en français : aucune fonction Pro / Enterprise à l'écran (pas de
 * collection « Analyses d'utilisation », pas de modèles vérifiés, pas de collection officielle).
 *
 * LIGNE DE TEMPS = celle de la vidéo finale (création : pas l'original). Les instants viennent de script_fr.json :
 *   T(n)          début de la réplique n (voix Clémence reprise de la version livrée, v2/repliques.py)
 *   W(n, 'mot', k) instant du k-ième mot « mot » de la réplique n (Whisper medium, mots horodatés)
 * Gestes lisibles (règle 7 de la consigne) : trajets ≥ 0,7 s, pause 0,4 s avant chaque clic, chaque geste dit par la voix.
 * Le v1 (instants de l'original, 3 parties scenes_a/b/c.js) est dans l'historique git.
 */
const S = require('./script_fr.json');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log, moveTo, vis, box } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const DEBUG = M.DEBUG;

  // ---------------------------------------------------------------- temps
  const R = S.repliques;
  const T = (n) => R[n - 1].t;
  const FIN = (n) => R[n - 1].fin;
  const norm = (s) => s.toLowerCase().replace(/^['’-]+/, '').replace(/[«»"“”,.!?…:;()]/g, '').trim();
  /** instant du k-ième mot (exact, normalisé ; « préfixe* » pour un début de mot) de la réplique n */
  const W = (n, mot, k = 0) => {
    const m = norm(mot), pre = m.endsWith('*'), c = pre ? m.slice(0, -1) : m;
    const l = R[n - 1].mots.filter(([, w]) => (pre ? norm(w).startsWith(c) : norm(w) === c));
    if (!l[k]) throw new Error(`mot « ${mot} » (${k}) absent de la réplique ${n} : ${R[n - 1].mots.map((x) => x[1]).join(' ')}`);
    return +(T(n) + l[k][0]).toFixed(2);
  };

  // ---------------------------------------------------------------- gestes calmes (règle 7)
  /** arrive sur la cible à t (trajet ≥ 0,7 s), attend 0,4 s, clique */
  const clic = (t, loc, o = {}) => clickAt(t, loc, { ...o, dur: Math.max(0.7, o.dur ?? 0.9), pause: o.pause ?? 400 });
  const survol = (t, loc, o = {}) => hoverAt(t, loc, { ...o, dur: Math.max(0.7, o.dur ?? 0.9) });
  /** frappe répartie entre t0 et t1 (insertText : pas d'Échap, la palette reste ouverte) */
  const frappe = async (t0, t1, texte) => {
    const page = P();
    await at(t0); anchor(t0);
    const n = texte.length;
    for (let i = 0; i < n; i++) {
      await at(t0 + (i / Math.max(1, n - 1)) * (t1 - t0));
      await page.keyboard.insertText(texte[i]);
    }
    anchor(t1);
  };
  const touche = async (t, k) => { await at(t); anchor(t); await P().keyboard.press(k); };
  /** molette : dy px répartis entre t0 et t1, sous le curseur */
  const molette = async (t0, t1, dy, n) => {
    const page = P();
    n = n || Math.max(4, Math.round((t1 - t0) / 0.08));
    await at(t0); anchor(t0);
    for (let i = 0; i < n; i++) {
      await at(t0 + (i / n) * (t1 - t0));
      await page.mouse.wheel(0, dy / n);
      if (DEBUG) await sleep(20);
    }
    await at(t1); await sleep(DEBUG ? 300 : 60); anchor(t1);
  };
  /** défilement de la zone qui contient loc : { haut, reste } */
  const defil = (loc) => loc.evaluate((e) => {
    let n = e.parentElement;
    while (n && !(n.scrollHeight > n.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(n).overflowY))) n = n.parentElement;
    n = n || document.scrollingElement;
    return { haut: n.scrollTop, reste: n.scrollHeight - n.clientHeight - n.scrollTop };
  });

  // ---------------------------------------------------------------- sélecteurs
  const main = () => P().getByRole('main');
  const opt = (nom) => P().getByRole('option', { name: nom, exact: true }).first();
  const optRe = (re) => P().getByRole('option', { name: re }).first();
  const filtre = (nom) => main().getByRole('group').filter({ hasText: nom }).first();
  const navItem = (nom) => P().getByRole('listitem', { name: nom }).getByRole('link').first();
  const arbre = () => P().getByRole('tree', { name: 'collection-tree' });
  const lienArbre = (re) => arbre().getByRole('link', { name: re }).first();
  const burger = () => P().getByRole('button', { name: 'Afficher/masquer la barre latérale' });
  const barre = () => P().getByRole('complementary');
  const tableModeles = () => P().getByRole('table', { name: 'Table des modèles' });
  const lienNav = (re) => main().getByRole('link', { name: re }).first();
  const modifier = () => P().getByRole('button', { name: /Modifier$/ }).first();
  const sauvegarder = () => P().getByRole('button', { name: 'Sauvegarder', exact: true }).first();
  const ligne = (nom) => P().getByRole('row').filter({ hasText: nom }).first();
  const carteEpinglee = (nom) => P().getByTestId('pinned-items').getByRole('link').filter({ hasText: nom }).first();
  const menuItem = (nom) => P().getByRole('menuitem').filter({ has: P().getByText(nom, { exact: true }) }).first();
  const PLV = 'Produits les plus vendus';
  const champPalette = () => P().getByRole('combobox', { name: /Rechercher n.importe quoi/ }).or(P().getByPlaceholder(/Rechercher n.importe quoi/)).first();

  /** palette ouverte à t : anchors t (touche) et t+0,06 (liste affichée) -> l'état vide de la 1re image disparaît au montage */
  const ouvrirPalette = async (t, attendre) => {
    const page = P();
    await at(t); anchor(t);
    await page.keyboard.press('Control+k');
    await champPalette().waitFor({ timeout: 15000 });
    if (attendre) await attendre.waitFor({ timeout: 15000 }).catch(() => log('palette : élément attendu absent'));
    await sleep(150); anchor(t + 0.06);
  };

  // ---------------------------------------------------------------- mise en place invisible (avant anchor(0))
  const RECENTS = [['table', 5], ['table', 8], ['card', 37], ['dataset', 32], ['card', 17]];   // du plus ancien au plus récent
  const urlAdhoc = (table) => '/question#' + Buffer.from(JSON.stringify({
    dataset_query: { database: 1, type: 'query', query: { 'source-table': table } }, display: 'table', visualization_settings: {},
  })).toString('base64');
  const urlRecent = ([type, id]) => (type === 'table' ? urlAdhoc(id) : type === 'dataset' ? `/model/${id}` : `/question/${id}`);
  const preparer = async () => {
    const page = P();
    page.on('dialog', (d) => d.accept().catch(() => {}));
    // la liste « Créateur » montre tous les comptes actifs : anciens comptes de prise désactivés (reste l'admin + Abed K.)
    try {
      const moi = await (await page.request.get(`${BASE}/api/user/current`)).json();
      const r = await (await page.request.get(`${BASE}/api/user?limit=500`)).json();
      for (const u of (r.data || r)) {
        if (u.id !== moi.id && /^metabot\d+@example\.com$/.test(u.email || '')) await page.request.delete(`${BASE}/api/user/${u.id}`);
      }
      await page.request.put(`${BASE}/api/user/${moi.id}/modal/qbnewb`).catch(() => {});
    } catch (e) { log('désactivation des anciens comptes impossible :', e.message); }
    // « Récents » de la palette = consultations réelles : on visite, du plus ancien au plus récent
    for (const r of RECENTS) {
      await page.goto(BASE + urlRecent(r));
      await page.getByTestId('query-visualization-root').first().waitFor({ timeout: 30000 }).catch(() => log('visite sans rendu :', r));
      await page.waitForLoadState('networkidle').catch(() => {});
      await sleep(800);
    }
    const attendus = [...RECENTS].reverse().map(([m, i]) => `${m}:${i}`).join(' ');
    const t0 = Date.now(); let vus = '';
    while (Date.now() - t0 < 60000) {   // cache des récents (~20 s)
      try {
        const v = await (await page.request.get(`${BASE}/api/activity/recents?context=views`)).json();
        vus = (v.recents || []).slice(0, RECENTS.length).map((x) => `${x.model}:${x.id}`).join(' ');
        if (vus === attendus) break;
      } catch (e) { /* nouvel essai */ }
      await sleep(1000);
    }
    log(vus === attendus ? 'récents prêts' : `ATTENTION récents : ${vus} (attendu ${attendus})`);
    await page.goto(BASE + '/');
    await page.getByText(/Abed/).first().waitFor({ timeout: 20000 }).catch(() => {});
    await page.waitForLoadState('networkidle').catch(() => {});
    await sleep(1500);
  };

  return {
    // 1-8 : accueil, palette de commandes (Ctrl+K), récents, actions, recherche « sample database »
    async palette() {
      const page = P();
      await preparer();
      await moveTo(1180, 640, 0.05);
      M.recaler(0); anchor(0);
      await shot('accueil');
      // 2 « la palette de commandes » : le curseur s'approche du champ de recherche du haut
      await survol(W(2, 'palette'), page.getByRole('button', { name: 'Search', exact: true }).first(), { dur: 1.2, ox: 0.4 });
      // 3 « Ctrl+K »
      await ouvrirPalette(W(3, 'control'), opt('Feedback'));
      await hoverAt(W(3, 'mac') , null, { xy: { x: 1180, y: 420 }, dur: 0.9 });   // hors de la palette, à droite
      await shot('palette');
      // 4 « ses Récents, les éléments déjà ouverts » : survol de deux récents
      await survol(W(4, 'récents'), opt('Objectif de chiffre d\'affaires du trimestre'), { ox: 0.3, dur: 0.9 });
      await survol(W(4, 'ouverts'), opt('Invoices'), { ox: 0.3, dur: 0.9 });
      // « en tapant, des actions » : « nouveau » fait apparaître les actions Nouveau modèle / tableau de bord / question
      await frappe(W(4, 'tapant') + 0.1, W(4, 'tapant') + 0.9, 'nouveau');
      const action = (re) => page.getByRole('option', { name: re }).first();
      await action(/^Nouveau tableau de bord/).waitFor({ timeout: 15000 });
      await sleep(200); anchor(W(4, 'tapant') + 1.0); await shot('actions');
      await survol(W(4, 'modèle*'), action(/^Nouveau modèle/), { ox: 0.3, dur: 0.8 });
      await survol(W(4, 'tableau*'), action(/^Nouveau tableau de bord/), { ox: 0.3, dur: 0.8 });
      await survol(W(4, 'question*'), action(/^Nouvelle question/), { ox: 0.3, dur: 0.8 });
      // 5 « Cherchons la base d'exemple » : on efface, puis « sample database »
      await at(T(5) - 0.5); anchor(T(5) - 0.5);
      await page.keyboard.press('Control+a'); await page.keyboard.press('Backspace');
      anchor(T(5) - 0.4);
      await hoverAt(T(5) + 0.4, null, { xy: { x: 1180, y: 420 }, dur: 0.8 });
      const reponse = page.waitForResponse((r) => /\/api\/search\?.*q=sample(\+|%20)database(&|$)/.test(r.url()), { timeout: 30000 }).catch(() => null);
      await frappe(W(5, 'metabase'), W(5, 'metabase') + 1.9, 'sample database');
      await reponse;
      const voir = page.getByRole('link', { name: /^Voir et filtrer les \d+ résultats?/ });
      await voir.waitFor({ timeout: 15000 });
      await opt('Sample Database').waitFor({ timeout: 15000 });
      await sleep(300); anchor(W(5, 'metabase') + 2.0);
      await shot('resultats_palette');
      // 6-7 « les résultats apparaissent » / « Ici, un seul résultat : la Sample Database »
      await survol(W(7, 'sample'), opt('Sample Database'), { ox: 0.35, dur: 1.0 });
      // 8 « voir et filtrer ces résultats »
      await survol(W(8, 'voir'), voir, { ox: 0.4, dur: 0.9 });
      await clic(W(8, 'résultats'), voir, { ox: 0.45, dur: 0.7 });
      await main().getByRole('heading', { name: 'Sample Database' }).waitFor({ timeout: 20000 });
      await filtre('Type de contenu').waitFor({ timeout: 15000 });
      await sleep(300); anchor(W(8, 'résultats') + 0.8);
      await shot('page_resultats');
    },

    // 9-11 : page de résultats, filtres Type de contenu / Créateur / dates, ouverture de la base
    async resultats() {
      const page = P();
      await survol(W(9, 'droite'), filtre('Type de contenu'), { ox: 0.6, dur: 1.0 });
      await clic(W(9, 'type'), filtre('Type de contenu'), { ox: 0.6, dur: 0.7 });
      const pop = page.getByRole('dialog').filter({ has: page.getByRole('checkbox', { name: 'Tableau de bord' }) });
      await pop.waitFor({ timeout: 10000 }); await sleep(200);
      await shot('type_de_contenu');
      const item = (nom) => pop.getByText(nom, { exact: true }).first();
      await survol(W(9, 'tableau'), item('Tableau de bord'), { ox: 0.5, dur: 0.7 });
      await survol(W(9, 'question'), item('Question'), { ox: 0.5, dur: 0.7 });
      await survol(W(9, 'modèle'), item('Modèle'), { ox: 0.5, dur: 0.7 });
      await clic(FIN(9) + 0.5, filtre('Type de contenu'), { ox: 0.6, dur: 0.8 });   // referme sans rien cocher
      await pop.waitFor({ state: 'hidden', timeout: 10000 });
      await clic(W(10, 'créateur'), filtre('Créateur'), { ox: 0.6, dur: 0.8 });
      const pop2 = page.getByRole('dialog').filter({ has: page.getByPlaceholder(/Rechercher quelqu/) });
      await pop2.waitFor({ timeout: 10000 }); await sleep(200);
      await shot('createur');
      await survol(W(10, 'indiquez'), pop2.getByPlaceholder(/Rechercher quelqu/), { ox: 0.3, dur: 0.8 });
      await clic(W(10, 'ou', 1) - 0.2, filtre('Créateur'), { ox: 0.6, dur: 0.8 });   // referme sans rien choisir
      await pop2.waitFor({ state: 'hidden', timeout: 10000 });
      await survol(W(10, 'création'), filtre('Date de création'), { ox: 0.6, dur: 0.8 });
      await survol(W(10, 'modification'), filtre('Date de dernière modif'), { ox: 0.6, dur: 0.8 });
      await shot('dates');
      // 11 « Ouvrons la base. »
      const res = main().getByRole('heading', { name: 'Sample Database' });
      await clic(T(11) + 0.4, res, { ox: 0.45, dur: 1.0 });
      await main().getByRole('link', { name: 'Accounts', exact: true }).waitFor({ timeout: 20000 });
      await sleep(300); anchor(T(11) + 1.4);
      await shot('sample_database');
    },

    // 12-18 : tables de la base, « Bases de données » (barre latérale), « Modèles »
    async bases() {
      const page = P();
      await survol(W(12, 'tables'), main().getByRole('link', { name: 'Accounts', exact: true }), { ox: 0.5, dur: 1.0 });
      await survol(W(12, 'tables') + 1.3, main().getByRole('link', { name: 'Orders', exact: true }), { ox: 0.5, dur: 0.9 });
      const bases = navItem('Parcourir les bases de données');
      await survol(W(13, 'données'), barre().getByText(/^Données$/i).first(), { ox: 0.5, dur: 1.2 });
      await survol(W(13, 'bases'), bases, { ox: 0.35, dur: 0.8 });
      await clic(W(14, 'clic'), bases, { ox: 0.38, dur: 0.7 });
      await main().getByRole('heading', { name: 'Ajouter une base de données' }).or(main().getByText('Sample Database', { exact: true })).first().waitFor({ timeout: 20000 });
      await sleep(250); anchor(W(14, 'clic') + 0.8);
      await shot('bases_de_donnees');
      await survol(W(15, 'base'), main().getByText('Sample Database', { exact: true }).first(), { ox: 0.5, dur: 1.0 });
      const modeles = navItem('Parcourir les modèles');
      await clic(W(16, 'modèles'), modeles, { ox: 0.35, dur: 1.0 });
      await tableModeles().getByRole('row').nth(1).waitFor({ timeout: 20000 });
      await sleep(250); anchor(W(16, 'modèles') + 0.8);
      await shot('modeles');
      await survol(W(17, 'données'), tableModeles().getByRole('row').nth(1).getByRole('cell').first(), { ox: 0.3, dur: 1.0 });
      await survol(W(18, 'collection'), page.getByRole('columnheader', { name: /^Collection/ }).first(), { ox: 0.3, dur: 0.9 });
      await survol(W(18, 'rangé'), tableModeles().getByRole('row').nth(1).getByRole('cell').nth(1), { ox: 0.3, dur: 0.8 });
      await shot('colonne_collection');
    },

    // 19-21 : palette de commandes, « order », table Orders
    async orders() {
      const page = P();
      await hoverAt(T(19) + 1.5, null, { xy: { x: 1180, y: 520 }, dur: 1.0 });
      await ouvrirPalette(W(20, 'ctrl'), page.getByText('Récents', { exact: true }));
      await shot('palette_recents');
      await frappe(W(20, 'tape'), W(20, 'tape') + 0.7, 'order');
      const orders = opt('Orders');
      await orders.waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(200); anchor(W(20, 'tape') + 0.8);
      await shot('palette_order');
      await clic(W(20, 'table'), orders, { ox: 0.25, dur: 0.9 });
      await page.getByTestId('header-cell').first().waitFor({ timeout: 30000 });
      await sleep(300); anchor(W(20, 'table') + 0.9);
      await shot('table_orders');
      await hoverAt(T(21) + 1.5, null, { xy: { x: 1300, y: 500 }, dur: 1.0 });
    },

    // 22-26 : table Orders -> base Sample Database -> « En savoir plus sur cette table »
    async details() {
      const page = P();
      // (survoler un en-tête ouvre la fiche de la colonne : on longe la 1re ligne, puis on descend dans les lignes)
      const c0 = await box(page.getByTestId('header-cell').nth(2), 0.5, 2.2), c1 = await box(page.getByTestId('header-cell').nth(6), 0.5, 2.2);
      await hoverAt(W(22, 'colonnes') - 0.4, null, { xy: c0, dur: 1.0 });
      await hoverAt(W(22, 'colonnes') + 0.4, null, { xy: c1, dur: 0.8 });
      await hoverAt(W(22, 'lignes') + 0.6, null, { xy: { x: c1.x, y: c1.y + 220 }, dur: 0.8 });
      const ariane = page.getByText('Sample Database', { exact: true }).first();
      await survol(W(24, 'base'), ariane, { ox: 0.4, dur: 1.1 });
      await clic(W(25, 'sample'), ariane, { ox: 0.45, dur: 0.7 });
      await page.getByRole('link', { name: 'Orders', exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(W(25, 'sample') + 0.8);
      await shot('base_sample');
      const tuile = page.getByRole('link', { name: 'Orders', exact: true }).first();
      await survol(W(25, 'puis'), tuile, { ox: 0.4, dur: 0.9 });
      const livre = page.getByRole('link', { name: 'En savoir plus sur cette table' }).first();
      await survol(W(25, 'livre'), livre, { dur: 0.8 });
      await shot('livre');
      await clic(W(25, 'savoir'), livre, { dur: 0.7 });
      await page.getByText('Points à connaître à propos de cette table', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(W(25, 'savoir') + 0.9);
      await shot('details');
    },

    // 27-28 : page Détails (Pourquoi… / Points à connaître…), Modifier puis Sauvegarder
    async metadonnees() {
      const page = P();
      await survol(W(27, 'pourquoi'), page.getByText(/^Pourquoi cette table est intéressante/).first(), { ox: 0.3, dur: 1.0 });
      await survol(W(27, 'points'), page.getByText('Points à connaître à propos de cette table', { exact: true }).first(), { ox: 0.3, dur: 0.9 });
      await survol(W(28, 'cliquez'), modifier(), { ox: 0.4, dur: 1.2 });
      await clic(W(28, 'modifier', 1), modifier(), { ox: 0.5, dur: 0.7 });
      await sauvegarder().waitFor({ timeout: 15000 }); await sleep(200); anchor(W(28, 'modifier', 1) + 0.6);
      await shot('details_edition');
      await clic(W(28, 'sauvegarder'), sauvegarder(), { ox: 0.5, dur: 0.8 });
      await modifier().waitFor({ timeout: 15000 }); await sleep(200); anchor(W(28, 'sauvegarder') + 0.6);
      await shot('details_sauve');
    },

    // 29-32 : « Champs de cette table », Modifier, liste des types, Sauvegarder
    async champs() {
      const page = P();
      const champs = lienNav(/Champs de cette table/);
      await survol(W(29, 'cliquant'), champs, { ox: 0.4, dur: 1.0 });
      await clic(W(29, 'table'), champs, { ox: 0.5, dur: 0.7 });
      await page.getByText('Champs dans Orders', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(W(29, 'table') + 0.8);
      await shot('champs');
      const entete = (re) => main().getByText(re).first();
      await survol(W(30, 'nom'), entete(/^Nom du champ$/i), { ox: 0.4, dur: 1.0 });
      await survol(W(30, 'type'), entete(/^Type de champ$/i), { ox: 0.4, dur: 0.8 });
      await survol(W(30, 'type', 1), entete(/^Type de données$/i), { ox: 0.4, dur: 0.8 });
      await survol(W(31, 'cliquez'), modifier(), { ox: 0.4, dur: 1.0 });
      await clic(W(31, 'modifier'), modifier(), { ox: 0.5, dur: 0.7 });
      await sauvegarder().waitFor({ timeout: 15000 }); await sleep(200); anchor(W(31, 'modifier') + 0.6);
      await shot('champs_edition');
      // 32 « changer le type d'un champ » : liste des types de Subtotal (visible sans défilement : pas de saut de page)
      // ouverte puis refermée sans rien changer ; « le renommer » : survol de son nom
      const types = page.getByRole('textbox', { name: 'Sélectionnez un type sémantique' });
      const typeLigne = types.nth(3);
      await clic(W(32, 'type'), typeLigne, { ox: 0.85, dur: 1.0 });
      const liste = page.getByRole('listbox').first();
      await liste.waitFor({ timeout: 10000 }); await sleep(100); anchor(W(32, 'type') + 0.6);
      await shot('type_de_champ');
      await touche(W(32, 'ou') - 0.1, 'Escape');
      await liste.waitFor({ state: 'hidden', timeout: 10000 }).catch(async () => {
        const b = await typeLigne.boundingBox();
        await page.mouse.click(b.x + b.width * 0.5, b.y - 14);
      });
      const bt = await typeLigne.boundingBox();
      const nomChamp = page.locator('input[value="Subtotal"]').first();
      if (await vis(nomChamp)) await survol(W(32, 'renommer'), nomChamp, { ox: 0.3, dur: 1.0 });
      else await hoverAt(W(32, 'renommer'), null, { xy: { x: bt.x - 300, y: bt.y + bt.height / 2 }, dur: 1.0 });
      await shot('nom_champ');
      await clic(FIN(32) + 0.4, sauvegarder(), { ox: 0.5, dur: 1.0 });
      await modifier().waitFor({ timeout: 15000 }); await sleep(200); anchor(FIN(32) + 1.0);
      await shot('champs_sauve');
    },

    // 33-36 : « Questions sur cette table » (molette), puis les collections
    async questions() {
      const page = P();
      const questions = lienNav(/Questions sur cette table/);
      await survol(W(33, 'questions'), questions, { ox: 0.4, dur: 1.0 });
      await clic(W(33, 'table'), questions, { ox: 0.5, dur: 0.7 });
      await page.getByText(/Questions sur Orders/).first().waitFor({ timeout: 20000 }).catch(() => log('titre « Questions sur Orders » non trouvé'));
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await sleep(300); anchor(W(33, 'table') + 0.8);
      await shot('questions');
      await hoverAt(W(34, 'voit'), null, { xy: { x: 700, y: 520 }, dur: 1.0 });
      await molette(W(34, 'questions'), FIN(34), 700);
      await molette(W(35, 'beaucoup'), FIN(35), 600);
      await shot('liste_bas');
      await molette(FIN(35) + 0.3, FIN(35) + 1.1, -1600);
      await shot('liste_haut');
    },

    // 37-38 : barre latérale, « Collections », « + », palette « nouvelle collection »
    async collections() {
      const page = P();
      if (!(await vis(arbre()))) {
        await clic(W(37, 'ouvrez'), burger(), { dur: 1.0 });
        await page.evaluate(() => document.activeElement && document.activeElement.blur());
        await arbre().waitFor({ timeout: 10000 }); await sleep(250); anchor(W(37, 'ouvrez') + 0.7);
      } else {
        await survol(W(37, 'ouvrez'), burger(), { dur: 1.0 });
      }
      await shot('barre');
      await survol(W(37, 'collections'), barre().getByText(/^Collections$/i).first(), { ox: 0.4, dur: 0.9 });
      const plus = page.getByRole('button', { name: 'Créer une nouvelle collection', exact: true }).first();
      await survol(W(37, 'créer', 1), plus, { dur: 0.9 });
      await shot('plus_infobulle');
      await hoverAt(W(37, 'palette'), null, { xy: { x: 900, y: 560 }, dur: 1.0 });
      // 38 « Tapez nouvelle collection, puis Entrée sur Nouvelle collection » (montrée, pas créée)
      await ouvrirPalette(T(38) - 0.5, page.getByText('Récents', { exact: true }));
      await frappe(W(38, 'nouvelle'), W(38, 'puis') - 0.1, 'nouvelle collection');
      const action = page.getByRole('option', { name: /^Nouvelle collection/ }).first();
      await action.waitFor({ timeout: 10000 });
      await sleep(200); await shot('palette_saisie');
      await survol(W(38, 'nouvelle', 1), action, { ox: 0.3, dur: 0.9 });
      await hoverAt(FIN(38) + 0.2, null, { xy: { x: 380, y: 450 }, dur: 0.8 });
      await touche(FIN(38) + 0.6, 'Escape');
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
      await champPalette().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      await shot('palette_fermee');
    },

    // 39-46 : collection Exemples, éléments épinglés, épingler « Produits les plus vendus »
    async exemples() {
      const page = P();
      const ex = lienArbre(/Exemples/);
      await survol(W(39, 'collection'), ex, { ox: 0.35, dur: 1.0 });
      await clic(W(39, 'explorer'), ex, { ox: 0.35, dur: 0.7 });
      await page.getByTestId('pinned-items').waitFor({ timeout: 20000 });
      await ligne(PLV).waitFor({ timeout: 20000 }); await sleep(300); anchor(W(39, 'explorer') + 0.8);
      await shot('exemples');
      const cartes = page.getByTestId('pinned-items').getByRole('link');
      await survol(W(41, 'modèle'), cartes.nth(0), { ox: 0.5, oy: 0.5, dur: 1.0 });
      await survol(W(41, 'tableau'), cartes.nth(1), { ox: 0.5, oy: 0.5, dur: 0.8 });
      await hoverAt(W(41, 'bas'), null, { xy: { x: 760, y: 640 }, dur: 0.9 });
      // 43 « Prenons Produits les plus vendus » : la ligne est amenée vers le milieu de l'écran
      const b = await ligne(PLV).boundingBox(), d = await defil(ligne(PLV));
      await molette(W(41, 'question'), W(41, 'question') + 1.2, Math.max(0, Math.min(d.reste, Math.round(b.y + b.height / 2 - 520))));
      await shot('ligne_visible');
      const l = ligne(PLV);
      await survol(W(43, 'produits'), l.getByRole('heading', { name: PLV }).first().or(l.getByText(PLV, { exact: true })).first(), { ox: 0.5, dur: 1.0 });
      // 45 « Cliquez sur les trois points, puis Épingler ceci : la voici en carte, en haut »
      const points = l.getByRole('button', { name: 'Actions' });
      await clic(W(45, 'trois') - 0.4, points, { dur: 1.0 });
      await menuItem('Épingler ceci').waitFor({ timeout: 10000 }); await sleep(200); anchor(W(45, 'trois') + 0.2);
      await shot('menu_ligne');
      await clic(W(45, 'épinglez') + 0.2, menuItem('Épingler ceci'), { ox: 0.35, dur: 0.7 });
      await carteEpinglee(PLV).waitFor({ timeout: 15000 }); await sleep(300); anchor(W(45, 'épinglez') + 1.0);
      await hoverAt(W(45, 'voici'), null, { xy: { x: 760, y: 600 }, dur: 0.7 });
      await molette(W(45, 'voici') + 0.05, W(45, 'carte') + 0.3, -Math.max(400, (await defil(carteEpinglee(PLV))).haut + 50));
      await shot('epinglee');
      await survol(W(46, 'haut'), carteEpinglee(PLV), { ox: 0.5, oy: 0.5, dur: 1.0 });
    },

    // 47-51 : « Ajouter aux favoris » -> section Favoris de la barre latérale ; conclusion
    async favoris() {
      const page = P();
      const carte = carteEpinglee(PLV);
      const pts = carte.getByRole('button', { name: 'Actions' });
      await survol(W(47, 'ouvrez'), carte, { ox: 0.85, oy: 0.3, dur: 0.9 });
      await clic(W(47, 'trois'), pts, { dur: 0.7 });
      await menuItem('Ajouter aux favoris').waitFor({ timeout: 10000 }); await sleep(200); anchor(W(47, 'trois') + 0.6);
      await shot('menu_carte');
      await clic(W(47, 'ajouter'), menuItem('Ajouter aux favoris'), { ox: 0.35, dur: 0.8 });
      const fav = barre().getByRole('link', { name: new RegExp(PLV) }).first();
      await fav.waitFor({ timeout: 10000 }); await sleep(200); anchor(W(47, 'ajouter') + 0.6);
      await shot('favoris');
      await survol(W(48, 'barre'), fav, { ox: 0.5, dur: 1.1 });
      await survol(W(49, 'favoris'), barre().getByText(/^Favoris$/i).first(), { ox: 0.5, dur: 0.9 });
      await hoverAt(T(50) + 0.5, null, { xy: { x: 900, y: 600 }, dur: 1.2 });
      await shot('fin');
      await at(S.duree); anchor(S.duree);
    },
  };
};
