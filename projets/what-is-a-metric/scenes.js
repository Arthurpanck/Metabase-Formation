/**
 * Scénario de « Les métriques dans Metabase » (création originale, Metabase 0.65.6.3 en français, édition libre).
 * Pas de vidéo d'origine : chaque temps = instant cible du storyboard (projets/what-is-a-metric/storyboard.json).
 *
 * 0-18,9   cartes (titre, schéma « trois calculs / une métrique ») posées par le montage : Metabase attend sur l'accueil.
 * créer    barre latérale « Métriques » → « + » → Données : Sample Database > Orders → Formule : « Nombre » →
 *          « Somme de … » → « Total » → survol du filtre → « Sauvegarder » → nom « Chiffre d'affaires » → collection
 *          « Nos analyses » → « Sauvegarder » → page de la métrique → « Explorer » (courbe par mois).
 * utiliser « + Nouveau » → « Question » → Sample Database > Orders → « Choisissez une fonction ou une métrique » →
 *          « Métriques » → « Chiffre d'affaires » → regrouper par Product → Category → « Visualiser ».
 * retrouver barre latérale → « Métriques » (liste) → « Nos analyses » (collection).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;

  /** nettoyage permanent : bouton Metabot, infobulles Mantine */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        // infobulles d'icônes laissées par le curseur au repos (« Colonne personnalisée » après le choix de Total)
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip').forEach(e => { e.style.display = 'none'; });
        // traduction 0.65.6.3 : « C''est ici que vos résultats apparaîtront » (apostrophe doublée)
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.includes("C''est")) n.nodeValue = n.nodeValue.replace("C''est", "C'est");
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
  const barre = () => P().getByRole('complementary').or(P().locator('nav')).first();
  const popover = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').last();

  /** saisie lettre par lettre sans Échap (typeLines fermerait la fenêtre d'enregistrement) */
  async function saisir(t, texte, msParCar = 45) {
    await at(t); anchor(t);
    await P().keyboard.press('Control+a');
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(msParCar); }
    anchor(t + texte.length * msParCar / 1000);
  }

  return {
    async attente() {
      const page = P();
      await nettoyer();
      await page.getByText(/Camille/).first().waitFor({ timeout: 30000 }).catch(() => {});
      await sleep(1000);
      await moveTo(1010, 175, 0.05);   // zone vide : pas de bulle d'URL de Chrome (survol d'une radiographie)
      M.recaler(0); anchor(0); await shot('accueil');
    },

    async creer() {
      const page = P();
      // R4 : « Métriques » dans la barre latérale, puis « + »
      await clickAt(20.5, barre().getByRole('link', { name: /Métriques/ }), { dur: 0.9 });
      await page.getByRole('heading', { name: 'Métriques' }).or(page.getByText('Métriques', { exact: true }).last()).first().waitFor();
      await peint(); anchor(20.9);
      // (pas de survol de « Nombre de commandes » : la voix enchaîne directement sur le plus)
      const plus = page.getByLabel(/nouvelle métrique/i).or(page.locator('main button').filter({ has: page.locator('.Icon-add') })).first();
      await clickAt(22.7, plus, { dur: 0.8 });
      await page.getByText('Sample Database', { exact: true }).first().waitFor();
      await peint(); anchor(23.1); await shot('editeur');

      // R5 : données de départ
      await clickAt(24.8, page.getByText('Sample Database', { exact: true }).first(), { dur: 0.8 });
      await page.getByText('Orders', { exact: true }).first().waitFor();
      await peint(); anchor(25.1);
      await clickAt(26.0, page.getByText('Orders', { exact: true }).first(), { dur: 0.6 });
      await page.getByText('Formule', { exact: true }).waitFor();
      await peint(); anchor(26.3); await shot('orders');

      // R6 : Formule « Nombre » → « Somme de … » → « Total »
      await clickAt(28.3, page.getByText('Nombre', { exact: true }).first(), { dur: 0.8 });
      await page.getByText(/^Somme de/).first().waitFor();
      await peint(); anchor(28.6);
      await clickAt(29.8, page.getByText(/^Somme de/).first(), { dur: 0.6 });
      await popover().getByText('Total', { exact: true }).first().waitFor();
      await peint(); anchor(30.1);
      await clickAt(31.1, popover().getByText('Total', { exact: true }).first(), { dur: 0.6 });
      await page.getByText('Somme de Total', { exact: true }).first().waitFor();
      await peint(); anchor(31.4); await shot('formule');

      // R7 : le filtre est facultatif
      await hoverAt(33.2, page.getByText('Ajoutez des filtres pour affiner votre réponse', { exact: true }).first(), { dur: 0.8 });

      // R8 : Sauvegarder → nom → collection → Sauvegarder
      await clickAt(36.0, page.getByRole('button', { name: 'Sauvegarder' }).first(), { dur: 0.9 });
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Nom').waitFor();
      await peint(); anchor(36.25);
      await clickAt(36.7, dlg.getByLabel('Nom'), { dur: 0.4 });
      await saisir(37.0, "Chiffre d'affaires", 50);
      await hoverAt(39.0, dlg.getByText('Nos analyses', { exact: true }).first(), { dur: 0.7 });
      await clickAt(40.4, dlg.getByRole('button', { name: 'Sauvegarder' }), { dur: 0.7 });
      await page.getByRole('link', { name: 'Définition' }).first().waitFor({ timeout: 20000 });
      await page.getByRole('link', { name: /Explorer/ }).first().waitFor({ timeout: 20000 });
      await peint(); anchor(40.8); await shot('page_metrique');

      // R9 : sa propre page, puis « Explorer »
      await hoverAt(42.3, page.getByText("Chiffre d'affaires", { exact: true }).first(), { dur: 0.7 });
      await clickAt(43.7, page.getByRole('link', { name: /Explorer/ }).first(), { dur: 0.9 });
      await page.getByRole('heading', { name: 'Explorer' }).waitFor({ timeout: 20000 });
      await page.getByText(/par mois/).first().waitFor({ timeout: 20000 });
      await page.locator('main canvas, main svg text').filter({ hasText: /./ }).first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(800);
      await sleep(400); await peint(); anchor(44.0); await shot('explorer');
      await hoverAt(45.2, page.getByText(/par mois/).first(), { dur: 0.8 });
    },

    async utiliser() {
      const page = P();
      // R10 : « + Nouveau » → « Question » → Orders
      await clickAt(47.5, page.getByRole('button', { name: 'Nouveau' }), { dur: 0.8 });
      await page.getByRole('menuitem', { name: /Question/ }).or(page.getByText('Question', { exact: true })).first().waitFor();
      await peint(); anchor(47.7);
      await clickAt(48.3, page.getByRole('menuitem', { name: /Question/ }).or(page.getByText('Question', { exact: true })).first(), { dur: 0.5 });
      await page.getByText('Sample Database', { exact: true }).first().waitFor();
      await peint(); anchor(48.55);
      await clickAt(48.95, page.getByText('Sample Database', { exact: true }).first(), { dur: 0.35 });
      await page.getByText('Orders', { exact: true }).first().waitFor();
      await peint(); anchor(49.1);
      await clickAt(49.5, page.getByText('Orders', { exact: true }).first(), { dur: 0.35 });
      await page.getByText('Choisissez une fonction ou une métrique', { exact: true }).waitFor();
      await peint(); anchor(49.8); await shot('question');

      // R11 : Résumer → Métriques → Chiffre d'affaires
      await clickAt(51.4, page.getByText('Choisissez une fonction ou une métrique', { exact: true }), { dur: 0.8 });
      await popover().getByText('Métriques', { exact: true }).waitFor();
      await peint(); anchor(51.65);
      await clickAt(52.4, popover().getByText('Métriques', { exact: true }), { dur: 0.6 });
      await popover().getByText("Chiffre d'affaires", { exact: true }).waitFor();
      await peint(); anchor(52.65);
      // la section s'ouvre sous le curseur (qui se retrouve sur « Nombre de commandes ») : remonter tout de suite
      await hoverAt(52.8, popover().getByText("Chiffre d'affaires", { exact: true }), { dur: 0.15 });
      await clickAt(53.45, popover().getByText("Chiffre d'affaires", { exact: true }), { dur: 0.3 });
      await page.getByText('Choisissez une colonne pour regrouper', { exact: true }).or(page.getByText(/^Choisissez une colonne/)).first().waitFor();
      await peint(); anchor(53.7); await shot('resumer');

      // R12 : regrouper par Product → Category, Visualiser
      await clickAt(55.4, page.getByText(/^Choisissez une colonne/).first(), { dur: 0.8 });
      await popover().getByText('Product', { exact: true }).first().waitFor();
      await peint(); anchor(55.6);
      await clickAt(55.95, popover().getByText('Product', { exact: true }).first(), { dur: 0.3 });
      await popover().getByText('Category', { exact: true }).first().waitFor();
      await peint(); anchor(56.0);
      await clickAt(56.35, popover().getByText('Category', { exact: true }).first(), { dur: 0.3 });
      await page.getByRole('button', { name: 'Visualiser' }).waitFor();
      await peint(); anchor(56.6);
      await clickAt(57.4, page.getByRole('button', { name: 'Visualiser' }), { dur: 0.7 });
      await page.getByText('Doohickey').first().waitFor({ timeout: 20000 });
      await sleep(300); await peint(); anchor(57.7); await shot('graphique');
      // le curseur reste près de « Visualiser » (sous l'axe) : tout trajet vers le haut traverse les barres (infobulle, barres atténuées)
    },

    async retrouver() {
      const page = P();
      // R13 : barre latérale → « Métriques », puis « Nos analyses »
      if (!(await M.vis(barre().getByRole('link', { name: /Métriques/ })))) {
        await clickAt(60.5, page.getByRole('button', { name: /barre latérale/ }), { dur: 0.8 });
        await barre().getByRole('link', { name: /Métriques/ }).waitFor();
        await peint(); anchor(60.8);
      }
      await clickAt(61.7, barre().getByRole('link', { name: /Métriques/ }), { dur: 0.7 });
      await page.locator('main').getByText("Chiffre d'affaires", { exact: true }).first().waitFor();
      await peint(); anchor(62.0); await shot('liste');
      await hoverAt(62.4, page.locator('main').getByText("Chiffre d'affaires", { exact: true }).first(), { dur: 0.3 });
      await clickAt(63.3, barre().getByRole('link', { name: /Nos analyses/ }), { dur: 0.6 });
      await page.locator('main').getByText("Chiffre d'affaires", { exact: true }).first().waitFor();
      await peint(); anchor(63.6); await shot('collection');
      await hoverAt(64.6, page.locator('main').getByText('Camille Martin').first(), { dur: 0.7 });   // ligne de la métrique, hors du lien
      await hoverAt(66.0, null, { xy: { x: 900, y: 560 }, dur: 0.8 });
      await at(67.6); anchor(67.6);
    },
  };
};
