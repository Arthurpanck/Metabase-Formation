/**
 * Scénario de « Metabase demo: See Metabase in action in 5 mins » (071), rejoué dans Metabase 0.65 (édition gratuite) en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * Instance VIERGE (preparer_donnees.py --reset, port 3001, config.json > sans_connexion) : l'assistant d'installation est filmé.
 * Écarts 0.65 : pas d'étape « langue » (la langue est en haut à droite de l'accueil de l'assistant : « C'est parti » remplace
 * le « Next » de la langue) ; « I'll add my data later » = « Continuer avec les données d'exemple » ; « Browse data » =
 * « Bases de données » ; export PDF dans le menu de partage (pas dans « … ») ; connexion automatique du filtre proposée
 * par une notification (clic sur « Connexion automatique »).
 * Masqués (absents de l'original) : Metabot, entrées « Exploration IA » / « Document » du menu « Nouveau ».
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, box, vis, sleep, log } = M;
  const P = () => M.page;
  const vid = (x, y) => ({ x: x - 116, y: y - 117 });   // point relevé sur l'original (fenêtre à (116, 117), échelle 1) -> CSS
  const U = { prenom: 'Clémence', nom: 'Martin', email: 'clemence@acme-demo.fr', entreprise: 'Acme Demo', mdp: 'Acme-Demo-2026!' };
  const NOMS = { courbe: 'Valeur des commandes dans le temps', carte: 'Commandes par État', barres: 'Catégories vendues au Texas',
    collection: 'Boutique Acme', tdb: 'Nos stats' };

  /** éléments absents de l'original masqués ; à réinstaller après chaque chargement complet de page */
  const masques = () => P().evaluate(() => {
    if (window.__masques) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('button').forEach(e => { if (/Metabot/.test(e.getAttribute('aria-label') || '')) e.style.display = 'none'; });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|^Document$/.test(e.textContent.trim())) e.style.display = 'none'; });
      document.querySelectorAll('[title]').forEach(e => e.removeAttribute('title'));
      // encart IA de « Tout est prêt ! » (absent de l'original)
      document.querySelectorAll('button').forEach(e => {
        if (/^Configurer l.IA$/.test(e.textContent.trim())) { let b = e; for (let i = 0; i < 4 && b.parentElement; i++) { b = b.parentElement; if (/Vous voulez utiliser l.IA/.test(b.textContent) && !/Tout est prêt/.test(b.textContent)) { b.style.display = 'none'; break; } } }
      });
      // faute de la traduction officielle 0.65.6.2 (apostrophe doublée)
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (n.nodeValue.includes("''")) n.nodeValue = n.nodeValue.replace(/''/g, "'");
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});
  /** liens sans bulle d'URL de Chrome (« localhost:3001/… » en bas à gauche) : href retiré (data-href), remis au mousedown
   *  du clic puis retiré 30 ms après (repris de projets/from-power-bi-to-metabase/scenes_a.js) */
  const SANS_BULLE = () => {
    if (window.__sansBulle) return; window.__sansBulle = true;
    const retirer = (a) => {
      if (a.dataset.libre || !a.hasAttribute('href')) return;
      a.dataset.href = a.getAttribute('href'); a.removeAttribute('href');
      if (!a.hasAttribute('role')) a.setAttribute('role', 'link');
      a.style.cursor = 'pointer';
    };
    const tout = () => document.querySelectorAll('a[href]').forEach(retirer);
    tout();
    new MutationObserver(tout).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    document.addEventListener('mousedown', (e) => {
      const a = e.target.closest && e.target.closest('a[data-href]');
      if (a) { a.dataset.libre = '1'; a.setAttribute('href', a.dataset.href); }
    }, true);
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[data-libre]');
      if (a) setTimeout(() => { delete a.dataset.libre; tout(); }, 30);
    }, true);
  };
  /** deux images peintes : l'ancre suivante correspond à ce qui est VU */
  const peint = async () => { await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {}); await sleep(80); };
  async function defiler(dy, dur = 0.8) {
    const n = Math.max(4, Math.round(dur * 30));
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); await sleep(M.DEBUG ? 5 : (dur * 1000) / n); }
    await sleep(200);
  }
  /** saisie lettre par lettre dans un champ de formulaire (pas d'Échap) ; tFin = fin de saisie de l'original */
  async function taper(t, txt, tFin) {
    await at(t); anchor(t);
    const ms = Math.max(30, ((tFin - t) * 1000) / txt.length);
    await P().keyboard.type(txt, { delay: M.DEBUG ? 0 : ms * 0.8 });
    await at(tFin); anchor(tFin);
  }
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const bouton = (n, o = {}) => P().getByRole('button', { name: n, ...o }).filter({ visible: true }).last();

  /** fenêtre d'enregistrement : nom, collection (création éventuelle), Sauvegarder */
  async function enregistrer(T) {
    const page = P();
    const sauver = page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
    await hoverAt(T.save - 0.4, sauver, { dur: 0.8 });
    await clickAt(T.save, sauver, { dur: 0.15 });
    await dlg().waitFor(); await sleep(300);
    // question dérivée (0.65) : « Remplacer la question d'origine » / « Enregistrer en tant que nouvelle question »
    const nouvelle = dlg().getByRole('radio', { name: /Enregistrer en tant que nouvelle question/ });
    if (await vis(nouvelle)) {
      anchor(T.save + 0.3); await shot('remplacer_ou_nouvelle');
      await clickAt(T.nom - 0.55, dlg().getByText(/Enregistrer en tant que nouvelle question/).first(), { dur: 0.4, ox: 0.3 });
    }
    const nom = dlg().getByRole('textbox').first();
    await nom.waitFor(); await sleep(200);
    if (!(await vis(nouvelle))) anchor(T.save + 0.35);
    await shot('fenetre_enregistrer');
    await clickAt(T.nom, nom, { dur: 0.5, ox: 0.5 });
    await page.keyboard.press('Control+A');
    await taper(T.taper[0], T.texte, T.taper[1]);
    // collection
    const coll = dlg().getByText(/Où souhaitez-vous enregistrer|Dans quelle collection/).locator('xpath=following::*[self::button or @role="button"][1]');
    await clickAt(T.coll, coll, { dur: 0.5 });
    await shot('liste_collections');
    if (T.nouvelle) {
      const nv = page.getByRole('button', { name: /Nouvelle collection/ }).filter({ visible: true }).last();
      await clickAt(T.nouvelle, nv, { dur: 0.5 });
      const nomc = dlg().getByRole('textbox').first();
      await nomc.waitFor(); await sleep(150);
      await shot('nouvelle_collection');
      await clickAt(T.nomc, nomc, { dur: 0.4 });
      await taper(T.taperc[0], NOMS.collection, T.taperc[1]);
      await clickAt(T.creer, bouton('Créer', { exact: true }), { dur: 0.5 });
      await sleep(400); await shot('collection_creee');
    } else {
      await clickAt(T.choisir, dlg().getByText(NOMS.collection, { exact: true }).first(), { dur: 0.5 });
    }
    const select = page.getByRole('button', { name: /^Sélectionner/ }).filter({ visible: true }).last();
    if (await vis(select)) {
      await clickAt(T.selection, select, { dur: 0.4 });
      await page.getByText(/Sélectionner une collection/).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await peint(); anchor(T.selection + 0.15);
    }
    await shot('pret_a_enregistrer');
    await clickAt(T.ok, dlg().getByRole('button', { name: 'Sauvegarder', exact: true }), { dur: 0.6 });
    await page.getByText(/^Enregistrer (une nouvelle question|la question)$/).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
    await peint(); anchor(T.ok + 0.2);
    if (T.apres) await hoverAt(T.ok + 0.2 + T.apres.dur, null, { xy: T.apres.xy, dur: T.apres.dur });
    await sleep(300); await shot('apres_enregistrement');
  }

  return {
    async installation() {
      const page = P();
      // ---------- mise en place : page d'accueil de l'assistant, curseur hors de la fenêtre (en bas à gauche)
      await page.getByRole('button', { name: 'C’est parti' }).waitFor({ timeout: 60000 });
      await page.addInitScript(SANS_BULLE); await page.evaluate(SANS_BULLE);
      await masques();
      await moveTo(vid(140, 1000).x, vid(140, 950).y, 0.05);
      const curseur = (v) => page.evaluate((v) => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, v).catch(() => {});
      await curseur(false);   // l'original n'a pas de curseur avant 10,3
      await sleep(1200);
      M.recaler(0); anchor(0); await shot('depart');
      await at(10.25); await curseur(true);
      // ---------- 10,3-14,1 : le curseur entre et clique « C'est parti » (« Next » de l'étape langue de l'original)
      await hoverAt(12.0, null, { xy: vid(560, 760), dur: 1.7 });
      const go = page.getByRole('button', { name: 'C’est parti' });
      await hoverAt(13.25, go, { dur: 1.2 });
      await clickAt(14.1, go, { dur: 0.15 });
      // formulaire de l'utilisateur pré-rempli (comme l'original) : remplissage immédiat
      await page.getByRole('textbox', { name: 'Prénom' }).waitFor();
      for (const [n, v] of [['Prénom', U.prenom], ['Nom de famille', U.nom], ['E-mail', U.email],
        ['Créer un mot de passe', U.mdp], ['Confirmez votre mot de passe', U.mdp]]) await page.getByRole('textbox', { name: n }).fill(v);
      await page.getByRole('textbox', { name: /Nom de l.entreprise/ }).fill(U.entreprise);
      await page.locator(':focus').evaluate(e => e.blur()).catch(() => {});
      await peint(); anchor(14.3);
      await shot('etape_utilisateur');
      await hoverAt(15.0, null, { xy: vid(330, 600), dur: 0.7 });
      await at(15.1); await defiler(160, 1.0); anchor(16.2);
      const suivant = () => page.getByRole('button', { name: 'Suivant' }).filter({ visible: true }).first();
      await hoverAt(17.25, suivant(), { dur: 1.0 });
      await clickAt(18.0, suivant(), { dur: 0.1 });
      await page.getByRole('radio', { name: /Analytique en libre-service/ }).waitFor(); await sleep(150); anchor(18.3);
      await shot('etape_usage');
      await hoverAt(18.5, suivant(), { dur: 0.4 });
      await clickAt(19.75, suivant(), { dur: 0.1 });
      const mysql = page.getByRole('option', { name: 'MySQL' });
      await mysql.waitFor(); await sleep(150); anchor(19.95);
      await shot('etape_donnees');
      await hoverAt(20.3, mysql, { dur: 0.5, ox: 0.3 });
      await hoverAt(21.6, null, { xy: vid(380, 900), dur: 1.0 });
      await at(21.8); await defiler(200, 0.4); anchor(22.4);
      await hoverAt(30.0, null, { xy: vid(390, 940), dur: 2.0 });
      // ---------- 32,55 : « Continuer avec les données d'exemple » (« I'll add my data later »)
      const exemple = page.getByRole('button', { name: /Continuer avec les données d.exemple/ });
      await hoverAt(32.25, exemple, { dur: 1.2, ox: 0.4 });
      await clickAt(32.55, exemple, { dur: 0.1, ox: 0.4 });
      const terminer = page.getByRole('button', { name: 'Terminer' });
      await terminer.waitFor(); await sleep(150); anchor(32.8);
      await shot('etape_preferences');
      const bt = await box(terminer);
      await hoverAt(33.2, null, { xy: { x: bt.x + 20, y: bt.y + 10 }, dur: 0.4 });
      await hoverAt(33.5, null, { xy: { x: bt.x - 120, y: bt.y + 30 }, dur: 0.3 });
      await hoverAt(34.0, terminer, { dur: 0.4 });
      await clickAt(35.1, terminer, { dur: 0.1 });
      const emmener = page.getByRole('link', { name: 'Emmenez-moi sur Metabase' });
      await emmener.waitFor({ timeout: 30000 }); await sleep(150); anchor(35.3);
      await shot('tout_est_pret');
      await hoverAt(35.5, emmener, { dur: 0.3, ox: 0.7 });
      // réglages invisibles (session de l'utilisatrice créée par l'assistant) : SMTP factice pour les abonnements, partage public
      const api = (m, u, d) => page.request[m](M.cfg.base + '/api' + u, { data: d }).then(r => r.ok() || log('API', u, r.status())).catch(e => log('API', u, e.message));
      await api('put', '/email', { 'email-smtp-host': 'localhost', 'email-smtp-port': 1025, 'email-smtp-security': 'none',
        'email-smtp-username': null, 'email-smtp-password': null, 'email-from-address': U.email });
      await api('put', '/setting/enable-public-sharing', { value: true });
      await api('put', '/setting/site-url', { value: 'https://acme-demo.metabaseapp.com' });
      await clickAt(37.1, emmener, { dur: 0.1, ox: 0.7 });
    },

    async accueil() {
      const page = P();
      await page.waitForURL(/localhost:\d+\/($|\?)/, { timeout: 30000 }).catch(() => {});
      await masques();
      const bd = page.getByRole('link', { name: /Bases de données/ }).first();
      await bd.waitFor({ timeout: 30000 });
      await peint(); anchor(37.6);
      await shot('accueil');
      // ---------- 41,6 : Bases de données → 42,95 : Sample Database → 44,1 : Orders
      await hoverAt(40.75, null, { xy: vid(200, 330), dur: 1.5 });
      await hoverAt(41.25, bd, { dur: 0.4 });
      await clickAt(41.6, bd, { dur: 0.1 });
      const sdb = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).last();
      await sdb.waitFor(); await sleep(150); anchor(41.9);
      await shot('bases');
      await hoverAt(42.25, sdb, { dur: 0.5 });
      await clickAt(42.95, sdb, { dur: 0.1 });
      const orders = page.getByText('Orders', { exact: true }).filter({ visible: true }).first();
      await orders.waitFor(); await sleep(150); anchor(43.3);
      await shot('tables');
      await hoverAt(43.5, orders, { dur: 0.4 });
      await clickAt(44.1, orders, { dur: 0.1 });
      const tot = page.getByTestId('header-cell').getByText('Total', { exact: true });
      await tot.waitFor({ timeout: 30000 }); await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 });
      if (await page.locator('[data-testid="main-navbar-root"]').filter({ visible: true }).count().catch(() => 0)) await page.keyboard.press('[').catch(() => {});
      await peint(); anchor(45.3);
      await shot('table_orders');
    },

    async courbe() {
      const page = P();
      const tot = page.getByTestId('header-cell').getByText('Total', { exact: true });
      await hoverAt(46.5, null, { xy: vid(560, 380), dur: 1.0 });
      await hoverAt(48.5, tot, { dur: 1.2 });
      await clickAt(49.0, tot, { dur: 0.1 });
      const somme = page.getByText('Somme au fil du temps', { exact: true }).filter({ visible: true }).first();
      await somme.waitFor(); await sleep(150); anchor(49.3);
      await shot('menu_total');
      const distri = page.getByText('Distribution', { exact: true }).filter({ visible: true }).first();
      if (await vis(distri)) await hoverAt(49.75, distri, { dur: 0.4 });
      await hoverAt(50.25, somme, { dur: 0.4 });
      await clickAt(51.1, somme, { dur: 0.1 });
      await page.locator('[data-testid="chart-container"] svg path').nth(10).waitFor({ timeout: 30000 });
      await peint(); anchor(51.6);
      await shot('courbe');
      await hoverAt(53.0, null, { xy: vid(1000, 560), dur: 1.4 });
      await hoverAt(56.5, null, { xy: vid(820, 600), dur: 2.0 });
      await hoverAt(58.5, null, { xy: vid(900, 520), dur: 1.5 });
      await enregistrer({ save: 60.1, nom: 61.0, taper: [62.6, 65.5], texte: NOMS.courbe, coll: 66.1, nouvelle: 67.25, nomc: 68.5,
        taperc: [69.0, 70.5], creer: 71.9, selection: 72.7, ok: 73.9 });
      // fenêtre « Ajouter à un tableau de bord ? » de l'original (« Not now ») : si elle existe en 0.65
      const plusTard = page.getByRole('button', { name: /Pas maintenant/ }).filter({ visible: true });
      if (await vis(plusTard)) { await hoverAt(75.0, plusTard.first(), { dur: 0.8 }); await clickAt(76.1, plusTard.first(), { dur: 0.1 }); }
      else await hoverAt(76.1, null, { xy: vid(900, 560), dur: 1.5 });
      await hoverAt(80.5, null, { xy: vid(1100, 420), dur: 2.5 });
    },

    async nouvelle_question() {
      const page = P();
      // ---------- 81,6 : + Nouveau (zoom ×2 en haut à droite, 14 s : la voix parle de l'éditeur SQL)
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await clickAt(81.6, nouveau, { dur: 0.6 });
      const question = page.getByRole('menuitem', { name: /Question/ }).first();
      await question.waitFor(); await sleep(150); anchor(81.9);
      await shot('menu_nouveau');
      await hoverAt(83.2, null, { xy: vid(700, 800), dur: 1.0 });
      await hoverAt(94.25, question, { dur: 1.2 });
      await clickAt(95.3, question, { dur: 0.1 });
      await sleep(1200); await shot('choisir_donnees');
      // sélecteur de données
      const sdb = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).last();
      if (await vis(sdb)) { await hoverAt(98.5, sdb, { dur: 1.0 }); await clickAt(99.9, sdb, { dur: 0.1 }); await sleep(300); }
      const orders = page.getByText('Orders', { exact: true }).filter({ visible: true }).last();
      await hoverAt(100.5, page.getByText('Accounts', { exact: true }).filter({ visible: true }).last(), { dur: 0.4 });
      await hoverAt(101.25, page.getByText('Invoices', { exact: true }).filter({ visible: true }).last(), { dur: 0.4 });
      await hoverAt(101.6, orders, { dur: 0.3 });
      await clickAt(102.3, orders, { dur: 0.1 });
      await sleep(800); await shot('carnet');
      // ---------- 103,85 : jointure avec People
      const joindre = page.getByLabel('Joindre des données').first();
      await clickAt(103.85, joindre, { dur: 0.5 });
      await sleep(600); await shot('jointure');
      const sdb2 = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).last();
      if (await vis(sdb2) && !(await vis(page.getByText('People', { exact: true }).filter({ visible: true }).last()))) {
        await clickAt(104.4, sdb2, { dur: 0.3 }); await sleep(300);
      }
      const people = page.getByText('People', { exact: true }).filter({ visible: true }).last();
      await hoverAt(105.25, people, { dur: 0.5 });
      await clickAt(105.6, people, { dur: 0.1 });
      await sleep(800); await shot('joint');
      // ---------- 108 : filtre Total > 100
      const filtre = page.getByText(/Ajoutez des filtres pour affiner votre réponse|Ajouter des filtres/).first();
      await clickAt(108.0, filtre, { dur: 0.8 });
      const totalCol = dlg().getByText('Total', { exact: true }).first();
      await totalCol.waitFor(); await peint(); anchor(108.2);
      await shot('colonnes_filtre');
      await clickAt(109.3, totalCol, { dur: 0.5 });
      const op = page.getByRole('button', { name: 'Opérateur de filtre' }).filter({ visible: true }).last();
      await op.waitFor(); await sleep(150);
      await shot('filtre_total');
      await clickAt(111.1, op, { dur: 0.6 });
      const sup = page.getByRole('menuitem', { name: 'Supérieur à', exact: true });
      await sup.waitFor(); await sleep(100);
      await clickAt(112.8, sup, { dur: 0.6 });
      const champ = dlg().getByRole('textbox').first();
      await clickAt(113.95, champ, { dur: 0.4 });
      await at(114.0); anchor(114.0); await page.keyboard.type('100', { delay: M.DEBUG ? 0 : 80 }); anchor(114.25);
      const ajout = dlg().getByRole('button', { name: /Ajouter un filtre/ });
      await clickAt(115.3, ajout, { dur: 0.5 });
      await sleep(400); await shot('filtre_ajoute');
      // ---------- 116,1 : Nombre de lignes ; 119,55 : regroupement par People → State
      const mesure = page.getByText(/Choisissez une fonction ou une métrique/).first();
      await clickAt(116.1, mesure, { dur: 0.6 });
      const nb = page.getByText('Nombre de lignes', { exact: true }).filter({ visible: true }).last();
      await nb.waitFor(); await sleep(150);
      await shot('mesures');
      const distinct = page.getByText(/Nombre de valeurs distinctes/).filter({ visible: true }).last();
      if (await vis(distinct)) await hoverAt(118.0, distinct, { dur: 1.2 });
      await clickAt(118.6, nb, { dur: 0.5 });
      const grp = page.getByText(/Choisissez une colonne pour regrouper par/).first();
      await clickAt(119.55, grp, { dur: 0.6 });
      await sleep(400); await shot('colonnes_regroupement');
      const personne = dlg().getByText(/^(People - User|User|People)$/).last();
      await clickAt(121.05, personne, { dur: 0.6 });
      await sleep(300); await shot('groupe_people');
      const state = dlg().getByText('State', { exact: true }).filter({ visible: true }).last();
      await clickAt(122.4, state, { dur: 0.5 });
      await sleep(300); await shot('regroupement');
      const visu = page.getByRole('button', { name: 'Visualiser' }).first();
      await clickAt(123.65, visu, { dur: 0.6 });
      await page.waitForFunction(() => document.querySelectorAll('main svg path').length > 40, null, { timeout: 30000 });
      await sleep(800); await peint(); anchor(124.3);
      await shot('carte');
    },
    async carte() {
      const page = P();
      await moveTo(vid(250, 1030).x, vid(250, 950).y, M.DEBUG ? 0.05 : 0.8);
      await sleep(400);
      await shot('carte_attente');
      // ---------- 131,8-134,8 : légende puis Texas (infobulle)
      await at(131.0);
      let tx = await etat();
      for (let i = 0; i < 20; i++) { await sleep(150); const t2 = await etat(); if (t2 && tx && Math.abs(t2.x - tx.x) < 1 && Math.abs(t2.y - tx.y) < 1) break; tx = t2; }
      const leg = await legende();
      if (leg) await hoverAt(133.9, null, { xy: leg, dur: 2.0 });
      await hoverAt(134.6, null, { xy: tx, dur: 0.5 });
      await P().mouse.move(tx.x + 2, tx.y + 1);
      await shot('infobulle_texas');
      await enregistrer({ save: 135.9, nom: 136.9, taper: [137.6, 139.5], texte: NOMS.carte, coll: 140.6, choisir: 142.1, selection: 142.5, ok: 143.4,
        apres: { xy: vid(1300, 870), dur: 0.5 } });
      // ---------- 147-153 : Texas, clic → Ventiler par… → Catégorie → Product → Category
      const tx2 = await etat();
      await hoverAt(149.0, null, { xy: { x: tx2.x, y: M.cfg.viewport.h - 95 }, dur: 1.8 });
      await hoverAt(150.5, null, { xy: tx2, dur: 1.0 });
      await P().mouse.move(tx2.x + 2, tx2.y + 1);
      await clickAt(153.0, null, { xy: tx2, dur: 0.3 });
      await sleep(500); await shot('menu_texas');
      const ventiler = page.getByText(/^Ventiler par/).filter({ visible: true }).first();
      await clickAt(154.3, ventiler, { dur: 0.6 });
      await sleep(300); await shot('ventiler');
      const cat = page.getByText(/^Catégorie$/).filter({ visible: true }).last();
      await clickAt(155.55, cat, { dur: 0.6 });
      await sleep(300); await shot('colonnes_categorie');
      const person = page.getByText(/^(People - User|User|People|Personne)$/).filter({ visible: true }).last();
      if (await vis(person)) await hoverAt(156.5, person, { dur: 0.6 });
      const product = page.getByText(/^(Product|Products)$/).filter({ visible: true }).last();
      await clickAt(157.1, product, { dur: 0.5 });
      await sleep(300); await shot('groupe_product');
      const category = page.getByText('Category', { exact: true }).filter({ visible: true }).last();
      await clickAt(158.6, category, { dur: 0.6 });
      // 0.65 garde l'affichage « carte » (grise) après la ventilation : passage en barres par « Visualisation »
      await page.getByText(/Nombre par Product/).first().waitFor({ timeout: 30000 });
      await sleep(300); await peint(); anchor(158.9);
      await shot('carte_grise');
      const visu = page.getByText('Visualisation', { exact: true }).filter({ visible: true }).last();
      await clickAt(159.4, visu, { dur: 0.45 });
      const barres = page.getByText('Barres', { exact: true }).filter({ visible: true }).first();
      await barres.waitFor(); await sleep(100);
      await shot('types_graphiques');
      await clickAt(160.0, barres, { dur: 0.5, dy: -36 });
      await page.waitForFunction(() => [...document.querySelectorAll('main svg text')].some(e => e.textContent.trim() === 'Gizmo'), null, { timeout: 30000 });
      await shot('barres_reglages');
      const fini = page.getByRole('button', { name: 'Terminé', exact: true }).filter({ visible: true });
      if (await vis(fini)) await clickAt(160.6, fini.first(), { dur: 0.45 });
      await sleep(400); await peint(); anchor(160.9);
      await shot('barres');
      const gz = await barre('Gizmo');
      if (gz) { await hoverAt(161.8, null, { xy: { x: gz.x, y: gz.yBas + 30 }, dur: 1.0 }); await hoverAt(162.25, null, { xy: gz, dur: 0.4 }); await P().mouse.move(gz.x + 2, gz.y + 1); }
      await shot('infobulle_gizmo');
      await hoverAt(163.5, null, { xy: vid(1500, 1000), dur: 1.0 });
    },

    async tableau_de_bord() {
      const page = P();
      await enregistrer({ save: 168.4, nom: 170.0, taper: [170.5, 173.8], texte: NOMS.barres, coll: 174.35, choisir: 175.85, selection: 176.2, ok: 179.1,
        apres: { xy: vid(1000, 945), dur: 0.3 } });
      // ---------- 180,3 : « Ajouter ceci à un tableau de bord » (notification) → Boutique Acme → nouveau tableau de bord « Nos stats »
      const ajouter = page.getByRole('button', { name: /Ajouter ceci à un tableau de bord/ }).first();
      await clickAt(180.3, ajouter, { dur: 0.6 });
      await sleep(600); await shot('choisir_tdb');
      const acme = dlg().getByText(NOMS.collection, { exact: true }).first();
      if (await vis(acme)) await clickAt(182.1, acme, { dur: 0.6 });
      await sleep(300); await shot('dans_acme');
      const nvTdb = page.getByRole('button', { name: /Nouveau tableau de bord|Créer un nouveau tableau de bord/ }).filter({ visible: true }).last();
      await clickAt(183.3, nvTdb, { dur: 0.6 });
      const nomTdb = dlg().getByRole('textbox').first();
      await nomTdb.waitFor(); await peint(); anchor(183.45);
      await shot('nouveau_tdb');
      await clickAt(184.7, nomTdb, { dur: 0.4 });
      await taper(185.0, NOMS.tdb, 185.8);
      await clickAt(186.3, bouton('Créer', { exact: true }), { dur: 0.5 });
      await sleep(500); await shot('tdb_cree');
      const selTdb = page.getByRole('button', { name: /^Sélectionner/ }).filter({ visible: true }).last();
      if (await vis(selTdb)) await clickAt(188.3, selTdb, { dur: 0.6 });
      await page.getByTestId('dashcard').first().waitFor({ timeout: 30000 });
      await sleep(800); await peint(); anchor(189.0);
      await shot('tdb_edition');
    },
    async edition() {
      const page = P();
      const carte = (n) => page.getByTestId('dashcard').filter({ hasText: n });
      // ---------- 192,35 : « Ajouter un graphique » → Commandes par État, Valeur des commandes…
      const ajout = page.getByRole('button', { name: /Ajouter (un graphique|des questions)/ }).filter({ visible: true }).first();
      await hoverAt(191.4, ajout, { dur: 1.2 });
      await clickAt(192.35, ajout, { dur: 0.1 });
      await sleep(600); await shot('volet_graphiques');
      const ligne = (n) => page.getByRole('dialog').or(page.locator('aside')).getByText(n, { exact: true }).filter({ visible: true }).first();
      const ajouter = async (t, n, dur) => {
        const k = await page.getByTestId('dashcard').count();
        await clickAt(t, ligne(n), { dur, ox: 0.3 });
        await page.waitForFunction((k) => document.querySelectorAll('[data-testid=dashcard]').length > k, k, { timeout: 15000 });
      };
      await ajouter(193.4, NOMS.carte, 0.5);
      await ajouter(194.5, NOMS.courbe, 0.5);
      await sleep(800); await peint(); anchor(195.5);
      await shot('trois_cartes');
      // ---------- 199,1 : nouvel onglet ; 200,6 : retour à l'onglet 1
      const plus = page.getByRole('button', { name: 'Créer un nouvel onglet' });
      await hoverAt(198.75, plus, { dur: 1.0 });
      await clickAt(199.1, plus, { dur: 0.1 });
      await page.getByRole('tab', { name: 'Onglet 2' }).waitFor({ timeout: 10000 }); await sleep(150); anchor(199.4);
      await shot('onglet_2');
      await clickAt(200.6, page.getByRole('tab', { name: 'Onglet 1' }), { dur: 0.6 });
      await carte(NOMS.barres).waitFor(); await sleep(300); anchor(200.9);
      // ---------- 201-203,1 : carte « Catégories vendues au Texas » → Déplacer vers l'onglet → Onglet 2
      const cb = carte(NOMS.barres).first();
      await hoverAt(201.4, cb, { dur: 0.4, ox: 0.5, oy: 0.3 });
      await sleep(300); await shot('outils_carte');
      const dep = cb.getByRole('img', { name: 'move_card icon' }).first();
      await clickAt(202.1, dep, { dur: 0.4 });
      await sleep(300); await shot('menu_deplacer');
      const o2 = page.getByRole('menuitem', { name: 'Onglet 2' }).or(page.getByText('Onglet 2', { exact: true }).filter({ visible: true }).last()).first();
      await clickAt(203.1, o2, { dur: 0.4 });
      await carte(NOMS.barres).waitFor({ state: 'detached', timeout: 10000 }).catch(() => log('carte non déplacée ?'));
      await sleep(500); await peint(); anchor(203.5);
      await shot('carte_deplacee');
      // ---------- 206,3 : filtre « Date » → « Date relative » ; 211,4 : colonne de « Commandes par État »
      const filtre = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      await hoverAt(205.5, null, { xy: vid(1200, 200), dur: 1.0 });
      await hoverAt(206.0, filtre, { dur: 0.3 });
      await clickAt(206.3, filtre, { dur: 0.1 });
      await sleep(400); await shot('types_filtre');
      const date = page.getByText('Sélecteur de date', { exact: true }).filter({ visible: true }).first();
      await clickAt(207.3, date, { dur: 0.5 });
      await page.getByText('Opérateur de filtre', { exact: true }).waitFor(); await peint(); anchor(207.5);
      await shot('reglages_filtre');
      // « Relative Date » de l'original : opérateur du filtre « Date relative »
      const oper = page.getByText('Opérateur de filtre', { exact: true }).locator('xpath=following::input[1]');
      await clickAt(208.3, oper, { dur: 0.5 });
      const rel = page.getByRole('option', { name: /^Date relative/ }).filter({ visible: true }).first();
      await rel.waitFor(); await peint(); anchor(208.45);
      await shot('operateurs');
      await clickAt(209.3, rel, { dur: 0.5 });
      await rel.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {}); await peint(); anchor(209.45);
      await shot('date_relative');
      // ---------- 211,4 : colonne de la carte « Commandes par État » → Created At ; connexion automatique ; Terminé
      const sel = (n) => carte(n).getByRole('button', { name: /^Sélectionner/ }).first();
      await clickAt(211.4, sel(NOMS.carte), { dur: 0.8 });
      await sleep(400); await shot('colonnes_carte');
      const ca = page.getByText('Created At', { exact: true }).filter({ visible: true }).first();
      await clickAt(212.1, ca, { dur: 0.4 });
      await sleep(400); await shot('colonne_choisie');
      // 0.65.6.2 : connexion automatique (notification « Le filtre a été connecté automatiquement… »), comme l'original ;
      // prise 1 : pas toujours faite à temps -> attente, puis connexion manuelle de la courbe en repli
      const libre = () => carte(NOMS.courbe).getByRole('button', { name: /^Sélectionner/ });
      for (let i = 0; i < 40 && (await vis(libre())); i++) await sleep(100);
      if (await vis(libre())) {
        log('connexion automatique absente : courbe reliée à la main');
        await clickAt(212.7, libre().first(), { dur: 0.4 });
        await clickAt(213.1, page.getByText('Created At', { exact: true }).filter({ visible: true }).first(), { dur: 0.3 });
      }
      await sleep(300); await shot('connectes');
      await sleep(400); await shot('connectes');
      await clickAt(213.6, page.getByRole('button', { name: 'Terminé', exact: true }).filter({ visible: true }).first(), { dur: 0.5 });
      // ---------- 216,15 : Sauvegarder
      const sauver = page.getByRole('button', { name: 'Sauvegarder', exact: true }).first();
      await hoverAt(215.0, sauver, { dur: 1.0 });
      await clickAt(216.15, sauver, { dur: 0.1 });
      await page.getByText(/Vous êtes en train d.éditer/).waitFor({ state: 'hidden', timeout: 15000 });
      await peint(); anchor(216.4);
      await sleep(600); await peint(); anchor(217.25);
      await shot('tdb_lecture');
    },

    async lecture() {
      const page = P();
      // ---------- 219,6 : filtre « Date » → Cette année
      const widget = page.getByTestId('dashboard-parameters-widget-container').getByText('Date', { exact: true }).first();
      await hoverAt(218.75, widget, { dur: 1.0 });
      await clickAt(219.6, widget, { dur: 0.1 });
      await sleep(400); await shot('popover_date');
      const annee = page.getByRole('dialog').filter({ visible: true }).last().getByText(/^Année$/).last();
      await hoverAt(220.4, annee, { dur: 0.4 });
      await clickAt(220.9, annee, { dur: 0.1 });
      await sleep(1500); await peint(); anchor(221.5);
      await shot('cette_annee');
      // ---------- 222-237 : courbe, Texas, dernier point
      const courbe = page.getByTestId('dashcard').filter({ hasText: NOMS.courbe }).first();
      const bc = await courbe.boundingBox();
      await hoverAt(222.5, null, { xy: { x: bc.x + bc.width * 0.5, y: bc.y + bc.height * 0.55 }, dur: 1.0 });
      const tx = await etat();
      if (tx) { await hoverAt(224.0, null, { xy: tx, dur: 1.0 }); await P().mouse.move(tx.x + 2, tx.y + 1); }
      await shot('texas_annee');
      await hoverAt(228.0, null, { xy: { x: bc.x + bc.width * 0.7, y: bc.y + bc.height * 0.6 }, dur: 2.0 });
      await hoverAt(230.0, null, { xy: { x: bc.x + bc.width * 0.93, y: bc.y + bc.height * 0.5 }, dur: 1.5 });
      await shot('courbe_annee');
      await hoverAt(234.0, null, { xy: vid(1300, 260), dur: 3.0 });
    },

    async partage() {
      const page = P();
      // téléchargement neutralisé (pas de bulle de Chrome)
      await page.evaluate(() => {
        const vise = (a) => a instanceof HTMLAnchorElement && (a.download || /^blob:/.test(a.href));
        const od = EventTarget.prototype.dispatchEvent;
        EventTarget.prototype.dispatchEvent = function (e) { if (e && e.type === 'click' && vise(this)) { window.__dl = (window.__dl || 0) + 1; return true; } return od.call(this, e); };
        const o = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () { if (vise(this)) { window.__dl = (window.__dl || 0) + 1; return; } return o.call(this); };
        window.open = ((wo) => function (u, ...r) { if (/^blob:/.test(String(u))) { window.__dl = (window.__dl || 0) + 1; return null; } return wo.call(window, u, ...r); })(window.open);
      });
      // ---------- 238,3 : menu de partage (export PDF en 0.65 ; « … » dans l'original) → 240 : Exporter l'onglet en PDF
      const part = page.getByLabel('Part', { exact: true }).first();
      await hoverAt(237.5, part, { dur: 1.5 });
      await clickAt(238.3, part, { dur: 0.1 });
      await sleep(300); await shot('menu_partage');
      const pdf = page.getByRole('menuitem', { name: /Exporter l.onglet en PDF/ }).filter({ visible: true }).first();
      await hoverAt(239.3, pdf, { dur: 0.5, ox: 0.35 });
      await clickAt(240.0, pdf, { dur: 0.1, ox: 0.35 });
      await sleep(600); await shot('export_pdf');
      log('téléchargements interceptés :', await page.evaluate(() => window.__dl || 0));
      // ---------- 242,6 : Abonnements
      const abo = page.getByLabel('Abonnements', { exact: true }).first();
      await hoverAt(241.8, abo, { dur: 1.0 });
      await clickAt(242.6, abo, { dur: 0.1 });
      await at(243.0);
      const toast = page.getByRole('status').filter({ hasText: /Terminé|Téléchargement/ }).getByRole('button', { name: /Fermer|close/i });
      if (await vis(toast.first())) await toast.first().dispatchEvent('click').catch(() => {});
      else await page.evaluate(() => document.querySelectorAll('[role=status], [data-testid*=toast], [class*=Toast]').forEach(e => { if (/Terminé|Téléchargement/.test(e.textContent)) e.style.display = 'none'; }));
      anchor(243.0);
      await sleep(500); await shot('abonnements');
      await hoverAt(244.5, null, { xy: vid(1580, 330), dur: 1.5 });
      // ---------- 250,4 : menu de partage (lien public, intégration) ; zoom ×2
      await hoverAt(249.75, part, { dur: 1.2 });
      await clickAt(250.4, part, { dur: 0.1 });
      await sleep(400); await shot('menu_partage_2');
      await at(258.5); await page.keyboard.press('Escape'); anchor(258.5);
      await sleep(300); await shot('fin');
      await at(281.0); anchor(281.0);
    },
  };
  /** centre du Texas sur la carte choroplèthe : plus grand chemin SVG du centre-sud de la carte (pas de nom accessible ;
   *  pas de balayage au survol, qui serait filmé) */
  async function etat() {
    return P().evaluate(() => {
      let svg = null;
      for (const s of document.querySelectorAll('main svg')) { const r = s.getBoundingClientRect(); if (!svg || r.width * r.height > svg.width * svg.height) svg = r; }
      let best = null;
      for (const p of document.querySelectorAll('main svg path')) {
        const b = p.getBoundingClientRect(), cx = (b.x + b.width / 2 - svg.x) / svg.width, cy = (b.y + b.height / 2 - svg.y) / svg.height;
        if (cx > 0.33 && cx < 0.6 && cy > 0.5 && cy < 0.97 && b.width < svg.width / 3 && (!best || b.width * b.height > best.width * best.height)) best = b;
      }
      // le centre du rectangle tombe dans le Texas (un peu au-dessus, hors du golfe)
      return best && { x: best.x + best.width * 0.5, y: best.y + best.height * 0.42 };
    });
  }
  async function legende() {
    return P().evaluate(() => {
      const t = [...document.querySelectorAll('main *')].filter(e => e.children.length === 0 && /^\d+ ?\+$/.test((e.textContent || '').trim())).pop();
      if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.x - 12, y: r.y + r.height / 2 };
    });
  }
  /** barre d'un graphique en barres : x du libellé de l'axe, y à mi-hauteur de la barre */
  async function barre(nom) {
    return P().evaluate((nom) => {
      const t = [...document.querySelectorAll('main svg text')].find(e => e.textContent.trim() === nom);
      if (!t) return null;
      const r = t.getBoundingClientRect(), cx = r.x + r.width / 2;
      let best = null;
      for (const p of document.querySelectorAll('main svg path')) {
        const b = p.getBoundingClientRect();
        if (b.width > 15 && b.height > 4 && b.x <= cx && b.x + b.width >= cx && b.y + b.height <= r.y + 2 && b.height < 2000) {
          if (!best || b.height > best.height) best = { x: b.x + b.width / 2, y: b.y, height: b.height };
        }
      }
      return best && { x: best.x, y: best.y + Math.min(best.height * 0.5, 120), yBas: best.y + best.height };
    }, nom);
  }
};
