/**
 * « How to create better bar charts in Metabase (readability tips) » (008) rejoué dans Metabase 0.65.6 en français, thème sombre.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). hoverAt/clickAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Quand l'original marque un temps sur la cible : hoverAt(arrivée) puis clickAt(clic, …, { dur: 0.1 }).
 * Départ : config.start = accueil (« Salut, Alex »), compte neuf en thème sombre (config.theme).
 * Original px (1920×1080) -> CSS : x = (X - 123) / 0.9555, y = (Y - 145) / 0.9555 (fenêtre 1674 px pour 1752 px CSS).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const css = (X, Y) => ({ x: (X - 123) / 0.9555, y: (Y - 145) / 0.9555 });
  const pop = () => P().getByRole('dialog').filter({ visible: true }).last();
  const main = () => P().getByRole('main').first();
  const reg = () => P().getByRole('complementary').filter({ has: P().getByRole('tablist') });
  const onglet = (n) => reg().getByRole('tab', { name: n, exact: true });
  const engrenage = () => main().getByRole('button', { name: 'gear icon' }).first();
  const visualiser = () => P().getByRole('button', { name: 'Visualiser', exact: true });
  const barres = () => P().locator('svg path[d]').filter({ visible: true });
  /** cache le curseur factice (l'original le gare hors de la fenêtre, sur le fond bleu) jusqu'au prochain mouvement */
  async function cacherCurseur(x, y) {
    await M.moveTo(x, y, M.DEBUG ? 0.05 : 0.3);
    await P().evaluate(() => window.__fcSet && window.__fcSet(-100, -100));
  }
  /** rectangles des 4 barres du graphique (path ECharts larges), triés par x */
  async function rectBarres() {
    await sleep(300);
    const r = await P().evaluate(() => [...document.querySelectorAll('svg path')].map(p => p.getBoundingClientRect())
      .filter(b => b.width > 80 && b.height > 40 && b.width < 400).map(b => ({ x: b.x, y: b.y, w: b.width, h: b.height })));
    return r.sort((a, b) => a.x - b.x);
  }
  /** attend le graphique en barres affiché (étiquette de catégorie) */
  async function graphique() {
    await main().getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 30000 });
    await sleep(400);
  }

  return {
    // 0 → 17,4 s — phrases 0-1 : intro, puis Nouveau → Question → Sample Database → Products
    async accueil() {
      const page = P();
      await page.getByRole('button', { name: /Nouveau/ }).first().waitFor({ timeout: 30000 });
      await page.getByText(/Essayez ces radiographies/).first().waitFor({ timeout: 30000 });
      await M.moveTo(css(1150, 320).x, css(1150, 320).y, 0.05);
      await sleep(500);
      M.recaler(0); anchor(0);
      await shot('accueil');
      // 10,8 arrivée « + Nouveau », clic 11,1
      const nouveau = page.getByRole('button', { name: /Nouveau/ }).first();
      await hoverAt(10.8, nouveau, { dur: 0.7 });
      await clickAt(11.1, nouveau, { dur: 0.1 });
      const question = page.getByRole('menuitem', { name: /Question/ }).first();
      await question.waitFor({ timeout: 10000 }); anchor(11.25); await shot('menu_nouveau');
      // 12,0 passe sur « Exploration IA », 12,1 « Question », clic 12,4
      await hoverAt(11.95, page.getByRole('menuitem', { name: /Exploration IA/ }).first(), { dur: 0.6 });
      await hoverAt(12.15, question, { dur: 0.2 });
      await clickAt(12.4, question, { dur: 0.1 });
      const sd = page.getByRole('menuitem', { name: /Sample Database/ }).first();
      await sd.waitFor({ timeout: 15000 }); anchor(13.0); await shot('donnees_depart');
      // 13,75 « Sample Database », clic 14,1
      await hoverAt(13.75, sd, { dur: 0.7, ox: 0.35 });
      await clickAt(14.1, sd, { dur: 0.1, ox: 0.35 });
      const products = page.getByRole('menuitem', { name: 'table icon Products' }).first();
      await products.waitFor({ timeout: 15000 }); anchor(14.5); await shot('tables');
      // 14,75 en-tête « < Sample Database », 15,0-15,5 descend sur Orders / People, 15,75 Products, clic 16,3
      await hoverAt(15.1, page.getByRole('menuitem', { name: 'table icon Orders' }).first(), { dur: 0.5, ox: 0.3 });
      await hoverAt(15.45, page.getByRole('menuitem', { name: 'table icon People' }).first(), { dur: 0.3, ox: 0.3 });
      await hoverAt(15.75, products, { dur: 0.3, ox: 0.3 });
      await clickAt(16.3, products, { dur: 0.1, ox: 0.3 });
      await page.getByText('Choisissez une fonction ou une métrique').waitFor({ timeout: 15000 });
      anchor(16.75); await shot('carnet');
    },

    // 17,4 → 25,7 s — phrase 2 : Moyenne de Price par Category, Visualiser
    async carnet() {
      const page = P();
      const fonction = page.getByText('Choisissez une fonction ou une métrique');
      await hoverAt(18.0, fonction, { dur: 0.8 });
      await clickAt(18.3, fonction, { dur: 0.1 });
      const moyenne = pop().getByText(/^Moyenne de/).first();
      await moyenne.waitFor({ timeout: 10000 }); anchor(18.5); await shot('fonctions');
      // 19,0 passe sur « Nombre de valeurs distinctes de … », 19,25 « Moyenne de … », clic 19,4
      await hoverAt(18.95, pop().getByText(/^Nombre de valeurs distinctes/).first(), { dur: 0.4, ox: 0.3 });
      await hoverAt(19.25, moyenne, { dur: 0.25, ox: 0.4 });
      await clickAt(19.4, moyenne, { dur: 0.1, ox: 0.4 });
      const price = pop().getByText('Price', { exact: true }).first();
      await price.waitFor({ timeout: 10000 }); anchor(19.5); await shot('colonnes_moyenne');
      await hoverAt(20.25, price, { dur: 0.6 });
      await clickAt(20.55, price, { dur: 0.1 });
      const groupe = page.getByText('Choisissez une colonne pour regrouper par');
      await groupe.waitFor({ timeout: 10000 }); anchor(20.75); await shot('moyenne_price');
      await hoverAt(21.75, groupe, { dur: 0.9 });
      await clickAt(22.1, groupe, { dur: 0.1 });
      const cat = pop().getByText('Category', { exact: true }).first();
      await cat.waitFor({ timeout: 10000 }); anchor(22.25); await shot('colonnes_groupe');
      // 23,0 passe sur Price, 23,4 Category, clic 23,8
      await hoverAt(23.0, pop().getByText('Price', { exact: true }).first(), { dur: 0.6, ox: 0.3 });
      await hoverAt(23.4, cat, { dur: 0.35, ox: 0.3 });
      await clickAt(23.8, cat, { dur: 0.1, ox: 0.3 });
      await visualiser().waitFor({ timeout: 10000 }); anchor(24.0); await shot('category');
      await hoverAt(24.75, visualiser(), { dur: 0.6 });
      await clickAt(25.0, visualiser(), { dur: 0.1 });
      await graphique(); anchor(25.25); await shot('graphique');
    },

    // 25,7 → 43,0 s — phrases 3-5 : barres trop proches, axe Y, survol de Gadget
    async lecture() {
      await hoverAt(26.0, null, { xy: css(1150, 900), dur: 0.7 });
      await hoverAt(35.5, null, { xy: css(960, 900), dur: 0.6 });
      await hoverAt(36.0, null, { xy: css(184, 447), dur: 0.5 });
      await shot('axe_y');
      const b = await rectBarres();
      if (b.length < 4) log('barres trouvées :', b.length);
      const g = b[1] || { x: 600, y: 300, w: 200, h: 400 };
      await hoverAt(38.5, null, { xy: { x: g.x + g.w * 0.1, y: g.y + 60 }, dur: 0.75 });
      await shot('infobulle_gadget');
      await hoverAt(40.25, null, { xy: { x: g.x + g.w * 0.55, y: g.y + g.h * 0.3 }, dur: 0.8 });
    },

    // 43,0 → 51,8 s — phrase 6 : réglages, Axe Y « … » → Mise en forme → Style « Devise »
    async devise() {
      const page = P();
      const b = await rectBarres(); const d = b[0];
      if (d) await hoverAt(43.5, null, { xy: { x: d.x + d.w * 0.6, y: d.y + d.h * 0.85 }, dur: 0.35 });
      await hoverAt(43.8, engrenage(), { dur: 0.3 });
      await clickAt(44.0, engrenage(), { dur: 0.1 });
      const ell = reg().getByRole('button', { name: 'ellipsis icon', exact: true });
      await ell.waitFor({ timeout: 10000 }); anchor(44.25); await shot('reglages');
      await hoverAt(45.0, reg().getByRole('button', { name: 'Terminé' }), { dur: 0.6 });
      await hoverAt(45.9, reg().getByRole('textbox', { name: 'Sélectionnez un champ' }).last(), { dur: 0.6, ox: 0.4 });
      await hoverAt(47.5, ell, { dur: 0.8 });
      await clickAt(47.7, ell, { dur: 0.1 });
      const mef = pop().getByText(/^Mise en forme$/).first();
      await mef.waitFor({ timeout: 10000 }); anchor(47.75); await shot('popover_style');
      await hoverAt(48.5, mef, { dur: 0.6 });
      await clickAt(48.8, mef, { dur: 0.1 });
      const style = pop().getByRole('textbox').first();
      await style.waitFor({ timeout: 10000 }); anchor(49.0); await shot('mise_en_forme');
      await hoverAt(49.5, style, { dur: 0.6, ox: 0.7 });
      await clickAt(49.9, style, { dur: 0.1, ox: 0.7 });
      const devise = page.getByRole('option', { name: 'Devise', exact: true }).first();
      await devise.waitFor({ timeout: 10000 }); anchor(50.0); await shot('liste_style');
      await hoverAt(50.6, devise, { dur: 0.5, ox: 0.3 });
      await clickAt(50.9, devise, { dur: 0.1, ox: 0.3 });
      await main().getByText('$60.00').first().waitFor({ timeout: 10000 }).catch(() => log('axe en $ ?'));
      anchor(51.1); await shot('devise');
      // 51,0-51,5 passe sur les boutons radio du style de libellé (sans cliquer)
      await hoverAt(51.45, pop().getByText(/^Code \(USD\)/).first(), { dur: 0.35 }).catch(() => log('radio ?'));
    },

    // 51,8 → 59,3 s — phrase 7 : Affichage → « Afficher les valeurs sur les points de données »
    async valeurs() {
      const tab = onglet('Affichage');
      const t = await box(tab);
      await hoverAt(52.1, null, { xy: { x: t.x - 20, y: t.y + 260 }, dur: 0.5 });
      await hoverAt(52.75, tab, { dur: 0.6 });
      await clickAt(53.0, tab, { dur: 0.1 });
      const sw = reg().getByRole('switch', { name: /Afficher les valeurs/ });
      await sw.waitFor({ state: 'attached', timeout: 10000 }); anchor(53.25); await shot('affichage');
      // 54,0-55,3 la flèche parcourt les libellés (Ligne d'objectif, Afficher les valeurs…, Mise en forme automatique)
      await hoverAt(54.0, reg().getByText(/^Ligne d.objectif$/).first(), { dur: 0.6, ox: 0.6 });
      await hoverAt(54.6, reg().getByText(/^Afficher les valeurs/).first(), { dur: 0.4, ox: 0.5 });
      await hoverAt(55.2, reg().getByText(/^Mise en forme automatique/).first(), { dur: 0.4, ox: 0.4 });
      const piste = sw.locator('xpath=following-sibling::span[1]');
      await hoverAt(55.5, piste, { dur: 0.3 });
      await clickAt(55.65, piste, { dur: 0.1 });
      await main().getByText('$57.58').first().waitFor({ timeout: 10000 }).catch(() => log('étiquettes ?'));
      anchor(55.9); await shot('valeurs');
      // 56,25-58,0 survol des barres de gauche à droite, puis repos (1330,640)
      const b = await rectBarres();
      const tms = [56.25, 56.8, 57.4, 58.0];
      for (let i = 0; i < Math.min(4, b.length); i++)
        await hoverAt(tms[i], null, { xy: { x: b[i].x + b[i].w * 0.5, y: b[i].y + b[i].h * 0.45 }, dur: 0.45 });
      await hoverAt(58.6, null, { xy: css(1330, 640), dur: 0.5 });
    },

    // 59,8 → 67,6 s — phrase 8 (1) : Éditeur → Trier → Moyenne de Price, flèche ↑ → ↓, Visualiser
    async tri() {
      const page = P();
      const edit = page.getByRole('button', { name: /Éditeur/ }).first();
      await hoverAt(61.0, edit, { dur: 0.8 });
      await clickAt(61.3, edit, { dur: 0.1 });
      const trier = page.getByRole('button', { name: 'Trier', exact: true }).first();
      await trier.waitFor({ timeout: 10000 }); anchor(61.5); await shot('editeur');
      await hoverAt(62.5, visualiser(), { dur: 0.6 });
      await hoverAt(62.9, trier, { dur: 0.35 });
      await clickAt(63.1, trier, { dur: 0.1 });
      const moy = pop().getByText('Moyenne de Price', { exact: true }).first();
      await moy.waitFor({ timeout: 10000 }); anchor(63.25); await shot('popover_tri');
      await hoverAt(64.0, pop().getByText('Category', { exact: true }).first(), { dur: 0.5, ox: 0.3 });
      await hoverAt(64.5, moy, { dur: 0.35, ox: 0.3 });
      await clickAt(64.8, moy, { dur: 0.1, ox: 0.3 });
      const fleche = page.getByRole('img', { name: 'arrow_up icon' }).first();
      await fleche.waitFor({ timeout: 10000 }); anchor(65.0); await shot('puce_tri');
      await hoverAt(65.2, visualiser(), { dur: 0.25 });
      await hoverAt(65.75, fleche, { dur: 0.45 });
      await clickAt(65.85, fleche, { dur: 0.1 });
      await page.getByRole('img', { name: 'arrow_down icon' }).first().waitFor({ timeout: 10000 }).catch(() => log('tri ↓ ?'));
      anchor(66.1); await shot('tri_desc');
      await hoverAt(66.25, visualiser(), { dur: 0.3, ox: 0.6 });
      await clickAt(66.6, visualiser(), { dur: 0.15, ox: 0.55 });
      await graphique(); anchor(67.0); await shot('graphique_trie');
    },

    // 67,6 → 76,3 s — phrase 8 (2) : « joli », valeurs, l'axe Y est redondant
    async redondant() {
      await hoverAt(67.5, null, { xy: { x: 860, y: 822 }, dur: 0.5 });
      await cacherCurseur(860, 827);
      anchor(67.6);
      const b = await rectBarres();
      const w = b[0] || { x: 300, y: 200, w: 200, h: 500 }, g = b[1] || w;
      await hoverAt(71.75, null, { xy: { x: w.x + w.w * 0.5, y: w.y + w.h * 0.55 }, dur: 0.7 });
      await hoverAt(72.4, null, { xy: { x: w.x + w.w * 0.5, y: w.y - 10 }, dur: 0.5 });
      await hoverAt(73.0, null, { xy: { x: g.x + g.w * 0.5, y: g.y - 10 }, dur: 0.5 });
      await shot('etiquette_gadget');
      await hoverAt(74.0, null, { xy: css(180, 700), dur: 0.6 });
      await shot('axe_y_redondant');
    },

    // 76,3 → 88,7 s — phrase 8 (3) : réglages → Axes → Axe Y : « Afficher le libellé » désactivé, lignes et graduations « Masquer », Terminé
    async axes() {
      const page = P();
      await hoverAt(76.75, engrenage(), { dur: 0.45 });
      await clickAt(76.9, engrenage(), { dur: 0.1 });
      const tab = onglet('Axes');
      await tab.waitFor({ timeout: 10000 }); anchor(77.25); await shot('reglages_2');
      await hoverAt(78.2, tab, { dur: 0.7 });
      await clickAt(78.35, tab, { dur: 0.1 });
      const swY = reg().getByRole('switch', { name: 'Afficher le libellé', exact: true }).nth(1);
      await swY.waitFor({ state: 'attached', timeout: 10000 }); anchor(78.5); await shot('onglet_axes');
      // 79,25-79,75 molette dans le panneau (≈ 125 px CSS)
      const rb = await reg().boundingBox();
      await hoverAt(79.2, null, { xy: { x: rb.x + rb.width * 0.55, y: rb.y + rb.height * 0.55 }, dur: 0.4 });
      await at(79.25); anchor(79.25);
      for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 25); await sleep(M.DEBUG ? 20 : 90); }
      anchor(79.75);
      const pisteY = swY.locator('xpath=following-sibling::span[1]');
      const lib = reg().getByText('Afficher le libellé', { exact: true }).nth(1);
      await hoverAt(80.0, lib, { dur: 0.3, ox: 0.9 });
      await hoverAt(81.5, pisteY, { dur: 0.7 });
      await clickAt(82.35, pisteY, { dur: 0.1 });
      await reg().getByRole('textbox', { name: 'Libellé' }).nth(1).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('libellé Y encore là ?'));
      anchor(82.5); await shot('libelle_y_off');
      // 83,0-83,75 molette (≈ 95 px CSS)
      const rb2 = await reg().boundingBox();
      await hoverAt(83.25, null, { xy: { x: rb2.x + rb2.width * 0.62, y: rb2.y + rb2.height * 0.42 }, dur: 0.4 });
      anchor(83.3);
      for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 24); await sleep(M.DEBUG ? 20 : 100); }
      anchor(83.75);
      const lignes = reg().getByRole('textbox', { name: 'Afficher les lignes et les graduations' }).nth(1);
      await hoverAt(84.9, lignes, { dur: 0.8, ox: 0.6 });
      await clickAt(85.1, lignes, { dur: 0.1, ox: 0.6 });
      const masquer = page.getByRole('option', { name: 'Masquer', exact: true }).first();
      await masquer.waitFor({ timeout: 10000 }); anchor(85.25); await shot('liste_lignes');
      await hoverAt(86.0, masquer, { dur: 0.5, ox: 0.3 });
      await clickAt(86.3, masquer, { dur: 0.1, ox: 0.3 });
      await sleep(300); anchor(86.5); await shot('lignes_masquees');
      const fini = reg().getByRole('button', { name: 'Terminé' });
      await hoverAt(87.3, fini, { dur: 0.6 });
      await clickAt(87.7, fini, { dur: 0.1 });
      await onglet('Axes').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => log('panneau encore ouvert ?'));
      await sleep(250); anchor(88.0); await shot('final');
    },

    // 88,7 → 95,3 s — phrases 9-10 : résultat final, le curseur part sur le fond
    async fin() {
      const b = await rectBarres();
      const g = b[1];
      if (g) await hoverAt(88.5, null, { xy: { x: g.x + g.w * 0.5, y: g.y + g.h * 0.8 }, dur: 0.4 });
      await hoverAt(89.0, null, { xy: { x: 1336, y: 822 }, dur: 0.5 });
      await cacherCurseur(1336, 827);
      anchor(89.1);
      await at(95.4); anchor(95.4);
      await shot('fin');
    },
  };
};
