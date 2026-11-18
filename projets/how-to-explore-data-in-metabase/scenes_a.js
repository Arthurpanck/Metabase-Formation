/**
 * « How to explore data in Metabase » — PARTIE A : 0 → 142,6 s de l'original (phrases 0 à 19 du storyboard).
 * Palette de commandes (Ctrl+K), recherche « sample database », page de résultats et ses filtres, base Sample Database,
 * Bases de données, Modèles.
 * Chaque t = instant de l'action dans la vidéo d'origine (relevé à 4 images/s : storyboard.actions + NOTES_A.md).
 * clickAt(t, …) / hoverAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * Mise en place invisible (avant anchor(0)) : éléments récents de la palette créés en VISITANT les pages, anciens comptes
 * de prise désactivés (liste « Créateur »), retour à l'accueil.
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log, moveTo } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  // la liste « Créateur » (70,85-77,3) montre TOUS les comptes actifs : on désactive les anciens comptes de prise
  // (metabotNNN@example.com, autres que le compte courant) pour n'y voir qu'« Abed K. » (+ l'administrateur), comme l'original
  const DESACTIVER_ANCIENS_COMPTES = true;

  /** ids.json relu à chaque utilisation (projet, puis repli sur le dossier de travail de la partie A) */
  const lireIds = () => {
    for (const f of [path.join(__dirname, 'ids.json'),
      path.join(__dirname, '../../travail/how-to-explore-data-in-metabase/scen_A/ids.json')]) {
      try { return JSON.parse(fs.readFileSync(f)); } catch (e) { /* suivant */ }
    }
    return {};
  };
  // du plus ancien au plus récent : la palette les liste dans l'ordre inverse (Objectif… en premier, Feedback en dernier)
  const RECENTS_DEFAUT = [['table', 5], ['table', 8], ['card', 37], ['dataset', 32], ['card', 17]];
  const urlAdhoc = (table) => '/question#' + Buffer.from(JSON.stringify({
    dataset_query: { database: 1, type: 'query', query: { 'source-table': table } }, display: 'table', visualization_settings: {},
  })).toString('base64');
  const urlRecent = ([type, id]) => (type === 'table' ? urlAdhoc(id) : type === 'dataset' ? `/model/${id}` : `/question/${id}`);

  /** frappe répartie entre t0 et t1 (insertText : pas d'Escape, la palette reste ouverte) */
  const frappe = async (t0, t1, texte) => {
    const page = P();
    await at(t0); anchor(t0);
    const n = texte.length;
    const pas = ((t1 - t0) * 1000) / (n - 1), debut = Date.now();
    for (let i = 0; i < n; i++) {
      if (!M.DEBUG) { const w = debut + i * pas - Date.now(); if (w > 0) await sleep(w); }
      await page.keyboard.insertText(texte[i]);
    }
    anchor(t1);
  };
  /** molette : dy px répartis entre t0 et t1, sous le curseur */
  const molette = async (t0, t1, dy, pas = 10) => {
    const page = P();
    await at(t0); anchor(t0);
    for (let i = 0; i < pas; i++) {
      await page.mouse.wheel(0, dy / pas);
      if (!M.DEBUG) await sleep(((t1 - t0) * 1000) / pas);
    }
    await sleep(120); anchor(t1);
  };

  /** mise en place invisible (une fois) */
  const preparer = async () => {
    const page = P();
    page.on('dialog', (d) => d.accept().catch(() => {}));
    if (DESACTIVER_ANCIENS_COMPTES) {
      try {
        const moi = await (await page.request.get(`${BASE}/api/user/current`)).json();
        const r = await (await page.request.get(`${BASE}/api/user?limit=500`)).json();
        for (const u of (r.data || r)) {
          if (u.id !== moi.id && /^metabot\d+@example\.com$/.test(u.email || '')) {
            await page.request.delete(`${BASE}/api/user/${u.id}`);
            log('compte de prise désactivé :', u.email);
          }
        }
      } catch (e) { log('désactivation des anciens comptes impossible :', e.message); }
    }
    // « éléments récents » = consultations réelles (l'API ne permet pas de les créer) : on visite, du plus ancien au plus récent
    const recents = lireIds().recents || RECENTS_DEFAUT;
    for (const r of recents) {
      await page.goto(BASE + urlRecent(r));
      await page.getByTestId('query-visualization-root').first().waitFor({ timeout: 30000 }).catch(() => log('visite sans rendu :', r));
      await page.waitForLoadState('networkidle').catch(() => {});
      await sleep(800);
    }
    // les récents sont servis par un cache (~20 s) : on attend que l'API renvoie les 5 visites, dans l'ordre, avant l'accueil
    const attendus = [...recents].reverse().map(([m, i]) => `${m}:${i}`).join(' ');
    const t0 = Date.now(); let vus = '';
    while (Date.now() - t0 < 60000) {
      try {
        const v = await (await page.request.get(`${BASE}/api/activity/recents?context=views`)).json();
        vus = (v.recents || []).slice(0, recents.length).map((x) => `${x.model}:${x.id}`).join(' ');
        if (vus === attendus) break;
      } catch (e) { /* nouvel essai */ }
      await sleep(1000);
    }
    log(vus === attendus ? `récents prêts (${((Date.now() - t0) / 1000).toFixed(1)} s) : ${vus}` : `ATTENTION récents : ${vus} (attendu ${attendus})`);
    await page.goto(BASE + '/');
    await page.getByRole('heading', { name: /Abed/ }).or(page.getByText(/Abed/).first()).first().waitFor({ timeout: 20000 }).catch(() => {});
    await page.waitForLoadState('networkidle').catch(() => {});
    await sleep(1200);
  };

  const main = () => P().getByRole('main');
  const filtre = (nom) => main().getByRole('group').filter({ hasText: nom }).first();
  const barre = (nom) => P().getByRole('listitem', { name: nom }).getByRole('link').first();
  const tableModeles = () => P().getByRole('table', { name: 'Table des modèles' });
  const ligneModele = (nom) => tableModeles().getByRole('row').filter({ has: P().getByRole('link', { name: nom, exact: true }) }).first();

  return {
    // 0 → 57,4 : accueil, palette de commandes, recherche « sample database », « Voir et filtrer les N résultats » (phrases 0-7)
    async a_palette() {
      const page = P();
      await preparer();
      // l'original n'a pas de curseur visible avant 24,75 ; il apparaît à droite de la palette : on l'y gare (zone neutre)
      await moveTo(1188, 402, 0.05);
      M.recaler(0);   // la mise en place (visites, attente du cache des récents) a duré 20-35 s : le tempo repart d'ici
      anchor(0);
      await shot('accueil');

      // 14,9 : Ctrl+K (Cmd+K dans l'original)
      // la palette 0.65 s'ouvre sans fondu et affiche ≈ 1 image « Aucun élément récent » avant la liste : anchors 14,84 (touche)
      // et 14,9 (liste affichée) -> l'ouverture tient en 0,06 s de la vidéo finale, l'état vide n'y apparaît pas (ou 1 image)
      await at(14.84); anchor(14.84);
      await page.keyboard.press('Control+k');
      const opt = (nom) => page.getByRole('option', { name: nom, exact: true });
      await opt('Feedback').waitFor({ timeout: 15000 });
      anchor(14.9);
      await shot('palette');

      // 25,5 / 26,5 / 28,0 : l'original survole les « Actions » (New question / New SQL query / New dashboard).
      // 0.65 : la palette vide n'affiche que « Récents » (les actions n'apparaissent qu'en tapant) -> survol des 3 derniers récents,
      // même trajectoire (entrée par la droite, descente d'une ligne à chaque fois, côté droit des lignes)
      await hoverAt(25.5, opt('Tendance Aerodynamic Copper Knife'), { ox: 0.72, dur: 0.75 });
      await hoverAt(26.5, opt('Invoices'), { ox: 0.72, dur: 0.4 });
      await hoverAt(28.0, opt('Feedback'), { ox: 0.72, dur: 0.5 });
      await hoverAt(29.75, null, { xy: { x: 1188, y: 398 }, dur: 0.55 }); // sort par la droite (la ligne reste en surbrillance)

      // 35,4 → 37,2 : saisie « sample database » (8 car./s)
      const reponse = page.waitForResponse((r) => /\/api\/search\?.*q=sample(\+|%20)database(&|$)/.test(r.url()), { timeout: 30000 }).catch(() => null);
      await frappe(35.4, 37.2, 'sample database');
      await at(37.6);
      await reponse;
      const voir = page.getByRole('link', { name: /^Voir et filtrer les \d+ résultats/ });
      await voir.waitFor({ timeout: 15000 });
      await opt('Sample Database').waitFor({ timeout: 15000 });
      await sleep(300); anchor(37.6);
      await shot('resultats_palette');

      // 45,8 / 47,0 : l'original survole ORDERS puis PEOPLE (9 résultats). 0.65 : « sample database » ne renvoie que la base
      // (recherche en ET) -> survol du résultat « Sample Database » (côté droit, puis sa description), surbrillance jusqu'à 53,9
      await hoverAt(45.8, opt('Sample Database'), { ox: 0.8, oy: 0.55, dur: 0.8 });
      await hoverAt(47.0, opt('Sample Database'), { ox: 0.42, oy: 0.72, dur: 0.6 });
      // 54,4 survol puis 56,85 clic « Voir et filtrer les 1 résultats »
      await hoverAt(54.4, voir, { ox: 0.45, dur: 0.5 });
      await clickAt(56.85, voir, { ox: 0.5, dur: 0.2 });
      await main().getByRole('heading', { name: 'Sample Database' }).waitFor({ timeout: 20000 });
      await filtre('Type de contenu').waitFor({ timeout: 15000 });
      await sleep(300); anchor(57.4);
      await shot('page_resultats');
    },

    // 57,4 → 85,0 : page « Résultats pour "sample database" » : filtres Type de contenu, Créateur, dates ; clic sur Sample Database
    //               (zoom ×1,662 sur la colonne de filtres 59,4-84,6 ; phrases 8-10)
    async a_resultats() {
      const page = P();
      await hoverAt(61.1, filtre('Type de contenu'), { ox: 0.62, dur: 0.8 });
      await clickAt(63.3, filtre('Type de contenu'), { ox: 0.6, dur: 0.3 });
      const pop = page.getByRole('dialog').filter({ has: page.getByRole('checkbox', { name: 'Tableau de bord' }) });
      await pop.waitFor({ timeout: 10000 }); await sleep(200);
      await shot('type_de_contenu');
      const item = (nom) => pop.getByText(nom, { exact: true }).first();
      await hoverAt(64.5, item('Tableau de bord'), { ox: 1.55, oy: 0.6, dur: 0.6 });   // dans la liste, à droite (comme l'original)
      await hoverAt(67.4, item('Question'), { ox: 0.45, oy: 0.2, dur: 0.6 });
      await hoverAt(68.0, item('Question'), { ox: 2.0, oy: 0.2, dur: 0.4 });
      await hoverAt(68.5, filtre('Type de contenu'), { ox: 0.62, dur: 0.4 });
      await clickAt(69.35, filtre('Type de contenu'), { ox: 0.6, dur: 0.25 });         // referme sans rien cocher
      await pop.waitFor({ state: 'hidden', timeout: 10000 });

      await hoverAt(70.2, filtre('Créateur'), { ox: 0.62, dur: 0.6 });
      await clickAt(70.85, filtre('Créateur'), { ox: 0.6, dur: 0.2 });
      const pop2 = page.getByRole('dialog').filter({ has: page.getByPlaceholder(/Rechercher quelqu/) });
      await pop2.waitFor({ timeout: 10000 }); await sleep(200);
      await shot('createur');
      await clickAt(77.3, filtre('Créateur'), { ox: 0.6, dur: 0.15 });                 // referme sans rien choisir
      await pop2.waitFor({ state: 'hidden', timeout: 10000 });

      await hoverAt(79.3, filtre('Date de création'), { ox: 0.75, dur: 1.0 });
      await hoverAt(81.0, filtre('Date de dernière modif'), { ox: 0.75, dur: 0.6 });
      await hoverAt(82.0, filtre('Date de dernière modif'), { ox: 0.15, dur: 0.9 });  // glisse vers la gauche, comme l'original
      await shot('dates');
      // 84,55 : clic sur le premier (seul) résultat « Sample Database » (zoom de sortie 84,2-84,6)
      await clickAt(84.55, main().getByRole('heading', { name: 'Sample Database' }), { ox: 0.45, dur: 1.2 });
      await main().getByRole('link', { name: 'Accounts', exact: true }).waitFor({ timeout: 20000 });
      await sleep(300); anchor(85.0);
      await shot('sample_database');
    },

    // 85,0 → 114,25 : Bases de données > Sample Database ; fil d'Ariane ; barre latérale « Bases de données » puis « Modèles »
    //                 (zoom ×2 sur la barre latérale 100,8-106,4 ; phrases 11-16)
    async a_bases() {
      const page = P();
      // 85,2-91,5 : curseur inactif ; 92,0 survol du fil d'Ariane « BASES DE DONNÉES » (jusqu'à 95,0)
      await hoverAt(92.0, main().getByRole('link', { name: 'Bases de données', exact: true }), { ox: 0.5, dur: 0.9 });
      const bases = barre('Parcourir les bases de données');
      await hoverAt(95.9, bases, { ox: 0.3, dur: 0.9 });
      await clickAt(100.85, bases, { ox: 0.32, dur: 0.15 });
      await main().getByRole('heading', { name: 'Ajouter une base de données' }).waitFor({ timeout: 20000 });
      await sleep(250); anchor(101.2);
      await shot('bases_de_donnees');
      // 106,1-110,7 : curseur immobile sur « Bases de données »
      const modeles = barre('Parcourir les modèles');
      await hoverAt(112.9, modeles, { ox: 0.3, dur: 0.7 });
      await clickAt(113.85, modeles, { ox: 0.32, dur: 0.15 });
      await tableModeles().getByRole('row').nth(3).waitFor({ timeout: 20000 });
      await sleep(250); anchor(114.25);
      await shot('modeles');
    },

    // 114,25 → 142,6 : page Modèles. L'original filtre « Only show verified models » (Pro/Enterprise, absent en 0.65 OSS) :
    //                  survol de la colonne Collection, défilement jusqu'aux modèles d'« Exemples » (les 2 modèles vérifiés de
    //                  l'original : Commandes + Personnes, Personnes avec âge), retour en haut (phrases 17-19)
    async a_modeles() {
      const page = P();
      // 114,25-133,3 : curseur immobile sur « Modèles » (barre latérale)
      await hoverAt(134.2, page.getByRole('columnheader', { name: /^Collection/ }).getByRole('button'), { ox: 0.45, dur: 0.9 });
      await hoverAt(135.0, tableModeles().getByRole('row').nth(1).getByRole('cell').nth(1), { ox: 0.3, dur: 0.5 });
      // défilement : amène « Commandes + Personnes » vers y≈520
      const b = await ligneModele('Commandes + Personnes').boundingBox();
      await molette(135.2, 135.9, Math.max(0, Math.round(b.y - 500)));
      await hoverAt(136.5, ligneModele('Commandes + Personnes').getByRole('cell').nth(1), { ox: 0.3, dur: 0.5 });
      await hoverAt(137.1, ligneModele('Personnes avec âge').getByRole('cell').nth(1), { ox: 0.3, dur: 0.35 });
      await shot('exemples');
      await hoverAt(138.3, ligneModele('Personnes avec âge').getByRole('cell').nth(2), { ox: 0.3, dur: 0.7 });
      await molette(139.7, 140.4, -Math.max(0, Math.round(b.y - 500)) - 200);
      // 142,6 : curseur à droite, sous la barre du haut (position de l'original à la fin de la partie A)
      await hoverAt(142.6, null, { xy: { x: 1552, y: 229 }, dur: 1.0 });
      await shot('fin_a');
    },
  };
};
