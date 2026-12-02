/**
 * « Metabase concepts » — PARTIE C : 167,5 → 295,2 s de l'original (phrases 22 à 39 du storyboard).
 * Modèles, métriques, collections, collection personnelle, « Enregistrer comme nouvelle question », tableau de bord final.
 * Chaque t = instant de l'action dans la vidéo d'origine (relevé à 4 images/s, voir mesures/ et NOTES.md).
 * clickAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * coupe(T, …) : changement d'écran instantané de l'original (coupe de montage) -> goto + attente, anchors T-0,1 et T.
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, dragAt, at, anchor, shot, box, vis, sleep, log, moveTo } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  let IDS = {};
  try { IDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json'))); } catch (e) { /* ids identiques sur toutes les instances */ }
  const ID = {
    commandes_personnes: 1,
    enquete: IDS.modeles?.enquete ?? 42,
    superbe: IDS.superbe ?? 5,
    kpi: IDS.kpi ?? 5,
    q_mois_cat: IDS.q_mois_cat ?? 49,
    feedback: 5, // table Feedback de la base d'exemple (0.65.5)
  };

  /** coupe de montage : à T l'original change d'écran d'un coup */
  const coupe = async (T, url, attente, xy) => {
    const page = P();
    await at(T - 0.1); anchor(T - 0.1);
    await page.goto(BASE + url);
    if (xy) await moveTo(xy.x, xy.y, 0.05);
    await attente(page);
    await sleep(300);
    anchor(T);
  };
  // question vierge sur la table Feedback, ouverte dans l'éditeur (notebook)
  const urlNotebookFeedback = () => '/question/notebook#' + Buffer.from(JSON.stringify({
    dataset_query: { database: 1, type: 'query', query: { 'source-table': ID.feedback } }, display: 'table', visualization_settings: {},
  })).toString('base64');
  const ligneModele = (page, nom) => page.getByRole('row').filter({ has: page.getByRole('link', { name: nom, exact: true }) }).getByRole('link', { name: nom, exact: true });
  const barre = (page) => page.getByRole('tree', { name: 'collection-tree' });
  /** préparation invisible du compte neuf (une fois) : bandeau d'explication des modèles fermé, fenêtres « newb » déjà vues */
  let pret = false;
  const preparer = async () => {
    if (pret) return; pret = true;
    const page = P();
    page.on('dialog', (d) => d.accept().catch(() => {}));
    await page.request.put(`${BASE}/api/setting/dismissed-browse-models-banner`, { data: { value: true } }).catch(() => {});
    const moi = await (await page.request.get(`${BASE}/api/user/current`)).json().catch(() => ({}));
    if (moi.id) await page.request.put(`${BASE}/api/user/${moi.id}/modal/qbnewb`).catch(() => {});
  };

  return {
    // 167,8 → 179,7 : page Modèles, modèle « Commandes + Personnes », Résumer → Moyenne de Age (phrases 22-23)
    async c_modeles() {
      const page = P(); await preparer();

      await coupe(167.8, '/browse/models', async (p) => { await ligneModele(p, 'Commandes + Personnes').waitFor(); }, { x: 790, y: 235 });
      await shot('modeles');
      await hoverAt(168.6, null, { xy: { x: 760, y: 300 }, dur: 0.6 });
      await clickAt(169.45, ligneModele(page, 'Commandes + Personnes'), { dur: 0.8, pause: 150 });
      await page.getByTestId('header-cell').first().waitFor({ timeout: 20000 }); await sleep(400); anchor(170.0);
      await shot('modele_cp');
      await hoverAt(170.6, null, { xy: { x: 1075, y: 240 }, dur: 0.6 });
      await hoverAt(172.0, null, { xy: { x: 1500, y: 215 }, dur: 1.0 });
      await clickAt(173.5, page.getByRole('button', { name: /Éditeur/ }).first(), { dur: 0.9 });
      const resumer = page.getByRole('button', { name: 'Résumer', exact: true }).last();
      await resumer.waitFor({ timeout: 15000 }); await sleep(300);
      await clickAt(175.8, resumer, { dur: 1.0 }); await shot('resumer');
      const pop = page.getByRole('dialog').last();
      await clickAt(177.35, pop.getByText(/^Moyenne de/).first(), { dur: 0.8 }); await shot('moyenne_de');
      await hoverAt(177.6, pop.getByText('Subtotal', { exact: true }).first(), { dur: 0.2 });
      await hoverAt(177.85, pop.getByText('Tax', { exact: true }).first(), { dur: 0.2 });
      await hoverAt(178.1, pop.getByText('Quantity', { exact: true }).first(), { dur: 0.2 });
      await clickAt(178.35, pop.getByText('Age', { exact: true }).first(), { dur: 0.2 }); await shot('moyenne_age');
      await hoverAt(179.0, null, { xy: { x: 110, y: 740 }, dur: 0.5 });
      await hoverAt(179.55, page.getByText(/regrouper par/).first(), { dur: 0.45 });
    },

    // 179,7 → 202,9 : page Modèles, modèle « Réponses à l'enquête », survols, coupes de montage (phrases 24-25)
    async c_enquete() {
      const page = P(); await preparer();
      await coupe(179.7, '/browse/models', async (p) => { await ligneModele(p, "Réponses à l'enquête").waitFor(); }, { x: 867, y: 393 });
      await clickAt(180.8, ligneModele(page, "Réponses à l'enquête"), { dur: 0.55, pause: 120 });
      await page.getByTestId('header-cell').first().waitFor({ timeout: 20000 }); await sleep(400); anchor(181.2);
      await shot('enquete');
      await hoverAt(181.8, null, { xy: { x: 533, y: 300 }, dur: 0.5 });
      await hoverAt(182.5, null, { xy: { x: 250, y: 246 }, dur: 0.6 });
      await hoverAt(183.5, null, { xy: { x: 420, y: 246 }, dur: 0.8 });
      await hoverAt(184.0, null, { xy: { x: 490, y: 246 }, dur: 0.4 });
      await hoverAt(184.5, null, { xy: { x: 640, y: 246 }, dur: 0.4 });
      await hoverAt(185.0, null, { xy: { x: 750, y: 246 }, dur: 0.4 });
      await hoverAt(185.5, null, { xy: { x: 857, y: 246 }, dur: 0.4 }); await shot('survols');
      // 193,6 : coupe -> page Modèles (curseur immobile) ; 199,15 : coupe -> retour au modèle
      await coupe(193.6, '/browse/models', async (p) => { await ligneModele(p, "Réponses à l'enquête").waitFor(); }, { x: 867, y: 150 }); // zone vide (pas de survol de ligne)
      await shot('modeles_2');
      await coupe(199.15, `/model/${ID.enquete}`, async (p) => { await p.getByTestId('header-cell').first().waitFor({ timeout: 20000 }); }, { x: 857, y: 246 });
      await shot('enquete_2');
    },

    // 202,9 → 229,9 : page Métriques ; nouvelle question Feedback -> Score de satisfaction client par Account → Plan (phrases 26-28)
    async c_metriques() {
      const page = P(); await preparer();
      await coupe(202.9, '/browse/metrics', async (p) => { await p.getByRole('row').filter({ hasText: 'Score de satisfaction client' }).first().waitFor(); }, { x: 373, y: 300 });
      await shot('metriques');
      const lignes = page.getByRole('row');
      await hoverAt(204.25, page.getByRole('button', { name: /^Nom/ }).first(), { dur: 0.9 });
      await hoverAt(205.5, lignes.nth(4).getByRole('cell').first(), { dur: 1.2, ox: 0.3 });
      await hoverAt(205.75, lignes.nth(6).getByRole('cell').first(), { dur: 0.25, ox: 0.3 });
      await hoverAt(206.0, lignes.nth(7).getByRole('cell').first(), { dur: 0.25, ox: 0.3 });
      await hoverAt(206.5, null, { xy: { x: 527, y: 575 }, dur: 0.5 });
      // 207,9 : coupe (l'original change d'onglet, aperçu d'onglets du système 207-207,8) -> nouvelle question Feedback dans l'éditeur
      await coupe(207.9, urlNotebookFeedback(), async (p) => { await p.getByRole('button', { name: 'Résumer', exact: true }).last().waitFor({ timeout: 20000 }); });
      await shot('notebook_feedback');
      await clickAt(209.05, page.getByRole('button', { name: 'Résumer', exact: true }).last(), { dur: 0.75 }); await shot('fonctions');
      const pop = page.getByRole('dialog').last();
      const item = (re) => pop.getByText(re).first();
      await hoverAt(209.75, item(/^Nombre de valeurs distinctes/), { dur: 0.6 });
      await hoverAt(210.0, item(/^Somme de/), { dur: 0.25 });
      await hoverAt(210.25, item(/^Nombre de lignes/), { dur: 0.25 });
      await hoverAt(210.5, item(/^Moyenne de/), { dur: 0.25 });
      await hoverAt(210.75, item(/^Somme cumulée de/), { dur: 0.25 });
      await hoverAt(211.0, item(/^Minimum de/), { dur: 0.25 });
      await hoverAt(211.4, item(/^Maximum de/), { dur: 0.3 });
      const sectionMetriques = pop.getByText('Métriques', { exact: true }).first();
      await sectionMetriques.scrollIntoViewIfNeeded().catch(() => {});
      await hoverAt(212.1, sectionMetriques, { dur: 0.4 });
      await clickAt(212.6, sectionMetriques, { dur: 0.15 }); await shot('liste_metriques');
      const csat = pop.getByText('Score de satisfaction client', { exact: true }).first();
      // 0.65 : la section « Métriques » ne liste que les métriques de la table Feedback (l'original en montrait 5)
      await hoverAt(213.25, csat, { dur: 0.5, ox: 0.6 });
      await hoverAt(213.75, sectionMetriques, { dur: 0.4 });
      await hoverAt(214.1, csat, { dur: 0.35, ox: 0.3 });
      await hoverAt(215.0, pop.getByText('Expression personnalisée').first(), { dur: 0.6, ox: 0.4 });
      await hoverAt(217.5, csat, { dur: 0.5, ox: 0.4 });
      await clickAt(218.6, csat, { dur: 0.15 }); await shot('csat');
      await clickAt(220.15, page.getByText(/regrouper par/).first(), { dur: 0.5 }); await shot('regrouper');
      const pop2 = page.getByRole('dialog').last();
      const account = pop2.getByText('Account', { exact: true }).first();
      await hoverAt(221.25, account, { dur: 0.6 });
      await clickAt(221.6, account, { dur: 0.1 }); await shot('account');
      await clickAt(222.6, pop2.getByText('Plan', { exact: true }).first(), { dur: 0.45 }); await shot('par_plan');
      await hoverAt(223.0, null, { xy: { x: 700, y: 300 }, dur: 0.4 });
      await clickAt(227.05, page.getByRole('button', { name: 'Visualiser' }), { dur: 0.8 });
      await page.locator('[data-testid=query-visualization-root] svg, .echarts-for-react, canvas').first().waitFor({ timeout: 30000 }).catch(() => {});
      await sleep(800); anchor(227.6); await shot('barres');
    },

    // 229,9 → 250,4 : « Nos analyses » (zoom ×1,84 sur la barre latérale 234,7-244,5), « KPI principaux », tableau de bord (phrases 29-32)
    async c_collections() {
      const page = P(); await preparer();
      await coupe(229.9, '/collection/root', async (p) => { await p.getByRole('heading', { name: 'Nos analyses' }).or(p.getByText('Nos analyses', { exact: true }).last()).first().waitFor(); }, { x: 930, y: 6 });
      await shot('nos_analyses');
      const kpi = barre(page).getByRole('link', { name: /KPI principaux/ });
      await hoverAt(236.45, kpi, { dur: 0.55 }); await shot('survol_kpi');
      await clickAt(242.8, kpi, { dur: 0.15 });
      const campagnes = page.getByRole('link', { name: /Performance des campagnes/ }).first();
      await campagnes.waitFor({ timeout: 15000 }); await sleep(300); anchor(243.0);
      await shot('kpi');
      await hoverAt(243.6, page.getByText('ARR', { exact: true }).first(), { dur: 0.9 });
      // l'original fait défiler une longue liste (41 éléments) ; ici la page tient presque en entier : survol de la liste
      await at(244.6); await page.mouse.wheel(0, 200);
      await hoverAt(245.2, page.getByRole('row').filter({ hasText: 'Indicateurs de l' }).first(), { dur: 0.6, ox: 0.25 });
      await hoverAt(245.9, page.getByRole('row').filter({ hasText: 'Superbe tableau de bord' }).first(), { dur: 0.6, ox: 0.25 });
      await hoverAt(246.4, page.getByRole('row').filter({ hasText: 'Tableau de bord des ventes' }).first(), { dur: 0.4, ox: 0.25 });
      await at(246.5); await page.mouse.wheel(0, -200);
      await hoverAt(247.3, campagnes, { dur: 0.8, ox: 0.2 });
      await clickAt(248.1, campagnes, { dur: 0.2, ox: 0.25 });
      await page.getByTestId('dashcard').first().waitFor({ timeout: 20000 }); await sleep(800); anchor(248.6);
      await shot('campagnes');
    },

    // 250,4 → 261,7 : retour à « KPI principaux », « Votre collection personnelle » (phrases 33-35)
    async c_perso() {
      const page = P(); await preparer();
      await coupe(250.4, `/collection/${ID.kpi}`, async (p) => { await barre(p).waitFor(); await p.getByText('Performance des campagnes').first().waitFor(); }, { x: 433, y: 467 });
      await hoverAt(250.75, null, { xy: { x: 290, y: 896 }, dur: 0.3 });
      await hoverAt(254.5, null, { xy: { x: 884, y: 213 }, dur: 1.0 });
      await hoverAt(255.4, null, { xy: { x: 613, y: 227 }, dur: 0.8 });
      await hoverAt(256.5, null, { xy: { x: 540, y: 227 }, dur: 0.6 });
      const perso = barre(page).getByRole('link', { name: /Votre collection personnelle/ });
      await hoverAt(256.8, perso, { dur: 0.3 });
      await clickAt(257.85, perso, { dur: 0.15 });
      await page.getByRole('heading', { name: 'Collection personnelle de Alex Y.' }).first().waitFor({ timeout: 15000 }); await sleep(300); anchor(258.2);
      await shot('collection_perso');
    },

    // 261,7 → 276,0 : question « Commandes par mois et par catégorie » du tableau de bord final : couleur, filtre par glisser,
    //                 « Enregistrer comme nouvelle question » dans la collection personnelle (phrases 36-37)
    async c_question() {
      const page = P(); await preparer();
      // coupe : le curseur reste où il était (sur « Votre collection personnelle »)
      await coupe(261.7, `/dashboard/${ID.superbe}`, async (p) => { await p.getByRole('link', { name: 'Commandes par mois et par catégorie' }).first().waitFor({ timeout: 20000 }); });
      await shot('superbe');
      await clickAt(262.1, page.getByRole('link', { name: 'Commandes par mois et par catégorie' }).first(), { dur: 0.35, ox: 0.3 });
      await page.getByLabel('gear icon').first().waitFor({ timeout: 20000 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 }); await sleep(600); anchor(262.5);
      await shot('question');
      const graph = await page.getByTestId('query-visualization-root').boundingBox();
      // survol de deux barres (infobulles), comme l'original : 2e barre en haut, puis 1re barre en bas
      await hoverAt(262.75, null, { xy: { x: graph.x + graph.width * 0.20, y: graph.y + graph.height * 0.6 }, dur: 0.3 });
      await hoverAt(263.0, null, { xy: { x: graph.x + graph.width * 0.13, y: graph.y + graph.height * 0.8 }, dur: 0.25 }); await shot('infobulle');
      await clickAt(263.3, page.getByLabel('gear icon').first(), { dur: 0.3 }); await shot('reglages');
      // pastille de couleur de la série Doohickey -> palette -> bleu
      const pastille = page.getByRole('button', { name: /^#88BF4D$/i }).or(page.getByLabel(/^#88BF4D$/i)).first();
      await hoverAt(264.0, null, { xy: { x: 200, y: 450 }, dur: 0.5 });
      await clickAt(264.3, pastille, { dur: 0.3 }); await shot('palette');
      const palette = page.getByRole('dialog').last();
      await hoverAt(265.0, palette.getByLabel('#F2F2F3', { exact: true }).first(), { dur: 0.5 });
      await clickAt(265.25, palette.getByLabel('#509EE3', { exact: true }).first(), { dur: 0.25 }); await shot('bleu');
      // 266,0-266,8 : glisser sur le graphique = filtre sur une période (« ajouter des filtres »)
      const g = await page.getByTestId('query-visualization-root').boundingBox();
      const u0 = page.url();
      await dragAt(265.4, { x: g.x + g.width * 0.40, y: g.y + g.height * 0.18 }, { x: g.x + g.width * 0.93, y: g.y + g.height * 0.18 }, 0.5);
      await sleep(700);
      if (page.url() === u0) { log('nouvel essai du glisser'); await dragAt(0, { x: g.x + g.width * 0.41, y: g.y + g.height * 0.25 }, { x: g.x + g.width * 0.93, y: g.y + g.height * 0.25 }, 0.4); }
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 }); await sleep(600); anchor(267.0); await shot('filtre_glisse');
      const enregistrer = page.getByRole('button', { name: 'Sauvegarder', exact: true }).first();
      await clickAt(268.3, enregistrer, { dur: 0.6 }); await shot('fenetre_enregistrer');
      const fen = page.getByRole('dialog', { name: 'Enregistrer la question' });
      await hoverAt(269.15, fen.getByRole('button', { name: 'Annuler' }), { dur: 0.5 });
      await clickAt(269.5, fen.getByText('Enregistrer en tant que nouvelle question', { exact: true }), { dur: 0.35 }); await shot('nouvelle_question');
      const ou = fen.getByRole('button', { name: 'Où souhaitez-vous enregistrer ceci ?' });
      await hoverAt(269.75, fen.getByRole('textbox', { name: 'Description' }), { dur: 0.25, ox: 0.05, oy: 0.4 });
      await clickAt(270.25, ou, { dur: 0.45, ox: 0.45 }); await shot('selecteur');
      // 0.65 : sélecteur en colonnes (l'original ouvrait sur la liste « Recents ») -> clic direct sur la collection personnelle
      const sel = page.getByRole('dialog', { name: 'Sélectionner une collection ou un tableau de bord' });
      const persoSel = sel.getByRole('link', { name: /Collection personnelle de Alex Y\./ });
      await hoverAt(270.75, sel.getByRole('link', { name: /Nos analyses/ }), { dur: 0.4, ox: 0.4 });
      await hoverAt(271.25, persoSel, { dur: 0.4, ox: 0.4 });
      await clickAt(271.5, persoSel, { dur: 0.15, ox: 0.4 }); await shot('perso_choisie');
      const valider = sel.getByRole('button', { name: /^Sélectionner cette collection/ });
      await hoverAt(272.0, null, { xy: { x: 1150, y: 700 }, dur: 0.4 });
      await clickAt(272.25, valider, { dur: 0.25 });
      await sel.waitFor({ state: 'hidden', timeout: 10000 }); await sleep(200); await shot('emplacement_perso');
      // nom : « - Modifié » -> « - VERSION D'ALEX » (l'original remplace le mot en une fois, 273,25 -> 273,5)
      const nom = fen.getByRole('textbox', { name: 'Nom' });
      await hoverAt(272.75, null, { xy: { x: 760, y: 420 }, dur: 0.25 });
      await clickAt(273.0, nom, { dur: 0.25, ox: 0.7 });
      await at(273.3); anchor(273.3);
      await page.keyboard.press('End');
      await page.keyboard.press('Control+Shift+ArrowLeft');
      await page.keyboard.insertText("VERSION D'ALEX"); await shot('nom');
      await hoverAt(273.9, null, { xy: { x: 700, y: 560 }, dur: 0.5 });
      await clickAt(274.6, fen.getByRole('button', { name: 'Sauvegarder' }), { dur: 0.6 });
      await fen.waitFor({ state: 'hidden', timeout: 15000 }); await sleep(500); anchor(275.0); await shot('enregistree');
      await hoverAt(275.25, null, { xy: { x: 1560, y: 600 }, dur: 0.2 });   // hors du graphique : pas d'infobulle
    },

    // 275,6 → 289,4 : retour au « Superbe tableau de bord » final (question d'origine intacte), immobile (phrases 37-39).
    //                 289,4 : carte de fin de l'original -> le montage fait le fondu.
    async c_tableau_final() {
      const page = P(); await preparer();
      const retour = page.getByLabel('Retour à Superbe tableau de bord').first();
      if (await vis(retour)) {
        await clickAt(275.6, retour, { dur: 0.35 });
      } else { // repli : le bouton de retour n'existe plus dans cette version
        await coupe(275.6, `/dashboard/${ID.superbe}`, async () => {});
      }
      await page.getByTestId('dashcard').first().waitFor({ timeout: 20000 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(1200); anchor(276.0); await shot('tableau_final');
      await at(291.0); anchor(291.0); await shot('fin');   // ralenti : la voix finit plus tard (etirement.py)
    },
  };
};
