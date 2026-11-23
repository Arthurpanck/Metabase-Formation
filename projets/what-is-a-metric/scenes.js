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
      await clickAt(20.2, barre().getByRole('link', { name: /Métriques/ }), { dur: 0.9 });
      await page.getByRole('heading', { name: 'Métriques' }).or(page.getByText('Métriques', { exact: true }).last()).first().waitFor();
      await peint(); anchor(20.9);
      await hoverAt(21.6, page.getByText('Nombre de commandes', { exact: true }).first(), { dur: 0.6 });
      const plus = page.getByLabel(/nouvelle métrique/i).or(page.locator('main button').filter({ has: page.locator('.Icon-add') })).first();
      await clickAt(22.6, plus, { dur: 0.7 });
      await page.getByText('Sample Database', { exact: true }).first().waitFor();
      await peint(); anchor(23.1); await shot('editeur');

      // R5 : données de départ
      await clickAt(25.0, page.getByText('Sample Database', { exact: true }).first(), { dur: 0.8 });
      await page.getByText('Orders', { exact: true }).first().waitFor();
      await peint(); anchor(25.3);
      await clickAt(26.2, page.getByText('Orders', { exact: true }).first(), { dur: 0.6 });
      await page.getByText('Formule', { exact: true }).waitFor();
      await peint(); anchor(26.5); await shot('orders');

      // R6 : Formule « Nombre » → « Somme de … » → « Total »
      await clickAt(28.9, page.getByText('Nombre', { exact: true }).first(), { dur: 0.8 });
      await page.getByText(/^Somme de/).first().waitFor();
      await peint(); anchor(29.2);
      await clickAt(30.5, page.getByText(/^Somme de/).first(), { dur: 0.6 });
      await popover().getByText('Total', { exact: true }).first().waitFor();
      await peint(); anchor(30.8);
      await clickAt(32.0, popover().getByText('Total', { exact: true }).first(), { dur: 0.6 });
      await page.getByText('Somme de Total', { exact: true }).first().waitFor();
      await peint(); anchor(32.3); await shot('formule');

      // R7 : le filtre est facultatif
      await hoverAt(33.8, page.getByText('Ajoutez des filtres pour affiner votre réponse', { exact: true }).first(), { dur: 0.8 });

      // R8 : Sauvegarder → nom → collection → Sauvegarder
      await clickAt(36.6, page.getByRole('button', { name: 'Sauvegarder' }).first(), { dur: 0.9 });
      const dlg = page.getByRole('dialog');
      await dlg.getByLabel('Nom').waitFor();
      await peint(); anchor(36.9);
      await clickAt(37.6, dlg.getByLabel('Nom'), { dur: 0.5 });
      await saisir(37.9, "Chiffre d'affaires", 50);
      await hoverAt(40.0, dlg.getByText('Nos analyses', { exact: true }).first(), { dur: 0.7 });
      await clickAt(41.2, dlg.getByRole('button', { name: 'Sauvegarder' }), { dur: 0.7 });
      await page.getByRole('link', { name: 'Définition' }).first().waitFor({ timeout: 20000 });
      await page.getByRole('link', { name: /Explorer/ }).first().waitFor({ timeout: 20000 });
      await peint(); anchor(41.6); await shot('page_metrique');

      // R9 : sa propre page, puis « Explorer »
      await hoverAt(42.8, page.getByText("Chiffre d'affaires", { exact: true }).first(), { dur: 0.7 });
      await clickAt(44.4, page.getByRole('link', { name: /Explorer/ }).first(), { dur: 0.9 });
      await page.getByRole('heading', { name: 'Explorer' }).waitFor({ timeout: 20000 });
      await page.getByText(/par mois/).first().waitFor({ timeout: 20000 });
      await page.locator('main canvas, main svg text').filter({ hasText: /./ }).first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(800);
      await sleep(400); await peint(); anchor(44.9); await shot('explorer');
      await hoverAt(46.2, page.getByText(/par mois/).first(), { dur: 0.8 });
    },

    async utiliser() {
      const page = P();
      // R10 : « + Nouveau » → « Question » → Orders
      await clickAt(47.8, page.getByRole('button', { name: 'Nouveau' }), { dur: 0.8 });
      await page.getByRole('menuitem', { name: /Question/ }).or(page.getByText('Question', { exact: true })).first().waitFor();
      await peint(); anchor(48.0);
      await clickAt(48.6, page.getByRole('menuitem', { name: /Question/ }).or(page.getByText('Question', { exact: true })).first(), { dur: 0.5 });
      await page.getByText('Sample Database', { exact: true }).first().waitFor();
      await peint(); anchor(48.9);
      await clickAt(49.5, page.getByText('Sample Database', { exact: true }).first(), { dur: 0.5 });
      await page.getByText('Orders', { exact: true }).first().waitFor();
      await peint(); anchor(49.7);
      await clickAt(50.4, page.getByText('Orders', { exact: true }).first(), { dur: 0.5 });
      await page.getByText('Choisissez une fonction ou une métrique', { exact: true }).waitFor();
      await peint(); anchor(50.7); await shot('question');

      // R11 : Résumer → Métriques → Chiffre d'affaires
      await clickAt(51.8, page.getByText('Choisissez une fonction ou une métrique', { exact: true }), { dur: 0.8 });
      await popover().getByText('Métriques', { exact: true }).waitFor();
      await peint(); anchor(52.1);
      await clickAt(53.2, popover().getByText('Métriques', { exact: true }), { dur: 0.7 });
      await popover().getByText("Chiffre d'affaires", { exact: true }).waitFor();
      await peint(); anchor(53.5);
      await clickAt(54.5, popover().getByText("Chiffre d'affaires", { exact: true }), { dur: 0.6 });
      await page.getByText('Choisissez une colonne pour regrouper', { exact: true }).or(page.getByText(/^Choisissez une colonne/)).first().waitFor();
      await peint(); anchor(54.8); await shot('resumer');

      // R12 : regrouper par Product → Category, Visualiser
      await clickAt(55.9, page.getByText(/^Choisissez une colonne/).first(), { dur: 0.8 });
      await popover().getByText('Product', { exact: true }).first().waitFor();
      await peint(); anchor(56.2);
      await clickAt(56.8, popover().getByText('Product', { exact: true }).first(), { dur: 0.5 });
      await popover().getByText('Category', { exact: true }).first().waitFor();
      await peint(); anchor(57.1);
      await clickAt(57.7, popover().getByText('Category', { exact: true }).first(), { dur: 0.5 });
      await page.getByRole('button', { name: 'Visualiser' }).waitFor();
      await peint(); anchor(58.0);
      await clickAt(58.9, page.getByRole('button', { name: 'Visualiser' }), { dur: 0.8 });
      await page.getByText('Doohickey').first().waitFor({ timeout: 20000 });
      await sleep(300); await peint(); anchor(59.3); await shot('graphique');
      await hoverAt(60.1, page.locator('main').getByText('Gizmo').first(), { dur: 0.7 });
    },

    async retrouver() {
      const page = P();
      // R13 : barre latérale → « Métriques », puis « Nos analyses »
      if (!(await M.vis(barre().getByRole('link', { name: /Métriques/ })))) {
        await clickAt(61.0, page.getByRole('button', { name: /barre latérale/ }), { dur: 0.8 });
        await barre().getByRole('link', { name: /Métriques/ }).waitFor();
        await peint(); anchor(61.3);
      }
      await clickAt(62.2, barre().getByRole('link', { name: /Métriques/ }), { dur: 0.7 });
      await page.locator('main').getByText("Chiffre d'affaires", { exact: true }).first().waitFor();
      await peint(); anchor(62.5); await shot('liste');
      await hoverAt(63.4, page.locator('main').getByText("Chiffre d'affaires", { exact: true }).first(), { dur: 0.7 });
      await clickAt(64.6, barre().getByRole('link', { name: /Nos analyses/ }), { dur: 0.8 });
      await page.locator('main').getByText("Chiffre d'affaires", { exact: true }).first().waitFor();
      await peint(); anchor(64.9); await shot('collection');
      await hoverAt(66.0, page.locator('main').getByText("Chiffre d'affaires", { exact: true }).first(), { dur: 0.7 });
      await at(67.6); anchor(67.6);
    },
  };
};
