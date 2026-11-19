// « How to create custom columns » (015) — Metabase 0.65 en français.
// Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). Données : copie Postgres « Sample Database »
// (Analytic Events + Accounts, voir preparer_donnees.py) : la base d'exemple H2 de la 0.65 ne gère pas les expressions
// régulières (« Fonction non prise en charge regexExtract », pas d'« Extraire domaine… » sur Page URL).
const fs = require('fs');
const path = require('path');
const IDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));

module.exports = (M) => {
  const { at, anchor, clickAt, hoverAt, moveTo, box, shot, sleep, log, DEBUG } = M;
  const P = () => M.page;
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64');
  const tableURL = '/question#' + b64({ dataset_query: { database: IDS.db, type: 'query', query: { 'source-table': IDS.events } },
    display: 'table', visualization_settings: {} });
  const entete = (nom) => P().getByTestId('header-cell').getByText(nom, { exact: true });
  const popover = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  // élément de menu visible par son texte exact (les popovers Mantine restent dans le DOM : filtrer les visibles)
  const item = (txt) => P().getByText(txt, { exact: true }).filter({ visible: true }).last();
  const bouton = (re) => P().getByRole('button', { name: re }).filter({ visible: true }).last();
  const editeur = () => P().locator('.cm-content').filter({ visible: true }).last();

  /** frappe réelle (événements clavier : l'éditeur ferme lui-même crochets, parenthèses et guillemets), étalée de t à fin */
  async function taper(t, texte, fin = null) {
    await at(t); anchor(t);
    const n = [...texte].length, pas = fin ? Math.max(25, ((fin - t) * 1000) / n) : 90;
    for (const ch of texte) { await P().keyboard.type(ch); if (!DEBUG) await sleep(pas); }
    if (fin) { await at(fin); anchor(fin); }
  }
  /** accepte la suggestion surlignée de l'autocomplétion (Entrée) à l'instant t */
  async function accepter(t) {
    await at(t);
    await P().getByRole('listbox').filter({ visible: true }).last().waitFor({ state: 'visible', timeout: 5000 }).catch(() => log('pas de liste ?'));
    await P().keyboard.press('Enter'); anchor(t);
  }
  async function verifierExpression(attendu) {
    const txt = (await editeur().innerText()).replace(/\s+/g, ' ').trim();
    log('expression :', txt);
    if (txt.replace(/\s/g, '') !== attendu.replace(/\s/g, '')) throw new Error(`expression inattendue « ${txt} » (attendu « ${attendu} »)`);
  }

  /** choisit dans l'autocomplétion l'option dont le libellé correspond à re (flèches ↓ puis Entrée, Entrée à l'instant t) */
  async function choisir(t, re, tFleches = null) {
    const liste = P().getByRole('listbox').filter({ visible: true }).last();
    await liste.waitFor({ state: 'visible', timeout: 5000 });
    if (tFleches) { await at(tFleches); anchor(tFleches); }   // l'original descend dans la liste à cet instant
    for (let i = 0; i < 20; i++) {
      const sel = (await liste.getByRole('option', { selected: true }).innerText().catch(() => '')).replace(/\s+/g, ' ');
      if (re.test(sel)) break;
      await P().keyboard.press('ArrowDown'); await sleep(DEBUG ? 40 : 180);
    }
    await at(t); await P().keyboard.press('Enter'); anchor(t);
  }
  /** passe à l'argument suivant du modèle inséré par l'autocomplétion (Tab sélectionne l'emplacement, Retour arrière le vide) */
  async function argSuivant(t) {
    await at(t); await P().keyboard.press('Tab'); await sleep(60); await P().keyboard.press('Backspace'); anchor(t);
  }
  /** clic souris sur l'option de l'autocomplétion */
  const option = (re) => P().getByRole('listbox').filter({ visible: true }).last().getByRole('option').filter({ hasText: re }).first();
  const nom = () => P().getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
  const termine = () => P().getByRole('button', { name: /^(Terminé|Mettre à jour)$/ }).filter({ visible: true }).last();
  /** + de l'étape « Colonne personnalisée » */
  const plusColonne = () => P().getByTestId('step-expression-0-0').getByLabel('add icon').filter({ visible: true }).last();
  /** rectangle (coordonnées page) d'une sous-chaîne d'un texte visible : pour la sélectionner à la souris */
  async function rectTexte(complet, partie) {
    return P().evaluate(([complet, partie]) => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        if (n.textContent.trim() !== complet) continue;
        const r0 = n.parentElement.getBoundingClientRect(); if (!r0.width || r0.top < 150) continue;
        const i = n.textContent.indexOf(partie), rg = document.createRange();
        rg.setStart(n, i); rg.setEnd(n, i + partie.length); const r = rg.getBoundingClientRect();
        return { x1: r.left, x2: r.right, y: r.top + r.height / 2 };
      }
      return null;
    }, [complet, partie]);
  }
  /** attend la fin du rechargement de l'aperçu, clique « Actualiser » s'il est proposé */
  async function apercu(t) {
    const act = P().getByRole('button', { name: 'Actualiser' }).filter({ visible: true });
    if (t && await act.count()) { await clickAt(t, act.last(), { dur: 0.5 }); }
    await sleep(DEBUG ? 1500 : 800);
  }

  return {
    // ---------- 70 → 128 s : vue tableau, extraction de l'heure et de l'hôte ----------
    tableau: async () => {
      const page = P();
      await page.goto(M.cfg.base + tableURL);
      await page.getByTestId('header-cell').getByText('Button Label', { exact: true }).waitFor({ timeout: 30000 });
      await sleep(1500);
      await moveTo(1100, 560, 0.05);
      M.recaler(0); anchor(0); await shot('depart');

      // bouton « + » de l'en-tête : menu « Extraire une partie de la colonne / Combiner des colonnes »
      await hoverAt(76.75, page.getByLabel('Ajouter une colonne'), { dur: 0.9, dx: -60, dy: 20 });
      await clickAt(77.9, page.getByLabel('Ajouter une colonne'), { dur: 0.5 });
      // le curseur quitte le « + » (sinon l'infobulle « Ajouter une colonne » reste affichée sous le menu)
      await hoverAt(78.9, item('Nouvelle colonne'), { dur: 0.6 });
      await shot('menu_plus');
      await at(82.75); await page.keyboard.press('Escape'); anchor(82.75);

      // Timestamp → Extraire jour, mois… → Heure de la journée
      await hoverAt(86.25, entete('Timestamp'), { dur: 1.0 });
      await clickAt(87.65, entete('Timestamp'), { dur: 0.2 });
      await shot('menu_timestamp');
      await clickAt(89.85, item('Extraire jour, mois…'), { dur: 0.6 });
      await shot('sous_menu_timestamp');
      await hoverAt(90.6, bouton(/^Mois de l.année/), { dur: 0.5 });
      await clickAt(93.95, bouton(/^Heure de la journée/), { dur: 0.7 });
      // l'original affiche la nouvelle colonne sans chargement visible : ancre après le rendu du tableau
      await entete('Heure de la journée').first().waitFor({ timeout: 20000 });
      await page.getByTestId('cell-data').nth(20).waitFor({ timeout: 20000 });
      anchor(94.05);
      await shot('heure_creee');
      await hoverAt(96.5, null, { xy: { x: 1290, y: 330 }, dur: 1.0 });

      // Page URL → Extraire domaine, sous-domaine… → Hôte
      await hoverAt(103.5, entete('Page URL'), { dur: 1.2 });
      await clickAt(103.9, entete('Page URL'), { dur: 0.2 });
      await shot('menu_url');
      await clickAt(106.8, item('Extraire domaine, sous-domaine…'), { dur: 0.55 });
      await shot('sous_menu_url');
      await clickAt(110.8, bouton(/^Hôte/), { dur: 0.55 });
      await entete('Hôte').first().waitFor({ timeout: 20000 });
      await page.getByText('piespace.example', { exact: true }).first().waitFor({ timeout: 20000 });
      anchor(111.3);
      await shot('hote_cree');
      await hoverAt(112.5, null, { xy: { x: 1330, y: 360 }, dur: 0.8 });

      // « Éditeur » (Show editor)
      await hoverAt(126.75, page.getByRole('button', { name: 'Éditeur' }), { dur: 1.2 });
      await clickAt(128.35, page.getByRole('button', { name: 'Éditeur' }), { dur: 0.2 });
      await page.getByText('Colonne personnalisée', { exact: true }).first().waitFor({ timeout: 15000 });
      await at(128.8); anchor(128.8);
      await shot('editeur');
    },

    // ---------- 128 → 176 s : éditeur, aperçu, regexExtract → « Chemin d'URL » ----------
    chemin: async () => {
      const page = P();
      await hoverAt(131.0, null, { xy: { x: 1250, y: 760 }, dur: 1.0 });   // curseur à l'écart pendant le zoom 4
      const lecture = page.getByTestId('step-expression-0-0').getByTestId('step-preview-button');
      await hoverAt(138.35, lecture, { dur: 1.0 });
      await clickAt(138.55, lecture, { dur: 0.1 });
      await page.getByText('www.piespace.example/invite', { exact: true }).first().waitFor({ timeout: 20000 });
      await at(139.2); anchor(139.2); await shot('apercu');
      // sélection de « /invite » dans la 2e ligne de l'aperçu
      const r = await rectTexte('www.piespace.example/invite', '/invite');
      if (!r) throw new Error('texte /invite introuvable dans l\'aperçu');
      await M.dragAt(140.2, { x: r.x2 + 1, y: r.y }, { x: r.x1 - 1, y: r.y }, 0.6);
      await shot('selection');
      await hoverAt(144.5, null, { xy: { x: r.x2 + 60, y: r.y + 40 }, dur: 1.2 });
      // nouvelle colonne personnalisée
      await hoverAt(148.75, plusColonne(), { dur: 1.4 });
      await clickAt(148.9, plusColonne(), { dur: 0.1 });
      await editeur().waitFor({ timeout: 10000 }); await shot('editeur_vide');
      await taper(153.85, 'reg', 154.25); await shot('reg');
      await accepter(155.1);
      await taper(158.95, '[page', 159.5); await shot('page');
      await choisir(160.2, /Page URL/);
      await argSuivant(160.85);
      await taper(161.3, '"/.*"', 164.65);
      await verifierExpression('regexExtract([Page URL], "/.*")'); await shot('expression');
      await hoverAt(166.0, nom(), { dur: 0.8, ox: 0.15 });
      await clickAt(166.2, nom(), { dur: 0.1, ox: 0.15 });
      await taper(166.65, 'Chemin d\'URL', 169.0);
      await hoverAt(170.25, termine(), { dur: 0.9 });
      await clickAt(170.75, termine(), { dur: 0.1 });
      await page.getByText('/invite', { exact: true }).first().waitFor({ timeout: 20000 }).catch(() => log('pas de /invite ?'));
      await apercu(172.0);
      await at(172.2); anchor(172.2); await shot('chemin_cree');
      await hoverAt(174.5, null, { xy: { x: 900, y: 700 }, dur: 1.0 });
    },

    // ---------- 176 → 253 s : datetimeDiff → « Jours depuis la création », puis / 7 ----------
    jours: async () => {
      const page = P();
      await hoverAt(185.75, plusColonne(), { dur: 1.2 });
      await clickAt(185.95, plusColonne(), { dur: 0.1 });
      await editeur().waitFor({ timeout: 10000 });
      await taper(190.9, 'date', 191.5); await shot('date');
      await choisir(195.9, /datetimeDiff/, 193.7);
      await taper(199.95, '[time', 200.5); await shot('time');
      await choisir(201.9, /^Timestamp/m);
      await argSuivant(203.2);
      await taper(205.5, '[account', 206.3); await shot('account');
      await choisir(207.8, /Account.*Created At/);
      await argSuivant(209.25);
      await taper(209.6, '"day"', 214.8);
      await verifierExpression('datetimeDiff([Timestamp], [Account → Created At], "day")'); await shot('expression');
      await clickAt(215.0, nom(), { dur: 0.5, ox: 0.15 });
      await taper(215.2, 'Jours depuis la création', 218.7);
      await hoverAt(220.25, termine(), { dur: 0.9 });
      await clickAt(220.4, termine(), { dur: 0.1 });
      await page.getByTestId('step-expression-0-0').getByRole('columnheader', { name: 'Jours depuis la création' }).first().waitFor({ timeout: 20000 }).catch(() => log('colonne jours ?'));
      anchor(220.9);
      await apercu(221.2);
      await at(222.0); anchor(222.0); await shot('jours_cree');
      // retour sur la colonne : l'unité « day »
      const puce = page.getByTestId('step-expression-0-0').getByTestId('notebook-cell-item').filter({ hasText: /^Jours depuis la création$/ }).first();
      await hoverAt(227.0, puce, { dur: 1.2 });
      await clickAt(227.4, puce, { dur: 0.1 });
      await editeur().waitFor({ timeout: 10000 });
      const r = await rectTexte('"day"', 'day').catch(() => null);
      if (r) {
        await hoverAt(228.9, null, { xy: { x: (r.x1 + r.x2) / 2, y: r.y }, dur: 0.8 });
        await at(229.1); await page.mouse.dblclick((r.x1 + r.x2) / 2, r.y); anchor(229.1);
      } else log('"day" introuvable');
      await shot('unite');
      await at(235.4); await page.keyboard.press('Escape'); anchor(235.4);
      await hoverAt(236.25, plusColonne(), { dur: 0.8 });
      await clickAt(239.6, plusColonne(), { dur: 0.1 });
      await editeur().waitFor({ timeout: 10000 });
      await taper(242.1, '[jours', 242.9); await shot('jours');
      await clickAt(244.4, option(/Jours depuis la création/), { dur: 0.8 });
      await taper(245.85, ' / 7', 246.5);
      await verifierExpression('[Jours depuis la création] / 7'); await shot('expression2');
      await clickAt(247.4, nom(), { dur: 0.5, ox: 0.15 });
      await taper(248.0, 'Semaines depuis la création', 249.9);
      await hoverAt(250.25, termine(), { dur: 0.3 });
      await clickAt(250.6, termine(), { dur: 0.1 });
      await apercu(251.65);
      await at(252.5); anchor(252.5); await shot('semaines_cree');
    },

    // ---------- 253 → 338 s : case → « Statut du compte », filtre, distribution ----------
    statut: async () => {
      const page = P();
      await hoverAt(271.0, plusColonne(), { dur: 1.5 });
      await clickAt(271.3, plusColonne(), { dur: 0.1 });
      await editeur().waitFor({ timeout: 10000 });
      await taper(274.6, 'cas', 275.25); await shot('cas');
      await accepter(275.6); await shot('case_modele');
      await taper(278.1, '[sem', 279.6); await shot('sem');
      await choisir(280.0, /Semaines depuis la création/);
      await taper(280.4, ' < 2', 281.3);
      await argSuivant(281.7);
      await taper(282.0, '"Nouveau", "Existant"', 287.1);
      await verifierExpression('case([Semaines depuis la création] < 2, "Nouveau", "Existant")'); await shot('expression');
      await hoverAt(287.75, nom(), { dur: 0.5, ox: 0.15 });
      await clickAt(287.85, nom(), { dur: 0.1, ox: 0.15 });
      await taper(288.0, 'Statut du compte', 289.6);
      await hoverAt(289.75, termine(), { dur: 0.15 });
      await clickAt(290.05, termine(), { dur: 0.1 });
      await apercu(290.4);
      await at(291.0); anchor(291.0); await shot('statut_cree');
      await hoverAt(293.0, null, { xy: { x: 1150, y: 640 }, dur: 1.0 });
      await page.mouse.wheel(0, 300); await sleep(400); anchor(293.4);
      await shot('defile');
      // fermer l'aperçu, visualiser
      await page.mouse.wheel(0, -300); await sleep(300);
      const fermer = page.getByTestId('step-expression-0-0').getByLabel('close icon').filter({ visible: true }).last();
      if (await fermer.count()) await clickAt(300.55, fermer, { dur: 1.0 });
      const visu = page.getByRole('button', { name: 'Visualiser' });
      await hoverAt(301.0, visu, { dur: 0.4 });
      await clickAt(301.2, visu, { dur: 0.1 });
      await entete('Statut du compte').waitFor({ timeout: 30000 });
      await at(302.0); anchor(302.0); await shot('visualise');
      // filtre « Nouveau » depuis une cellule
      const cellule = page.getByTestId('cell-data').filter({ hasText: /^Nouveau$/ }).nth(1);
      await hoverAt(304.4, cellule, { dur: 2.2 });
      await clickAt(304.6, cellule, { dur: 0.1 });
      await shot('menu_cellule');
      const egal = bouton(/^= Est Nouveau/);
      await clickAt(305.8, egal, { dur: 0.4 });
      await page.getByText(/Statut du compte (est|is) Nouveau/).first().waitFor({ timeout: 20000 }).catch(() => log('pastille ?'));
      await page.getByTestId('cell-data').nth(20).waitFor({ timeout: 20000 });
      anchor(306.3); await shot('filtre');
      // distribution par « Chemin d'URL »
      await hoverAt(309.75, entete('Chemin d\'URL'), { dur: 1.5 });
      await clickAt(310.0, entete('Chemin d\'URL'), { dur: 0.1 });
      await clickAt(312.3, bouton(/Distribution$/), { dur: 0.4 });
      await page.locator('svg').filter({ hasText: '/invite' }).first().waitFor({ timeout: 30000 }).catch(() => log('graphique ?'));
      await at(312.7); anchor(312.7); await shot('graphique');
      await hoverAt(313.25, null, { xy: { x: 1000, y: 420 }, dur: 0.5 });
      await at(315.5); await moveTo(1500, 960, DEBUG ? 0.05 : 0.6); anchor(316.1);
      await at(331.4); anchor(331.4);
    },
  };
};
