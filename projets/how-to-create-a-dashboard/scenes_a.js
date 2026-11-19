/**
 * « How to create a dashboard » (012) — PARTIE A (0 → 105,0 s de l'original ; phrases 0 à 24 : « Hey everyone… » →
 * « Okay, this one like this, that, »), rejouée dans Metabase 0.65.6 en français.
 * Instants = vidéo d'origine (storyboard.json, revérifiés à 4 i/s, voir NOTES_a.md). clickAt/hoverAt(t, …) : le curseur
 * ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * 0 → 5,8 s : carte titre au montage. a_debut (sans tempo, CONSERVÉE à la fusion) : visites pour les « Éléments récents »
 * (visiterRecents, réutilisée par les amorces des parties B et C), tableau de bord « Analyses e-commerce » onglet
 * « Vue d'ensemble » rendu, curseur caché (l'original n'en a pas avant 25,75), anchor(0) + recaler(0).
 * Écarts 0.65 (détail dans NOTES_a.md) : un seul filtre « Lieu » sur l'onglet 3 (à gauche) ; menu « Nouveau » sans
 * « Collection »/« Modèle » (avec « Exploration IA », non survolée longuement) ; sélecteur de collection en colonnes ;
 * état vide « Ajouter un graphique » (au lieu de « Add a saved question ») ; la barre latérale des questions est la même.
 */
const ORDRE_RECENTS = [   // visites, de la plus ancienne à la plus récente (la plus récente sort en tête des récents)
  41,   // Comptes actifs et inactifs
  12,   // Chiffre d'affaires et commandes dans le temps (collection E-commerce)
  21,   // Produits les plus vendus (E-commerce)
  45,   // Commandes par mois
  47,   // Offre
  44,   // Nombre de comptes
  48,   // Chiffre d'affaires et commandes dans le temps (Collection de tableaux de bord)
  49,   // Somme du total par catégorie
  42,   // Nombre cumulé de comptes
];

/** visite réelle (navigateur, compte courant) des questions à faire apparaître dans les « Éléments récents », puis attente
 *  qu'elles soient renvoyées par /api/activity/recents?context=views (PIEGES v4). Sans tempo. Renvoie les récents (cartes). */
async function visiterRecents(M, ids = ORDRE_RECENTS, { timeout = 90000 } = {}) {
  const page = M.page, base = M.cfg.base;
  for (const id of ids) {
    await page.goto(base + '/question/' + id);
    await page.getByTestId('query-visualization-root').first().waitFor({ timeout: 30000 }).catch(() => {});
    await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
    await M.sleep(600);
  }
  const fin = Date.now() + timeout;
  let cartes = [];
  while (Date.now() < fin) {
    const r = await page.request.get(base + '/api/activity/recents?context=views');
    const d = r.ok() ? await r.json() : { recents: [] };
    cartes = (d.recents || []).filter(x => x.model === 'card').map(x => x.id);
    if (ids.every(id => cartes.includes(id))) break;
    await M.sleep(2000);
  }
  M.log('récents (cartes, plus récente d\'abord) :', JSON.stringify(cartes));
  if (!ids.every(id => cartes.includes(id))) M.log('ATTENTION récents incomplets');
  return cartes;
}

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  /** coordonnées de l'original (image 1920×1080, fenêtre visible x 270-1650, y 112-966) -> px CSS du viewport 1440×890 */
  const css = (vx, vy) => ({ x: Math.round((vx - 270) * 1440 / 1380), y: Math.round((vy - 112) * 890 / 854) });
  const sansChargement = () => P().waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
  const carte = (titre) => P().getByTestId('dashcard-container').filter({ hasText: titre }).first();
  const nbCartes = () => P().getByTestId('dashcard').count();
  const lateral = () => P().getByTestId('add-card-sidebar');
  const question = (nom) => lateral().getByRole('menuitem', { name: nom, exact: true });
  const navOuverte = () => P().getByRole('listitem', { name: 'Accueil' }).isVisible().catch(() => false);
  const NB = 'Nombre de comptes', CA = "Chiffre d'affaires et commandes dans le temps", SOMME = 'Somme du total par catégorie',
    CUMUL = 'Nombre cumulé de comptes', NOM = "Tableau de bord d'exemple", COLL = 'Collection de tableaux de bord';

  /** disposition de la grille (col, row, w, h) déduite des positions à l'écran (24 colonnes, rangées de 46 px) */
  async function disposition() {
    return P().evaluate(() => {
      const g = document.querySelector('[data-testid=dashboard-grid]').getBoundingClientRect();
      const items = [...document.querySelectorAll('[data-testid=dashcard-container]')].map(e => ({ e, b: e.getBoundingClientRect() }));
      const pas = (g.width + 6) / 24;
      const y0 = Math.min(...items.map(i => i.b.y));
      const hRangee = 46;  // 0.65 : rangée de 46 px (marge 6) au viewport 1440, mesurée en exploration
      return items.map(({ e, b }) => [e.innerText.split('\n')[0].slice(0, 40), Math.round((b.x - g.x) / pas),
        Math.round((b.y - y0) / hRangee), Math.round((b.width + 6) / pas), Math.round((b.height + 6) / hRangee)]);
    });
  }
  /** ajoute une question depuis la barre latérale ; attend la nouvelle carte rendue */
  async function ajouter(tSurvol, tClic, nom, durSurvol = 0.5) {
    const n = await nbCartes();
    await hoverAt(tSurvol, question(nom), { dur: durSurvol });
    await clickAt(tClic, question(nom), { dur: 0.1 });
    await P().waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length > n, n, { timeout: 15000 });
    await sansChargement();
  }

  return {
    // Mise en place SANS tempo (CONSERVÉE à la fusion : c'est le début de la prise). Le moteur a déjà connecté le compte neuf.
    async a_debut() {
      const page = P();
      await visiterRecents(M);
      await page.goto(M.cfg.base + '/dashboard/1');
      const vue = page.getByRole('tab', { name: "Vue d'ensemble" });
      await vue.waitFor({ timeout: 30000 });
      if ((await vue.getAttribute('aria-selected')) !== 'true') await vue.click();
      await page.getByText('Commandes par source et par trimestre', { exact: true }).first().waitFor({ timeout: 30000 });
      await page.getByTestId('dashcard').nth(6).waitFor({ timeout: 30000 });
      await sansChargement();
      await sleep(2500);
      // curseur hors champ : souris au bord droit, hors du contenu ; curseur factice caché jusqu'au prochain mouvement (26,0)
      await M.moveTo(M.cfg.viewport.w - 4, 380, 0.05);
      await page.evaluate(() => window.__fcSet && window.__fcSet(-100, -100));
      await sleep(400);
      await shot('vue_ensemble');
      anchor(0); M.recaler(0);
      await at(5.8); anchor(5.8);
    },

    // 5,8 → 31,6 s — phrases 2 à 7 (« …dashboards in Metabase are collections of questions… », « …several tabs up here »,
    // « Of course you can add filters… »). Curseur absent jusqu'à 26,0 ; onglet « Données démographiques » (27,25) ;
    // filtre « Lieu » (29,2), case « AK » (29,9), « Ajouter un filtre » (31,25).
    async a_onglets_filtre() {
      const page = P();
      await at(24.0); anchor(24.0);
      await hoverAt(26.0, null, { xy: css(1427, 338), dur: 0.3 });                  // le curseur apparaît à droite
      const onglet = page.getByRole('tab', { name: 'Données démographiques' });
      const ob = await box(onglet);
      await hoverAt(26.75, null, { xy: { x: ob.x + 30, y: ob.y + 60 }, dur: 0.6 });  // descend vers les onglets
      await clickAt(27.25, onglet, { dur: 0.4 });
      const lieu = page.getByRole('button', { name: 'Lieu' }).first();
      await lieu.waitFor({ timeout: 20000 });
      await page.getByText('Acheteurs par tranche d\'âge', { exact: true }).first().waitFor({ timeout: 20000 });
      await sansChargement();
      anchor(27.9); await shot('onglet_demographie');
      await hoverAt(28.25, null, { xy: { x: ob.x - 40, y: ob.y + 40 }, dur: 0.3 });
      await hoverAt(29.0, lieu, { dur: 0.7 });
      await clickAt(29.2, lieu, { dur: 0.12 });
      const ak = page.getByRole('checkbox', { name: 'AK', exact: true });
      await ak.waitFor({ timeout: 10000 });
      anchor(29.4); await shot('liste_lieux');
      await hoverAt(29.75, ak, { dur: 0.4 });
      await clickAt(29.9, ak, { dur: 0.1 });
      const ajouterFiltre = page.getByRole('button', { name: 'Ajouter un filtre' });
      const ab = await box(ajouterFiltre);
      await hoverAt(30.5, null, { xy: { x: (ab.x + (await box(ak)).x) / 2 + 20, y: ab.y - 90 }, dur: 0.45 });
      await hoverAt(30.75, ajouterFiltre, { dur: 0.25 });
      await clickAt(31.25, ajouterFiltre, { dur: 0.1 });
      await ajouterFiltre.waitFor({ state: 'hidden', timeout: 10000 });
      await page.getByText(/36\.2k/).first().waitFor({ timeout: 20000 });
      await sansChargement();
      anchor(31.6); await shot('filtre_ak');
    },

    // 31,6 → 47,3 s — phrases 8 à 10 (« We can also have linked cards… », « For example, here we have a dashboard collection »).
    // Défilement en bas (32,8 → 33,3 ; zoom ×1,53 de 33,5 à 39,4 sur le bas gauche), survol de la carte lien (35,0), clic 47,1.
    async a_lien_collection() {
      const page = P();
      await hoverAt(31.75, null, { xy: css(1383, 659), dur: 0.25 });
      await hoverAt(32.25, null, { xy: css(1520, 639), dur: 0.5 });
      await hoverAt(32.75, null, { xy: css(1500, 601), dur: 0.4 });
      await at(32.8); anchor(32.8);
      for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 40); await sleep(M.DEBUG ? 30 : 70); }
      await sleep(80); anchor(33.3);
      const lien = page.getByTestId('dashcard').filter({ hasText: COLL }).getByText(COLL, { exact: true }).first();
      await lien.waitFor({ timeout: 15000 });
      // rectangle du TEXTE du lien (l'élément couvre toute la largeur de la carte) ; l'original vise le milieu du texte
      const lt = await lien.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
      const surLien = (fx, dy = 0) => ({ x: lt.x + lt.w * fx, y: lt.y + lt.h / 2 + dy });
      // trajet par la marge droite puis le long de la carte lien : ne survole aucun graphique (infobulles ECharts)
      const cl = await page.getByTestId('dashcard').filter({ hasText: COLL }).first().boundingBox();
      await hoverAt(34.3, null, { xy: { x: cl.x + cl.width + 46, y: lt.y + lt.h / 2 + 2 }, dur: 0.9 });
      await hoverAt(35.0, null, { xy: surLien(0.55), dur: 0.65 });                      // texte en bleu + bulle d'URL
      await shot('survol_lien');
      await hoverAt(41.0, null, { xy: surLien(0.6, 2), dur: 0.8 });                     // reste sur le lien
      await hoverAt(45.0, null, { xy: surLien(0.52, 4), dur: 1.0 });
      await clickAt(47.1, lien, { xy: surLien(0.52, 4), dur: 0.15 });
      await page.getByText(NB, { exact: true }).first().waitFor({ timeout: 20000 });
      if (await navOuverte()) { await page.keyboard.press('['); log('barre de navigation fermée'); }
      await page.getByRole('heading', { name: COLL }).first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(150);
      anchor(47.3); await shot('page_collection');
    },

    // 47,3 → 68,0 s — phrases 11 à 15 (« let's check it out… », « …press on New, select Dashboard », « let's give it a name,
    // Example Dashboard, and let's save it in the Dashboard collection », « Of course you can create a new collection… »).
    async a_nouveau_tdb() {
      const page = P();
      // le curseur erre sur le bas de la liste puis monte à droite ; petit défilement aller-retour (49,1-50,25)
      await hoverAt(47.75, null, { xy: css(645, 922), dur: 0.35 });
      await hoverAt(48.0, null, { xy: css(721, 855), dur: 0.25 });
      await hoverAt(48.25, null, { xy: css(808, 767), dur: 0.25 });
      await hoverAt(48.75, null, { xy: css(1383, 400), dur: 0.5 });                   // après défilement : sur l'en-tête du tableau
      await at(49.1); anchor(49.1);
      for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 25); await sleep(M.DEBUG ? 30 : 80); }
      anchor(49.5);
      await at(49.9); anchor(49.9);
      for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, -25); await sleep(M.DEBUG ? 30 : 80); }
      anchor(50.25);
      await hoverAt(52.0, null, { xy: css(1400, 415), dur: 1.2 });
      await hoverAt(53.25, null, { xy: css(1516, 354), dur: 0.9 });
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await hoverAt(54.25, nouveau, { dur: 0.5 });
      await clickAt(54.75, nouveau, { dur: 0.1 });
      const tdb = page.getByRole('menuitem', { name: /Tableau de bord/ }).first();
      await tdb.waitFor({ timeout: 10000 });
      anchor(55.0); await shot('menu_nouveau');
      await hoverAt(55.75, tdb, { dur: 0.6 });
      await clickAt(56.1, tdb, { dur: 0.1 });
      const fen = page.getByRole('dialog').filter({ hasText: 'Nouveau tableau de bord' }).filter({ visible: true }).last();
      const nom = fen.getByLabel('Nom', { exact: true });
      await nom.waitFor({ timeout: 10000 });
      anchor(56.5);
      const fermer = await box(fen.getByRole('button').first());                        // « × » de la fenêtre
      await hoverAt(57.0, null, { xy: { x: fermer.x - 28, y: fermer.y + 4 }, dur: 0.45 });
      await shot('fenetre_nouveau');
      await nom.focus();
      // frappe 57,7 → 60,75 (comme l'original), sans clic préalable
      const txt = NOM, d0 = 57.7, d1 = 60.75;
      await at(d0); anchor(d0);
      for (let i = 0; i < txt.length; i++) { await at(d0 + i * (d1 - d0) / (txt.length - 1)); await page.keyboard.type(txt[i]); }
      anchor(d1);
      const champColl = fen.getByTestId('collection-picker-button');
      await hoverAt(61.0, champColl, { dur: 0.25, ox: 0.35 });
      await clickAt(61.5, champColl, { dur: 0.1, ox: 0.35 });
      const choix = page.getByRole('dialog').filter({ hasText: 'Sélectionner une collection' }).filter({ visible: true }).last();
      const ligne = choix.getByText(COLL, { exact: true }).first();
      await ligne.waitFor({ timeout: 10000 });
      anchor(61.75); await shot('choix_collection');
      const lgb = await box(ligne);
      await hoverAt(62.4, null, { xy: { x: lgb.x - 60, y: lgb.y + 160 }, dur: 0.5 });
      await hoverAt(62.75, ligne, { dur: 0.3 });
      await clickAt(63.5, ligne, { dur: 0.15 });                                         // déjà sélectionnée (comme l'original)
      const selectionner = choix.getByRole('button', { name: 'Sélectionner', exact: true });
      await hoverAt(64.0, selectionner, { dur: 0.45 });
      await clickAt(64.3, selectionner, { dur: 0.08 });
      await choix.waitFor({ state: 'hidden', timeout: 10000 });
      anchor(64.5);
      log('collection choisie :', await champColl.innerText().catch(() => '?'));
      const creer = fen.getByRole('button', { name: 'Créer', exact: true });
      const cb = await box(creer);
      await hoverAt(65.25, null, { xy: { x: cb.x + 60, y: cb.y + 130 }, dur: 0.7 });
      await hoverAt(66.0, creer, { dur: 0.6 });
      await shot('fenetre_remplie');
      await clickAt(67.5, creer, { dur: 0.1 });
      await page.getByRole('button', { name: 'Ajouter un graphique' }).waitFor({ timeout: 20000 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).first().waitFor({ timeout: 20000 });
      await sleep(100);
      anchor(68.0);
      log('URL tableau de bord :', page.url());
      await shot('edition_vide');
    },

    // 68,0 → 92,25 s — phrases 16 à 21 (« Now here we are in the edit mode… », « …watch our video about it », « …let's add a few
    // questions, for example Number of accounts, Revenue and orders over time, Sum of total by category and the Cumulative
    // count of accounts »). Curseur immobile puis caché (70,75 → 78,75) comme l'original.
    async a_ajout_questions() {
      const page = P();
      await at(70.75); anchor(70.75);
      await page.evaluate(() => window.__fcSet && window.__fcSet(-100, -100));       // l'original masque le curseur immobile
      const graphique = page.getByRole('button', { name: 'Ajouter un graphique' });
      await hoverAt(79.75, graphique, { dur: 1.0 });                                    // réapparaît et glisse vers le bouton
      await clickAt(80.2, graphique, { dur: 0.1 });
      await question(NB).waitFor({ timeout: 15000 });
      await question(SOMME).waitFor({ timeout: 15000 });
      anchor(80.75); await shot('barre_questions');
      const nb = await box(question(NB));
      await hoverAt(81.6, null, { xy: { x: nb.x - 190, y: nb.y - 60 }, dur: 0.6 });
      await hoverAt(82.8, null, { xy: { x: nb.x - 120, y: nb.y - 115 }, dur: 0.5 });
      await ajouter(83.25, 83.85, NB, 0.4);
      anchor(84.05); await shot('carte_1');
      const qb = await box(question(NB));
      await hoverAt(84.2, null, { xy: { x: qb.x - 100, y: qb.y - 80 }, dur: 0.2 });
      await ajouter(84.5, 85.6, CA, 0.3);
      anchor(85.8); await shot('carte_2');
      const ca = await box(question(CA));
      await hoverAt(86.4, null, { xy: { x: ca.x - 40, y: ca.y + 150 }, dur: 0.55 });
      await ajouter(86.9, 87.15, SOMME, 0.45);
      anchor(87.75); await shot('carte_3');
      const so = await box(question(SOMME));
      await hoverAt(88.3, null, { xy: { x: so.x - 200, y: so.y - 40 }, dur: 0.7 });     // à gauche de la barre, sur la grille
      await hoverAt(91.2, null, { xy: { x: so.x - 150, y: so.y - 110 }, dur: 0.6 });
      await ajouter(91.5, 91.65, CUMUL, 0.25);
      await sleep(300);
      anchor(92.25); await shot('carte_4');
      log('disposition après ajout :', JSON.stringify(await disposition()));
    },

    // 92,25 → 105,0 s — phrases 22 à 24 (« Okay, you can adjust each card, you can resize them or you can move them… »,
    // « Okay, this one like this, that, »). Glisser « Chiffre d'affaires… » de 6 colonnes à droite (98,6 → 99,5),
    // redimensionner « Nombre de comptes » 6×3 → 12×6 (100,2 → 102,9), appui court sur « Nombre cumulé… » (104,0 → 104,5).
    async a_disposition() {
      const page = P();
      const rev = await carte(CA).boundingBox();
      await hoverAt(92.9, null, { xy: { x: rev.x + rev.width + 245, y: rev.y + 190 }, dur: 0.6 });   // à droite de la carte
      await hoverAt(96.0, null, { xy: { x: rev.x + rev.width + 238, y: rev.y + 196 }, dur: 1.5 });
      // glisser par le titre
      const titre = carte(CA).getByText(CA, { exact: true }).first();
      const tb = await box(titre, 0.55, 0.5);
      const pas = ((await page.getByTestId('dashboard-grid').boundingBox()).width + 6) / 24;
      await hoverAt(98.5, null, { xy: tb, dur: 0.9 });
      await at(98.6); anchor(98.6);
      await page.mouse.down(); await sleep(120);
      await M.moveTo(tb.x + 6 * pas, tb.y - 6, M.DEBUG ? 0.4 : 0.7);
      await sleep(80); await page.mouse.up();
      anchor(99.5);
      await sleep(150);
      log('après glisser :', JSON.stringify(await disposition()));
      await shot('glisser');
      // redimensionner « Nombre de comptes » par la poignée du coin bas-droit
      const poignee = carte(NB).locator('.react-resizable-handle').first();
      const pb = await poignee.boundingBox();
      const p0 = { x: pb.x + pb.width * 0.4, y: pb.y + pb.height * 0.4 };
      await hoverAt(100.0, null, { xy: p0, dur: 0.45 });
      await at(100.2); anchor(100.2);
      await page.mouse.down(); await sleep(120);
      await M.moveTo(p0.x + 6 * pas * 0.55, p0.y + 3 * 46 * 0.45, M.DEBUG ? 0.4 : 1.1);
      await M.moveTo(p0.x + 6 * pas + 2, p0.y + 3 * 46 + 2, M.DEBUG ? 0.4 : 1.3);
      await sleep(120); await page.mouse.up();
      anchor(102.9);
      await sleep(100);
      log('après redimensionnement :', JSON.stringify(await disposition()));
      await shot('redimensionner');
      // survols puis appui court sur l'en-tête de « Nombre cumulé de comptes » (la carte grise 0,5 s, aucun déplacement)
      const cu = await carte(CUMUL).boundingBox();
      // (au-dessus de la zone du graphique : pas d'infobulle ; à gauche de la barre d'icônes de la carte : pas d'infobulle)
      await hoverAt(103.25, null, { xy: { x: cu.x + cu.width * 0.72, y: cu.y + 40 }, dur: 0.3 });
      await hoverAt(103.5, null, { xy: { x: cu.x + cu.width * 0.45, y: cu.y + 10 }, dur: 0.2 });
      const appui = { x: cu.x + cu.width * 0.55, y: cu.y + 26 };
      await hoverAt(104.0, null, { xy: appui, dur: 0.3 });
      await page.mouse.down(); await sleep(80);
      await M.moveTo(appui.x + 4, appui.y + 3, M.DEBUG ? 0.1 : 0.25);
      if (M.DEBUG) await shot('appui_court');
      await sleep(M.DEBUG ? 50 : 120); await page.mouse.up();
      anchor(104.5);
      // repos sous la carte « Nombre cumulé… » (original : (728,690) dans la fenêtre à 105,0)
      await hoverAt(104.75, null, { xy: { x: cu.x + cu.width * 0.52, y: cu.y + cu.height - 30 }, dur: 0.25 });
      await hoverAt(105.0, null, { xy: { x: cu.x + cu.width * 0.47, y: cu.y + cu.height + 16 }, dur: 0.25 });
      await at(105.0); anchor(105.0);
      log('DISPOSITION FINALE :', JSON.stringify(await disposition()));
      log('curseur final :', JSON.stringify({ x: Math.round(cu.x + cu.width * 0.47), y: Math.round(cu.y + cu.height + 16) }));
      log('URL fin :', page.url());
      await shot('fin_partie_a');
    },
  };
};
module.exports.visiterRecents = visiterRecents;
module.exports.ORDRE_RECENTS = ORDRE_RECENTS;
