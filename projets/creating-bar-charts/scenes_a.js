/**
 * « Creating bar charts » — PARTIE A (0 → 109,8 s de l'original ; phrases 0 à 26 : « Hello everyone… » →
 * « Now, these changes enhance the chart readability… »), rejouée dans Metabase 0.65.6 en français.
 * Instants = vidéo d'origine (storyboard.json + relevés à 4 i/s, voir NOTES_A.md). clickAt/hoverAt(t, …) : le curseur
 * ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * Départ : config.start = table Products brute (pas d'amorce). De 0 à 5,9 s une carte titre couvre la fenêtre au montage.
 * Contenu : Résumer → pastille « Nombre » (liste ouverte puis refermée) → Regrouper par Category = graphique en barres ;
 * infobulles Widget (54) et Gizmo (51) ; vue tableau, en-tête « Nombre » → tri décroissant, retour au graphique ;
 * réglages (engrenage) : Données → couleur verte ; Affichage → survol « Ligne d'objectif », « Afficher les valeurs… » activé ;
 * Axes → libellé de l'axe Y « Nombre de produits » ; « Terminé » à 109,65.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log } = M;
  const P = () => M.page;

  // ---- sélecteurs limités à leur conteneur (PIEGES) ----
  const main = () => P().getByRole('main').first();
  const resumer = () => P().getByRole('button', { name: /^sum icon Résumer$/ });
  const panneau = () => P().getByRole('complementary').filter({ hasText: 'Résumer par' });
  const pastille = (nom) => panneau().getByRole('button', { name: nom, exact: true }).getByText(nom, { exact: true });
  const pop = () => P().getByRole('dialog').last();
  const item = (txt) => pop().getByText(txt, { exact: true }).first();
  const ligne = (nom) => panneau().getByRole('listitem', { name: nom, exact: true }).first().getByText(nom, { exact: true });
  const visu = () => P().getByTestId('query-visualization-root').first();
  const versTableau = () => P().getByRole('img', { name: 'Basculer vers les données' });
  const versGraphique = () => P().getByRole('img', { name: 'Basculer vers la visualisation' });
  const enTete = (nom) => P().getByTestId('header-cell').filter({ hasText: new RegExp('^' + nom + '$') }).getByText(nom, { exact: true });
  const triDesc = () => P().getByRole('button', { name: 'arrow_down icon' });
  const engrenage = () => main().getByRole('button', { name: 'gear icon' });
  const reglages = () => P().getByRole('complementary').filter({ has: P().getByRole('tablist') });
  const onglet = (nom) => reglages().getByRole('tab', { name: nom, exact: true });
  /** interrupteur Mantine : l'input role=switch est masqué, on vise la piste visible */
  const piste = (nom) => reglages().getByRole('switch', { name: nom, exact: true }).locator('xpath=following-sibling::span[1]');
  const OBJECTIF = 'Ligne d’objectif', VALEURS = 'Afficher les valeurs sur les points de données';

  /** rectangle du TEXTE (pas de la boîte, souvent pleine largeur) d'un élément */
  async function rectTexte(loc) {
    await loc.waitFor({ state: 'visible', timeout: 15000 });
    return loc.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
  }
  /** sélection d'un titre à la souris (l'original surligne « Summarize by » puis « Group by ») : appui à t0, relâché à t1 */
  async function surligner(t0, t1, loc, versGauche, dur) {
    const r = await rectTexte(loc);
    const g = { x: r.x + 1, y: r.y + r.h / 2 }, d = { x: r.x + r.w + 1, y: r.y + r.h / 2 };
    const [a, z] = versGauche ? [d, g] : [g, d];
    await hoverAt(t0, null, { xy: a, dur });
    await P().mouse.down();
    await M.moveTo(z.x, z.y, M.DEBUG ? 0.05 : Math.max(0.1, t1 - t0 - 0.05));
    await P().mouse.up();
    anchor(t1);
  }
  /** axe Y du graphique : valeur -> y écran, d'après les graduations « 0 » et « 50 » */
  async function axeY() {
    const g0 = await box(visu().getByText('0', { exact: true }).first());
    const g50 = await box(visu().getByText('50', { exact: true }).first());
    return (v) => g0.y + v * (g50.y - g0.y) / 50;
  }
  /** contenu des cellules du tableau, dans l'ordre affiché */
  async function ordreTableau() {
    return P().getByTestId('cell-data').allInnerTexts().catch(() => []);
  }

  return {
    // 0 → 19,8 s — phrases 0 à 4 (« Hello everyone… », « …the product table… sample database », « …number of products in each
    // category », « Let's start by selecting the summarize button »). 0-5,9 : carte titre au montage. Curseur absent jusqu'à 7,75.
    async a_table() {
      const page = P();
      const cat = page.getByTestId('header-cell').getByText('Category', { exact: true });
      await cat.waitFor({ timeout: 30000 });
      await page.getByTestId('cell-data').getByText('Gizmo', { exact: true }).first().waitFor({ timeout: 30000 });
      // curseur garé hors champ : souris au bord droit (les événements hors de la fenêtre ne sont pas transmis), curseur
      // factice (cursor.js) caché jusqu'au prochain mouvement (7,45 s)
      await M.moveTo(M.cfg.viewport.w - 4, 380, 0.05);
      await page.evaluate(() => window.__fcSet && window.__fcSet(-100, -100));
      await sleep(300);
      anchor(0);
      await shot('table_products');
      // 7,75 : le curseur apparaît dans la zone des lignes (original (1335,465) px ≈ (1111,367) CSS)
      await hoverAt(7.75, null, { xy: { x: 1111, y: 367 }, dur: 0.3 });
      // 8,9 : survol du fil d'Ariane « Sample Database » (il passe en bleu), jusqu'à ~9,9
      const fil = main().getByRole('link', { name: /Sample Database$/ }).first();
      await hoverAt(8.9, fil, { dur: 1.0, ox: 0.35 });
      await shot('survol_fil');
      // 10,4 : sous le titre, au-dessus de l'en-tête « Category » (jusqu'à 14,0)
      const hc = await box(cat), tf = await box(fil);
      await hoverAt(10.4, null, { xy: { x: hc.x, y: (hc.y + tf.y) / 2 + 4 }, dur: 0.5 });
      // 14,75 : cellule « Gizmo » de la 1re ligne, puis descente le long de la colonne Category (15,5), repos jusqu'à 17,25
      const c1 = page.getByTestId('cell-data').getByText('Gizmo', { exact: true }).first();
      const c2 = page.getByTestId('cell-data').getByText('Doohickey', { exact: true }).first();
      const b1 = await box(c1), b2 = await box(c2);
      await hoverAt(14.75, c1, { dur: 0.7 });
      await hoverAt(15.5, null, { xy: { x: b1.x, y: b1.y + 8.5 * (b2.y - b1.y) }, dur: 0.7 });
      await shot('colonne_category');
      // 18,0 : bouton « Résumer » (arrivée par la gauche) ; clic 19,6
      await hoverAt(18.0, resumer(), { dur: 0.75 });
      await clickAt(19.6, resumer(), { dur: 0.15 });
      await panneau().getByText('Regrouper par', { exact: true }).waitFor({ timeout: 15000 });
      anchor(19.8); await shot('panneau_resumer');
    },

    // 19,8 → 35,3 s — phrases 5 à 8 (« …two main options, summarize by and group by », « …count of rows by default… »,
    // « So let's keep it as it is », « And for the group by, we will choose category »).
    async a_resumer() {
      const page = P();
      // 23,55-24,0 : « Résumer par » surligné de gauche à droite ; 24,5-24,75 : « Regrouper par » de droite à gauche
      await surligner(23.55, 24.0, panneau().getByText('Résumer par', { exact: true }).first(), false, 0.4);
      await surligner(24.5, 24.75, panneau().getByRole('heading', { name: 'Regrouper par' }).first(), true, 0.4);
      await shot('titres_surlignes');
      // 26,75 : clic sur la pastille « Nombre » -> liste « Fonctions de base »
      await hoverAt(26.5, pastille('Nombre'), { dur: 0.45 });
      await clickAt(26.75, pastille('Nombre'), { dur: 0.1 });
      await item('Fonctions de base').waitFor({ timeout: 10000 });
      anchor(27.0); await shot('fonctions_de_base');
      await hoverAt(28.0, item('Nombre de lignes'), { dur: 0.6 });            // survol sans clic jusqu'à 32,2
      await shot('nombre_de_lignes');
      // 32,5 : le curseur sort de la liste vers la droite ; la liste se referme (≈ 32,9) sans changer la métrique
      const pb = await panneau().boundingBox();
      const rp = await box(panneau().getByText('Résumer par', { exact: true }).first());
      await hoverAt(32.5, null, { xy: { x: pb.x + pb.width - 40, y: rp.y + 30 }, dur: 0.3 });
      await at(32.85);
      if (await vis(page.getByRole('dialog'))) await page.keyboard.press('Escape');   // invisible ; l'original clique à côté
      await page.getByRole('dialog').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('liste encore ouverte ?'));
      anchor(32.95); await shot('liste_fermee');
      // 33,5 : titre « Regrouper par » ; 34,25 : champ « Rechercher... » ; 34,75 : « Category » ; clic 35,1
      await hoverAt(33.5, panneau().getByRole('heading', { name: 'Regrouper par' }).first(), { dur: 0.45, ox: 0.15 });
      await hoverAt(34.25, panneau().getByRole('textbox', { name: 'Rechercher...' }), { dur: 0.4, ox: 0.2 });
      await hoverAt(34.75, ligne('Category'), { dur: 0.35 });
      await shot('survol_category');
      await clickAt(35.1, ligne('Category'), { dur: 0.1 });
      await page.getByText('Nombre par Category', { exact: true }).first().waitFor({ timeout: 30000 });
      await visu().getByText('Widget', { exact: true }).first().waitFor({ timeout: 30000 });
      anchor(35.3); await shot('graphique_barres');
    },

    // 35,3 → 53,75 s — phrases 9 et 10 (« Metabase will automatically generate a bar chart », « …hover over the bars, for example
    // the widget, … 54 products… gizmo has 51 »). Le curseur reste sur Category jusqu'à 41,5 (masqué dans l'original 36,5-41).
    async a_infobulles() {
      const page = P();
      await sleep(400);
      const y = await axeY();
      const xw = (await box(visu().getByText('Widget', { exact: true }).first())).x;
      const xg = (await box(visu().getByText('Gizmo', { exact: true }).first())).x;
      await hoverAt(42.4, null, { xy: { x: xw + 8, y: y(27) }, dur: 0.9 });  // barre Widget (départ 41,5)
      await sleep(M.DEBUG ? 600 : 0); await shot('infobulle_widget');
      await hoverAt(47.4, null, { xy: { x: xg + 10, y: y(27) }, dur: 0.3 });  // barre Gizmo
      await sleep(M.DEBUG ? 600 : 0); await shot('infobulle_gizmo');
    },

    // 53,75 → 62 s — phrases 11 à 13 (« …sort the bars… », « Click on the table icon below, and then for the count heading, select
    // sort by descending », « And let's go back to the visualization… »). En 0.65 comme dans l'original, le tri referme « Résumer ».
    async a_tri() {
      const page = P();
      await hoverAt(54.75, versTableau(), { dur: 0.75 });                       // passe sur les barres (infobulle Gadget, comme l'original)
      await clickAt(55.2, versTableau(), { dur: 0.1 });
      await enTete('Nombre').waitFor({ timeout: 15000 });
      anchor(55.4); await shot('vue_tableau');
      await hoverAt(57.5, enTete('Nombre'), { dur: 0.75 });
      await clickAt(57.75, enTete('Nombre'), { dur: 0.1 });
      await triDesc().waitFor({ timeout: 10000 });
      anchor(58.0); await shot('popover_entete');
      await hoverAt(58.5, triDesc(), { dur: 0.4 });                             // infobulle « Trier par ordre décroissant »
      await sleep(M.DEBUG ? 500 : 0); await shot('survol_tri_desc');
      await clickAt(59.1, triDesc(), { dur: 0.1 });
      for (let i = 0; i < 100; i++) {                                        // trié : Widget avant Doohickey (la 1re cellule est l'en-tête)
        const o = await ordreTableau(), w = o.indexOf('Widget'), d = o.indexOf('Doohickey');
        if (w >= 0 && d > w) break; await sleep(100);
      }
      anchor(59.3);
      log('tableau trié :', JSON.stringify(await ordreTableau()));
      await panneau().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => log('panneau Résumer encore ouvert ?'));
      await shot('tableau_trie');
      await hoverAt(61.0, versGraphique(), { dur: 1.2 });                       // l'interrupteur s'est recentré (panneau fermé)
      await clickAt(61.7, versGraphique(), { dur: 0.15 });
      await visu().getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 15000 });
      anchor(61.9); await shot('graphique_trie');
    },

    // 62 → 85 s — phrases 14 à 19 (« …slightly more widgets than gizmos », « …customize our chart… », « Press on settings, the gear
    // icon below », « …under the data tab, we can change the color… let's change it to green », « Next, switch to the display tab »).
    async a_couleur() {
      const page = P();
      await hoverAt(75.75, engrenage(), { dur: 0.75 });                         // le curseur quitte l'interrupteur à 75,0
      await clickAt(76.0, engrenage(), { dur: 0.1 });
      await onglet('Données').waitFor({ timeout: 10000 });
      anchor(76.2); await shot('reglages_donnees');
      const couleur = reglages().getByRole('button', { name: '#509EE3', exact: true });
      await hoverAt(80.4, couleur, { dur: 0.9 });
      await clickAt(80.65, couleur, { dur: 0.1 });
      const vert = pop().getByLabel('#88BF4D', { exact: true }).first();
      await vert.waitFor({ timeout: 10000 });
      anchor(80.8); await shot('palette');
      await hoverAt(82.25, vert, { dur: 0.35 });
      await clickAt(82.6, vert, { dur: 0.1 });
      await reglages().getByRole('button', { name: '#88BF4D', exact: true }).waitFor({ timeout: 10000 });
      await page.getByRole('dialog').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('palette encore ouverte ?'));
      anchor(82.75); await shot('barres_vertes');
      await hoverAt(84.4, onglet('Affichage'), { dur: 0.5 });
      await clickAt(84.8, onglet('Affichage'), { dur: 0.1 });
      await reglages().getByRole('switch', { name: OBJECTIF }).waitFor({ state: 'attached', timeout: 10000 });
      anchor(85.0); await shot('onglet_affichage');
    },

    // 85 → 99,25 s — phrases 20 à 23 (« Here, we can add a goal line… », « …show the value on the data points », « …the exact number
    // right on the chart », « Finally… go to the axis tab »).
    async a_affichage() {
      const page = P();
      const po = await box(piste(OBJECTIF)), pv = await box(piste(VALEURS));
      await hoverAt(85.75, null, { xy: { x: po.x - 100, y: po.y + 8 }, dur: 0.7 }); // vers la ligne « Ligne d'objectif »
      await hoverAt(86.6, null, { xy: { x: po.x, y: po.y + 3 }, dur: 0.6 });        // sur l'interrupteur (sans cliquer)
      await shot('survol_objectif');
      await hoverAt(87.5, null, { xy: { x: pv.x + 12, y: (po.y + pv.y) / 2 + 6 }, dur: 0.5 }); // repos entre les deux, jusqu'à 90,2
      await hoverAt(90.5, piste(VALEURS), { dur: 0.3 });
      await clickAt(91.35, piste(VALEURS), { dur: 0.1 });
      await reglages().getByText('Valeurs à afficher', { exact: true }).waitFor({ timeout: 10000 });
      await visu().getByText('54', { exact: true }).first().waitFor({ timeout: 10000 }).catch(() => log('valeur 54 non trouvée'));
      anchor(91.5); await shot('valeurs_affichees');
      // le curseur reste sur l'interrupteur jusqu'à 98,4 puis rejoint l'onglet « Axes »
      await hoverAt(98.9, onglet('Axes'), { dur: 0.5 });
      await clickAt(99.1, onglet('Axes'), { dur: 0.1 });
      await reglages().getByRole('textbox', { name: 'Libellé' }).nth(1).waitFor({ timeout: 10000 });
      anchor(99.25); await shot('onglet_axes');
    },

    // 99,25 → 109,8 s — phrases 24 à 26 (« Let's change… the y-axis label », « …under the y-axis label, we will change it from count
    // to number of products », « Now, these changes enhance the chart readability… »). Fin : « Terminé » à 109,65.
    async a_axes() {
      const page = P();
      // 101,9 : libellé « Nombre » de l'axe Y du graphique (jusqu'à 103,3)
      const ly = visu().getByText('Nombre', { exact: true }).first();
      await hoverAt(101.9, ly, { dur: 0.6 });
      await shot('survol_libelle_axe');
      // 103,6 : retour dans le panneau ; 103,75 : défilement jusqu'à la section « Axe Y »
      const champ = reglages().getByRole('textbox', { name: 'Libellé' }).nth(1);
      const rb = await reglages().boundingBox();
      const c0 = await box(champ);
      await hoverAt(103.6, null, { xy: { x: rb.x + rb.width * 0.55, y: c0.y - 60 }, dur: 0.3 });
      await at(103.75); anchor(103.75);
      await page.mouse.wheel(0, 120);
      await sleep(300);
      const c1 = await box(champ);
      log('défilement du panneau :', (c0.y - c1.y).toFixed(0), 'px');
      await hoverAt(104.2, null, { xy: { x: c1.x - 40, y: c1.y - 30 }, dur: 0.3 });
      await clickAt(104.4, champ, { dur: 0.2, ox: 0.12 });
      await at(104.65); await page.keyboard.press('Control+A');               // texte « Nombre » sélectionné (surligné), comme l'original
      await shot('libelle_selectionne');
      // 105,9 → 107,0 : frappe de « Nombre de produits » (pas d'Échap : champ de formulaire, PIEGES v6)
      await at(105.9); anchor(105.9);
      for (const ch of 'Nombre de produits') { await page.keyboard.insertText(ch); if (!M.DEBUG) await sleep(58); }
      anchor(107.0);
      await sleep(M.DEBUG ? 1200 : 0); await shot('libelle_saisi');
      log('libellé axe Y sur le graphique (avant Terminé) :', await vis(visu().getByText('Nombre de produits', { exact: true })));
      // 108,5 : le curseur descend ; 109,4 : bouton « Terminé » ; clic 109,65
      const fin = reglages().getByRole('button', { name: 'Terminé', exact: true });
      const c2 = await box(champ);
      await hoverAt(108.5, null, { xy: { x: c2.x + 30, y: c2.y + 70 }, dur: 0.5 });
      await hoverAt(109.4, fin, { dur: 0.6 });
      await clickAt(109.65, fin, { dur: 0.1 });
      await onglet('Axes').waitFor({ state: 'hidden', timeout: 10000 });
      await visu().getByText('Nombre de produits', { exact: true }).first().waitFor({ timeout: 10000 }).catch(() => log('libellé Y absent ?'));
      anchor(109.8);
      log('URL de fin :', page.url());
      await shot('fin_partie_a');
    },
  };
};
