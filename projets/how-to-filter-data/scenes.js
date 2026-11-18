/**
 * « How to filter data | Getting started with Metabase » rejoué dans Metabase 0.65 en français (table brute Comptes).
 * Chaque t = instant où le curseur ARRIVE sur la cible dans l'original (voir storyboard.json, mesures à 4 i/s).
 * Écarts de version (PROCEDURE §3 bis) :
 *  - le bouton « Filtre » n'ouvre plus la grande fenêtre « Filter Account by » (colonnes à gauche, options à droite) mais une
 *    liste de colonnes : chaque colonne ouvre ses options (raccourcis de date, Vrai/Faux, cases à cocher…) ;
 *  - les 4 filtres combinés s'empilent avec « + » (Ajouter un autre filtre) sans relancer la requête, puis « Appliquer le filtre »
 *    (même idée que « Apply filters » de l'original) ;
 *  - données de la 0.65 décalées dans le temps : « 24 mois précédents » (comptes de 2025 et 2026) puis « 1 année précédente »
 *    (2025) au lieu de « 12 derniers mois » (2023 et 2024) puis 2023.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log, moveTo } = M;
  const P = () => M.page;
  const D = () => P().getByRole('dialog').last();                      // popover ouvert
  const H = (t) => P().getByTestId('header-cell').getByText(t, { exact: true });
  const ligne = (prenom) => P().getByRole('row').filter({ hasText: prenom }).first();

  /** frappe lettre par lettre, sans Échap (qui fermerait le popover) */
  async function taper(t, texte, ms = 90) {
    await at(t); anchor(t);
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(ms); }
  }
  /** attend la fin du calcul (le tableau est rendu, plus d'indicateur de chargement) */
  async function resultats(texte) {
    const page = P();
    await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
    if (texte) await page.getByText(texte).first().waitFor({ timeout: 30000 });
    await sleep(300);
  }
  /** retire la pastille de filtre dont le texte commence par debut */
  const croix = (motif) => P().getByRole('button', { name: 'Supprimer', exact: true }).first();  // une seule pastille à ce moment-là

  return {
    /* 0 → 7 s : carte-titre (montage.intro) ; la liste du bouton « Filtre » est ouverte derrière, la carte en montre un agrandi */
    intro: async () => {
      const page = P();
      await H('Prénom').waitFor({ timeout: 30000 });
      await page.getByRole('button', { name: /Filtre/ }).first().click();
      await D().getByText('Prénom', { exact: true }).waitFor();
      await moveTo(900, 600, 0.05);
      anchor(0);
      await shot('intro');
      await at(7.1); await page.keyboard.press('Escape'); anchor(7.1);  // après le « gel » de la carte-titre (7,0 s)
    },

    /* 7 → 39 s : présentation de la table Comptes, survol des en-têtes */
    table: async () => {
      await hoverAt(20.5, P().getByText('Sample Database', { exact: true }).first(), { dur: 1.0 });
      await hoverAt(22.5, P().getByText('Comptes', { exact: true }).first(), { dur: 0.6 });
      await hoverAt(26.0, H('Prénom'), { dur: 1.0 });
      await hoverAt(28.0, H('Abonnement actif'), { dur: 0.8 });
      await hoverAt(30.5, H('Licences'), { dur: 0.8 });
      await hoverAt(32.5, H('Créé le'), { dur: 0.8 });
      await hoverAt(35.0, null, { xy: { x: 1020, y: 40 }, dur: 1.2 });
      await shot('table');
    },

    /* 39 → 68 s : clic sur une valeur « 1 » (vrai) d'Abonnement actif → Filtrer par cette valeur « = » */
    valeur: async () => {
      await hoverAt(41.5, H('Abonnement actif'), { dur: 1.2 });
      // quitter l'en-tête : sa carte d'infos (valeurs distinctes 0, 1) masquerait les cellules visées (QA)
      await hoverAt(43.6, ligne('Elijah').getByRole('gridcell').nth(5), { dur: 0.9 });  // loin de la carte (elle reste ouverte tant qu'on la survole)
      if (!M.DEBUG) await sleep(400);
      await P().getByText('valeurs distinctes').first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('carte d\'en-tête encore visible'));
      await hoverAt(46.0, ligne('Macy').getByRole('gridcell').nth(3), { dur: 1.0, ox: 0.15 });
      await hoverAt(48.2, ligne('Kim').getByRole('gridcell').nth(3), { dur: 0.6, ox: 0.15 });
      await clickAt(51.0, ligne('Macy').getByRole('gridcell').nth(3), { dur: 1.2, ox: 0.15 });
      await shot('menu_valeur');
      await hoverAt(55.0, P().getByText('Filtrer par cette valeur'), { dur: 0.8 });
      await hoverAt(57.6, P().getByRole('button', { name: '≠', exact: true }), { dur: 0.6 });
      await clickAt(60.5, P().getByRole('button', { name: '=', exact: true }), { dur: 0.6 });
      await resultats(/^Abonnement actif .+/);
      anchor(61.6);
      await hoverAt(65.6, P().getByText(/Affichage de/).first(), { dur: 1.4, ox: 1.0, dx: 16, dy: 14 });  // main à côté du nombre
      await shot('464');
    },

    /* 68 → 94 s : retirer le filtre, Prénom → Filtrer par cette colonne → Est → « Clay » → Ajouter un filtre */
    prenom: async () => {
      await clickAt(72.3, croix(/^Abonnement actif .+/), { dur: 1.2 });
      await resultats();
      anchor(72.9);
      await clickAt(74.2, H('Prénom'), { dur: 0.9 });
      await clickAt(75.5, P().getByText('Filtrer par cette colonne'), { dur: 0.7 });
      await shot('prenom_popover');
      await clickAt(76.6, D().getByRole('button', { name: 'Opérateur de filtre' }), { dur: 0.6 });
      await shot('operateurs');
      await hoverAt(82.0, P().getByRole('menuitem', { name: /^N.+est pas$/ }), { dur: 0.6 });
      await hoverAt(83.2, P().getByRole('menuitem', { name: 'Contient', exact: true }), { dur: 0.5 });
      await hoverAt(84.4, P().getByRole('menuitem', { name: 'Commence par', exact: true }), { dur: 0.5 });
      await clickAt(86.25, P().getByRole('menuitem', { name: 'Est', exact: true }), { dur: 0.7 });
      await clickAt(87.0, D().getByRole('combobox', { name: 'Valeur du filtre' }), { dur: 0.5 });
      await taper(88.0, 'Clay');
      await sleep(600);
      await clickAt(89.25, P().getByRole('option', { name: 'Clay', exact: true }).first(), { dur: 0.5 });
      await clickAt(90.0, D().getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.6 });
      await resultats(/^Prénom .+Clay/);
      anchor(90.8);
      await hoverAt(92.0, ligne('Johnston').getByRole('gridcell').nth(1), { dur: 0.8 });
      await shot('clay');
    },

    /* 94 → 127 s : Licences → Filtrer par cette colonne → Supérieur à → 50 → Ajouter un filtre */
    licences: async () => {
      await clickAt(98.0, croix(/^Prénom .+/), { dur: 1.0 });
      await resultats();
      anchor(98.6);
      await clickAt(101.5, H('Licences'), { dur: 1.0 });
      await clickAt(102.75, P().getByText('Filtrer par cette colonne'), { dur: 0.7 });
      await shot('licences_popover');
      await clickAt(103.9, D().getByRole('button', { name: 'Opérateur de filtre' }), { dur: 0.6 });
      await shot('operateurs_nombre');
      await clickAt(107.5, P().getByRole('menuitem', { name: 'Supérieur à', exact: true }), { dur: 0.8 });
      await clickAt(110.5, D().getByRole('textbox').first(), { dur: 0.7 });
      await taper(111.5, '50');
      await clickAt(112.4, D().getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.8 });
      await resultats(/^Licences .+50/);
      anchor(112.8);
      await hoverAt(116.0, P().getByText(/Affichage de/).first(), { dur: 1.4 });
      await hoverAt(121.0, H('Licences'), { dur: 1.4 });
      await shot('161');
    },

    /* 127 → 183 s : le bouton « Filtre » : liste des colonnes, puis les options propres à chaque type */
    panneau: async () => {
      await clickAt(127.2, croix(/^Licences .+/), { dur: 0.8 });
      await resultats();
      anchor(127.8);
      await clickAt(129.25, P().getByRole('button', { name: /Filtre/ }).first(), { dur: 1.0 });
      await D().getByText('Prénom', { exact: true }).waitFor();
      anchor(129.8);
      await shot('liste_colonnes');
      await hoverAt(137.5, D().getByText('ID', { exact: true }), { dur: 0.8 });
      await hoverAt(140.0, D().getByText('Abonnement actif', { exact: true }), { dur: 1.0 });
      await hoverAt(142.0, D().getByText('E-mail', { exact: true }), { dur: 0.8 });
      // dates : raccourcis
      await clickAt(144.0, D().getByText('Créé le', { exact: true }), { dur: 0.9 });
      await shot('dates');
      await hoverAt(147.6, D().getByText("Aujourd''hui").or(D().getByText(/^Aujourd.+hui$/)).first(), { dur: 0.8 });
      await hoverAt(149.2, D().getByText('Hier', { exact: true }), { dur: 0.4 });
      await hoverAt(150.6, D().getByText('Mois précédent', { exact: true }), { dur: 0.6 });
      await hoverAt(153.0, D().getByText(/Plage de dates fixe/), { dur: 0.8 });
      await hoverAt(154.2, D().getByText(/Plage de dates relative/), { dur: 0.5 });
      await hoverAt(155.6, D().getByText(/^Exclure/), { dur: 0.5 });
      await clickAt(157.4, D().getByRole('button', { name: 'Retour' }), { dur: 0.9 });
      // booléens : Vrai / Faux
      await clickAt(159.6, D().getByText('Abonnement actif', { exact: true }), { dur: 0.8 });
      await shot('booleen');
      await hoverAt(162.0, D().getByText('Vrai', { exact: true }), { dur: 0.8 });
      await clickAt(163.8, D().getByText('Faux', { exact: true }), { dur: 0.6 });
      await clickAt(165.5, D().getByText('Vrai', { exact: true }), { dur: 0.5 });
      await clickAt(167.0, D().getByRole('button', { name: 'Retour' }), { dur: 0.9 });
      // catégories : cases à cocher
      await clickAt(169.6, D().getByText('Source', { exact: true }), { dur: 0.8 });
      await shot('categories');
      await clickAt(171.8, D().getByRole('checkbox', { name: 'Facebook' }), { dur: 0.7 });
      await clickAt(173.5, D().getByRole('checkbox', { name: 'Google' }), { dur: 0.5 });
      await clickAt(174.6, D().getByRole('checkbox', { name: 'Facebook' }), { dur: 0.5 });
      await clickAt(175.5, D().getByRole('checkbox', { name: 'Google' }), { dur: 0.4 });
      await clickAt(176.8, D().getByRole('button', { name: 'Retour' }), { dur: 0.8 });
      // nombres et texte
      await hoverAt(178.6, D().getByText('Licences', { exact: true }), { dur: 0.8 });
      await hoverAt(180.6, D().getByText('Prénom', { exact: true }), { dur: 0.8 });
      await hoverAt(182.0, D().getByText('E-mail', { exact: true }), { dur: 0.6 });
      await shot('nombres_texte');
    },

    /* 183 → 253 s : 4 filtres combinés, empilés avec « + », puis « Appliquer le filtre » */
    combine: async () => {
      await hoverAt(186.0, null, { xy: { x: 1300, y: 560 }, dur: 1.2 });
      // 1 - créés ces deux dernières années (24 mois précédents)
      await clickAt(202.4, D().getByText('Créé le', { exact: true }), { dur: 1.0 });
      await clickAt(203.6, D().getByText(/Plage de dates relative/), { dur: 0.6 });
      await clickAt(204.4, D().getByRole('textbox', { name: 'Intervalle' }), { dur: 0.4 });
      await P().keyboard.press('Control+A');
      await taper(204.6, '24', 110);
      await clickAt(205.3, D().getByRole('textbox', { name: 'Unité' }), { dur: 0.4 });
      await clickAt(205.75, P().getByRole('option', { name: 'mois', exact: true }).or(P().getByRole('menuitem', { name: 'mois', exact: true })).first(), { dur: 0.3 });
      await shot('24_mois');
      await clickAt(207.2, D().getByRole('button', { name: 'Ajouter un autre filtre' }), { dur: 0.6 });
      // 2 - actifs
      await clickAt(211.8, D().getByText('Abonnement actif', { exact: true }), { dur: 0.8 });
      await clickAt(213.5, D().getByText('Vrai', { exact: true }), { dur: 0.6 });
      await clickAt(214.8, D().getByRole('button', { name: 'Ajouter un autre filtre' }), { dur: 0.6 });
      // 3 - formule Basic
      await clickAt(218.6, D().getByText('Formule', { exact: true }), { dur: 0.8 });
      await clickAt(220.0, D().getByRole('checkbox', { name: 'Basic' }), { dur: 0.6 });
      await clickAt(220.9, D().getByRole('button', { name: 'Ajouter un autre filtre' }), { dur: 0.6 });
      // 4 - invités
      await clickAt(222.0, D().getByText('Source', { exact: true }), { dur: 0.6 });
      await clickAt(223.0, D().getByRole('checkbox', { name: 'Invite' }), { dur: 0.6 });
      await shot('quatre_filtres');
      await hoverAt(227.0, D().getByRole('button', { name: 'Ajouter un autre filtre' }), { dur: 1.2 });  // « on empile ces filtres avec le bouton plus »
      await hoverAt(236.0, D().getByRole('checkbox', { name: 'Invite' }), { dur: 1.4 });
      await hoverAt(246.5, D().getByRole('button', { name: 'Appliquer le filtre' }), { dur: 1.4 });
      await clickAt(247.0, D().getByRole('button', { name: 'Appliquer le filtre' }), { dur: 0.3 });
      await resultats(/^Source .+Invite/);
      anchor(248.0);
      await hoverAt(253.0, P().getByText(/Affichage de/).first(), { dur: 1.6 });
      await shot('resultats');
    },

    /* 253 → 302 s : modifier la pastille de date : 24 mois → 1 année (2025) */
    pastille: async () => {
      await hoverAt(259.5, ligne('Invite').getByRole('gridcell').nth(7), { dur: 1.4 });
      await hoverAt(262.5, P().getByRole('row').filter({ hasText: 'Invite' }).last().getByRole('gridcell').nth(7), { dur: 1.0 });
      await clickAt(271.8, P().getByText(/^Créé le .+/).first(), { dur: 1.2 });
      await shot('pastille_date');
      await hoverAt(274.0, D().getByRole('tab', { name: 'Précédent' }), { dur: 0.6 });
      await clickAt(275.75, D().getByRole('textbox', { name: 'Unité' }), { dur: 0.8 });
      await clickAt(277.0, P().getByRole('option', { name: 'années', exact: true }).or(P().getByRole('menuitem', { name: 'années', exact: true })).first(), { dur: 0.6 });
      await clickAt(278.4, D().getByRole('textbox', { name: 'Intervalle' }), { dur: 0.6 });
      await P().keyboard.press('Control+A');
      await taper(279.0, '1');
      await hoverAt(283.0, D().getByText(/2025/).first(), { dur: 1.0 });
      await shot('1_annee');
      await clickAt(287.0, D().getByRole('button', { name: /Mettre à jour le filtre/ }), { dur: 0.9 });
      await resultats(/^Créé le .+(année|an)/);
      anchor(288.0);
      await hoverAt(291.0, ligne('Invite').getByRole('gridcell').nth(7), { dur: 1.2 });
      await clickAt(296.0, P().getByText(/^Abonnement actif .+/).first(), { dur: 1.0 });
      await shot('pastille_booleen');
      await clickAt(298.0, P().getByText(/^Formule .+/).first(), { dur: 0.8 });
      await clickAt(300.2, P().getByText(/^Source .+/).first(), { dur: 0.8 });
      await shot('pastille_source');
      await at(302.0); await P().keyboard.press('Escape'); anchor(302.0);
      await hoverAt(304.0, null, { xy: { x: 800, y: 600 }, dur: 1.2 });
      await at(316.0); anchor(316.0);
    },
  };
};
