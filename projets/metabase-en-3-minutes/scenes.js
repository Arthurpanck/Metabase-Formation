/**
 * « Metabase en 3 minutes » : vidéo d'ouverture de la playlist Débutant (Metabase 0.65 en français, édition libre).
 * Fusion de « Metabase en 2 minutes » et de « Démo Metabase en 5 minutes » : le fil narratif de la démo (une boutique,
 * une question, une carte, un tableau de bord, le partage), resserré, avec les meilleurs moments de la visite express
 * (changer de visualisation en un clic, zoom sur une période, clic sur une barre jusqu'aux enregistrements).
 *
 * Création : pas de vidéo d'origine unique. Les instants T.xxx sont ceux de la VOIX française (mots relevés par Whisper
 * sur voix_fr.wav, temps.json) ; à défaut, les valeurs par défaut ci-dessous (estimation à 13 caractères/s).
 * clic/survol(t, …) : le curseur ARRIVE sur la cible à t (trajet ≥ 0,6 s), puis ≈ 0,35 s de pause avant le clic (règle 7).
 * Départ : compte neuf (nouvel_utilisateur.py) après preparer_donnees.py --reset ; collection vide « Boutique Acme ».
 */
const fs = require('fs');
const path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, dragAt, at, anchor, shot, moveTo, box, vis, sleep, log } = M;
  const P = () => M.page;
  const NOMS = { courbe: 'Valeur des commandes', carte: 'Commandes par État', collection: 'Boutique Acme', tdb: 'Nos stats' };

  // ------------------------------------------------------------------ instants (s) : voix FR
  const T = {
    debut: 7.6,                                              // fin de la carte de titre : le curseur apparaît
    bases: 11.0, sdb: 13.4, orders: 17.4,
    total: 22.4, somme: 24.8, survol_courbe: 27.5,
    visu: 33.2, barres: 34.8, aire: 36.0, courbe: 37.6, termine_visu: 38.8,
    sauver1: 40.0, nom1: 40.9, taper1: [41.2, 42.4],
    ou1: 43.6, acme: 45.0, nv_tdb: 46.6, taper_tdb: [47.3, 48.0], creer: 48.6, selection1: 49.3, ok1: 50.1,
    survol_tdb: 52.5, sauver_tdb1: 55.2,
    nouveau: 61.0, sql: 62.6, question: 65.0,
    sdb2: 67.4, orders2: 68.6, joindre: 70.0, sdb3: 71.2, people: 72.4,
    filtre: 72.8, f_total: 73.8, f_op: 74.8, f_sup: 75.6, f_champ: 76.4, f_ajout: 77.8,
    fonction: 79.0, nb_lignes: 80.0, grouper: 81.2, g_people: 82.2, g_state: 83.2,
    visualiser: 84.8, texas: 90.0,
    sauver2: 93.2, nom2: 93.9, taper2: [94.1, 95.3], ok2: 96.5,
    redim: [99.5, 1.0], f_bouton: 106, f_date: 107, f_sel: 108, f_col: 109, f_auto: 110, f_fini: 111, sauver_tdb2: 112,
    date_widget: 140, date_12: 141.5,
    brosse: [106.0, 1.3], retour1: 111.0,
    tx_clic: 113.3, ventiler: 114.5, categorie: 115.5, product: 116.3, category: 117.2,
    survol_gizmo: 120.5, gizmo: 122.0, voir: 123.5, survol_table: 126.5, retour2: 130.0,
    part: 132.5, pdf: 134.0, lien: 135.6,
    abo: 138.4, email: 139.8, envoye: 141.0, jours: 142.0,
    fin: 151.0,
  };
  const ft = path.join(__dirname, 'temps.json');
  if (fs.existsSync(ft)) Object.assign(T, JSON.parse(fs.readFileSync(ft, 'utf8')));

  // ------------------------------------------------------------------ outils
  const clic = (t, loc, o = {}) => clickAt(t, loc, { dur: 0.7, pause: M.DEBUG ? 50 : 350, ...o });
  const survol = (t, loc, o = {}) => hoverAt(t, loc, { dur: 0.7, ...o });
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const bouton = (n, o = {}) => P().getByRole('button', { name: n, ...o }).filter({ visible: true }).last();
  const carte = (n) => P().getByTestId('dashcard').filter({ hasText: n });
  /** deux images peintes : l'ancre suivante correspond à ce qui est VU */
  const peint = async () => { await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {}); await sleep(80); };
  const ancre = async (t) => { await peint(); anchor(t); };
  /** saisie lettre par lettre (t → tFin) */
  async function taper(t, txt, tFin) {
    await at(t); anchor(t);
    const ms = Math.max(30, ((tFin - t) * 1000) / txt.length);
    await P().keyboard.type(txt, { delay: M.DEBUG ? 0 : ms * 0.8 });
    await at(tFin); anchor(tFin);
  }
  /** éléments absents de la démo (IA) masqués ; faute de traduction « Aujourd''hui » */
  const masques = () => P().evaluate(() => {
    if (window.__masques) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('button').forEach(e => { if (/Metabot/.test(e.getAttribute('aria-label') || '')) e.style.display = 'none'; });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|^Document$/.test(e.textContent.trim())) e.style.display = 'none'; });
      document.querySelectorAll('[title]').forEach(e => e.removeAttribute('title'));
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (n.nodeValue.includes("''")) n.nodeValue = n.nodeValue.replace(/''/g, "'");
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});
  const curseur = (v) => P().evaluate((v) => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, v).catch(() => {});

  /** fenêtre d'enregistrement : Sauvegarder, nom ; destination éventuelle (fonction) ; Sauvegarder */
  async function enregistrer(t, nom, destination) {
    const page = P();
    await clic(t.sauver, page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first(), { dur: 0.8 });
    const champ = dlg().getByRole('textbox').first();
    await champ.waitFor(); await sleep(250); await ancre(t.sauver + 0.35);
    await shot('fenetre_enregistrer');
    await clic(t.nom, champ, { dur: 0.6, ox: 0.6 });
    await page.keyboard.press('Control+A');
    await taper(t.taper[0], nom, t.taper[1]);
    if (destination) await destination();
    await shot('pret_a_enregistrer');
    await clic(t.ok, dlg().getByRole('button', { name: 'Sauvegarder', exact: true }), { dur: 0.7 });
    await page.getByText(/Vous êtes en train d.éditer/).waitFor({ timeout: 20000 });
    await page.getByTestId('dashcard').filter({ hasText: nom }).first().waitFor({ timeout: 20000 });
    await sleep(600); await ancre(t.ok + 0.6);
  }

  return {
    async accueil() {
      const page = P();
      await page.getByRole('link', { name: /Bases de données/ }).first().waitFor({ timeout: 60000 });
      await masques();
      await moveTo(M.cfg.viewport.w * 0.62, M.cfg.viewport.h * 0.62, 0.05);
      await curseur(false);
      await sleep(1500);
      M.recaler(0); anchor(0); await shot('depart');
      // carte de titre au montage jusqu'à T.debut : l'accueil (« Salut, Clémence ») est déjà là dessous
      await at(T.debut - 0.8); await curseur(true);
      await survol(T.bases - 0.9, null, { xy: { x: 260, y: 300 }, dur: 1.2 });
      const bd = page.getByRole('link', { name: /Bases de données/ }).first();
      await clic(T.bases, bd, { dur: 0.7 });
      const sdb = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).last();
      await sdb.waitFor(); await ancre(T.bases + 0.4);
      await shot('bases');
      await clic(T.sdb, sdb, { dur: 0.9 });
      const orders = page.getByText('Orders', { exact: true }).filter({ visible: true }).first();
      await orders.waitFor(); await ancre(T.sdb + 0.4);
      await shot('tables');
      await survol(T.orders - 1.2, page.getByText('Invoices', { exact: true }).filter({ visible: true }).first(), { dur: 0.8 });
      await clic(T.orders, orders, { dur: 0.8 });
      const tot = page.getByTestId('header-cell').getByText('Total', { exact: true });
      await tot.waitFor({ timeout: 30000 }); await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 });
      if (await page.locator('[data-testid="main-navbar-root"]').filter({ visible: true }).count().catch(() => 0)) await page.keyboard.press('[').catch(() => {});
      await sleep(300); await ancre(T.orders + 0.6);
      await shot('table_orders');
    },

    async courbe() {
      const page = P();
      const tot = page.getByTestId('header-cell').getByText('Total', { exact: true });
      await survol(T.total - 1.4, null, { xy: { x: 640, y: 330 }, dur: 1.0 });
      await clic(T.total, tot, { dur: 0.9 });
      const somme = page.getByText('Somme au fil du temps', { exact: true }).filter({ visible: true }).first();
      await somme.waitFor(); await ancre(T.total + 0.3);
      await shot('menu_total');
      await clic(T.somme, somme, { dur: 0.9 });
      await page.locator('[data-testid="chart-container"] svg path').nth(10).waitFor({ timeout: 30000 });
      await sleep(200); await ancre(T.somme + 0.6);
      await shot('courbe');
      const ch = await page.getByTestId('chart-container').first().boundingBox();
      await survol(T.survol_courbe, null, { xy: { x: ch.x + ch.width * 0.45, y: ch.y + ch.height * 0.55 }, dur: 1.4 });
      await survol(T.survol_courbe + 2.2, null, { xy: { x: ch.x + ch.width * 0.86, y: ch.y + ch.height * 0.3 }, dur: 2.0 });
      // ---------- changer de visualisation en un clic
      await clic(T.visu, page.getByText('Visualisation', { exact: true }).filter({ visible: true }).last(), { dur: 1.0 });
      const type = (n) => page.getByText(n, { exact: true }).filter({ visible: true }).first();
      await type('Barres').waitFor(); await ancre(T.visu + 0.4);
      await shot('types');
      await clic(T.barres, type('Barres'), { dur: 0.8, dy: -36 });
      await sleep(300); await ancre(T.barres + 0.5); await shot('barres');
      await clic(T.aire, type('Aire'), { dur: 0.7, dy: -36 });
      await sleep(300); await ancre(T.aire + 0.5); await shot('aire');
      await clic(T.courbe, type('Courbe'), { dur: 0.7, dy: -36 });
      await sleep(300); await ancre(T.courbe + 0.5); await shot('courbe_de_nouveau');
      // QA : pas de clic sur « Terminé » (panneau des types laissé ouvert) : un geste muet de moins avant « Sauvegarder »
    },

    async enregistrer_courbe() {
      const page = P();
      await enregistrer({ sauver: T.sauver1, nom: T.nom1, taper: T.taper1, ok: T.ok1 }, NOMS.courbe, async () => {
        const ou = dlg().getByText(/Où souhaitez-vous enregistrer/).locator('xpath=following::*[self::button or @role="button"][1]');
        await clic(T.ou1, ou, { dur: 0.7 });
        const acme = dlg().getByText(NOMS.collection, { exact: true }).first();
        await acme.waitFor(); await sleep(400); await ancre(T.ou1 + 0.4);
        await shot('selecteur');
        await clic(T.acme, acme, { dur: 0.8 });
        await clic(T.nv_tdb, bouton(/Nouveau tableau de bord/), { dur: 0.9 });
        const nomTdb = dlg().getByRole('textbox').first();
        await nomTdb.waitFor(); await ancre(T.nv_tdb + 0.3);
        await shot('nouveau_tdb');
        await taper(T.taper_tdb[0], NOMS.tdb, T.taper_tdb[1]);
        await clic(T.creer, bouton('Créer', { exact: true }), { dur: 0.6 });
        const sel = bouton(/^Sélectionner ce tableau de bord/);
        await sel.waitFor(); await ancre(T.creer + 0.3);
        await shot('tdb_cree');
        await clic(T.selection1, sel, { dur: 0.6 });
        await page.getByText(/Sélectionner une collection ou un tableau de bord/).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        await ancre(T.selection1 + 0.3);
      });
      await masques();
      await shot('tdb_edition');
      const c1 = carte(NOMS.courbe).first();
      await survol(T.survol_tdb, c1, { dur: 1.4, ox: 0.6, oy: 0.55 });
      await clic(T.sauver_tdb1, page.getByRole('button', { name: 'Sauvegarder', exact: true }).first(), { dur: 1.2 });
      await page.getByText(/Vous êtes en train d.éditer/).waitFor({ state: 'hidden', timeout: 15000 });
      await ancre(T.sauver_tdb1 + 0.4);
      await shot('tdb_lecture');
    },

    async question() {
      const page = P();
      await masques();
      // ---------- Nouveau → (Requête SQL, survolée) → Question
      await survol(T.nouveau - 1.2, null, { xy: { x: 900, y: 200 }, dur: 1.2 });
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await clic(T.nouveau, nouveau, { dur: 0.8 });
      const question = page.getByRole('menuitem', { name: /Question/ }).first();
      await question.waitFor(); await ancre(T.nouveau + 0.3);
      await shot('menu_nouveau');
      await survol(T.sql, page.getByRole('menuitem', { name: /Requête SQL/ }).first(), { dur: 0.8, ox: 0.35 });
      await clic(T.question, question, { dur: 0.8, ox: 0.35 });
      const sdb = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).last();
      await sdb.waitFor({ timeout: 15000 }); await ancre(T.question + 0.4);
      await shot('choisir_donnees');
      await clic(T.sdb2, sdb, { dur: 0.8 });
      const orders = page.getByText('Orders', { exact: true }).filter({ visible: true }).last();
      await orders.waitFor(); await ancre(T.sdb2 + 0.3);
      await clic(T.orders2, orders, { dur: 0.7 });
      const joindre = page.getByLabel('Joindre des données').first();
      await joindre.waitFor(); await ancre(T.orders2 + 0.4);
      await shot('carnet');
      await clic(T.joindre, joindre, { dur: 0.8 });
      await sleep(400);
      // QA : « Sample Database » du sélecteur de jointure = un geste à part (T.sdb3), plus deux clics en 0,3 s
      let people = page.getByText('People', { exact: true }).filter({ visible: true }).last();
      if (!(await vis(people))) {
        const sd = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).last();
        await sd.waitFor(); await ancre(T.joindre + 0.4); await shot('selecteur_jointure');
        await clic(T.sdb3, sd, { dur: 0.7 });
      } else {
        await ancre(T.joindre + 0.4);
        await survol(T.sdb3, people, { dur: 0.7 });
      }
      people = page.getByText('People', { exact: true }).filter({ visible: true }).last();
      await people.waitFor(); await sleep(150); await ancre(T.sdb3 + 0.4); await shot('jointure');
      await clic(T.people, people, { dur: 0.7 });
      await page.getByText(/Ajoutez des filtres pour affiner votre réponse/).first().waitFor();
      await ancre(T.people + 0.5); await shot('joint');
      // ---------- filtre Total > 100
      await clic(T.filtre, page.getByText(/Ajoutez des filtres pour affiner votre réponse/).first(), { dur: 0.8 });
      const totalCol = dlg().getByText('Total', { exact: true }).first();
      await totalCol.waitFor(); await ancre(T.filtre + 0.3);
      await shot('colonnes_filtre');
      await clic(T.f_total, totalCol, { dur: 0.6 });
      const op = page.getByRole('button', { name: 'Opérateur de filtre' }).filter({ visible: true }).last();
      await op.waitFor(); await ancre(T.f_total + 0.3);
      await clic(T.f_op, op, { dur: 0.6 });
      const sup = page.getByRole('menuitem', { name: 'Supérieur à', exact: true });
      await sup.waitFor(); await ancre(T.f_op + 0.3);
      await shot('operateurs');
      await clic(T.f_sup, sup, { dur: 0.6 });
      const champ = dlg().getByRole('textbox').first();
      await clic(T.f_champ, champ, { dur: 0.6 });
      await at(T.f_champ + 0.4); anchor(T.f_champ + 0.4);
      await page.keyboard.type('100', { delay: M.DEBUG ? 0 : 120 }); anchor(T.f_champ + 0.8);
      await clic(T.f_ajout, dlg().getByRole('button', { name: /Ajouter un filtre/ }), { dur: 0.7 });
      await page.getByText(/Total est supérieur à 100/).first().waitFor(); await ancre(T.f_ajout + 0.4);
      await shot('filtre_ajoute');
      // ---------- Nombre de lignes par People → State
      await clic(T.fonction, page.getByText(/Choisissez une fonction ou une métrique/).first(), { dur: 0.8 });
      const nb = page.getByText('Nombre de lignes', { exact: true }).filter({ visible: true }).last();
      await nb.waitFor(); await ancre(T.fonction + 0.3);
      await shot('mesures');
      await clic(T.nb_lignes, nb, { dur: 0.6 });
      const grp = page.getByText(/Choisissez une colonne pour regrouper par/).first();
      await grp.waitFor(); await ancre(T.nb_lignes + 0.3);
      await clic(T.grouper, grp, { dur: 0.8 });
      const pers = dlg().getByText(/^(People - User|User|People)$/).last();
      await pers.waitFor(); await ancre(T.grouper + 0.3);
      await shot('colonnes_regroupement');
      await clic(T.g_people, pers, { dur: 0.6 });
      const state = dlg().getByText('State', { exact: true }).filter({ visible: true }).last();
      await state.waitFor(); await ancre(T.g_people + 0.3);
      await clic(T.g_state, state, { dur: 0.6 });
      await page.getByText(/State/).first().waitFor(); await ancre(T.g_state + 0.3);
      await shot('carnet_fini');
      await clic(T.visualiser, page.getByRole('button', { name: 'Visualiser' }).first(), { dur: 0.9 });
      await page.waitForFunction(() => document.querySelectorAll('main svg path').length > 40, null, { timeout: 30000 });
      await sleep(600); await ancre(T.visualiser + 0.8);
      await shot('carte');
      // ---------- le Texas (infobulle)
      let tx = await etat();
      for (let i = 0; i < 20; i++) { await sleep(150); const t2 = await etat(); if (t2 && tx && Math.abs(t2.x - tx.x) < 1 && Math.abs(t2.y - tx.y) < 1) break; tx = t2; }
      await survol(T.texas - 1.0, null, { xy: { x: tx.x - 40, y: tx.y + 120 }, dur: 1.2 });
      await survol(T.texas, null, { xy: tx, dur: 0.8 });
      await P().mouse.move(tx.x + 2, tx.y + 1);
      await shot('infobulle_texas');
      // ---------- enregistrée dans « Nos stats »
      await enregistrer({ sauver: T.sauver2, nom: T.nom2, taper: T.taper2, ok: T.ok2 }, NOMS.carte, async () => {
        const ou = dlg().getByText(/Où souhaitez-vous enregistrer/).locator('xpath=following::*[self::button or @role="button"][1]');
        if (!/Nos stats/.test(await ou.innerText().catch(() => ''))) {
          log('destination par défaut :', await ou.innerText().catch(() => '?'), '-> Nos stats');
          await clic(T.taper2[1] + 0.3, ou, { dur: 0.5 });
          await clic(T.taper2[1] + 0.9, dlg().getByText(NOMS.collection, { exact: true }).first(), { dur: 0.4 });
          await clic(T.taper2[1] + 1.4, dlg().getByText(NOMS.tdb, { exact: true }).first(), { dur: 0.4 });
          await clic(T.taper2[1] + 1.9, bouton(/^Sélectionner ce tableau de bord/), { dur: 0.4 });
          await page.getByText(/Sélectionner une collection ou un tableau de bord/).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
        }
      });
    },

    async tableau_de_bord() {
      const page = P();
      await masques();
      await shot('deux_cartes_edition');
      // ---------- agrandir les deux cartes (coin bas-droit), à la même hauteur
      const c1 = await carte(NOMS.courbe).first().boundingBox();
      log('carte courbe', JSON.stringify(c1));
      const haut = c1.height * 0.6;
      await survol(T.redim[0] - 0.6, null, { xy: { x: c1.x + c1.width * 0.6, y: c1.y + c1.height * 0.6 }, dur: 1.0 });
      await dragAt(T.redim[0], { x: c1.x + c1.width - 5, y: c1.y + c1.height - 5 }, { x: c1.x + c1.width - 5, y: c1.y + c1.height - 5 + haut }, T.redim[1]);
      await sleep(400); await ancre(T.redim[0] + 1.25 + T.redim[1]);
      const cb = await carte(NOMS.carte).first().boundingBox();
      const t2 = T.redim[0] + 1.6 + T.redim[1];
      await dragAt(t2, { x: cb.x + cb.width - 5, y: cb.y + cb.height - 5 }, { x: cb.x + cb.width - 5, y: c1.y + c1.height - 5 + haut }, T.redim[1]);
      await sleep(500); await ancre(t2 + 1.25 + T.redim[1]);
      log('cartes agrandies', JSON.stringify(await carte(NOMS.courbe).first().boundingBox()), JSON.stringify(await carte(NOMS.carte).first().boundingBox()));
      await shot('redimensionnees');
      // ---------- filtre de date relié aux deux graphiques (connexion automatique proposée par Metabase)
      await clic(T.f_bouton, page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' }), { dur: 1.0 });
      const sdate = page.getByText('Sélecteur de date', { exact: true }).filter({ visible: true }).first();
      await sdate.waitFor(); await ancre(T.f_bouton + 0.3);
      await shot('types_filtre');
      await clic(T.f_date, sdate, { dur: 0.7 });
      const selC = carte(NOMS.courbe).getByRole('button', { name: /^Sélectionner/ }).first();
      await selC.waitFor(); await ancre(T.f_date + 0.4);
      await shot('reglages_filtre');
      await clic(T.f_sel, selC, { dur: 0.8 });
      const ca = page.getByText('Created At', { exact: true }).filter({ visible: true }).first();
      await ca.waitFor(); await ancre(T.f_sel + 0.3);
      await shot('colonnes_filtre_tdb');
      await clic(T.f_col, ca, { dur: 0.6 });
      const auto = page.getByRole('button', { name: 'Connexion automatique' }).filter({ visible: true }).first();
      await auto.waitFor({ timeout: 8000 }).catch(() => {});
      await ancre(T.f_col + 0.4);
      await shot('proposition_connexion');
      if (await vis(auto)) await clic(T.f_auto, auto, { dur: 0.8 });
      else {
        log('pas de « Connexion automatique » : carte reliée à la main');
        await clic(T.f_auto, carte(NOMS.carte).getByRole('button', { name: /^Sélectionner/ }).first(), { dur: 0.6 });
        await clic(T.f_auto + 0.6, page.getByText('Created At', { exact: true }).filter({ visible: true }).first(), { dur: 0.4 });
      }
      await sleep(400); await ancre(T.f_auto + 0.4);
      await shot('filtre_relie');
      await clic(T.f_fini, bouton('Terminé', { exact: true }), { dur: 0.8 });
      await clic(T.sauver_tdb2, page.getByRole('button', { name: 'Sauvegarder', exact: true }).first(), { dur: 1.0 });
      await page.getByText(/Vous êtes en train d.éditer/).waitFor({ state: 'hidden', timeout: 15000 });
      await sleep(500); await ancre(T.sauver_tdb2 + 0.6);
      await shot('tdb_deux_cartes');
    },

    async interactif() {
      const page = P();
      // ---------- zoom sur une période (sélection à la souris sur la courbe) → question zoomée → retour
      const bc = await carte(NOMS.courbe).first().boundingBox();
      const y = bc.y + bc.height * 0.5;
      await survol(T.brosse[0] - 0.4, null, { xy: { x: bc.x + bc.width * 0.5, y }, dur: 1.2 });
      await dragAt(T.brosse[0], { x: bc.x + bc.width * 0.52, y }, { x: bc.x + bc.width * 0.82, y }, T.brosse[1]);
      await page.getByRole('link', { name: /Retour à/ }).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await page.getByTestId('chart-container').first().waitFor({ timeout: 20000 });
      await sleep(900); await ancre(T.brosse[0] + 1.25 + T.brosse[1] + 0.5);
      await shot('zoom_periode');
      const ch = await page.getByTestId('chart-container').first().boundingBox();
      await survol(T.retour1 - 1.8, null, { xy: { x: ch.x + ch.width * 0.55, y: ch.y + ch.height * 0.45 }, dur: 1.2 });
      await clic(T.retour1, page.getByRole('link', { name: /Retour à/ }).filter({ visible: true }).first(), { dur: 1.0 });
      await carte(NOMS.carte).first().waitFor({ timeout: 20000 });
      await page.waitForFunction(() => document.querySelectorAll('[data-testid=dashcard] svg path').length > 40, null, { timeout: 30000 });
      await sleep(600); await ancre(T.retour1 + 0.8);
      await shot('retour_tdb');
      // ---------- clic sur le Texas → Ventiler par… → Product → Category → barres
      let tx = await etat(NOMS.carte);
      for (let i = 0; i < 20; i++) { await sleep(150); const t2 = await etat(NOMS.carte); if (t2 && tx && Math.abs(t2.x - tx.x) < 1 && Math.abs(t2.y - tx.y) < 1) break; tx = t2; }
      await clic(T.tx_clic, null, { xy: tx, dur: 1.0 });
      const ventiler = page.getByText(/^Ventiler par/).filter({ visible: true }).first();
      await ventiler.waitFor(); await ancre(T.tx_clic + 0.3);
      await shot('menu_texas');
      await clic(T.ventiler, ventiler, { dur: 0.6 });
      const cat = page.getByText(/^Catégorie$/).filter({ visible: true }).last();
      await cat.waitFor(); await ancre(T.ventiler + 0.3);
      await clic(T.categorie, cat, { dur: 0.6 });
      const product = page.getByText(/^(Product|Products)$/).filter({ visible: true }).last();
      await product.waitFor(); await ancre(T.categorie + 0.3);
      await shot('colonnes_categorie');
      await clic(T.product, product, { dur: 0.6 });
      const category = page.getByText('Category', { exact: true }).filter({ visible: true }).last();
      await category.waitFor(); await ancre(T.product + 0.3);
      await clic(T.category, category, { dur: 0.6 });
      await page.waitForFunction(() => [...document.querySelectorAll('main svg text')].some(e => e.textContent.trim() === 'Gizmo'), null, { timeout: 30000 });
      await sleep(400); await ancre(T.category + 0.9);
      await shot('barres_texas');
      // ---------- clic sur la barre Gizmo → Voir ces enregistrements
      const gz = await barre('Gizmo');
      await survol(T.survol_gizmo, null, { xy: { x: gz.x, y: gz.yBas + 40 }, dur: 1.2 });
      await survol(T.gizmo - 0.7, null, { xy: gz, dur: 0.8 });
      await clic(T.gizmo, null, { xy: { x: gz.x + 2, y: gz.y + 1 }, dur: 0.3 });
      const voir = page.getByText('Voir ces enregistrements').filter({ visible: true }).first();
      await voir.waitFor(); await ancre(T.gizmo + 0.3);
      await shot('menu_gizmo');
      await clic(T.voir, voir, { dur: 0.7 });
      await page.getByText(/Category is Gizmo|Category est Gizmo/).first().waitFor({ timeout: 20000 });
      await page.getByTestId('cell-data').first().waitFor({ timeout: 20000 });
      await sleep(400); await ancre(T.voir + 0.8);
      await shot('enregistrements');
      await survol(T.survol_table, null, { xy: { x: 700, y: 330 }, dur: 1.5 });
      await survol(T.survol_table + 1.8, null, { xy: { x: 1000, y: 420 }, dur: 1.5 });
      await clic(T.retour2, page.getByRole('link', { name: /Retour à/ }).filter({ visible: true }).first(), { dur: 1.2 });
      await carte(NOMS.carte).first().waitFor({ timeout: 20000 });
      await page.waitForFunction(() => document.querySelectorAll('[data-testid=dashcard] svg path').length > 40, null, { timeout: 30000 });
      await sleep(500); await ancre(T.retour2 + 0.8);
      await shot('retour_tdb_2');
    },

    async filtre_date() {
      const page = P();
      // ---------- le filtre de date : « 12 derniers mois »
      const w = page.getByTestId('dashboard-parameters-widget-container').getByText('Date', { exact: true }).first();
      await clic(T.date_widget, w, { dur: 1.0 });
      const douze = page.getByText('12 derniers mois', { exact: true }).filter({ visible: true }).first();
      await douze.waitFor(); await ancre(T.date_widget + 0.3);
      await shot('choix_date');
      await clic(T.date_12, douze, { dur: 0.8 });
      await page.getByText(/12 mois précédents/).first().waitFor({ timeout: 15000 });
      await sleep(1200); await ancre(T.date_12 + 1.2);
      await shot('douze_mois');
      const bc = await carte(NOMS.courbe).first().boundingBox();
      await survol(T.date_12 + 2.6, null, { xy: { x: bc.x + bc.width * 0.85, y: bc.y + bc.height * 0.35 }, dur: 1.2 });
    },

    async partage() {
      const page = P();
      // téléchargements neutralisés par précaution (pas de bulle de Chrome)
      await page.evaluate(() => {
        const vise = (a) => a instanceof HTMLAnchorElement && (a.download || /^blob:/.test(a.href));
        const od = EventTarget.prototype.dispatchEvent;
        EventTarget.prototype.dispatchEvent = function (e) { if (e && e.type === 'click' && vise(this)) return true; return od.call(this, e); };
      });
      const part = page.getByLabel('Part', { exact: true }).first();
      await survol(T.part - 0.8, null, { xy: { x: 900, y: 160 }, dur: 1.2 });
      await clic(T.part, part, { dur: 0.8 });
      const pdf = page.getByRole('menuitem', { name: /Exporter en PDF/ }).or(page.getByText('Exporter en PDF', { exact: true })).filter({ visible: true }).first();
      await pdf.waitFor(); await ancre(T.part + 0.3);
      await shot('menu_partage');
      await survol(T.pdf, pdf, { dur: 0.7, ox: 0.4 });
      const lien = page.getByText('Créer un lien public', { exact: true }).filter({ visible: true }).first();
      await clic(T.lien, lien, { dur: 0.7, ox: 0.4 });
      await page.getByText('Lien public', { exact: true }).first().waitFor({ timeout: 15000 });
      await sleep(300); await ancre(T.lien + 0.6);
      await shot('lien_public');
      // ---------- abonnement par e-mail, tous les jours
      const abo = page.getByLabel('Abonnements', { exact: true }).first();
      await survol(T.abo - 0.5, null, { xy: { x: 1000, y: 80 }, dur: 0.8 });
      await at(T.abo - 0.4); await page.keyboard.press('Escape');
      await clic(T.abo, abo, { dur: 0.4 });
      const mail = page.getByText('Envoyez par e-mail', { exact: true }).filter({ visible: true }).first();
      await mail.waitFor({ timeout: 15000 }); await sleep(200); await ancre(T.abo + 0.5);
      await shot('abonnements');
      await clic(T.email, mail, { dur: 0.8 });
      const envoye = page.getByText('Envoyé', { exact: true }).locator('xpath=following::input[1]');
      await envoye.waitFor(); await ancre(T.email + 0.4);
      await shot('email');
      await clic(T.envoye, envoye, { dur: 0.7 });
      const jours = page.getByRole('option', { name: 'tous les jours' });
      await jours.waitFor(); await ancre(T.envoye + 0.3);
      await clic(T.jours, jours, { dur: 0.6 });
      await sleep(300); await ancre(T.jours + 0.4);
      await shot('tous_les_jours');
      // panneau d'abonnement refermé (même bouton) : la conclusion se dit sur le tableau de bord entier
      await clic(T.jours + 2.0, abo, { dur: 1.0 });
      await page.getByText('Envoyer ce tableau de bord par e-mail').waitFor({ state: 'hidden', timeout: 5000 }).catch(async () => {
        log('panneau toujours ouvert : Annuler');
        await clic(T.jours + 2.8, page.getByRole('button', { name: 'Annuler', exact: true }).filter({ visible: true }).last(), { dur: 0.6 });
      });
      await sleep(400); await ancre(T.jours + 2.6);
      await shot('tableau_de_bord_final');
      await survol(T.jours + 4.6, null, { xy: { x: 760, y: 470 }, dur: 1.8 });
      await at(T.fin); anchor(T.fin);
      await shot('fin');
    },
  };

  /** centre du Texas sur la carte choroplèthe (dans la carte nommée, sinon la page) : plus grand chemin SVG du centre-sud */
  async function etat(nomCarte) {
    return P().evaluate((nomCarte) => {
      const c = nomCarte && [...document.querySelectorAll('[data-testid=dashcard]')].find(e => e.textContent.includes(nomCarte));
      const root = c || document.querySelector('main');
      let svg = null;
      for (const s of root.querySelectorAll('svg')) { const r = s.getBoundingClientRect(); if (!svg || r.width * r.height > svg.width * svg.height) svg = r; }
      let best = null;
      for (const p of root.querySelectorAll('svg path')) {
        const b = p.getBoundingClientRect(), cx = (b.x + b.width / 2 - svg.x) / svg.width, cy = (b.y + b.height / 2 - svg.y) / svg.height;
        if (cx > 0.33 && cx < 0.6 && cy > 0.5 && cy < 0.97 && b.width < svg.width / 3 && (!best || b.width * b.height > best.width * best.height)) best = b;
      }
      return best && { x: best.x + best.width * 0.5, y: best.y + best.height * 0.42 };
    }, nomCarte);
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
