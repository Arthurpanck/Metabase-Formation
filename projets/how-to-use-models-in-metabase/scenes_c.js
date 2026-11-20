/**
 * « How to use models in Metabase » (056) — partie C : 230,0 → 305,83 (métadonnées des modèles), Metabase 0.65.6.2 en français.
 * Instants = vidéo d'origine (relevés à 4 i/s, 10 i/s autour des clics du menu « … »). clickAt/hoverAt(t, …) : le curseur
 * ARRIVE sur la cible à t. Fenêtre de l'original x 206-1713, y 118-962 → CSS = (px − 206, py − 118) × 0,9502.
 *
 * Adaptation 0.65 (voir NOTES.md) : en 0.65 un filtre « Texte ou catégorie » n'accepte que les colonnes de texte (et les
 * booléens de table qui ont une liste de valeurs) ; la colonne personnalisée « Mentionne l'odeur » (0/1 sur la base SQLite)
 * n'y apparaît jamais, même typée « Catégorie ». Démonstration rejouée sur la colonne du modèle « Accounts → Country » :
 * typée « Pays » (emplacement), elle est absente de « Texte ou catégorie » ; décrite comme « Catégorie » dans les
 * métadonnées du modèle, elle y apparaît. Mêmes gestes, mêmes libellés (« Texte ou catégorie », « Catégorie »).
 * Enregistrement : 0.65 enregistre directement dans le tableau de bord (champ « Où souhaitez-vous enregistrer ceci ? »).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const K = require('./commun.js')(M);
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const { P, N, dlg } = K;
  const ids = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const css = (px, py) => ({ x: Math.round((px - 206) * 0.9502), y: Math.round((py - 118) * 0.9502) });
  const api = (m, p, b) => P().evaluate(async ([m, p, b]) => {
    const r = await fetch('/api' + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    const t = await r.text(); try { return JSON.parse(t); } catch (e) { return t; }
  }, [m, p, b]);
  const COL = N.colonne_filtre;              // « Accounts → Country » (colonne du modèle)
  let MID = null;                            // id du NOUVEAU modèle (Nos analyses), trouvé ou créé par modele()

  /** nouveau modèle « Résultats de l'enquête » de Nos analyses (créé par la partie B pendant la prise) ; créé ici s'il manque
   *  (essais seuls), avec les métadonnées d'un enregistrement par l'interface (résultats réels : booléens en 0/1 sur SQLite) ;
   *  métadonnées de la colonne COL remises à l'état d'origine (type Pays, sans description) si un essai les a changées */
  async function modele() {
    if (MID) return MID;
    const I = ids();
    const cartes = await api('GET', '/card?f=all');
    let m = cartes.filter(c => c.type === 'model' && c.collection_id === null && c.name === N.modele && !c.archived).sort((a, b) => b.id - a.id)[0];
    if (!m) {
      const r = await api('POST', '/dataset', I.requete_modele);
      m = await api('POST', '/card', { name: N.modele, type: 'model', collection_id: null, display: 'table', dataset_query: I.requete_modele,
        visualization_settings: {}, result_metadata: r.data.results_metadata.columns });
      log('modèle créé (essai seul) :', m.id);
    }
    const c = await api('GET', `/card/${m.id}`);
    const champ = await api('GET', `/field/${I.champs['ACCOUNTS.COUNTRY']}`);
    let change = false;
    const rm = (c.result_metadata || []).map(x => {
      if (x.display_name === COL && (x.semantic_type !== champ.semantic_type || x.description)) {
        change = true; return { ...x, semantic_type: champ.semantic_type, description: null };
      }
      return x;
    });
    if (change) { await api('PUT', `/card/${m.id}`, { result_metadata: rm }); log('métadonnées de', COL, 'remises à', champ.semantic_type); }
    MID = m.id;
    return MID;
  }
  /** tableau de bord vide (Nos analyses) : questions enregistrées dedans par un essai précédent retirées */
  async function viderTableau() {
    const tv = ids().tableau_vide;
    const d = await api('GET', `/dashboard/${tv}`);
    if ((d.dashcards || []).length || (d.parameters || []).length) {
      await api('PUT', `/dashboard/${tv}`, { dashcards: [], parameters: [] });
      log('tableau de bord vidé');
    }
    for (const c of await api('GET', '/card?f=all')) if (c.dashboard_id === tv && !c.archived) await api('DELETE', `/card/${c.id}`);
  }
  /** la question ad hoc de la fin de la partie B : Nombre par <valeur_elevee> et <odeur> sur le nouveau modèle */
  const urlQuestion = (mid) => K.adhoc({ database: 1, type: 'query', query: { 'source-table': `card__${mid}`, aggregation: [['count']],
    breakout: [['field', N.valeur_elevee, { 'base-type': 'type/Text' }], ['field', N.odeur, { 'base-type': 'type/Integer' }]] } });
  /** une page qui a des modifications non enregistrées (tableau de bord en édition) peut demander « Quitter le site ? » */
  const accepterDialogues = () => { if (!P().__dlgOk) { P().__dlgOk = true; P().on('dialog', d => d.accept().catch(() => {})); } };
  const sauvegarder = () => P().getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
  const champEmplacement = () => dlg().getByRole('button', { name: 'Où souhaitez-vous enregistrer ceci ?' });
  const iconeFiltre = () => P().getByRole('img', { name: 'filter icon' }).filter({ visible: true }).first();
  const texteCat = () => P().getByText('Texte ou catégorie', { exact: true }).filter({ visible: true }).first();
  const selecteurColonne = () => P().getByTestId('dashcard').getByText(/^Sélectionner(…|\.\.\.)$/).filter({ visible: true }).first();
  const rechercheColonne = () => P().getByPlaceholder('Rechercher...').filter({ visible: true }).last();
  /** frappe régulière de « texte » entre t0 et t1 (vrais événements clavier), champ déjà actif */
  async function taper(t0, t1, texte) {
    await at(t0); anchor(t0);
    const n = [...texte].length, st = Date.now(); let i = 0;
    for (const ch of texte) {
      await P().keyboard.type(ch); i++;
      if (!M.DEBUG) { const w = st + (i / n) * (t1 - t0) * 1000 - Date.now(); if (w > 0) await sleep(w); }
    }
    anchor(t1);
  }
  /** liste des colonnes du filtre ouverte : attendre ses options (premier élément = première colonne texte du modèle) */
  const listeOuverte = () => P().getByRole('option', { name: N.valeur_elevee, exact: true }).first().waitFor({ timeout: 15000 });
  /** clic minuté sur « Sélectionner… » de la carte, puis attente de la liste (second clic si le 1er est absorbé) */
  async function ouvrirColonnes(t) {
    await clickAt(t, selecteurColonne(), { dur: 0.1 });
    if (!(await listeOuverte().then(() => true).catch(() => false))) { log('liste non ouverte : second clic'); await selecteurColonne().click(); await listeOuverte(); }
    await rechercheColonne().waitFor({ timeout: 5000 });
  }
  const optionsColonnes = async () => (await P().getByRole('option').allInnerTexts()).map(s => s.trim());

  return {
    // ---------------------------------------------------------------- 230,0 → 242,08 : une table (Accounts) : filtres et graphiques proposés
    async c_table() {
      const page = P();
      await K.corrigerTraduction();   // sans effet si déjà installée
      accepterDialogues();
      const accounts = page.getByText('Accounts', { exact: true }).filter({ visible: true }).first();
      const carteAccounts = () => { const c = page.locator('[data-testid=browse-card]').filter({ has: accounts }).first(); return c; };
      await K.coupe(230.0, '/browse/databases/1', async () => {
        await modele(); await viderTableau();
        await accounts.waitFor({ timeout: 30000 });
        // barre latérale fermée comme l'original (0.65 l'ouvre sur les pages « Parcourir »)
        if (await page.getByRole('link', { name: /Bases de données/ }).filter({ visible: true }).count()
            || await page.getByText('Nos analyses', { exact: true }).filter({ visible: true }).count()) {
          await page.mouse.click(1000, 700); await page.keyboard.press('[');
          await page.getByText('Nos analyses', { exact: true }).filter({ visible: true }).first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('barre latérale encore ouverte'));
        }
        await sleep(600);
        const b = await M.box(carteAccounts(), 0.85, 0.7);
        await moveTo(b.x - 8, b.y + 6, 0.05);   // l'original commence la coupe le curseur sur « Accounts »
        await sleep(300);
      });
      await shot('bases');
      await hoverAt(230.5, carteAccounts(), { dur: 0.4, ox: 0.8, oy: 0.7 });   // hors du titre : pas d'infobulle « Accounts » (QA)
      await at(231.05); anchor(231.05); await K.cliquerLien(accounts);
      const plan = page.getByTestId('header-cell').getByText('Plan', { exact: true }).first();
      await plan.waitFor({ timeout: 30000 });
      await page.getByText(/^Affichage des/).first().waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(200); anchor(231.5); await shot('accounts');
      // 231,5-232,25 : curseur dans les lignes (4e ligne, First Name / Last Name), puis l'en-tête « Plan »
      await hoverAt(232.0, page.getByTestId('cell-data').filter({ hasText: /^Pfannerstill$/ }).first(), { dur: 0.45, ox: 0.2 });
      await hoverAt(232.75, plan, { dur: 0.6 });
      await clickAt(233.3, plan, { dur: 0.1 });
      const filtrer = page.getByText('Filtrer par cette colonne', { exact: true }).filter({ visible: true }).first();
      await filtrer.waitFor(); anchor(233.45); await shot('menu_plan');
      await clickAt(234.55, filtrer, { dur: 0.6, ox: 0.3 });
      const rech = page.getByPlaceholder('Recherche dans la liste').filter({ visible: true }).first();
      await rech.waitFor(); await page.getByRole('checkbox', { name: 'Premium' }).first().waitFor({ timeout: 10000 }).catch(() => {});
      anchor(234.75); await shot('filtre_plan');
      // 235-236,5 : le curseur parcourt la fenêtre (rien n'est coché)
      await hoverAt(235.4, page.getByRole('button', { name: 'Opérateur de filtre' }).filter({ visible: true }).first(), { dur: 0.5 });
      await hoverAt(236.1, rech, { dur: 0.5, ox: 0.25 });
      // 236,9 → 237,0 : « Résumer » (en-tête) ; le 1er clic peut seulement refermer la fenêtre du filtre
      const resumer = page.getByRole('button', { name: /Résumer$/ }).filter({ visible: true }).first();
      await hoverAt(236.85, resumer, { dur: 0.7 });
      await clickAt(237.0, resumer, { dur: 0.1 });
      const titreResumer = page.getByText('Résumer par', { exact: true }).filter({ visible: true }).first();
      if (!(await titreResumer.waitFor({ timeout: 1500 }).then(() => true).catch(() => false))) { log('Résumer : second clic'); await resumer.click(); await titreResumer.waitFor(); }
      const cree = page.getByRole('listitem', { name: 'Created At', exact: true }).filter({ visible: true }).first();
      await cree.waitFor(); anchor(237.3); await shot('resumer');
      await hoverAt(238.2, page.getByRole('listitem', { name: 'Seats', exact: true }).filter({ visible: true }).first(), { dur: 0.7, ox: 0.25 });
      await hoverAt(238.75, cree, { dur: 0.45, ox: 0.25 });
      await clickAt(239.05, cree, { dur: 0.1, ox: 0.25 });
      await page.waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 5, null, { timeout: 20000 }).catch(() => log('courbe non détectée'));
      await sleep(150); anchor(239.3); await shot('courbe');
      // 239,5-241,75 : survol des autres colonnes de date
      const fin = page.getByRole('listitem', { name: 'Trial Ends At', exact: true }).filter({ visible: true }).first();
      await hoverAt(239.75, fin, { dur: 0.4, ox: 0.25 });
      await hoverAt(240.8, fin, { dur: 0.5, ox: 0.32 });
      await hoverAt(241.7, fin, { dur: 0.6, ox: 0.22 });
      await shot('survol_dates');
    },

    // ---------------------------------------------------------------- 242,08 → 250,25 : la colonne personnalisée du modèle (éditeur de requête)
    async c_expression() {
      const page = P();
      const mid = await modele();
      const pastille = page.getByText(N.valeur_elevee, { exact: true }).filter({ visible: true }).first();
      await K.coupe(242.08, `/model/${mid}/query`, async () => {
        await page.getByText('Colonne personnalisée', { exact: true }).first().waitFor({ timeout: 30000 });
        await pastille.waitFor();
        // défilé jusqu'aux colonnes personnalisées (l'original : 2e jointure en haut, colonnes personnalisées au tiers)
        await pastille.evaluate(e => { let s = e.parentElement; while (s && !(s.scrollHeight > s.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
          if (s) { s.style.scrollBehavior = 'auto'; s.scrollTop += e.getBoundingClientRect().top - s.getBoundingClientRect().top - 250; } });
        await sleep(500);
        const b = await M.box(pastille, 0.35);
        await moveTo(b.x, b.y + 4, 0.05);
        await sleep(300);
      });
      await shot('editeur_modele');
      await hoverAt(242.5, pastille, { dur: 0.35, ox: 0.4 });
      await clickAt(242.9, pastille, { dur: 0.1, ox: 0.38 });
      await page.waitForFunction(() => /case\(/.test(document.querySelector('.cm-content')?.innerText || ''), null, { timeout: 15000 });
      await sleep(100); anchor(243.1); await shot('expression');
      // 243-250 : l'éditeur d'expression reste ouvert, le curseur sur la pastille (micro-mouvements)
      await hoverAt(246.0, pastille, { dur: 0.4, ox: 0.4 });
      await hoverAt(249.0, pastille, { dur: 0.4, ox: 0.37 });
    },

    // ---------------------------------------------------------------- 250,25 → 261,3 : enregistrer la question dans le tableau de bord vide
    async c_enregistrer() {
      const page = P();
      const mid = await modele();
      await K.coupe(250.25, urlQuestion(mid), async () => {
        await sauvegarder().waitFor({ timeout: 30000 });
        await page.getByText(/^Affichage de \d+ lignes?$/).first().waitFor({ timeout: 30000 });
        await sleep(400);
        await moveTo(...Object.values(css(320, 720)), 0.05);
      });
      await shot('question');
      // 253,25 : le curseur réapparaît au milieu à gauche, puis monte vers « Sauvegarder » (254,5)
      await hoverAt(253.4, null, { xy: css(326, 727), dur: 0.3 });
      await hoverAt(254.5, sauvegarder(), { dur: 1.0 });
      await clickAt(254.7, sauvegarder(), { dur: 0.1 });
      await champEmplacement().waitFor(); anchor(254.95); await shot('modale');
      // 0.65 : l'emplacement se choisit dans la fenêtre (l'original : « Save » → « Yes please! » → choix du tableau de bord → « Select »)
      await sleep(300);
      await hoverAt(255.3, champEmplacement(), { dur: 0.45, ox: 0.3 });
      await clickAt(255.45, champEmplacement(), { dur: 0.1, ox: 0.3 });
      const item = () => dlg().getByText(N.tableau_vide, { exact: true }).first();
      if (!(await item().waitFor({ timeout: 3000 }).then(() => true).catch(() => false))) {
        if (!(await dlg().getByText('Nos analyses', { exact: true }).count())) { log('sélecteur non ouvert : second clic'); await champEmplacement().click(); }
        await dlg().getByText('Nos analyses', { exact: true }).first().click(); await item().waitFor();
      }
      anchor(255.65); await shot('selecteur');
      await hoverAt(256.0, item(), { dur: 0.35, ox: 0.3 });
      await clickAt(256.15, item(), { dur: 0.1, ox: 0.3 });
      const choisir = dlg().getByRole('button', { name: /Sélectionner ce tableau de bord/ });
      await clickAt(256.75, choisir, { dur: 0.5 });
      const ok = dlg().getByRole('button', { name: 'Sauvegarder', exact: true });
      await champEmplacement().filter({ hasText: N.tableau_vide }).waitFor({ timeout: 10000 });
      anchor(256.9); await shot('modale_tableau');
      await hoverAt(257.25, ok, { dur: 0.3 });
      await clickAt(257.4, ok, { dur: 0.1 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ timeout: 30000 });
      await page.getByTestId('dashcard').first().getByText(N.odeur, { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(200); anchor(258.1); await shot('tableau_edition');
      // 258-261 : le curseur reste en bas à droite puis monte vers l'entonnoir « Ajouter un filtre »
      await hoverAt(259.6, null, { xy: css(1320, 860), dur: 1.4 });
      await hoverAt(260.8, iconeFiltre(), { dur: 1.0 });
    },

    // ---------------------------------------------------------------- 261,3 → 281,75 : filtre « Texte ou catégorie » : la colonne n'est pas proposée
    async c_filtre_absent() {
      const page = P();
      await clickAt(261.3, iconeFiltre(), { dur: 0.1 });
      await texteCat().waitFor(); anchor(261.5); await shot('menu_filtre');
      await hoverAt(262.5, page.getByText('Sélecteur de date', { exact: true }).filter({ visible: true }).first(), { dur: 0.45, ox: 0.3 });
      await hoverAt(262.8, texteCat(), { dur: 0.3, ox: 0.4 });
      await hoverAt(266.0, texteCat(), { dur: 0.4, ox: 0.43 });
      await hoverAt(269.7, texteCat(), { dur: 0.4, ox: 0.4 });
      await clickAt(269.9, texteCat(), { dur: 0.1, ox: 0.4 });
      await selecteurColonne().waitFor({ timeout: 15000 }); anchor(270.05); await shot('parametres_filtre');
      await hoverAt(271.3, selecteurColonne(), { dur: 1.0 });
      await ouvrirColonnes(271.5);
      anchor(271.7); await shot('colonnes_avant');
      const avant = await optionsColonnes();
      log('colonnes proposées (avant) :', avant.length, avant.includes(COL) ? `${COL} PRÉSENTE (inattendu)` : `${COL} absente`);
      // 272,6-274,5 : recherche de la colonne : aucun résultat
      await rechercheColonne().focus();
      await taper(272.6, 274.4, N.recherche_filtre);
      await page.waitForFunction(() => !document.querySelector('[role=option]'), null, { timeout: 5000 }).catch(() => log('options encore visibles après la recherche'));
      anchor(274.5); await shot('recherche_vide');
      await hoverAt(276.5, selecteurColonne(), { dur: 0.6, ox: 0.6 });
      await hoverAt(280.3, selecteurColonne(), { dur: 0.5, ox: 0.4 });
      await hoverAt(281.5, null, { xy: css(1640, 880), dur: 1.1 });
    },

    // ---------------------------------------------------------------- 281,75 → 295,75 : métadonnées du modèle : la colonne devient « Catégorie »
    async c_metadonnees() {
      const page = P();
      const mid = await modele();
      const plus = page.getByLabel(/Déplacer, mettre à la corbeille/).filter({ visible: true }).first();
      await K.coupe(281.75, `/model/${mid}`, async () => {
        await page.getByText(/^Affichage de/).first().waitFor({ timeout: 30000 });
        await plus.waitFor();
        await sleep(400);
        await moveTo(...Object.values(css(1500, 600)), 0.05);
      });
      await shot('page_modele');
      await hoverAt(283.75, plus, { dur: 1.2 });
      await clickAt(284.75, plus, { dur: 0.1 });
      const meta = page.getByRole('menuitem', { name: /Modifier les métadonnées/ }).first();
      await meta.waitFor(); anchor(284.95); await shot('menu_modele');
      await hoverAt(285.9, page.getByRole('menuitem', { name: /Modifier la définition de la requête/ }).first(), { dur: 0.6, ox: 0.3 });
      await hoverAt(286.15, meta, { dur: 0.2, ox: 0.3 });
      await clickAt(286.55, meta, { dur: 0.1, ox: 0.3 });
      const desc = page.getByLabel('Description').filter({ visible: true }).first();
      await desc.waitFor({ timeout: 30000 });
      await page.getByRole('button', { name: 'Enregistrer les modifications' }).waitFor();
      await sleep(200); anchor(286.75); await shot('editeur_metadonnees');
      // 287-288,4 : la colonne est la dernière du modèle : défilement horizontal du tableau jusqu'à elle
      await hoverAt(287.3, null, { xy: { x: 520, y: 330 }, dur: 0.5 });
      const conteneur = page.getByTestId('table-scroll-container').first();
      await page.evaluate(() => { const s = document.querySelector('[data-testid="table-scroll-container"]'); if (s) s.style.scrollBehavior = 'auto'; });
      const en = page.getByText(COL, { exact: true });
      const n = 14;
      for (let i = 0; i < n; i++) {
        await at(287.35 + i * 0.075);
        await conteneur.evaluate((s, f) => { s.scrollLeft = f * (s.scrollWidth - s.clientWidth); }, (i + 1) / n);
        anchor(287.35 + (i + 1) * 0.075);
      }
      await en.first().waitFor({ timeout: 5000 });
      await sleep(150);
      await hoverAt(288.75, en.first(), { dur: 0.5, ox: 0.4 });
      await clickAt(289.3, en.first(), { dur: 0.1, ox: 0.4 });
      await page.waitForFunction((c) => [...document.querySelectorAll('input')].some(i => i.value === c), COL, { timeout: 10000 });
      anchor(289.75); await shot('colonne');
      // 290,9 : champ Description ; 291,0 : texte collé d'un coup
      await clickAt(290.9, desc, { dur: 0.45, ox: 0.25 });
      await at(291.05); await page.keyboard.insertText(N.description_colonne_filtre); anchor(291.1);
      await shot('description');
      const type = page.getByLabel('Type de colonne').filter({ visible: true }).first();
      await hoverAt(292.0, type, { dur: 0.7, ox: 0.4 });
      await clickAt(292.2, type, { dur: 0.1, ox: 0.4 });
      const cat = page.getByRole('option', { name: /Catégorie$/ }).first();
      await cat.waitFor(); anchor(292.35); await shot('types');
      await hoverAt(292.9, page.getByRole('option', { name: /Pays$/ }).first(), { dur: 0.45, ox: 0.3 });
      await hoverAt(293.4, cat, { dur: 0.45, ox: 0.3 });
      await clickAt(293.6, cat, { dur: 0.1, ox: 0.3 });
      await page.waitForFunction(() => [...document.querySelectorAll('input')].some(i => i.value === 'Catégorie'), null, { timeout: 10000 }).catch(() => log('type non affiché'));
      anchor(293.75); await shot('categorie');
      const enreg = page.getByRole('button', { name: 'Enregistrer les modifications' });
      await hoverAt(294.75, enreg, { dur: 0.9 });
      await clickAt(295.0, enreg, { dur: 0.1 });
      // enregistrement fini avant la coupe vers le tableau de bord
      await page.waitForURL((u) => !/\/columns$/.test(u.pathname), { timeout: 30000 }).catch(() => log('URL inchangée après enregistrement'));
      await sleep(300);
      const c = await api('GET', `/card/${mid}`);
      const col = (c.result_metadata || []).find(x => x.display_name === COL);
      log('métadonnées enregistrées :', col && col.semantic_type, col && col.description);
      anchor(295.5);
    },

    // ---------------------------------------------------------------- 295,75 → 305,83 : retour au tableau de bord : la colonne est proposée
    async c_filtre_present() {
      const page = P();
      const tv = ids().tableau_vide;
      const crayon = page.getByLabel(/Modifier le tableau de bord/).filter({ visible: true }).first();
      await K.coupe(295.75, `/dashboard/${tv}`, async () => {
        await crayon.waitFor({ timeout: 30000 });
        await page.getByTestId('dashcard').first().getByText(N.odeur, { exact: true }).first().waitFor({ timeout: 20000 });
        await sleep(400);
      });
      await shot('tableau');
      // 296,5 : survol des icônes de l'en-tête, 296,75 : crayon « Modifier le tableau de bord », clic 297,1
      await hoverAt(296.5, page.getByRole('button', { name: 'Abonnements' }).filter({ visible: true }).first(), { dur: 0.7 });
      await hoverAt(296.8, crayon, { dur: 0.25 });
      await clickAt(297.1, crayon, { dur: 0.1 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ timeout: 20000 });
      await iconeFiltre().waitFor(); anchor(297.3); await shot('edition');
      await hoverAt(298.0, iconeFiltre(), { dur: 0.69 });   // départ tout de suite : pas d'infobulle sur l'icône qui apparaît sous le crayon
      await clickAt(298.35, iconeFiltre(), { dur: 0.1 });
      await texteCat().waitFor(); anchor(298.5); await shot('menu_filtre2');
      await hoverAt(298.8, texteCat(), { dur: 0.3, ox: 0.4 });
      await clickAt(299.05, texteCat(), { dur: 0.1, ox: 0.4 });
      await selecteurColonne().waitFor({ timeout: 15000 }); anchor(299.25);
      await hoverAt(300.25, selecteurColonne(), { dur: 0.9 });
      await ouvrirColonnes(300.4);
      anchor(300.55); await shot('colonnes_apres');
      const apres = await optionsColonnes();
      log('colonnes proposées (après) :', apres.length, apres.includes(COL) ? `${COL} présente` : `${COL} ABSENTE (inattendu)`);
      // même recherche qu'avant, tapée vite : la colonne est trouvée
      await rechercheColonne().focus();
      await taper(300.6, 301.05, N.recherche_filtre);
      const opt = page.getByRole('option', { name: COL, exact: true }).first();
      await opt.waitFor({ timeout: 10000 }); anchor(301.1); await shot('recherche_trouvee');
      await hoverAt(301.25, opt, { dur: 0.2, ox: 0.35 });
      await hoverAt(302.0, opt, { dur: 0.4, ox: 0.4 });
      await clickAt(302.3, opt, { dur: 0.1, ox: 0.4 });
      await page.getByTestId('dashcard').first().getByText(/Country/).filter({ visible: true }).first().waitFor({ timeout: 10000 }).catch(() => log('pastille non détectée'));
      anchor(302.5); await shot('connecte');
      // 302,5-305,8 : le curseur redescend vers le bas de la fenêtre
      await hoverAt(303.0, null, { xy: css(510, 790), dur: 0.5 });
      await hoverAt(304.5, null, { xy: css(560, 930), dur: 1.2 });
      await hoverAt(305.5, null, { xy: css(420, 1000), dur: 0.9 });
      await at(305.8); anchor(305.8);
    },
  };
};
