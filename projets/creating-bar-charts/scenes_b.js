/**
 * « Creating bar charts » — PARTIE B (109,8 → 194,5 s de l'original ; phrases 26-50, « Now, these changes enhance the chart
 * readability… » → « Let's press update filter. »), rejouée dans Metabase 0.65.6 en français.
 * Instants = vidéo d'origine, relevés à 4 i/s (voir NOTES_B.md). clickAt(t, …) / hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Base d'exemple 0.65.6 décalée de +3 ans : « 12 derniers mois » = T4 2025 → T4 2026 ; l'« année 2023 » de l'original devient
 * l'année en cours 2026 (onglet « Actuel » → « Année », mêmes chiffres : 667, 773, 1004, 1166 par trimestre).
 * État de départ (fin de la partie A) : Products, « Nombre par Category », barres vertes triées (Widget 54 … Doohickey 42),
 * valeurs affichées, titre d'axe Y « Nombre de produits », panneaux fermés.
 * Écarts 0.65 (détail dans NOTES_B.md) :
 *  - « Filtre » ouvre une liste de colonnes (pas la grande fenêtre « Filter by ») ; « Created At » ouvre directement les raccourcis,
 *    dont « 12 derniers mois », qui applique le filtre au clic (pas de bouton « Apply filters ») : clic à 151,65 (instant de
 *    « Apply filters »), le curseur attend dessus depuis 147,15 (instant du choix « Last 12 months »).
 *  - modification du filtre : onglet « Actuel » (au lieu du menu d'unité) puis « Année » ; l'infobulle du bouton
 *    (« Là, tout de suite, c'est janv. 1 – déc. 31, 2026 ») tient lieu d'aperçu des dates ; le clic sur « Année » (193,3)
 *    applique le filtre, comme « Update filter ».
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const main = () => P().getByRole('main');
  const D = () => P().getByRole('dialog').last();                                  // popover ouvert (filtre)
  const panneau = () => P().getByRole('complementary').filter({ hasText: 'Regrouper par' });
  const ligne = (nom) => panneau().getByRole('listitem', { name: nom, exact: true }).first();   // 1re = groupe ORDERS
  const texteLigne = (nom) => ligne(nom).getByText(nom, { exact: true });
  const pastille = () => main().getByText(/^Created At est /).first();               // pastille de filtre sous le titre
  const raccourci = (txt) => D().getByText(txt, { exact: true });
  const anneeActuel = () => P().getByRole('tabpanel', { name: 'Actuel' }).getByRole('button', { name: 'Année', exact: true });

  /** fin du calcul : plus d'indicateur de chargement (+ texte attendu) */
  async function resultats(texte) {
    const page = P();
    if (texte) await page.getByText(texte).first().waitFor({ timeout: 30000 });
    await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
    await sleep(150);
  }

  // Carte d'état de départ (= fin de la partie A), construite par URL ad hoc
  const DEPART = {
    dataset_query: { database: 1, type: 'query', query: {
      'source-table': 3, aggregation: [['count']], breakout: [['field', 18, null]],
      'order-by': [['desc', ['aggregation', 0]]] } },
    display: 'bar',
    visualization_settings: { 'graph.dimensions': ['CATEGORY'], 'graph.metrics': ['count'],
      series_settings: { count: { color: '#88BF4D' } }, 'graph.show_values': true,
      'graph.y_axis.title_text': 'Nombre de produits' },
  };

  return {
    // Amorce SANS tempo (SUPPRIMÉE à la fusion : la partie A laisse cet état)
    async b_amorce() {
      const page = P();
      await page.goto(M.cfg.base + '/question#' + Buffer.from(JSON.stringify(DEPART)).toString('base64'));
      await main().getByText('Widget', { exact: true }).first().waitFor({ timeout: 30000 });
      await page.getByText('Nombre de produits', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(1200);
      await M.moveTo(200, 853, 0.05);                       // ≈ là où la partie A laisse le curseur (bouton « Terminé » des réglages)
      await shot('depart');
      M.recaler(109.8);                                     // test isolé seulement (disparaît avec l'amorce à la fusion)
    },

    // 109,8 → 127,3 s — « these changes enhance the chart readability », « Amazing! », « let's move on to create a stacked bar
    // chart », « …we will use a different table from our sample database… », « Here, we have the order table. »
    // Curseur au repos jusqu'à 121 (masqué dans l'original), infobulle fugitive sur Widget, fil d'Ariane « Sample Database »
    // → page de la base (grille des tables) → Orders.
    async b_vers_orders() {
      const page = P();
      await at(109.8); anchor(109.8); await shot('depart_partie_b');
      await hoverAt(121.0, null, { xy: { x: 420, y: 835 }, dur: 1.0 });                // réapparaît en bas du graphique
      await hoverAt(121.3, null, { xy: { x: 300, y: 600 }, dur: 0.3 });                // barre Widget : infobulle fugitive
      await hoverAt(121.75, null, { xy: { x: 140, y: 140 }, dur: 0.45 });
      await hoverAt(122.05, page.getByText('Nombre par Category', { exact: true }).first(), { dur: 0.3 });
      const fil = main().getByRole('link', { name: 'Sample Database', exact: true }).first();
      await hoverAt(122.6, fil, { dur: 0.4 });
      await clickAt(122.9, fil, { dur: 0.15 });
      const orders = page.getByRole('link', { name: 'Orders', exact: true });
      await orders.waitFor({ timeout: 20000 });
      await page.getByRole('link', { name: 'Reviews', exact: true }).waitFor({ timeout: 20000 });
      anchor(123.05); await shot('page_base');
      await hoverAt(125.0, page.getByRole('link', { name: 'Accounts', exact: true }), { dur: 0.4 });
      await hoverAt(125.5, orders, { dur: 0.4 });
      await clickAt(126.6, orders, { dur: 0.15 });
      await page.getByTestId('header-cell').first().waitFor({ timeout: 20000 });
      await resultats(/^Affichage des .+ lignes premiers$/);
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 20000 });
      anchor(127.3); await shot('table_orders');
    },

    // 127,3 → 152,0 s — « Let's analyze how many products we have sold in each category for the past four quarters », « First,
    // we need to filter our data. We press on filter. », « …for the Created At, we will choose the last 12 months… »,
    // « Let's apply the filter. »
    async b_filtre() {
      const page = P();
      await hoverAt(139.6, null, { xy: { x: 660, y: 352 }, dur: 1.0 });                // le curseur reste sur le tableau (original)
      const filtre = page.getByRole('button', { name: /Filtre/ }).first();
      await hoverAt(141.4, filtre, { dur: 0.8 });
      await clickAt(141.9, filtre, { dur: 0.15 });
      const createdAt = D().getByText('Created At', { exact: true }).first();
      await createdAt.waitFor({ timeout: 10000 });
      anchor(142.05); await shot('liste_colonnes');
      await hoverAt(142.5, D().getByRole('textbox').first(), { dur: 0.35 });           // champ « Rechercher... » (original : « Search for a column »)
      await hoverAt(143.5, createdAt, { dur: 0.7 });
      await clickAt(144.25, createdAt, { dur: 0.15 });                                  // l'original sélectionne le libellé à 144,25
      const douze = raccourci('12 derniers mois');
      await douze.waitFor({ timeout: 10000 });
      await shot('raccourcis_dates');
      await hoverAt(145.0, D().getByText(/^Aujourd.+hui$/).first(), { dur: 0.55 });
      await hoverAt(145.5, raccourci('Semaine précédente'), { dur: 0.4 });
      await hoverAt(146.1, raccourci('Mois précédent'), { dur: 0.5 });
      await hoverAt(146.6, raccourci('3 derniers mois'), { dur: 0.4 });
      await hoverAt(147.15, douze, { dur: 0.45 });                                      // = choix « Last 12 months » (147,15)
      await hoverAt(148.0, douze, { dx: 40, dur: 0.5 });                                // attend sur l'option (original : sur « Apply filters »)
      await clickAt(151.65, douze, { dx: 40, dur: 0.3 });                               // = « Apply filters » (151,65) : le raccourci applique
      await pastille().waitFor({ timeout: 20000 });
      await resultats(/^Affichage des .+ lignes premiers$/);
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 20000 });
      anchor(152.0);
      log('pastille :', await pastille().innerText().catch(() => '?'));
      await shot('table_filtree');
    },

    // 152,0 → 165,6 s — « …again, we need to press on summarize », « …let's keep it count as before », « And for the group, let's
    // choose the category », « And for the Created At, we will choose it by quarter », « Done. »
    async b_resumer() {
      const page = P();
      const resumer = page.getByRole('button', { name: /Résumer/ }).first();
      await hoverAt(154.75, resumer, { dur: 0.75 });
      await clickAt(154.9, resumer, { dur: 0.08 });
      await panneau().getByText('Regrouper par', { exact: true }).waitFor({ timeout: 15000 });
      anchor(155.05); await shot('panneau_resumer');
      await hoverAt(156.0, panneau().getByRole('button', { name: 'Nombre', exact: true }), { dur: 0.6 });   // on garde « Nombre »
      await hoverAt(157.0, panneau().getByText('Résumer par', { exact: true }), { dur: 0.5 });
      await hoverAt(157.75, panneau().getByPlaceholder(/^Rechercher/), { dur: 0.5 });
      await hoverAt(158.5, texteLigne('Product ID'), { dur: 0.5 });
      await hoverAt(158.75, texteLigne('Total'), { dur: 0.18 });                       // « Regroupement en classes automatique »
      await hoverAt(159.0, texteLigne('Quantity'), { dur: 0.18 });
      const q = await box(texteLigne('Quantity'));
      await hoverAt(159.3, null, { xy: { x: q.x, y: q.y + 42 }, dur: 0.22 });           // titre « PRODUCT »
      // la liste défile vers PRODUCT (molette), comme l'original (159,5 → 159,9)
      await at(159.4); anchor(159.4);
      for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 60); await sleep(M.DEBUG ? 20 : 55); }
      await sleep(80); anchor(159.8);
      const category = panneau().getByRole('listitem', { name: 'Category', exact: true }).first();
      await hoverAt(160.15, category.getByText('Category', { exact: true }), { dur: 0.25 });
      await clickAt(160.9, category.getByText('Category', { exact: true }), { dur: 0.15 });
      await resultats(/^Nombre par Product → Category$/);
      await main().getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 });
      anchor(161.05); await shot('barres_category');
      // Created At (ORDERS) : bouton « par mois » (Compartiment temporel) → Trimestre : AJOUTE le regroupement
      const ca = ligne('Created At');
      await hoverAt(162.0, ca.getByText('Created At', { exact: true }), { dur: 0.8 });
      const parMois = ca.getByRole('button', { name: 'Compartiment temporel' });
      await hoverAt(162.5, parMois, { dur: 0.4 });
      await clickAt(162.75, parMois, { dur: 0.12 });
      const menu = () => page.getByRole('dialog').last();
      const trimestre = menu().getByText('Trimestre', { exact: true });
      await trimestre.waitFor({ timeout: 10000 }); await shot('menu_temporel');
      await hoverAt(163.75, menu().getByText('Année', { exact: true }), { dur: 0.6 });
      await hoverAt(164.05, trimestre, { dur: 0.2 });
      await clickAt(164.2, trimestre, { dur: 0.08 });
      await resultats(/Category et Created At: Trimestre$/);
      await main().getByText('Gizmo', { exact: true }).first().waitFor({ timeout: 20000 });
      anchor(164.5); await shot('courbes_trimestre');
      const termine = panneau().getByRole('button', { name: 'Terminé' });
      await clickAt(165.3, termine, { dur: 0.7 });
      await panneau().waitFor({ state: 'hidden', timeout: 15000 });
      anchor(165.6); await shot('panneau_ferme');
    },

    // 165,6 → 183,0 s — « Although Metabase defaults to a line chart with these settings, we will switch it to a bar chart »,
    // « Just press on the visualization and select a bar chart », « Great! », « …the bar chart shows the first two quarters
    // from 2024 » (zoom caméra ×1,42 de 179,0 à 183,7 : le curseur reste en bas à droite du graphique).
    async b_barres() {
      const page = P();
      await hoverAt(166.3, null, { xy: { x: 1150, y: 832 }, dur: 0.6 });
      await hoverAt(167.6, null, { xy: { x: 760, y: 830 }, dur: 1.0 });
      await hoverAt(169.0, null, { xy: { x: 800, y: 836 }, dur: 0.8 });
      const visu = page.getByRole('button', { name: 'Visualisation', exact: true });
      await hoverAt(172.15, visu, { dur: 1.15 });
      await clickAt(172.3, visu, { dur: 0.08 });
      const barres = page.getByText('Barres', { exact: true });
      await barres.waitFor({ timeout: 10000 });
      anchor(172.5); await shot('choix_visualisation');
      await hoverAt(173.55, null, { xy: { x: 160, y: 420 }, dur: 0.9 });
      await hoverAt(174.0, barres, { dy: -36, dur: 0.35 });                             // icône au-dessus du libellé
      await clickAt(174.35, barres, { dy: -36, dur: 0.08 });
      await resultats();
      await sleep(250);
      anchor(174.6); await shot('barres_groupees');
      // dérive du curseur SANS passer sur les barres (infobulle ECharts qui resterait affichée sous le popover du filtre) :
      // dans le panneau de gauche, puis sous l'axe X (y ≥ 760), en bas à droite pendant le zoom ×1,42
      await hoverAt(176.5, null, { xy: { x: 330, y: 430 }, dur: 1.2 });
      await hoverAt(177.6, null, { xy: { x: 330, y: 770 }, dur: 0.8 });
      await hoverAt(178.6, null, { xy: { x: 900, y: 775 }, dur: 0.9 });
      await hoverAt(180.0, null, { xy: { x: 1240, y: 770 }, dur: 1.0 });
      await hoverAt(181.6, null, { xy: { x: 1255, y: 786 }, dur: 0.8 });
      await hoverAt(182.5, null, { xy: { x: 1230, y: 766 }, dur: 0.6 });
      await shot('pendant_zoom_1');
    },

    // 183,0 → 194,5 s — « To focus on 2023, let's change the filter. We press here. », « And under the past tab, select year. »,
    // « Set it to one year. », « …check the data from the first January until the end of the year. », « Let's press update
    // filter. » — ici : onglet « Actuel » → « Année » (2026 entière). Zoom ×2 de 185,6 à 194,2 sur le coin haut gauche.
    async b_filtre_annee() {
      const page = P();
      await hoverAt(183.05, null, { xy: { x: 380, y: 765 }, dur: 0.45 });                // sous les barres, vers la gauche
      await hoverAt(183.6, pastille(), { dur: 0.45 });                                   // puis monte par le panneau de gauche
      await clickAt(184.2, pastille(), { dur: 0.15 });
      const precedent = page.getByRole('tab', { name: 'Précédent' });
      await precedent.waitFor({ timeout: 10000 });
      anchor(184.45); await shot('popover_filtre');
      await hoverAt(185.65, precedent, { dur: 0.6 });                                   // original : sur l'onglet « Past »
      await clickAt(186.35, page.getByRole('tab', { name: 'Actuel' }), { dur: 0.4 });   // original : menu d'unité « months »
      await anneeActuel().waitFor({ timeout: 10000 });
      await hoverAt(187.3, anneeActuel(), { dur: 0.6 });                                // original : choix « years » ; infobulle des dates
      await hoverAt(188.4, anneeActuel(), { dx: -8, dy: 3, dur: 0.3 });                 // original : clic dans le champ « 12 »
      await hoverAt(189.4, anneeActuel(), { dx: 6, dy: 1, dur: 0.3 });                  // original : saisie de « 1 »
      await hoverAt(191.0, anneeActuel(), { dx: -4, dy: -3, dur: 0.4 });                // original : survol de l'aperçu des dates
      log('infobulle :', await page.getByText(/^Là, tout de suite/).first().innerText().catch(() => 'ABSENTE'));
      await shot('infobulle_annee');
      await hoverAt(192.5, anneeActuel(), { dx: 4, dy: 2, dur: 0.4 });                  // original : arrive sur « Update filter »
      await clickAt(193.3, anneeActuel(), { dx: 4, dy: 2, dur: 0.15 });                 // = « Update filter »
      await main().getByText('Created At est cette année', { exact: true }).waitFor({ timeout: 20000 });
      anchor(193.5);
      await resultats(/^Affichage de 16 lignes$/);
      await main().getByText('Q1 2026', { exact: true }).first().waitFor({ timeout: 20000 });
      anchor(194.1);
      await at(194.5); anchor(194.5);
      log('pastille :', await pastille().innerText().catch(() => '?'));
      log('URL fin :', page.url());
      await shot('fin_partie_b');
    },
  };
};
