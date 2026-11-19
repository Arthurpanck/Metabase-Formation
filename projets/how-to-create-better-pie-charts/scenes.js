/**
 * « How to create better pie charts in Metabase | readability tips » (011) — rejouée dans Metabase 0.65.6.1 en français,
 * thème sombre (config.color_scheme = "dark", comme l'original).
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Données : modèle « Commandes Taco Shop » (import CSV, collection « Taco Shop », preparer_donnees.py).
 * Déroulé : accueil → Nouveau → Question → Nos analyses → Taco Shop → Commandes Taco Shop ; Résumer : Somme de Commandes
 * par Plat → Visualiser ; Visualisation → Secteur ; survol « Autre » ; engrenage → Affichage : pourcentages « Les deux »,
 * 0 décimale, pourcentage minimal 6 ; survols des 3 parts ; Données : couleurs bleu foncé et lilas.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log } = M;
  const P = () => M.page;
  const pop = () => P().getByRole('dialog').filter({ visible: true }).last();

  return {
    async accueil() {
      const page = P();
      await page.getByText(/^Un aperçu de/).first().waitFor({ timeout: 30000 });
      await sleep(1500);
      await M.moveTo(1150, 255, 0.05);    // original (1380,333) px -> CSS
      anchor(0);
      await shot('accueil');
      await clickAt(11.15, page.getByRole('button', { name: /Nouveau/ }).first(), { dur: 0.65 });
      await shot('menu_nouveau');
      await clickAt(12.6, page.getByRole('menuitem', { name: /Question/ }).first(), { dur: 0.6 });
      const menu = () => page.getByRole('menu').filter({ visible: true }).last();
      const entree = (nom) => page.getByRole('menuitem', { name: new RegExp(nom) }).filter({ visible: true }).first();
      await clickAt(13.9, entree('Nos analyses'), { dur: 0.6 });
      await clickAt(15.25, entree('Taco Shop chevronright'), { dur: 0.7 });
      await clickAt(16.7, entree('Commandes Taco Shop'), { dur: 0.6 });
      const fonction = page.getByText('Choisissez une fonction ou une métrique', { exact: true });
      await fonction.waitFor({ timeout: 20000 });
      anchor(16.75);
      await shot('editeur');
      await clickAt(18.8, fonction, { dur: 0.9 });
      await clickAt(20.1, pop().getByText(/^Somme de/).first(), { dur: 0.6 });
      await shot('somme_de');
      await clickAt(21.2, pop().getByText('Commandes', { exact: true }).first(), { dur: 0.5 });
      await clickAt(22.8, page.getByText('Choisissez une colonne pour regrouper par', { exact: true }), { dur: 0.8 });
      await clickAt(24.8, pop().getByText('Plat', { exact: true }).first(), { dur: 0.7 });
      await clickAt(25.85, page.getByRole('button', { name: 'Visualiser', exact: true }), { dur: 0.6 });
      await page.getByTestId('cell-data').first().waitFor({ timeout: 20000 });
      anchor(26.5);
      await shot('tableau');
    },

    async secteur() {
      const page = P();
      await hoverAt(30.0, null, { xy: { x: 700, y: 560 }, dur: 2.5 });
      await clickAt(32.4, page.getByText('Visualisation', { exact: true }).last(), { dur: 1.2 });
      const camembert = page.getByText('Camembert', { exact: true }).first();
      await camembert.waitFor({ timeout: 10000 });
      await shot('choix_visu');
      await clickAt(34.7, camembert, { dur: 1.0, dy: -36 });
      await page.locator('svg path').first().waitFor({ timeout: 15000 });
      await sleep(600); anchor(34.9);
      await shot('camembert');
      // 36,5 : curseur au repos dans le graphique ; 40,25 : survol de « Autre » dans la légende
      await hoverAt(36.5, null, { xy: { x: 640, y: 640 }, dur: 1.2 });
      await hoverAt(40.25, page.getByText('Autre', { exact: true }).first(), { dur: 1.0 });
      await shot('survol_autre');
      await hoverAt(43.5, null, { xy: { x: 560, y: 560 }, dur: 1.2 });
    },

    async reglages() {
      const page = P();
      await clickAt(46.6, page.getByRole('option', { name: /Camembert/ }).getByRole('button', { name: 'gear icon' }), { dur: 1.2 });
      const panneau = () => page.getByRole('complementary').filter({ has: page.getByRole('tablist') }).first();
      const onglet = (nom) => panneau().getByRole('tab', { name: nom, exact: true });
      await onglet('Affichage').waitFor({ timeout: 10000 });
      anchor(46.9);
      await shot('options');
      await clickAt(49.2, onglet('Affichage'), { dur: 1.0 });
      await sleep(400); await shot('affichage');
      // 50,5 : le curseur parcourt les réglages ; 55,1 : « Les deux »
      await hoverAt(50.5, panneau().getByText('Afficher les pourcentages', { exact: true }), { dur: 1.0 });
      await clickAt(55.1, panneau().getByRole('radio', { name: 'Les deux' }), { dur: 1.2 });
      const decimales = panneau().getByRole('textbox', { name: 'Nombre de décimales' });
      await clickAt(56.3, decimales, { dur: 0.8 });
      await M.typeLines(57.9, ['0']);
      await decimales.blur();
      await sleep(300); await shot('decimales_0');
      const minimal = panneau().getByRole('textbox', { name: 'Pourcentage minimal de secteur' });
      await clickAt(59.0, minimal, { dur: 0.8 });
      await at(61.7); await page.keyboard.press('ControlOrMeta+a'); anchor(61.7);
      await M.typeLines(65.8, ['6']);
      await minimal.blur();
      await page.getByText('Autre', { exact: true }).first().waitFor();
      await sleep(400); anchor(66.2);
      await shot('minimal_6');
    },

    async survols() {
      const page = P();
      // anneau : centre = libellé central, rayon moyen d'après la hauteur du graphique
      const g = await page.getByRole('main').first().evaluate(m => {   // le plus grand svg de la zone principale = l'anneau
        const b = [...m.querySelectorAll('svg')].map(e => e.getBoundingClientRect()).sort((a, z) => z.width * z.height - a.width * a.height)[0];
        return { x: b.x, y: b.y, width: b.width, height: b.height };
      });
      const c = { x: g.x + g.width / 2, y: g.y + g.height / 2 };
      const R = Math.min(g.width, g.height) / 2;   // demi-côté du svg ; l'anneau va de ≈ 0,55 R à ≈ 0,88 R
      const pt = (deg, k) => ({ x: c.x + k * R * Math.sin(deg * Math.PI / 180), y: c.y - k * R * Math.cos(deg * Math.PI / 180) });
      log('anneau', JSON.stringify(g), R);
      // QA : traverser l'anneau (ou son trou) fait surgir l'infobulle d'une autre part, qui intercepte ensuite le survol.
      // On approche toujours chaque part PAR L'EXTÉRIEUR (k ≈ 1,02, hors de l'anneau), puis on entre sur sa partie externe (k = 0,8).
      await hoverAt(68.7, null, { xy: pt(95, 1.02), dur: 1.4 });
      await hoverAt(69.3, null, { xy: pt(95, 0.8), dur: 0.5 });
      await shot('survol_california');
      // vers Carne Asada Fries : sortie à droite, tour par le bas à l'extérieur, entrée à 225°
      await hoverAt(71.9, null, { xy: pt(150, 1.02), dur: 1.0 });
      await hoverAt(73.3, null, { xy: pt(225, 1.02), dur: 1.3 });
      await hoverAt(73.8, null, { xy: pt(225, 0.8), dur: 0.45 });
      await shot('survol_carne');
      // vers Autre : sortie à gauche, tour par l'extérieur, entrée sur la partie externe de la part grise
      await hoverAt(76.5, null, { xy: pt(270, 1.02), dur: 0.8 });
      await hoverAt(77.2, null, { xy: pt(325, 1.02), dur: 0.6 });
      await hoverAt(77.6, null, { xy: pt(325, 0.8), dur: 0.35 });
      for (let i = 0; i < 4 && !(await vis(page.getByText('Rolled Tacos', { exact: true }).first())); i++) {
        log('infobulle Autre absente : nouvel essai'); await M.moveTo(pt(325, 1.02).x, pt(325, 1.02).y, 0.15); await sleep(150);
        await M.moveTo(pt(322, 0.78).x, pt(322, 0.78).y, 0.2); await sleep(250);
      }
      anchor(78.4);
      await shot('survol_autre2');
      await hoverAt(83.0, null, { xy: { x: 560, y: 520 }, dur: 1.5 });
    },

    async couleurs() {
      const page = P();
      const panneau = () => page.getByRole('complementary').filter({ has: page.getByRole('tablist') }).first();
      await clickAt(85.2, panneau().getByRole('tab', { name: 'Données', exact: true }), { dur: 1.2 });
      await sleep(400); await shot('donnees');
      // pastille de couleur d'une ligne = le bouton nommé par sa couleur (« #509EE3 ») à la hauteur du nom de la ligne
      const pastille = async (nom) => {
        const y = (await box(panneau().getByText(nom, { exact: true }).first())).y;
        const tous = panneau().getByRole('button', { name: /^#[0-9A-F]{6}$/i });
        const ys = [];
        for (let i = 0; i < await tous.count(); i++) ys.push(Math.abs((await tous.nth(i).boundingBox()).y + 8 - y));
        return tous.nth(ys.indexOf(Math.min(...ys)));
      };
      await clickAt(89.8, await pastille('California Burrito'), { dur: 1.3 });
      // palette 3 × 9 (popover ajouté en fin de page : .last()) — bleu foncé = 3e rangée, 1re colonne ; lilas = 2e rangée, 3e colonne
      const teinte = (couleur) => page.getByRole('button', { name: couleur, exact: true }).last();
      await shot('palette');
      await clickAt(91.0, teinte('#227FD2'), { dur: 0.8 });
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(300); await shot('bleu_fonce');
      await clickAt(92.7, await pastille('Carne Asada Fries'), { dur: 1.0 });
      await clickAt(93.7, teinte('#C8B4DA'), { dur: 0.7 });
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(300); await shot('lilas');
      await hoverAt(94.5, null, { xy: { x: 229, y: 654 }, dur: 0.8 });
      await at(105.3); anchor(105.3);
      await shot('fin');
    },
  };
};
