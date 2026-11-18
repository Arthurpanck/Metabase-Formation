/**
 * « How to explore data in Metabase » — PARTIE C : 254,0 → 424,1 s de l'original (phrases 41 à 65 du storyboard),
 * Metabase 0.65 en français. Questions sur Orders (molette), barre latérale, « + » de COLLECTIONS, palette de commandes
 * (« nouvelle collection »), collection Exemples (épingler, favori), icônes d'en-tête, « Analyses d'utilisation ».
 * Chaque t = instant de l'action dans la vidéo d'origine (relevé à 4 i/s, 30 i/s pour la palette et sa fermeture ;
 * planches dans scen_C/mesures/). clickAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * Coordonnées « xy » : px CSS de la fenêtre 1600×900 (original : fenêtre de 1380×854 px dans l'image 1920×1080,
 * x_css = (x - 270) × 1,159 ; y_css = (y - 114) × 1,159).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log, moveTo } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  /** ids.json relu à chaque usage (perso_modele change à chaque compte neuf) ; repli sur l'ids.json de scen_C */
  const ids = () => {
    for (const f of [path.join(__dirname, 'ids.json'), '/home/user/Metabase-Formation/travail/how-to-explore-data-in-metabase/scen_C/ids.json']) {
      try { return JSON.parse(fs.readFileSync(f)); } catch (e) { /* suivant */ }
    }
    return {};
  };

  // ---- sélecteurs ----
  const barre = () => P().getByRole('complementary');                     // barre latérale (absente quand elle est masquée)
  const arbre = () => P().getByRole('tree', { name: 'collection-tree' });
  const burger = () => P().getByRole('button', { name: 'Afficher/masquer la barre latérale' });
  const plusCollections = () => P().getByRole('button', { name: 'Créer une nouvelle collection', exact: true }).first();
  const lienArbre = (re) => arbre().getByRole('link', { name: re }).first();
  const ligne = (nom) => P().getByRole('row').filter({ hasText: nom }).first();
  const carteEpinglee = (nom) => P().getByTestId('pinned-items').getByRole('link').filter({ hasText: nom }).first();
  /** entrée de menu par son texte exact (le nom accessible commence parfois par l'icône : « move icon Déplacer ») */
  const menuItem = (nom) => P().getByRole('menuitem').filter({ has: P().getByText(nom, { exact: true }) }).first();
  const PLV = 'Produits les plus vendus';

  /** molette répartie entre t0 et t1 (anchors au début et à la fin) */
  async function molette(t0, t1, total, n) {
    const page = P();
    n = n || Math.max(2, Math.round((t1 - t0) / 0.07));
    await at(t0); anchor(t0);
    for (let i = 0; i < n; i++) {
      await at(t0 + (i / n) * (t1 - t0));
      await page.mouse.wheel(0, total / n);
      if (M.DEBUG) await sleep(25);
    }
    await at(t1); await sleep(M.DEBUG ? 400 : 60); anchor(t1);
  }
  /** frappe dans la palette (typeLines enverrait Escape) : lettres réparties entre t0 et t1 */
  async function frappe(t0, t1, texte) {
    const page = P();
    await at(t0); anchor(t0);
    const n = texte.length;
    for (let i = 0; i < n; i++) {
      await at(t0 + (i / (n - 1)) * (t1 - t0));
      await page.keyboard.insertText(texte[i]);
    }
    anchor(t1);
  }
  /** défilement de la zone qui contient loc : { haut, reste } (px CSS déjà défilés / encore défilables vers le bas) */
  async function defil(loc) {
    return loc.evaluate((e) => {
      let n = e.parentElement;
      while (n && !(n.scrollHeight > n.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(n).overflowY))) n = n.parentElement;
      n = n || document.scrollingElement;
      return { haut: n.scrollTop, reste: n.scrollHeight - n.clientHeight - n.scrollTop };
    });
  }
  /** touche à l'instant t */
  async function touche(t, k) { await at(t); anchor(t); await P().keyboard.press(k); }

  let pret = false;
  const preparer = async () => {
    if (pret) return; pret = true;
    const page = P();
    page.on('dialog', (d) => d.accept().catch(() => {}));
    const moi = await (await page.request.get(`${BASE}/api/user/current`)).json().catch(() => ({}));
    if (moi.id) await page.request.put(`${BASE}/api/user/${moi.id}/modal/qbnewb`).catch(() => {});
  };

  return {
    // AMORCE (supprimée à la fusion) : éléments récents de la palette à 289,9 (produits par A et B dans la vraie prise),
    // puis page « Questions sur Orders », barre latérale masquée, curseur sur « Questions sur cette table » (état de 254,0).
    async c_amorce() {
      const page = P(); await preparer();
      const I = ids();
      const urlTable = (t) => '/question#' + Buffer.from(JSON.stringify({ dataset_query: { database: 1, type: 'query', query: { 'source-table': t } }, display: 'table', visualization_settings: {} })).toString('base64');
      // du plus ancien au plus récent : Journal d'activité, Personnes (perso), table People, Personnes avec âge, table Orders
      for (const u of [`/model/${I.modeles_ua?.["Journal d'activité"] ?? 41}`, `/model/${I.perso_modele}`, urlTable(1), '/model/32', urlTable(2)]) {
        await page.goto(BASE + u);
        await page.getByTestId('header-cell').first().waitFor({ timeout: 30000 }).catch(() => log('amorce : pas de tableau pour', u));
        await sleep(1500);
      }
      await page.goto(BASE + '/reference/databases/1/tables/2/questions');
      await page.getByText('Questions sur Orders', { exact: true }).waitFor({ timeout: 30000 });
      await sleep(800);
      if (await vis(arbre())) { await burger().click(); await arbre().waitFor({ state: 'hidden', timeout: 10000 }); }
      await sleep(500);
      const lien = page.getByRole('main').getByRole('link', { name: /Questions sur cette table/ });
      const p = await box(lien);
      await moveTo(p.x, p.y, 0.05);
      await shot('amorce_254');
    },

    // 254,0 → 278,4 : « Questions sur Orders » (curseur caché par l'original 254,5-263,9) ; molette bas/haut (phrases 41-44)
    async c_questions() {
      const page = P(); await preparer();
      anchor(254.0);
      await hoverAt(265.0, null, { xy: { x: 321, y: 386 }, dur: 1.0 });           // vers la gauche de la liste
      await molette(265.3, 267.2, 1150);                                           // ≈ 10 cartes
      await shot('liste_bas');
      await molette(268.4, 269.2, -1300);                                          // retour en haut
      await shot('liste_haut');
      await hoverAt(277.9, null, { xy: { x: 297, y: 349 }, dur: 0.6 });
    },

    // 278,4 → 289,6 : menu (barre latérale), « + » de COLLECTIONS (phrase 45)
    async c_barre() {
      const page = P(); await preparer();
      await hoverAt(278.4, burger(), { dur: 0.5 });
      if (!(await vis(arbre()))) await clickAt(278.9, burger(), { dur: 0.1 });   // la barre est masquée sur cette page (original)
      else await hoverAt(278.9, burger(), { dur: 0.1, dx: 1 });
      await page.evaluate(() => document.activeElement && document.activeElement.blur());   // sinon Échap (palette) lui rend le focus -> infobulle
      await arbre().waitFor({ timeout: 10000 }); await sleep(250); anchor(279.0);
      await shot('barre');
      await hoverAt(280.4, lienArbre(/Nos analyses/), { dur: 1.0, ox: 0.4 });
      // original : « … » de COLLECTIONS (clic 285,1) -> menu New collection / Other users' personal collections / View archive.
      // 0.65 : « + » (infobulle « Créer une nouvelle collection ») sans clic : rien n'est créé, comme dans l'original
      await hoverAt(284.75, plusCollections(), { dur: 0.8 });
      await hoverAt(285.8, plusCollections(), { dur: 0.3, dx: 2, dy: 2 });
      await shot('plus_infobulle');
      await hoverAt(287.5, barre().getByText(/^Collections personnelles des autres/).first(), { dur: 0.6, ox: 0.4 });
      await hoverAt(288.0, null, { xy: { x: 541, y: 468 }, dur: 0.45 });         // l'original : immobile ici 288,0 → 289,9
    },

    // 289,65 → 300,35 : palette de commandes, saisie « nouvelle collection », survol de l'action, fermeture (phrases 45-46)
    async c_palette() {
      const page = P(); await preparer();
      await touche(289.65, 'Control+k');                                           // palette visible à 289,67 (30 i/s)
      const champ = page.getByPlaceholder(/Rechercher n.importe quoi/);
      await champ.waitFor({ timeout: 10000 });
      await page.getByText('Récents', { exact: true }).waitFor({ timeout: 10000 }).catch(() => {});
      await sleep(200); anchor(289.8);
      await shot('palette');
      await frappe(292.4, 294.45, 'nouvelle collection');
      await page.getByRole('option', { name: /Nouvelle collection/ }).or(page.getByText('Nouvelle collection', { exact: true })).first().waitFor({ timeout: 10000 });
      await sleep(300); await shot('palette_saisie');
      // original : survol du résultat « Abed's Personal Collection » ; 0.65 : aucun résultat de recherche -> action « Nouvelle collection »
      const action = page.getByRole('option', { name: /Nouvelle collection/ }).first();
      await hoverAt(296.5, (await vis(action)) ? action : page.getByText('Nouvelle collection', { exact: true }).first(), { dur: 0.8, ox: 0.3 });
      await hoverAt(300.0, null, { xy: { x: 396, y: 447 }, dur: 0.25 });          // sort de la palette, à gauche
      await touche(300.35, 'Escape');                                              // la palette disparaît d'un coup (300,35)
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
      await champ.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      await shot('palette_fermee');
    },

    // 300,35 → 340,7 : collection Exemples, molettes, menu de la ligne « Produits les plus vendus » -> « Épingler ceci » (phrases 47-54)
    async c_exemples() {
      const page = P(); await preparer();
      const ex = lienArbre(/Exemples/);
      await hoverAt(301.25, ex, { dur: 0.9, ox: 0.35 });
      await clickAt(302.35, ex, { dur: 0.15, ox: 0.35 });
      await page.getByTestId('pinned-items').waitFor({ timeout: 20000 });
      await ligne(PLV).waitFor({ timeout: 20000 }); await sleep(300); anchor(302.5);
      await shot('exemples');
      await hoverAt(303.5, null, { xy: { x: 1391, y: 407 }, dur: 0.9 });
      await molette(303.6, 303.9, 100, 3);                                         // le titre sort de l'écran
      await hoverAt(305.0, null, { xy: { x: 1280, y: 365 }, dur: 0.8 });
      // original : la ligne est la 3e du tableau ; 0.65 (tri par nom en français) : 25e -> molette plus longue,
      // calculée pour amener la ligne vers y = 560 (le menu s'ouvre alors vers le bas, comme dans l'original)
      // (25e et dernière ligne de la 1re page : la page ne peut pas descendre plus bas, elle s'arrête alors vers y = 780)
      const b = await ligne(PLV).boundingBox(), d = await defil(ligne(PLV));
      await molette(319.9, 320.9, Math.max(0, Math.min(d.reste, Math.round(b.y + b.height / 2 - 560))), 10);
      await shot('ligne_visible');
      const l = ligne(PLV);
      await hoverAt(323.0, l.getByRole('heading', { name: PLV }).first(), { dur: 0.8, ox: 0.55 });   // le nom passe en bleu
      await hoverAt(325.0, l.getByRole('cell').nth(3), { dur: 1.2, ox: 0.5 });
      const points = l.getByRole('button', { name: 'Actions' });
      await hoverAt(326.7, points, { dur: 1.2 });
      await clickAt(327.3, points, { dur: 0.15 });
      await menuItem('Épingler ceci').waitFor({ timeout: 10000 }); await sleep(200);
      await shot('menu_ligne');
      await hoverAt(328.75, menuItem('Ajouter aux favoris'), { dur: 0.6, ox: 0.35 });
      await hoverAt(329.0, menuItem('Épingler ceci'), { dur: 0.25, ox: 0.35 });
      await clickAt(329.9, menuItem('Épingler ceci'), { dur: 0.15, ox: 0.35 });
      await carteEpinglee(PLV).waitFor({ timeout: 15000 }); await sleep(300); anchor(330.1);
      // le curseur quitte les cellules (sinon infobulle de date « novembre 18, 2026… » jusqu'à 333, QA prise 2) ;
      // il reste dans la zone principale (marge gauche) pour que la molette fasse défiler la collection
      await hoverAt(330.9, null, { xy: { x: 350, y: 640 }, dur: 0.4 });
      await molette(331.3, 332.0, -(await defil(carteEpinglee(PLV))).haut, 8);    // retour en haut : la question est épinglée
      await shot('epinglee');
      await hoverAt(333.5, null, { xy: { x: 900, y: 298 }, dur: 1.0 });
    },

    // 340,7 → 364,5 : menu de la carte épinglée (sans choix), puis « Ajouter aux favoris » -> section FAVORIS (phrases 55-58)
    async c_epinglee() {
      const page = P(); await preparer();
      const carte = carteEpinglee(PLV);
      const pts = carte.getByRole('button', { name: 'Actions' });
      // original : « … » -> Unpin / Bookmark / Don't show visualization / Move / Archive, clic « Don't show visualization » (343,3).
      // 0.65 : les éléments épinglés sont TOUJOURS des cartes compactes, l'option n'existe plus : menu ouvert, survol, Échap
      await hoverAt(340.7, carte, { dur: 0.8, ox: 0.8, oy: 0.35 });
      await hoverAt(341.0, pts, { dur: 0.25 });
      await clickAt(341.6, pts, { dur: 0.15 });
      await menuItem('Désépingler').waitFor({ timeout: 10000 }); await sleep(200);
      await shot('menu_carte');
      await hoverAt(342.5, menuItem('Désépingler'), { dur: 0.5, ox: 0.35 });
      await hoverAt(342.75, menuItem('Désépingler'), { dur: 0.2, ox: 0.45 });
      await touche(343.3, 'Escape');
      await menuItem('Désépingler').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      await hoverAt(345.0, null, { xy: { x: 940, y: 298 }, dur: 1.0 });
      await hoverAt(351.2, carte, { dur: 1.0, ox: 0.8, oy: 0.35 });
      await hoverAt(351.5, pts, { dur: 0.25 });
      await clickAt(352.2, pts, { dur: 0.15 });
      await menuItem('Ajouter aux favoris').waitFor({ timeout: 10000 });
      await hoverAt(353.0, menuItem('Désépingler'), { dur: 0.35, ox: 0.35 });
      await hoverAt(353.2, menuItem('Ajouter aux favoris'), { dur: 0.2, ox: 0.35 });
      await clickAt(353.9, menuItem('Ajouter aux favoris'), { dur: 0.1, ox: 0.35 });
      const fav = barre().getByRole('link', { name: new RegExp(PLV) }).first();
      await fav.waitFor({ timeout: 10000 }); await sleep(200); anchor(354.7);
      await shot('favoris');
      await hoverAt(357.0, fav, { dur: 1.2, ox: 0.5 });                            // sans clic, jusqu'à 364,5
    },

    // 364,5 → 387,0 : icône « Importer des données » (infobulle), « … » de la collection, puis « Analyses d'utilisation » (phrases 59-61)
    async c_entete() {
      const page = P(); await preparer();
      await hoverAt(366.8, page.getByRole('button', { name: 'Importer des données', exact: true }), { dur: 1.5 });
      await shot('infobulle_import');
      const points = page.getByRole('main').getByRole('button', { name: 'ellipsis icon', exact: true }).first();
      await hoverAt(373.75, points, { dur: 0.6 });
      await clickAt(374.4, points, { dur: 0.1 });
      await menuItem('Déplacer').waitFor({ timeout: 10000 });
      // original : « Make collection official » (Pro/Enterprise) ; 0.65 gratuit : première entrée du même menu, « Déplacer »
      await hoverAt(375.0, menuItem('Déplacer'), { dur: 0.35, ox: 0.3 });
      await shot('menu_collection');
      await hoverAt(379.5, null, { xy: { x: 1110, y: 175 }, dur: 0.8 });          // hors du menu, à gauche
      // menu refermé 381,5-381,75 par un clic dans le vide, curseur immobile (Échap ne ferme pas ce menu-ci)
      await clickAt(381.6, null, { xy: { x: 1110, y: 175 }, dur: 0.05 });
      await menuItem('Déplacer').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('menu de la collection resté ouvert'));
      const ua = lienArbre(/Analyses d'utilisation/);
      await hoverAt(385.4, null, { xy: { x: 700, y: 420 }, dur: 0.9 });
      await hoverAt(386.0, ua, { dur: 0.6, ox: 0.4 });
      await clickAt(386.6, ua, { dur: 0.1, ox: 0.4 });
      await page.getByText('Indicateurs Metabase', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(387.0);
      await shot('analyses');
    },

    // 387,0 → 418,5 : « Analyses d'utilisation », survol « Rapports personnalisés », molette par à-coups, fin (phrases 61-65)
    async c_analyses() {
      const page = P(); await preparer();
      const rp = lienArbre(/Rapports personnalisés/);
      await rp.waitFor({ timeout: 10000 });
      await hoverAt(399.6, rp, { dur: 0.8, ox: 0.4 });                             // sans clic, jusqu'à 400,6
      await hoverAt(401.4, null, { xy: { x: 362, y: 615 }, dur: 0.8 });
      await molette(401.6, 403.5, 150, 6);
      await molette(404.4, 405.2, 130, 4);
      await molette(405.9, 406.6, 110, 4);
      await shot('analyses_bas');
      await at(418.0); anchor(418.0);                                               // fondu de fin 418,0-418,5 (montage)
      await at(418.5); anchor(418.5);
    },
  };
};
