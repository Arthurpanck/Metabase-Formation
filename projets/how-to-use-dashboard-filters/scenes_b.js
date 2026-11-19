/**
 * « How to use dashboard filters » — PARTIE B (65,6 → 156,8 s de l'original ; phrases 17-36, « I made this little
 * dashboard. » → « Now my unlinked card does not change when I select a category… »), rejouée dans Metabase 0.65.6 en français.
 * Instants = vidéo d'origine, relevés à 4 i/s (voir NOTES_B.md). clickAt(t, …) / hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Coordonnées xy = px CSS du viewport 1440 × 836 (original : px vidéo − (231, 114), ÷ 1,0125).
 * État de départ (fin de la partie A) : un AUTRE tableau de bord (l'exemple « Aperçu e-commerce ») ; coupe franche à 65,6 vers le
 * « Tableau de bord formidable » (ids.json > dash), SANS filtre (preparer_donnees.py --reset), cartes chargées.
 * Écarts 0.65 (détail dans NOTES_B.md) :
 *  - menu « Ajouter un filtre ou un paramètre » à 7 entrées (« Texte ou catégorie » en 4e position, l'original en 5e) ;
 *  - l'auto-connexion n'est plus automatique : la notification DEMANDE « Connecter automatiquement ce filtre… ? » →
 *    clic sur « Connexion automatique » (102,2 ; l'original survole la notification à 101,5), puis « Le filtre a été connecté
 *    automatiquement… [Annuler] » (= « This filter has been auto-connected… Undo auto-connection ») jusqu'à ≈ 110,4 ;
 *  - pas d'engrenage sur la pastille du filtre en mode édition : clic sur la pastille « Catégorie » elle-même (149,1).
 */
const path = require('path');
const IDS = require(path.join(__dirname, 'ids.json'));

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const DASH = IDS.dash;
  const T_ANNEAU = 'Nombre de commandes par catégorie', T_NOMBRE = 'Nombre de commandes', T_TABLE = 'Commandes + Produits';
  const carte = (titre) => P().getByTestId('dashcard').filter({ has: P().getByText(titre, { exact: true }) });
  const selectCarte = (titre) => carte(titre).getByText(/^Sélectionner(…|\.\.\.)$/).first();
  // bouton « Sélectionner… » entier : survolé / cliqué sur le chevron (ox 0,86) — sur le texte (ox < 0,8), une infobulle
  // « Sélectionner... » apparaît en prise réelle (texte jugé tronqué à dpr 1,5 ; absente de l'original et du mode --debug)
  const boutonSelect = (titre) => selectCarte(titre).locator('xpath=ancestor::button[1]');
  const CHEVRON = { ox: 0.86 };
  const crayon = () => P().getByRole('button', { name: 'Modifier le tableau de bord' });
  const sauvegarder = () => P().getByRole('button', { name: 'Sauvegarder', exact: true });
  const termine = () => P().getByRole('button', { name: 'Terminé', exact: true });
  const option = (nom) => P().getByRole('option', { name: nom, exact: true });
  const menuItem = (nom) => P().getByRole('menuitem', { name: nom, exact: true });
  const pastilleVue = () => P().getByRole('button', { name: /^Catégorie/ }).first();        // filtre en mode lecture
  const pastilleEdition = () => P().getByText('Catégorie', { exact: true }).first();         // pastille en mode édition
  const caseCat = (nom) => P().getByRole('checkbox', { name: nom, exact: true });
  // clic sur le crayon dans l'intervalle entre « + » (955-987) et « T » (995-1043) de la barre d'édition qui le remplace : pas
  // d'infobulle « Ajouter un titre ou du texte » après le clic (l'original arrive à côté de « + »). Crayon : 987-1019.
  const DX_CRAYON = -12;
  // « Sauvegarder » (1303-1408) cliqué à x ≈ 1348, entre « Nouveau » (1239-1344) et le bouton Metabot (1352-1384) qui le
  // remplacent en mode lecture : pas d'infobulle « Discuter avec Metabot » (PROCEDURE §3 bis : ne pas montrer Metabot).
  const DX_SAUVER = -7.5;

  /** nombre affiché (scalaire, centre de l'anneau) : attend au moins n occurrences visibles */
  async function attendreTexte(txt, n = 1, timeout = 30000) {
    const page = P();
    await page.waitForFunction(([t, k]) => [...document.querySelectorAll('h1,h2,h3,h4,span,div,text,tspan')]
      .filter(e => e.childElementCount === 0 && e.textContent.trim() === t && e.getClientRects().length).length >= k,
    [txt, n], { timeout });
  }
  async function chargement(timeout = 30000) {
    await P().waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"], .LoadingSpinner'),
      null, { timeout }).catch(() => {});
  }
  /** tableau de bord chargé : 4 cartes, anneau et courbe dessinés */
  async function cartesChargees(nombre) {
    const page = P();
    await page.getByTestId('dashcard').nth(3).waitFor({ timeout: 30000 });
    await attendreTexte(nombre, 2);
    await page.locator('[data-testid="dashcard"] svg path').first().waitFor({ timeout: 30000 });
    await chargement();
    await sleep(200);
  }

  return {
    // Amorce SANS tempo (SUPPRIMÉE à la fusion : la partie A laisse le navigateur sur un autre tableau de bord).
    // Test isolé : config.start = /dashboard/1 (l'exemple, comme la fin de A).
    async b_amorce() {
      const page = P();
      await page.getByTestId('dashcard').first().waitFor({ timeout: 30000 });
      await chargement();
      await sleep(800);
      await M.moveTo(700, 400, 0.05);
      await shot('depart_autre_tableau');
      M.recaler(65.4);
      anchor(65.4);
    },

    // 65,6 → 79,25 s — coupe vers le « Tableau de bord formidable » ; « I made this little dashboard. », « It's based on the
    // built-in sample data… », « …add a dashboard filter for product category like the one we just saw… », « Click on edit
    // dashboard… ». Curseur en haut à droite de la carte anneau jusqu'à 71,6 ; crayon 72,5-73,1 (infobulle) ; repos dans la barre
    // du haut (73,5-78) ; zoom ×2 de 77,1 à 88,9 ; clic crayon 79,1.
    async b_presentation() {
      const page = P();
      await at(65.566); anchor(65.566);                         // coupe : le chargement tient dans une image (ecart_ancres_min 0,02)
      await page.goto(M.cfg.base + '/dashboard/' + DASH);
      await M.moveTo(495, 168, 0.02);                           // le curseur saute sur la NOUVELLE page (pas d'image avec l'ancienne)
      await cartesChargees('18,760');
      // « Modifié il y a quelques secondes par … » sous le titre (absent de l'original) s'efface ≈ 4,8 s après l'ouverture :
      // on l'attend AVANT l'ancre de coupe (temps comprimé dans une image), puis on recale le tempo
      await page.waitForFunction(() => { const e = document.querySelector('[data-testid="revision-history-button"]');
        return !e || getComputedStyle(e).opacity === '0'; }, null, { timeout: 12000 }).catch(() => log('ligne « Modifié il y a » encore visible'));
      await M.moveTo(495, 168, 0.02);                           // rafraîchit le curseur factice sur la nouvelle page
      M.recaler(65.6);
      anchor(65.6); await shot('formidable');
      await hoverAt(71.6, null, { xy: { x: 497, y: 167 }, dur: 0.3 });
      await hoverAt(72.5, crayon(), { dur: 0.85 });               // infobulle « Modifier le tableau de bord »
      await hoverAt(73.1, crayon(), { dx: -3, dy: 4, dur: 0.3 });
      // (le survol du TITRE ferait réapparaître la ligne « Modifié il y a… » : le trajet reste à droite)
      await hoverAt(73.5, null, { xy: { x: 948, y: 24 }, dur: 0.4 });   // barre du haut, au-dessus du crayon
      await hoverAt(78.0, null, { xy: { x: 950, y: 27 }, dur: 0.5 });
      await hoverAt(78.75, crayon(), { dx: DX_CRAYON + 2, dur: 0.7 });
      await clickAt(79.1, crayon(), { dx: DX_CRAYON, dur: 0.12 });
      await sauvegarder().waitFor({ timeout: 15000 });
      await page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' }).waitFor({ timeout: 15000 });
      anchor(79.25); await shot('edition');
    },

    // 79,25 → 88,5 s — « …and then on the filter funnel icon and select Text or Category. », « These filter types determine which
    // fields you can connect the filters to and how the filters will look. » : entonnoir 80,4, survol des types, clic 88,3.
    async b_type_filtre() {
      const page = P();
      const entonnoir = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      await hoverAt(80.2, entonnoir, { dur: 0.6 });
      await clickAt(80.4, entonnoir, { dur: 0.08 });
      const texte = menuItem('Texte ou catégorie');
      await texte.waitFor({ timeout: 10000 });
      anchor(80.55); await shot('menu_types');
      // l'original descend dans le menu (Location, ID, Text or Category = dernier), remonte (ID, Time, ID), Number, Text
      await hoverAt(81.25, menuItem('Regroupement temporel'), { dur: 0.45 });
      await hoverAt(81.5, menuItem('Emplacement'), { dur: 0.2 });
      await hoverAt(81.75, texte, { dur: 0.2 });
      await hoverAt(84.5, texte, { dx: 30, dur: 0.6 });
      await hoverAt(85.0, menuItem('Emplacement'), { dur: 0.4 });
      await hoverAt(85.25, menuItem('Sélecteur de date'), { dur: 0.22 });
      await hoverAt(85.5, menuItem('Emplacement'), { dur: 0.22 });
      await hoverAt(86.0, menuItem('Nombre'), { dur: 0.4 });
      await hoverAt(86.25, texte, { dur: 0.2 });
      await clickAt(88.3, texte, { dur: 0.3 });
      await page.getByRole('tab', { name: 'Paramètres du filtre' }).waitFor({ timeout: 15000 });
      await page.getByLabel('Libellé').waitFor({ timeout: 15000 });
      await selectCarte(T_ANNEAU).waitFor({ timeout: 15000 });
      anchor(88.5); await shot('panneau_filtre');
    },

    // 88,5 → 92,6 s — « Let me give it a better name. » : clic dans « Libellé » (90,9), texte sélectionné, frappe « Catégorie »
    // de 91,4 à 92,3 (zoom ×2 de 90,5 à 93,1).
    async b_libelle() {
      const page = P();
      const lib = page.getByLabel('Libellé');
      const typeFiltre = page.getByText('Type de filtre ou de paramètre', { exact: true });
      await hoverAt(89.0, typeFiltre, { ox: 0.25, dy: -8, dur: 0.6 });
      await hoverAt(90.4, lib, { ox: 0.3, dur: 0.8 });
      await clickAt(90.9, lib, { ox: 0.25, dur: 0.2 });
      await page.keyboard.press('Control+a');
      anchor(91.0);
      await at(91.4); anchor(91.4);
      await page.keyboard.type('Catégorie', { delay: M.DEBUG ? 10 : 95 });
      anchor(92.3); await shot('libelle_categorie');
    },

    // 92,6 → 102,5 s — « And now I have to select which fields I'm going to use for filtering on every dashboard card. »,
    // « I'm going to pick product category on the first card. » : survols des « Sélectionner… » (carte 1, carte « Nombre »), clic
    // 99,85, PRODUCT > Category 101,1 ; notification d'auto-connexion : survol 101,5, « Connexion automatique » 102,2.
    async b_carte_anneau() {
      const page = P();
      const s1 = boutonSelect(T_ANNEAU);
      const b1 = await box(s1, CHEVRON.ox);                      // chevron du « Sélectionner… » de l'anneau
      const b3 = await box(boutonSelect(T_NOMBRE), CHEVRON.ox);  // idem carte « Nombre de commandes » (coupé par le bas de la carte)
      await hoverAt(93.1, null, { xy: { x: 1092, y: 296 }, dur: 0.4 });
      await hoverAt(93.8, null, { xy: { x: 928, y: 282 }, dur: 0.6 });
      await hoverAt(94.5, null, { xy: { x: b1.x + 18, y: b1.y + 8 }, dur: 0.65 });
      await hoverAt(95.2, null, { xy: { x: b1.x - 40, y: b1.y + 32 }, dur: 0.6 });
      await hoverAt(95.9, null, { xy: { x: b1.x - 38, y: b1.y + 34 }, dur: 0.3 });
      await hoverAt(96.6, null, { xy: { x: b3.x, y: b3.y - 7 }, dur: 0.6 });
      await hoverAt(97.9, null, { xy: { x: b3.x + 1, y: b3.y - 6 }, dur: 0.4 });
      await hoverAt(98.6, null, { xy: { x: b1.x - 30, y: b1.y + 105 }, dur: 0.6 });
      await hoverAt(99.5, s1, { ...CHEVRON, dur: 0.7 });
      await clickAt(99.85, s1, { ...CHEVRON, dur: 0.1 });
      const cat = option('Category');
      await cat.waitFor({ timeout: 10000 });
      anchor(100.0); await shot('colonnes_carte1');
      await hoverAt(100.3, option('Ean'), { dur: 0.25 });
      await hoverAt(100.6, option('Title'), { dur: 0.25 });
      await hoverAt(100.85, cat, { dur: 0.2 });
      await clickAt(101.1, cat, { dur: 0.1 });
      const question = page.getByText(/^Connecter automatiquement ce filtre/);
      await question.waitFor({ timeout: 10000 });
      anchor(101.25); await shot('question_auto');
      await hoverAt(101.5, question, { ox: 0.35, dur: 0.3 });
      const auto = page.getByRole('button', { name: 'Connexion automatique', exact: true });
      await hoverAt(102.0, auto, { dur: 0.4 });
      await clickAt(102.2, auto, { dur: 0.1 });
      await page.getByText(/^Le filtre a été connecté automatiquement/).waitFor({ timeout: 10000 });
      await carte(T_NOMBRE).getByText('Product.Category', { exact: true }).waitFor({ timeout: 10000 });
      anchor(102.35); await shot('auto_connecte');
    },

    // 102,35 → 116,3 s — « And Metabase tries to automatically connect the filter to other cards that have the same field. »,
    // « I can undo this auto-wiring if I don't like it… », « I also see that Metabase did not pick up the category field in this
    // last card… » : curseur au repos au-dessus de la notification (zooms ×2 104,3-107,8 sur les pastilles, 107,9-111,1 sur la
    // notification), défilement vers la carte « Commandes + Produits » (115,5-116,0), survol de son « Sélectionner… ».
    async b_auto_connexion() {
      const page = P();
      await hoverAt(102.6, null, { xy: { x: 336, y: 722 }, dur: 0.3 });
      await hoverAt(103.5, null, { xy: { x: 417, y: 691 }, dur: 0.8 });
      await hoverAt(104.0, null, { xy: { x: 464, y: 674 }, dur: 0.45 });
      log('notification encore visible à 104 :', await page.getByText(/^Le filtre a été connecté automatiquement/).isVisible().catch(() => false));
      await hoverAt(112.5, null, { xy: { x: 467, y: 672 }, dur: 0.5 });
      await hoverAt(115.3, null, { xy: { x: 505, y: 690 }, dur: 0.5 });
      await at(115.5); anchor(115.5);
      for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 55); await sleep(M.DEBUG ? 30 : 110); }
      await sleep(M.DEBUG ? 300 : 60);
      anchor(116.0); await shot('defile');
      await hoverAt(116.25, boutonSelect(T_TABLE), { ...CHEVRON, dur: 0.25 });
    },

    // 116,3 → 124,6 s — « …so I can connect it myself. », « Make sure to check the filter connection on all the cards. »,
    // « Done. » : clic « Sélectionner… » de « Commandes + Produits » 118,6, liste (vers le haut) Source / Address / Vendor,
    // Category 120,1 (jointure explicite : « Products.Category ») ; descente vers « Terminé » (caché par la bulle face cam), clic 124,45.
    async b_carte_table() {
      const page = P();
      const s4 = boutonSelect(T_TABLE);
      await hoverAt(118.4, s4, { ...CHEVRON, dx: 2, dy: 1, dur: 0.4 });
      await clickAt(118.6, s4, { ...CHEVRON, dur: 0.1 });
      const cat = option('Category');
      await cat.waitFor({ timeout: 10000 });
      anchor(118.75); await shot('colonnes_table');
      await hoverAt(119.25, option('Source'), { dur: 0.4 });
      await hoverAt(119.5, option('Address'), { dur: 0.22 });
      await hoverAt(119.75, option('Vendor'), { dur: 0.22 });
      await hoverAt(119.95, cat, { dur: 0.18 });
      await clickAt(120.1, cat, { dur: 0.08 });
      await carte(T_TABLE).getByText('Products.Category', { exact: true }).waitFor({ timeout: 10000 });
      anchor(120.25); await shot('table_connectee');
      await hoverAt(120.5, null, { xy: { x: 682, y: 373 }, dur: 0.25 });
      await hoverAt(121.0, null, { xy: { x: 853, y: 528 }, dur: 0.45 });
      await hoverAt(121.5, null, { xy: { x: 1300, y: 792 }, dur: 0.45 });
      await hoverAt(122.0, termine(), { dur: 0.45 });
      await clickAt(124.45, termine(), { dur: 0.3 });
      await page.getByRole('tab', { name: 'Paramètres du filtre' }).waitFor({ state: 'hidden', timeout: 15000 });
      anchor(124.6); await shot('panneau_ferme');
    },

    // 124,6 → 129,3 s — « I save and let's observe this filter in action. », « Select a category and my data changes. » :
    // « Sauvegarder » 125,7 ; pastille « Catégorie » 126,6 ; Doohickey 128,2 ; « Ajouter un filtre » 128,8 → 3 976.
    async b_filtrer() {
      const page = P();
      await hoverAt(125.0, null, { xy: { x: 1400, y: 482 }, dur: 0.4 });
      await hoverAt(125.25, null, { xy: { x: 1392, y: 152 }, dur: 0.25 });
      await hoverAt(125.5, sauvegarder(), { dx: DX_SAUVER, dur: 0.25 });
      await clickAt(125.7, sauvegarder(), { dx: DX_SAUVER, dur: 0.1 });
      await crayon().waitFor({ timeout: 15000 });
      anchor(125.9);
      await cartesChargees('18,760');
      anchor(126.25); await shot('sauvegarde');
      await hoverAt(126.5, pastilleVue(), { ox: 0.45, dur: 0.5 });
      await clickAt(126.6, pastilleVue(), { ox: 0.45, dur: 0.08 });
      const doo = caseCat('Doohickey');
      await doo.waitFor({ timeout: 10000 });
      anchor(126.75); await shot('popover_valeurs');
      await hoverAt(127.5, pastilleVue(), { ox: 0.5, dy: 4, dur: 0.4 });
      await hoverAt(128.0, doo, { dur: 0.45 });
      await clickAt(128.2, doo, { dur: 0.08 });
      const ajouter = page.getByRole('button', { name: 'Ajouter un filtre', exact: true }).last();
      await hoverAt(128.65, ajouter, { dur: 0.4 });
      await clickAt(128.8, ajouter, { dur: 0.08 });
      await attendreTexte('3,976', 2);
      await chargement();
      anchor(129.25); await shot('doohickey');
    },

    // 129,3 → 146,5 s — « Sometimes you might want to leave a card disconnected from a filter. », « …this pie chart with one
    // category looks kind of silly. », « It would be more useful to always keep the entire category breakdown… » : survol de
    // l'anneau, puis curseur au repos en bas à droite de la carte « Nombre de commandes » (zoom ×2 137,5-143,0 sur l'anneau).
    async b_anneau_doohickey() {
      await hoverAt(129.5, null, { xy: { x: 462, y: 425 }, dur: 0.4 });     // sur l'anneau (Doohickey mis en avant)
      await shot('survol_anneau');
      await hoverAt(130.6, null, { xy: { x: 571, y: 515 }, dur: 0.9 });
      await hoverAt(140.0, null, { xy: { x: 572, y: 514 }, dur: 0.5 });
      await shot('repos');
    },

    // 146,5 → 153,75 s — « So I edit the dashboard, click on the filter gear icon, and remove the link from the card. » :
    // crayon 147,3 ; pastille « Catégorie » 149,1 (pas d'engrenage en 0.65) ; × de « Product.Category » sur l'anneau 151,1 ;
    // « Terminé » 152,4 ; « Sauvegarder » 153,4 → l'anneau revient à 18 760.
    async b_deconnecter() {
      const page = P();
      await hoverAt(146.75, crayon(), { dur: 0.3 });
      // 0.65 rend au mode édition le défilement de la 1re édition (115,5) ; l'original repart du HAUT du tableau de bord :
      // pendant 4 s, chaque image remet le conteneur en haut AVANT d'être peinte (requestAnimationFrame) -> aucun saut visible
      await page.evaluate(() => { const fin = Date.now() + 4000; const f = () => {
        const c = document.querySelector('[data-testid="dashboard-parameters-and-cards"]');
        if (c && c.scrollTop > 0) c.scrollTo({ top: 0, behavior: 'instant' });
        if (Date.now() < fin) requestAnimationFrame(f); }; requestAnimationFrame(f); });
      await clickAt(147.3, crayon(), { dx: DX_CRAYON, dur: 0.1 });
      await sauvegarder().waitFor({ timeout: 15000 });
      await pastilleEdition().waitFor({ timeout: 15000 });
      const enHaut = () => page.evaluate(() => { const c = document.querySelector('[data-testid="dashboard-parameters-and-cards"]');
        const s = c ? c.scrollTop : -1; if (c) c.scrollTo({ top: 0, behavior: 'instant' }); return s; });   // pas de défilement animé
      log('défilement en entrant en édition :', await enHaut());
      anchor(147.5); await shot('edition2');
      await hoverAt(148.0, null, { xy: { x: 640, y: 120 }, dur: 0.4 });
      await hoverAt(148.6, pastilleEdition(), { dur: 0.55 });
      await clickAt(149.1, pastilleEdition(), { dur: 0.1 });
      await page.getByRole('tab', { name: 'Paramètres du filtre' }).waitFor({ timeout: 15000 });
      const croix = carte(T_ANNEAU).getByRole('button', { name: 'Déconnecter', exact: true });
      await croix.waitFor({ timeout: 15000 });
      await sleep(150);
      log('défilement à l\'ouverture des réglages :', await enHaut());
      anchor(149.25); await shot('reglages_filtre');
      await hoverAt(149.5, null, { xy: { x: 329, y: 205 }, dur: 0.25 });
      await hoverAt(150.0, null, { xy: { x: 306, y: 330 }, dur: 0.5 });
      await hoverAt(150.75, croix, { dur: 0.6 });
      await clickAt(151.1, croix, { dur: 0.1 });
      await selectCarte(T_ANNEAU).waitFor({ timeout: 10000 });
      anchor(151.25); await shot('anneau_deconnecte');
      await hoverAt(151.75, null, { xy: { x: 576, y: 491 }, dur: 0.4 });
      await hoverAt(152.1, termine(), { dur: 0.35 });
      await clickAt(152.4, termine(), { dur: 0.1 });
      await page.getByRole('tab', { name: 'Paramètres du filtre' }).waitFor({ state: 'hidden', timeout: 15000 });
      anchor(152.55);
      await hoverAt(152.75, null, { xy: { x: 1420, y: 250 }, dur: 0.2 });
      await hoverAt(153.25, sauvegarder(), { dx: DX_SAUVER, dur: 0.45 });
      await clickAt(153.4, sauvegarder(), { dx: DX_SAUVER, dur: 0.08 });
      anchor(153.5);                                              // QA : bascule en une image (ecart_ancres_min 0,02)
      await crayon().waitFor({ timeout: 15000 });
      await attendreTexte('18,760', 1);
      await attendreTexte('3,976', 1);
      await chargement();
      anchor(153.534); await shot('sauvegarde2');
    },

    // 153,75 → 156,8 s — « Now my unlinked card does not change when I select a category, but the rest of the dashboard does. » :
    // pastille 155,15 ; Gadget 155,9 ; « Mettre à jour le filtre » 156,25 → nombre 8 915, anneau 18 760.
    async b_doohickey_gadget() {
      const page = P();
      await hoverAt(154.25, null, { xy: { x: 1182, y: 92 }, dur: 0.4 });
      await hoverAt(154.5, null, { xy: { x: 838, y: 150 }, dur: 0.22 });
      await hoverAt(155.0, pastilleVue(), { ox: 0.25, dur: 0.45 });
      await clickAt(155.15, pastilleVue(), { ox: 0.25, dur: 0.08 });
      const gadget = caseCat('Gadget');
      await gadget.waitFor({ timeout: 10000 });
      anchor(155.3); await shot('popover2');
      await hoverAt(155.6, gadget, { dur: 0.3 });
      await clickAt(155.9, gadget, { dur: 0.1 });
      const maj = page.getByRole('button', { name: 'Mettre à jour le filtre', exact: true });
      await hoverAt(156.15, maj, { dur: 0.22 });
      await clickAt(156.25, maj, { dur: 0.05 });
      await attendreTexte('8,915', 1);
      await attendreTexte('18,760', 1);
      await chargement();
      anchor(156.45);
      await hoverAt(156.75, null, { xy: { x: 512, y: 456 }, dur: 0.25 });
      await at(156.8); anchor(156.8);
      const d = await (await page.request.get(`${M.cfg.base}/api/dashboard/${DASH}`)).json();
      log('ETAT parameters', JSON.stringify(d.parameters));
      log('ETAT mappings', JSON.stringify(Object.fromEntries(d.dashcards.map(c => [c.card_id, c.parameter_mappings]))));
      log('ETAT url', page.url());
      log('ETAT pastille', await pastilleVue().innerText().catch(() => '?'));
      await shot('fin_partie_b');
    },
  };
};
