/**
 * Scénario de « See what Metabase can do in 2 mins », rejoué dans Metabase 0.65 en français.
 * Chaque temps (en secondes) = moment où l'action a lieu dans la vidéo d'origine
 * (repéré sur les planches d'images + transcription Whisper avec horodatage par mot).
 * clickAt(t, ...) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, dragAt, typeLines, at, anchor, shot, box, vis, sleep, log } = M;
  const P = () => M.page;

  return {
    async parcourir() {
      const page = P();
      await hoverAt(1.6, null, { xy: { x: 1000, y: 470 }, dur: 1.2 });
      await clickAt(3.3, page.getByRole('link', { name: 'Bases de données' }), { dur: 1.1 }); await shot('bases');
      await sleep(800);
      if (!(await vis(page.getByText('Orders', { exact: true })))) {
        await clickAt(5.4, page.getByText('Sample Database', { exact: true }).first(), { dur: 0.9 }); await shot('liste_bases');
      }
      await hoverAt(6.3, page.getByText('Accounts', { exact: true }), { dur: 0.8 }); await shot('tables');
      await clickAt(7.6, page.getByText('Orders', { exact: true }), { dur: 1.0 });
    },

    async table() {
      const page = P();
      const tot = page.getByTestId('header-cell').getByText('Total', { exact: true });
      await tot.waitFor({ timeout: 20000 });
      await hoverAt(9.6, tot, { dur: 0.9 });
      await clickAt(10.6, tot, { dur: 0.3 }); await shot('popover_total');
      await clickAt(12.0, page.getByText('Distribution', { exact: true }), { dur: 0.8 }); await shot('distribution');
      await at(13.8); await page.goBack();
      const ca = page.getByTestId('header-cell').getByText('Created At', { exact: true });
      await ca.waitFor(); await sleep(400);
      await clickAt(14.9, ca, { dur: 0.8 }); await shot('popover_date');
      await clickAt(15.6, page.getByText('Filtrer par cette colonne', { exact: true }), { dur: 0.5 }); await shot('raccourcis_dates');
      await clickAt(16.7, page.getByText(/^12 derniers mois$/).first(), { dur: 0.8 }); await shot('filtre');
      await hoverAt(18.8, null, { xy: { x: 560, y: 560 }, dur: 1.2 });
      await hoverAt(20.0, null, { xy: { x: 1140, y: 160 }, dur: 1.0 });
      await hoverAt(21.5, page.getByRole('button', { name: /Éditeur/ }).first(), { dur: 1.0 });
      await clickAt(22.0, page.getByRole('button', { name: /Éditeur/ }).first(), { dur: 0.3 }); await shot('editeur');
    },

    async editeur() {
      const page = P();
      await clickAt(23.4, page.getByLabel('Joindre des données'), { dur: 0.9 }); await shot('jointure');
      await clickAt(24.0, page.getByText('Sample Database', { exact: true }).last(), { dur: 0.4 });
      await hoverAt(24.35, page.getByText('People', { exact: true }).last(), { dur: 0.25 });
      await clickAt(24.7, page.getByText('Products', { exact: true }).last(), { dur: 0.5 }); await shot('joint');
      await clickAt(25.9, page.getByRole('button', { name: 'Résumer' }), { dur: 0.9 });
      await hoverAt(26.5, page.getByText('Expression personnalisée'), { dur: 0.5 });
      await clickAt(27.3, page.getByText('Nombre de lignes', { exact: true }), { dur: 0.6 });
      await clickAt(28.3, page.getByText('Choisissez une colonne pour regrouper par'), { dur: 0.8 });
      await clickAt(29.0, page.getByText('Created At', { exact: true }).last(), { dur: 0.6 }); await shot('par_mois');
      // le "+" du regroupement : cibler l'icône DANS l'étape, sinon on clique la jointure par erreur
      await clickAt(30.1, page.getByTestId('breakout-step').getByLabel('add icon'), { dur: 0.8 });
      const pop = page.getByRole('dialog').last();
      await clickAt(30.7, pop.getByText('Products', { exact: true }), { dur: 0.5 });
      await clickAt(31.4, pop.getByText('Category', { exact: true }), { dur: 0.6 }); await shot('categorie');
      await clickAt(33.2, page.getByRole('button', { name: 'Visualiser' }), { dur: 1.2 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 30000 }); await shot('courbes');
    },

    async visualisation() {
      const page = P();
      await hoverAt(36.0, null, { xy: { x: 520, y: 700 }, dur: 1.0 });
      await clickAt(37.4, page.getByText('Visualisation', { exact: true }).last(), { dur: 1.0 });
      await hoverAt(39.6, page.getByText('Combiné', { exact: true }), { dur: 1.0 });
      await clickAt(41.0, page.getByText('Barres', { exact: true }), { dur: 0.8, dy: -36 }); // icône au-dessus du libellé
      await clickAt(42.3, page.getByLabel('gear icon').first(), { dur: 0.7 });
      await clickAt(44.0, page.getByText('Affichage', { exact: true }), { dur: 0.8 });
      await clickAt(45.1, page.getByText(/^Empiler$|^Empilé$/).first(), { dur: 0.7 }); await shot('empile');
      await hoverAt(47.0, null, { xy: { x: 1000, y: 400 }, dur: 1.2 });
    },

    async enregistrer() {
      const page = P();
      await clickAt(48.4, page.getByText('Sauvegarder', { exact: true }), { dur: 1.0 });
      // on choisit explicitement le tableau de bord comme emplacement : le défaut change selon l'historique
      await clickAt(49.2, page.getByText('Où souhaitez-vous enregistrer ceci').locator('xpath=following::*[self::button or @role="button" or @data-testid][1]'), { dur: 0.7 });
      await clickAt(49.9, page.getByRole('dialog').last().getByText('Tableau de bord génial', { exact: true }), { dur: 0.5 });
      await clickAt(50.6, page.getByRole('button', { name: 'Sélectionner ce tableau de bord' }), { dur: 0.6 });
      await clickAt(51.3, page.getByRole('dialog').getByRole('button', { name: 'Sauvegarder' }), { dur: 0.6 });
      await page.getByText('Vous êtes en train d', { exact: false }).waitFor(); await shot('edition_tdb');
    },

    async tableau_de_bord() {
      const page = P();
      await clickAt(53.4, page.locator('[aria-label="Ajouter des questions"]').first(), { dur: 1.0 });
      // la liste latérale : à cibler DANS son conteneur (une infobulle reprend le même texte !)
      const sb = page.locator('div').filter({ has: page.getByText('Nouvelle Question') }).filter({ has: page.getByText('Nombre de commandes par mois') }).last();
      const side = (t) => sb.getByText(t, { exact: false }).first();
      await side('Total des commandes par catégorie').waitFor(); await sleep(900);
      const addCard = async (t, name, dur) => {
        const n = await page.getByTestId('dashcard').count();
        await clickAt(t, side(name), { dur });
        await page.waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length > n, n, { timeout: 15000 });
        await sleep(500);
      };
      await addCard(54.2, "Chiffre d'affaires et commandes", 0.7);
      await addCard(55.0, 'Total des commandes par catégorie', 0.6);
      await addCard(55.8, 'Nombre de commandes par mois', 0.6); await sleep(1000); await shot('cartes');
      const sc = await page.getByTestId('dashcard').filter({ hasText: 'Nombre de commandes par mois' }).boundingBox();
      await hoverAt(56.6, null, { xy: { x: sc.x + sc.width / 2, y: sc.y + sc.height / 2 }, dur: 0.6 });
      await dragAt(57.0, { x: sc.x + sc.width - 4, y: sc.y + sc.height - 4 }, { x: sc.x + sc.width * 2.03, y: sc.y + sc.height - 4 }, 1.1); await shot('redimension');
      await hoverAt(59.8, page.locator('[aria-label="Ajouter un filtre ou un paramètre"]').first(), { dur: 0.9 });
      await clickAt(60.9, page.locator('[aria-label="Ajouter un filtre ou un paramètre"]').first(), { dur: 0.2 });
      await hoverAt(61.55, page.getByText('Sélecteur de date', { exact: true }).last(), { dur: 0.4 });
      await clickAt(62.1, page.getByText('Texte ou catégorie', { exact: true }).last(), { dur: 0.45 });
      const sel = (title) => page.getByTestId('dashcard').filter({ hasText: title }).getByText(/^Sélectionner(…|\.\.\.)$/);
      await clickAt(63.2, sel('Total des commandes par catégorie'), { dur: 0.8 });
      await clickAt(64.0, page.getByText('Category', { exact: true }).last(), { dur: 0.6 }); await sleep(300);
      await clickAt(64.9, page.getByRole('button', { name: 'Connexion automatique' }), { dur: 0.6 });
      await clickAt(65.7, sel('Orders + Products'), { dur: 0.6 });
      await clickAt(66.3, page.getByText('Category', { exact: true }).last(), { dur: 0.45 }); await shot('filtre_relie');
      await clickAt(67.2, page.getByRole('button', { name: 'Sauvegarder' }).first(), { dur: 0.9 }); await sleep(500);
    },

    async filtre_et_zoom() {
      const page = P();
      await clickAt(68.6, page.getByTestId('dashboard-parameters-widget-container').getByText('Texte').first(), { dur: 0.9 });
      await clickAt(69.6, page.getByRole('checkbox', { name: 'Doohickey' }), { dur: 0.6 });
      await clickAt(70.3, page.getByRole('checkbox', { name: 'Gizmo' }), { dur: 0.5 });
      await clickAt(71.2, page.getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.6 }); await sleep(1200); await shot('tdb_filtre');
      const bc = await page.getByTestId('dashcard').first().boundingBox();
      await hoverAt(73.0, null, { xy: { x: bc.x + bc.width * 0.62, y: bc.y + bc.height * 0.62 }, dur: 1.2 });
      const u0 = page.url();
      await dragAt(74.4, { x: bc.x + bc.width * 0.26, y: bc.y + bc.height * 0.45 }, { x: bc.x + bc.width * 0.70, y: bc.y + bc.height * 0.45 }, 1.3);
      await sleep(700);
      if (page.url() === u0) { log('nouvel essai du zoom'); await dragAt(0, { x: bc.x + bc.width * 0.27, y: bc.y + bc.height * 0.40 }, { x: bc.x + bc.width * 0.70, y: bc.y + bc.height * 0.40 }, 0.8); }
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 }); await sleep(800); await shot('zoom');
    },

    async exploration() {
      const page = P();
      const lb = await box(page.getByText('mars 2026', { exact: true }).last());
      await hoverAt(78.0, null, { xy: { x: lb.x, y: lb.y - 150 }, dur: 1.0 });
      const lb2 = await box(page.getByText('juin 2026', { exact: true }).last());
      await clickAt(79.0, null, { xy: { x: lb2.x, y: lb2.y - 130 }, dur: 0.7 });
      await clickAt(79.8, page.getByText('Voir ces enregistrements'), { dur: 0.5 }); await shot('enregistrements');
      await clickAt(81.7, page.locator('[aria-label="Retour à Tableau de bord génial"]').first(), { dur: 1.0 });
      await page.getByTestId('dashboard-parameters-widget-container').waitFor();
    },

    async partage() {
      const page = P();
      await hoverAt(84.7, page.locator('[aria-label="Part"]').first(), { dur: 1.1 });
      await clickAt(85.3, page.locator('[aria-label="Part"]').first(), { dur: 0.3 });
      await clickAt(86.2, page.getByText('Créer un lien public'), { dur: 0.6 }); await sleep(600); await shot('lien_public');
      await clickAt(87.6, page.locator('[aria-label="Abonnements"]').first(), { dur: 0.8 });
      await clickAt(88.9, page.getByText('Envoyez par e-mail'), { dur: 0.7 }); await sleep(500);
      await clickAt(90.3, page.getByText('Envoyé', { exact: true }).locator('xpath=following::input[1]'), { dur: 0.9 });
      await clickAt(91.2, page.getByRole('option', { name: 'tous les jours' }), { dur: 0.6 });
      await clickAt(92.7, page.getByPlaceholder('HH:MM'), { dur: 0.9 });
      const o8 = page.getByRole('option', { name: /^0?8:00$/ }).first();
      await o8.scrollIntoViewIfNeeded().catch(() => {});
      await clickAt(93.6, o8, { dur: 0.6 });
      await hoverAt(95.5, page.getByText(/Envoyer l.e-mail maintenant/).first(), { dur: 1.5, dy: 30 });
      await hoverAt(98.0, null, { xy: { x: 1380, y: 420 }, dur: 1.4 }); await shot('email');
    },

    async sql() {
      const page = P();
      await clickAt(101.4, page.getByRole('button', { name: 'Nouveau' }).first(), { dur: 1.2 });
      await clickAt(102.35, page.getByRole('menuitem', { name: /Requête SQL/ }).or(page.getByText('Requête SQL', { exact: true })).first(), { dur: 0.6 });
      const ed = page.locator('.cm-content').first();
      await ed.waitFor({ timeout: 15000 });
      await clickAt(102.85, page.locator('[aria-label="Fermer"]').last(), { dur: 0.35 }); // ferme le panneau "référence des données"
      await hoverAt(103.2, ed, { dur: 0.35, ox: 0.15, oy: 0.2 });
      await ed.click();
      await typeLines(103.35, ['SELECT', '  category,', '  count(*)', 'FROM', '  PRODUCTS', 'GROUP BY', '  category;']);
      await shot('sql_tape');
      await clickAt(104.9, page.locator('[aria-label="Obtenir une réponse"]').first(), { dur: 0.4 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 15000 });
      await clickAt(105.9, page.getByText('Visualisation', { exact: true }).last(), { dur: 0.8 });
      await clickAt(107.3, page.getByText('Barres', { exact: true }), { dur: 0.9, dy: -36 });
      await clickAt(109.4, page.getByText('Camembert', { exact: true }), { dur: 1.0, dy: -36 }); await shot('camembert');
      await hoverAt(111.6, null, { xy: { x: 700, y: 240 }, dur: 1.4 });
      await hoverAt(114.5, null, { xy: { x: 820, y: 300 }, dur: 1.8 });
      await at(118.5); anchor(118.5);
    },
  };
};
