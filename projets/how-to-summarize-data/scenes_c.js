/**
 * « How to summarize data » — PARTIE C (170,0 → 262,5 s de l'original), Metabase 0.65.6 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s ; voir NOTES_C.md).
 * clickAt(t, …) / hoverAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * État de départ (fourni par la partie B) : courbe « Somme de Total par Created At: Année », panneau « Résumer » ouvert.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log } = M;
  const P = () => M.page;

  // ---- aides ----
  const dlg = () => P().getByRole('dialog').last();
  const option = (nom) => dlg().getByRole('option', { name: nom, exact: true });
  const panneau = () => P().getByRole('complementary').filter({ hasText: 'Regrouper par' });
  const ligneRegroupement = (nom) => panneau().getByRole('listitem', { name: nom, exact: true }).getByText(nom, { exact: true });
  const enTete = (nom) => P().getByTestId('header-cell').filter({ hasText: new RegExp('^' + nom + '$') }).getByText(nom, { exact: true });
  const iconeGraphique = (nom) => P().getByRole('option', { name: new RegExp(nom + '$') }).getByRole('button').first();
  /** points (symboles) de la courbe, de gauche à droite */
  async function points() {
    const loc = P().locator('main svg path[stroke="#88BF4D"][fill^="hsla(0, 0%, 100%"]');
    await loc.first().waitFor({ timeout: 20000 });
    const n = await loc.count(), out = [];
    for (let i = 0; i < n; i++) { const b = await loc.nth(i).boundingBox(); if (b) out.push({ x: b.x + b.width / 2, y: b.y + b.height / 2 }); }
    return out.sort((a, b) => a.x - b.x);
  }
  /** texte de l'infobulle affichée (graphiques ECharts et carte) */
  const infobulle = () => P().evaluate(() => {
    const t = [...document.querySelectorAll('table')].map(e => e.innerText).join(' | ');
    return t.replace(/\s+/g, ' ').trim();
  });
  /** survol à vitesse réelle MÊME en --debug (les infobulles ECharts dépendent du trajet) ; anchors identiques à hoverAt */
  async function survolReel(t, xy, dur) {
    await at(t - dur); anchor(t - dur);
    await M.moveTo(xy.x, xy.y, dur); anchor(t);
  }
  /** carte du monde : point (fractions de la boîte du SVG de la carte) */
  async function surCarte(fx, fy) {
    const b = await P().evaluate(() => {   // le plus grand SVG de la page = la carte
      const r = [...document.querySelectorAll('main svg')].map(e => e.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0];
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    });
    if (M.DEBUG) log('carte', JSON.stringify(b));
    return { x: b.x + b.width * fx, y: b.y + b.height * fy };
  }

  return {
    // Mise en place SANS tempo (supprimée à la fusion : la partie B laisse le panneau « Résumer » ouvert)
    async c_amorce() {
      const page = P();
      await page.locator('main svg').first().waitFor({ timeout: 30000 });
      await page.getByRole('button', { name: /Résumer/ }).first().click();
      await page.getByText('Résumer par', { exact: true }).waitFor({ timeout: 15000 });
      await sleep(800);
    },

    // 170,0 → 186,1 s — phrases « …how our total revenue has accumulated over year », « So we need to change summarize by
    // to cumulative sum of total », « And Metabase will directly update the line chart ».
    async c_cumul() {
      const page = P();
      await page.getByText('Somme de Total par Created At: Année').first().waitFor({ timeout: 20000 });
      await at(170); anchor(170);
      await shot('depart');
      const pastille = page.getByRole('button', { name: 'Somme de Total', exact: true });
      await hoverAt(177.0, pastille, { dur: 0.8 });
      await clickAt(177.6, pastille, { dur: 0.15 }); await shot('selecteur_colonne');
      // comme l'original : la pastille rouvre directement le sélecteur de colonne → « < Somme de ... » ramène aux fonctions
      const retour = dlg().getByRole('button', { name: 'Retour' });
      await hoverAt(178.25, retour, { dur: 0.45 });
      await clickAt(178.9, retour, { dur: 0.1 }); await shot('fonctions_de_base');
      await hoverAt(179.45, option('Moyenne de ...'), { dur: 0.4 });
      await hoverAt(180.0, option('Somme cumulée de ...'), { dur: 0.4 });
      await clickAt(180.6, option('Somme cumulée de ...'), { dur: 0.1 }); await shot('colonnes_cumul');
      await hoverAt(181.0, option('Total'), { dur: 0.3 });
      await hoverAt(181.5, option('Tax'), { dur: 0.25 });
      await hoverAt(182.0, option('Total'), { dur: 0.25 });
      await clickAt(182.6, option('Total'), { dur: 0.1 });
      await page.getByText('Somme cumulée de Total par Created At: Année').first().waitFor({ timeout: 20000 });
      await page.getByRole('button', { name: 'Somme cumulée de Total', exact: true }).waitFor({ timeout: 15000 });
      // 0.65 : le sélecteur reste ouvert après le choix de la colonne (l'original le referme) → Échap
      if (await vis(page.getByRole('dialog'))) await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      await points(); anchor(183.0);
      await hoverAt(183.4, null, { xy: { x: 1190, y: 520 }, dur: 0.6 });
      await shot('courbe_cumulee');
    },

    // 186,1 → 198,3 s — « …a running total of revenue… », « You can also view this data as a table… »
    // Infobulles des 3e et 4e points (2027 et 2028 : années de la base 0.65 décalées de +3 ans par rapport à l'original).
    async c_infobulles() {
      const page = P();
      const pts = await points();
      const p3 = { x: pts[2].x, y: pts[2].y + 3 }, p4 = { x: pts[3].x, y: pts[3].y + 3 };
      await hoverAt(188.5, null, { xy: { x: p3.x + 45, y: p3.y - 30 }, dur: 1.4 });   // approche (zone vide au-dessus de la courbe)
      await survolReel(189.1, p3, 0.45);
      await sleep(M.DEBUG ? 600 : 0); log('infobulle 3', await infobulle()); await shot('infobulle_2027');
      // 0.65 : en arrivant sur le point suivant par-dessous la courbe, l'infobulle s'affiche puis disparaît au bout de 0,6 s ;
      // par-dessus (petit détour au-dessus de la courbe), elle reste (test_tip.js)
      await survolReel(190.45, { x: (p3.x + p4.x) / 2 - 40, y: (p3.y + p4.y) / 2 - 40 }, 0.35);
      await survolReel(191.1, p4, 0.55);
      await sleep(M.DEBUG ? 600 : 0); log('infobulle 4', await infobulle()); await shot('infobulle_2028');
      const bascule = page.getByRole('img', { name: 'Basculer vers les données' });
      await hoverAt(197.25, bascule, { dur: 1.5 });
      await clickAt(198.1, bascule, { dur: 0.1 });
      await page.getByText('1,510,621.68').first().waitFor({ timeout: 15000 }); anchor(198.25);
      await shot('vue_tableau');
    },

    // 198,3 → 211,75 s — « …change the visualization if you press on visualization here », « …Metabase always tries to create a
    // suitable chart… », « I will go to another table… » ; fil d'Ariane → page de la base (pas de fenêtre de confirmation en 0.65).
    async c_visualisation() {
      const page = P();
      const visu = page.getByRole('button', { name: 'Visualisation', exact: true });
      await hoverAt(200.75, visu, { dur: 0.9 });
      await clickAt(201.3, visu, { dur: 0.1 });
      await page.getByRole('button', { name: 'Terminé' }).waitFor({ timeout: 10000 });
      await iconeGraphique('Camembert').waitFor({ timeout: 10000 }); anchor(201.5);
      await shot('panneau_visualisation');
      // l'original : survol sans clic de quelques icônes en remontant vers le fil d'Ariane
      await hoverAt(210.5, iconeGraphique('Camembert'), { dur: 0.5 });
      await hoverAt(211.0, iconeGraphique('Barres horizontales'), { dur: 0.35 });
      await hoverAt(211.25, iconeGraphique('Aire'), { dur: 0.2 });
      const fil = page.getByRole('main').getByRole('link', { name: 'Sample Database', exact: true }).first();
      await hoverAt(211.5, fil, { dur: 0.2 });
      await clickAt(211.6, fil, { dur: 0.1 });
      await page.getByRole('heading', { name: /Bases de données/ }).first().waitFor({ timeout: 15000 });
      await page.getByRole('link', { name: 'Accounts', exact: true }).waitFor({ timeout: 15000 });
      await sleep(200); anchor(211.75);
      await shot('page_base');
    },

    // 211,75 → 232,25 s — « Let's select the accounts table », « Here is the data of all the people who bought from us »,
    // « I can see that I have columns for active subscription and country… », « Press on summarize ».
    async c_accounts() {
      const page = P();
      const accounts = page.getByRole('link', { name: 'Accounts', exact: true });
      await hoverAt(212.75, accounts, { dur: 0.8 });
      await clickAt(213.8, accounts, { dur: 0.1 });
      await page.getByTestId('header-cell').first().waitFor({ timeout: 20000 });
      await page.getByText(/^Affichage des 2,000 lignes premiers$/).first().waitFor({ timeout: 20000 }).catch(() => {});
      anchor(214.0);
      await hoverAt(214.6, null, { xy: { x: 600, y: 75 }, dur: 0.6 });
      await shot('table_accounts');
      // 0.65 : « Active Subscription » et « Country » sont les 12e et 16e colonnes (l'original les avait en 7e et 8e) :
      // défilement horizontal du tableau (étape en plus, pendant la phrase « I can see that I have columns… »)
      await hoverAt(221.2, null, { xy: { x: 820, y: 470 }, dur: 0.8 });
      for (let i = 0; i < 16; i++) { await page.mouse.wheel(160, 0); await sleep(M.DEBUG ? 20 : 45); }
      await sleep(150); anchor(222.1);
      await shot('table_defilee');
      await hoverAt(223.0, enTete('Active Subscription'), { dur: 0.8 });
      await sleep(M.DEBUG ? 1200 : 0); await shot('info_active_subscription');
      await hoverAt(225.9, enTete('Country'), { dur: 0.8 });
      await sleep(M.DEBUG ? 1200 : 0); await shot('info_country');
      const resumer = page.getByRole('button', { name: /Résumer/ }).first();
      await hoverAt(231.75, resumer, { dur: 0.7 });
      await clickAt(232.1, resumer, { dur: 0.1 });
      await panneau().getByRole('button', { name: 'Nombre', exact: true }).waitFor({ timeout: 15000 });
      await shot('resumer_accounts');
    },

    // 232,25 → 245,75 s — « Keep it as count of rows », « …group it by active subscription », « Metabase will automatically
    // create a bar chart for us », « And if I group it by country… ».
    async c_regrouper() {
      const page = P();
      await hoverAt(236.25, ligneRegroupement('Active Subscription'), { dur: 1.3 });
      await clickAt(238.15, ligneRegroupement('Active Subscription'), { dur: 0.1 });
      await page.getByText('Nombre par Active Subscription').first().waitFor({ timeout: 20000 });
      await page.locator('main svg path').first().waitFor({ timeout: 20000 }); anchor(238.5);
      await shot('histogramme');
      // défilement de la liste « Regrouper par » (molette), puis Country
      await at(244.0); anchor(244.0);
      for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, 50); await sleep(M.DEBUG ? 20 : 50); }
      await sleep(100); anchor(244.7);
      const country = ligneRegroupement('Country');
      await hoverAt(245.0, country, { dur: 0.3 });
      await clickAt(245.6, country, { dur: 0.1 });
      await page.getByText('Nombre par Country').first().waitFor({ timeout: 20000 });
      await page.getByText('312 +').first().waitFor({ timeout: 20000 }); anchor(245.75);
      await shot('carte');
    },

    // 245,75 → 262,5 s — « …a map for us where we can see where these customers are coming from », « And there you have it »,
    // conclusion. Infobulles États-Unis, Canada, France ; puis curseur au repos jusqu'au fondu de fin.
    async c_carte() {
      const page = P();
      await hoverAt(247.6, null, { xy: { x: 760, y: 760 }, dur: 1.3 });
      await hoverAt(249.75, null, { xy: await surCarte(0.21, 0.45), dur: 0.9 });   // États-Unis
      await sleep(M.DEBUG ? 500 : 0); log('infobulle USA', await infobulle()); await shot('infobulle_usa');
      await hoverAt(250.75, null, { xy: await surCarte(0.172, 0.193), dur: 0.5 });   // Canada
      await sleep(M.DEBUG ? 500 : 0); log('infobulle Canada', await infobulle()); await shot('infobulle_canada');
      await hoverAt(252.4, null, { xy: await surCarte(0.488, 0.38), dur: 0.9 });   // France
      await sleep(M.DEBUG ? 500 : 0); log('infobulle France', await infobulle()); await shot('infobulle_france');
      await hoverAt(254.1, null, { xy: { x: 520, y: 720 }, dur: 0.7 });           // océan : pas d'infobulle
      await sleep(M.DEBUG ? 500 : 0); log('infobulle repos', await infobulle());
      await at(262.5); anchor(262.5);
      await shot('fin');
    },
  };
};
