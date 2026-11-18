/**
 * « Creating bar charts » — PARTIE C (194,5 → 278,0 s de l'original ; phrases 51-68 « Now, all the quarters of 2023 are
 * visible » → « Thanks for watching… »), rejouée dans Metabase 0.65.6 en français.
 * Instants = vidéo d'origine, relevés à 4 i/s (8 i/s pour la palette ; voir NOTES_C.md). clickAt(t, …) : le curseur ARRIVE
 * sur la cible à t.
 * Base d'exemple 0.65.6 décalée de +3 ans : l'« année précédente » 2023 de l'original = « cette année » 2026 ici
 * (mêmes chiffres : T1 667, T2 773, T3 1 004, T4 1 166 ; Doohickey 805, Gadget 938, Gizmo 864, Widget 1 003).
 * État de départ (fin de la partie B) : Orders, filtre « Created At est cette année », Nombre par Product → Category et
 * Created At: Trimestre, barres groupées, sélecteur de type « Visualisation » ouvert avec « Barres » actif, réglages jamais
 * ouverts. Curseur au repos en bas du graphique, à gauche de « Voir [Cette année] par [Trimestre] ».
 */
module.exports = (M) => {
  const { clickAt, hoverAt, dragAt, at, anchor, shot, box, sleep, log, moveTo } = M;
  const P = () => M.page;
  const main = () => P().getByRole('main').first();
  // panneau de gauche (sélecteur de type puis réglages) : le seul « complementary » qui a le bouton « Terminé »
  const side = () => P().getByRole('complementary').filter({ has: P().getByRole('button', { name: 'Terminé', exact: true }) });
  const onglet = (nom) => side().getByRole('tab', { name: nom, exact: true });
  const radio = (nom) => side().getByRole('radio', { name: nom, exact: true });
  // interrupteur Mantine : l'<input role=switch> est recouvert par la piste -> on vise la piste (visible, cliquable)
  const interrupteurValeurs = () => side().getByTestId('chart-settings-widget-graph.show_values').locator('.mb-mantine-Switch-track');
  const etatValeurs = () => side().getByRole('switch', { name: 'Afficher les valeurs sur les points de données' });
  const serie = (nom) => side().getByRole('listitem', { name: nom, exact: true });
  const poigneeSerie = (nom) => serie(nom).getByRole('img', { name: 'grabber icon' });
  const pastilleSerie = (nom) => serie(nom).getByRole('button', { name: /^#[0-9A-F]{6}$/i });
  const dimension = (re) => side().getByRole('button', { name: re });                       // lignes de « Axe X »
  const poigneeDim = (re) => dimension(re).getByRole('img', { name: 'grabber icon' }).first();
  const palette = () => P().getByRole('dialog').filter({ has: P().getByRole('button', { name: '#509EE3' }) });
  const graduation = (txt) => main().getByText(txt, { exact: true }).first();               // texte du graphique
  // engrenage en bas à gauche, à droite du bouton « Visualisation »
  const engrenageBas = () => main().getByRole('group').filter({ has: P().getByRole('button', { name: 'Visualisation', exact: true }) })
    .getByRole('button', { name: 'gear icon' });
  const tuileBarres = () => side().getByRole('option', { selected: true });

  // Question ad hoc de départ (= état laissé par la partie B)
  const Q = {
    dataset_query: { database: 1, type: 'query', query: {
      'source-table': 2,                                                                       // ORDERS
      filter: ['time-interval', ['field', 13, null], 'current', 'year'],                       // Created At : cette année
      aggregation: [['count']],
      breakout: [['field', 18, { 'source-field': 14 }], ['field', 13, { 'temporal-unit': 'quarter' }]] } }, // Product → Category, Created At: Trimestre
    display: 'bar', displayIsLocked: true, visualization_settings: {},
  };
  /** point de repos du curseur (original : 80 px à gauche de « View », un peu au-dessus) */
  async function reposBas() {
    const v = await box(main().getByText('Voir', { exact: true }).first());
    return { x: v.x - 83, y: v.y - 12 };
  }

  return {
    // Amorce SANS tempo (supprimée à la fusion : la partie B laisse cet état)
    async c_amorce() {
      const page = P();
      await page.goto(M.cfg.base + '/question#' + Buffer.from(JSON.stringify(Q)).toString('base64'));
      await main().getByText('Q4 2026', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(800);
      await page.getByText('Visualisation', { exact: true }).last().click();
      await tuileBarres().getByText('Barres', { exact: true }).waitFor({ timeout: 15000 });
      const r = await reposBas();
      await moveTo(r.x, r.y, 0.3);
      await sleep(500);
    },

    // 194,5 → 213,8 s — « Now, all the quarters of 2023 are visible. … stack bar chart … you can press on this setting or
    // down here, this gear button. » : curseur au repos en bas (l'original le masque de 196,5 à 210,5), survol de
    // l'engrenage de la tuile « Barres » (211,5), puis clic sur l'engrenage du bas (213,6) -> réglages, onglet « Données ».
    async c_engrenage() {
      const page = P();
      await at(194.5); anchor(194.5); await shot('depart_barres_groupees');
      // l'engrenage de la tuile n'apparaît qu'au survol de la tuile : on vise sa place (coin haut droit du rond)
      const rond = await box(tuileBarres().getByRole('button', { name: 'bar icon' }));
      const g = await tuileBarres().getByRole('button', { name: 'gear icon' }).boundingBox().catch(() => null);
      log('engrenage tuile', JSON.stringify(g), 'rond', JSON.stringify(rond));
      const xyG = g && g.width > 0 ? { x: g.x + g.width / 2, y: g.y + g.height / 2 } : { x: rond.x + 32, y: rond.y - 20 };
      await hoverAt(211.5, null, { xy: xyG, dur: 0.9 }); await shot('survol_engrenage_tuile');
      await clickAt(213.6, engrenageBas(), { dur: 1.0 });
      await onglet('Données').waitFor({ timeout: 15000 });
      await poigneeSerie('Widget').waitFor({ timeout: 15000 });
      anchor(213.75); await shot('reglages_donnees');
    },

    // 213,8 → 226,9 s — « Under the display tab, you will find a new option now for stacking. Stack or stack 100%. For this
    // example, we will use the stack. Additionally, I will show the value on the data point… »
    async c_affichage() {
      const page = P();
      await hoverAt(215.75, onglet('Affichage'), { dur: 0.6 });
      await clickAt(216.0, onglet('Affichage'), { dur: 0.1 });
      await radio('Ne pas empiler').waitFor({ timeout: 15000 });
      anchor(216.25); await shot('onglet_affichage');
      // 217,0 → 218,0 : l'original sélectionne le mot « Stacking » à la souris (surlignage) : idem sur « Empilement »
      const lib = side().getByText('Empilement', { exact: true });
      const lb = await lib.boundingBox();
      await dragAt(216.5, { x: lb.x - 3, y: lb.y + lb.height / 2 }, { x: lb.x + lb.width + 2, y: lb.y + lb.height / 2 }, 0.5);
      await shot('empilement_surligne');
      // 219,45 : le surlignage disparaît (clic de l'original à droite de « Don't stack », option déjà cochée : sans effet)
      const np = await box(side().getByText('Ne pas empiler', { exact: true }), 0.85, 0.5);
      await clickAt(219.45, null, { xy: np, dur: 0.6 });
      await page.evaluate(() => window.getSelection()?.removeAllRanges());
      await clickAt(220.1, radio('Empiler'), { dur: 0.5 });
      await graduation('1,200').waitFor({ timeout: 15000 });
      anchor(220.4); await shot('empiler');
      await clickAt(221.2, radio('Empiler - 100%'), { dur: 0.4 });
      await graduation('100%').waitFor({ timeout: 15000 });
      anchor(221.45); await shot('empiler_100');
      await clickAt(222.6, radio('Empiler'), { dur: 0.5 });
      await graduation('1,200').waitFor({ timeout: 15000 });
      anchor(222.85); await shot('empiler_retour');
      const libV = side().getByText('Afficher les valeurs sur les points de données', { exact: true });
      await hoverAt(224.25, libV, { ox: 0.12, dur: 0.5 });
      await hoverAt(225.5, interrupteurValeurs(), { dur: 1.0 });
      await clickAt(225.9, interrupteurValeurs(), { dur: 0.15 });
      await graduation('1,166').waitFor({ timeout: 15000 });
      log('valeurs affichées :', await etatValeurs().isChecked());
      anchor(226.1); await shot('valeurs_affichees');
      // 226,5-235 : le curseur s'écarte un peu vers le bas à droite de l'interrupteur, au bord du panneau
      const sw = await box(interrupteurValeurs());
      const pb = await side().boundingBox();
      await hoverAt(226.9, null, { xy: { x: Math.min(sw.x + 46, pb.x + pb.width - 12), y: sw.y + 35 }, dur: 0.6 });
    },

    // 235,0 → 249,0 s — « …let's go to the data tab. Here, we can change the color of each category or rearrange them by
    // dragging. For example, I will drag the Doohickey to the bottom, or I can change the color… »
    async c_donnees() {
      const page = P();
      await hoverAt(235.95, onglet('Données'), { dur: 0.6 });
      await clickAt(236.1, onglet('Données'), { dur: 0.08 });
      await poigneeSerie('Doohickey').waitFor({ timeout: 15000 });
      anchor(236.3); await shot('onglet_donnees');
      // 242,25 : sur la poignée de Doohickey ; appui ≈ 243,6 ; glissé sous Widget ; relâché ≈ 244,75
      const de = await box(poigneeSerie('Doohickey'));
      await hoverAt(242.25, null, { xy: de, dur: 0.75 });
      const w = await box(poigneeSerie('Widget'));
      await dragAt(242.85, de, { x: w.x, y: w.y + 8 }, 0.85);
      await sleep(100);
      const ordre = await side().getByRole('listitem').allInnerTexts();
      log('ordre des séries :', ordre.map(s => s.trim()).join(', '));
      await at(245.0); anchor(245.0); await shot('doohickey_en_dernier');
      // 245,6 : la flèche juste sous la pastille verte ; 246,4 clic -> palette ; 248,75 clic sur la poignée -> refermée sans choisir
      const pa = await box(pastilleSerie('Doohickey'));
      await hoverAt(245.6, null, { xy: { x: pa.x - 3, y: pa.y + 10 }, dur: 0.35 });
      await clickAt(246.4, pastilleSerie('Doohickey'), { dur: 0.5 });
      await palette().waitFor({ timeout: 10000 });
      anchor(246.6); await shot('palette');
      const pg = await box(poigneeSerie('Doohickey'));
      await hoverAt(248.15, null, { xy: { x: pg.x + 2, y: pg.y + 4 }, dur: 0.15 });
      // clic sur la poignée (hors palette) : la palette se ferme, sans autre effet (Échap laisserait un cadre de focus)
      await clickAt(248.75, null, { xy: { x: pg.x + 3, y: pg.y + 8 }, dur: 0.1 });
      await palette().waitFor({ state: 'hidden', timeout: 10000 });
      anchor(248.9); await shot('palette_fermee');
    },

    // 249,0 → 278,0 s — « …simply drag the Product Category above the Created At. This will group the chart by category
    // instead of quarters. And there you have it… Thanks for watching… »
    async c_axe_x() {
      const page = P();
      // 256,5 → 257,0 : vers la poignée de « Product → Category » ; appui ≈ 257,25 ; glissé 257,4-258,25 au-dessus de
      // « Created At » ; relâché ≈ 258,4 (anchor) ; 0.65 redessine aussitôt (original : 258,79)
      const de = await box(poigneeDim(/^grabber icon Product → Category/));
      const vers = await box(poigneeDim(/^grabber icon Created At/));
      await dragAt(256.5, de, { x: vers.x, y: vers.y - 8 }, 0.85);
      await serie('Q1 2026').waitFor({ timeout: 15000 });
      await graduation('1,003').waitFor({ timeout: 15000 });
      await at(258.5); anchor(258.5); await shot('groupe_par_categorie');
      if (M.DEBUG) {                                                                          // état de fin (NOTES_C.md)
        try { const c = JSON.parse(Buffer.from(page.url().split('#')[1], 'base64').toString());
          log('fin : display', c.display, 'réglages', JSON.stringify(c.visualization_settings)); } catch (e) { log('URL de fin illisible'); }
      }
      // 260,25 : le curseur disparaît (comme l'original), immobile sur la poignée, hors du graphique
      await at(260.25); anchor(260.25);
      await page.evaluate(() => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = 'hidden'; });
      await at(278.0); anchor(278.0); await shot('fin_partie_c');
    },
  };
};
