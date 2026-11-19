/**
 * « How to use dashboard filters » — PARTIE A (0 → 65,6 s de l'original ; phrases 0 à 16 : « Hi everyone! » →
 * « Okay, so let's create a dashboard and add filters to it. »), rejouée dans Metabase 0.65.6 en français.
 * Instants = vidéo d'origine (storyboard.json + relevés à 4-8 i/s, voir NOTES_A.md). clickAt/hoverAt(t, …) : le curseur
 * ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * Départ : config.start = /dashboard/1 (« Aperçu e-commerce », onglet « Vue d'ensemble », 4 filtres vides). Pas d'amorce.
 * Contenu : curseur absent jusqu'à 15,4 ; Période → « Plage de dates fixe… » → onglet « Entre », date de début tapée
 * (DEBUT), fin = date du jour (comme l'original : fin = jour de l'enregistrement) → « Ajouter un filtre » ; curseur garé à
 * droite ; Catégorie Doohickey + Gizmo ; défilement vers « Chiffre d'affaires par catégorie de produit » (2 catégories)
 * et retour ; Emplacement CA ; onglet « Démographie » (carte des États : Californie seule) ; fin anchor(65.5).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log } = M;
  const P = () => M.page;

  // ---- valeur du filtre de date (voir NOTES_A.md, « Période ») ----
  // Les cartes de l'exemple ont des filtres RELATIFS à la date du jour (trimestre en cours, 2 dernières années…) :
  // « 1 juin 2027 » (= juin 2024 + 3 ans) donne des cartes toutes vides. On garde l'intention de l'original
  // (« à partir de juin », fin = jour de l'enregistrement) : juin de l'année en cours, fin laissée à aujourd'hui.
  const DEBUT = '1 juin 2026';   // format affiché par le champ (« 01/06/2026 » serait lu 6 janvier 2026)
  const FIN = null;              // null = fin par défaut (aujourd'hui) ; sinon p. ex. '4 septembre 2027'

  // ---- positions du curseur relevées sur l'original (px vidéo -> px CSS : (x - 231) / 1,0125, (y - 114) / 1,0125) ----
  const GARE_1 = { x: 1411, y: 450 };   // (1660, 570) : bord droit de la fenêtre, 21,5 → 30,5
  const GARE_2 = { x: 1303, y: 598 };   // (1550, 720) : à droite du graphique combiné, 33,0 → 50,0

  // ---- sélecteurs ----
  const widget = (nom) => P().getByTestId('parameter-widget').filter({ hasText: nom }).first();
  const dlg = (nom) => P().getByRole('dialog', { name: nom }).filter({ visible: true }).last();
  const ajouter = (nom) => dlg(nom).getByRole('button', { name: 'Ajouter un filtre', exact: true });
  const coche = (nom, val) => dlg(nom).getByRole('checkbox', { name: val, exact: true });
  const debut = () => P().getByRole('textbox', { name: 'Date de début' });
  const fin = () => P().getByRole('textbox', { name: 'Date de fin' });
  const onglet = (nom) => P().getByRole('tab', { name: nom, exact: true });
  const scalaires = () => P().getByTestId('scalar-value').allInnerTexts().catch(() => []);

  /** toutes les cartes visibles chargées (ni « loading-indicator » ni « scalar-skeleton ») */
  async function charge(min = 300) {
    await sleep(min);
    await P().waitForFunction(() => ![...document.querySelectorAll('[data-testid="loading-indicator"],[data-testid="scalar-skeleton"]')]
      .some(e => e.offsetParent), null, { timeout: 30000, polling: 100 });
  }
  /** frappe minutée de t0 à t1 (champ de formulaire : pas d'Échap, PIEGES v6) */
  async function taper(t0, t1, texte) {
    const pas = (t1 - t0) / Math.max(1, texte.length - 1);
    for (let i = 0; i < texte.length; i++) { await at(t0 + i * pas); await P().keyboard.insertText(texte[i]); }
  }

  return {
    // 0 → 15,4 s — phrases 0 à 6 (« Hi everyone! » … « There are no values in these widgets. »). Pas de curseur : l'original
    // zoome sur la ligne de filtres au montage (9,1 → 16,5).
    async a_debut() {
      const page = P();
      await page.getByRole('heading', { name: /Aperçu e-commerce/ }).first().waitFor({ timeout: 30000 });
      await widget('Emplacement').waitFor({ timeout: 30000 });
      await page.getByText('Q2 2025', { exact: true }).first().waitFor({ timeout: 30000 });
      await charge(1500);
      // curseur garé hors champ : souris au bord droit (hors des cartes), curseur factice caché jusqu'au 1er mouvement (14,9)
      await M.moveTo(M.cfg.viewport.w - 4, 380, 0.05);
      await page.evaluate(() => window.__fcSet && window.__fcSet(-100, -100));
      await sleep(300);
      log('scalaires sans filtre :', JSON.stringify(await scalaires()));
      M.recaler(0);
      anchor(0);
      await shot('vue_ensemble_sans_filtre');
    },

    // 15,4 → 21,5 s — phrases 7 et 8 (« So, let's use this date filter and change the time range to starting June. »,
    // « See the data on the cards has changed. »). 0.65 : un menu de raccourcis s'ouvre d'abord (étape en plus) →
    // « Plage de dates fixe… » → onglet « Entre » (début = aujourd'hui − 30 j, fin = aujourd'hui).
    async a_periode() {
      const page = P();
      await hoverAt(15.4, widget('Période'), { dur: 0.5 });
      await clickAt(15.9, widget('Période'), { dur: 0.1 });
      const plage = dlg('Période').getByRole('button', { name: 'Plage de dates fixe…', exact: true });
      await plage.waitFor({ timeout: 10000 });
      anchor(15.96); await shot('menu_periode');
      await clickAt(16.45, plage, { dur: 0.4 });                              // étape en plus, rapide
      await debut().waitFor({ timeout: 10000 });
      anchor(16.6); await shot('plage_fixe_entre');
      await clickAt(17.0, debut(), { dur: 0.3, ox: 0.6 });                    // clic dans le champ de début (original 17,0)
      await at(17.15); await page.keyboard.press('Control+A');                // texte surligné (original 17,25)
      anchor(17.22); await shot('debut_selectionne');
      await at(17.95); anchor(17.95);
      await taper(17.95, 19.5, DEBUT);                                         // original : « 06/01/2024 » 17,95 → 19,5
      anchor(19.5);
      if (FIN) {                                                               // variante : fin tapée aussi (rapide)
        await clickAt(19.75, fin(), { dur: 0.2, ox: 0.6 });
        await page.keyboard.press('Control+A');
        await taper(19.8, 19.95, FIN);
      }
      log('date de début :', await debut().inputValue(), '/ fin :', await fin().inputValue());
      await shot('debut_tape');
      await hoverAt(20.0, ajouter('Période'), { dur: FIN ? 0.04 : 0.42 });     // le trajet passe sur le calendrier
      await clickAt(20.3, ajouter('Période'), { dur: 0.1 });
      await hoverAt(21.4, null, { xy: GARE_1, dur: 0.9 });                    // le curseur part à droite pendant le chargement
      await widget('Période').getByText(/2026|2027/).first().waitFor({ timeout: 15000 });
      await charge();
      await at(21.5); anchor(21.5);
      log('pastille :', (await widget('Période').innerText()).replace(/\s+/g, ' '), '| scalaires :', JSON.stringify(await scalaires()));
      await shot('filtre_periode');
    },

    // 21,5 → 33,1 s — phrases 8 à 10 (« We have different order numbers and the time series combo chart only includes dates
    // from my date range. », « I can also filter by product category. », « And the numbers changed again. »).
    // Curseur garé au bord droit pendant le zoom 2 (22,8 → 26,9), comme l'original.
    async a_categorie() {
      const page = P();
      await hoverAt(31.0, widget('Catégorie'), { dur: 0.5 });                  // départ 30,5
      await clickAt(31.3, widget('Catégorie'), { dur: 0.1 });
      await coche('Catégorie', 'Doohickey').waitFor({ timeout: 10000 });
      anchor(31.38); await shot('liste_categorie');
      await clickAt(31.8, coche('Catégorie', 'Doohickey'), { dur: 0.35 });
      await clickAt(32.2, coche('Catégorie', 'Gizmo'), { dur: 0.3 });
      await shot('doohickey_gizmo');
      await clickAt(32.5, ajouter('Catégorie'), { dur: 0.2 });                 // arrivée 32,3
      await hoverAt(33.0, null, { xy: GARE_2, dur: 0.42 });
      await widget('Catégorie').getByText(/sélection/).first().waitFor({ timeout: 15000 });
      await charge();
      await at(33.1); anchor(33.1);
      log('pastille :', (await widget('Catégorie').innerText()).replace(/\s+/g, ' '), '| scalaires :', JSON.stringify(await scalaires()));
      await shot('filtre_categorie');
    },

    // 33,1 → 50,0 s — phrases 11 à 13 (« I can see only two categories on this bar chart. », « And even though category is not
    // a dimension on most of these charts, all of them were still filtered… », « Dashboard filters apply across tabs. »).
    // L'original fait défiler la page à la molette (34,25) jusqu'au graphique en barres empilées, puis remonte (37,3).
    async a_defilement() {
      const page = P();
      await at(34.25); anchor(34.25);
      await sleep(120);                // si la prise est en retard, 33,1 et 34,25 tombent au même instant réel : l'image figée
      await page.mouse.wheel(0, 700);  // (33,1 → 34,25) doit précéder le défilement
      await sleep(400);
      await page.getByText('Chiffre d\'affaires par catégorie de produit', { exact: true }).first().waitFor({ timeout: 10000 });
      await charge(0);
      anchor(34.65); await shot('barres_deux_categories');
      await at(37.3); anchor(37.3);
      await sleep(120);
      await page.mouse.wheel(0, -700);
      await sleep(400);
      anchor(37.7); await shot('retour_haut');
    },

    // 50,0 → 56,5 s — phrases 14 et 15 (« I can pick California as location on this overview tab. », « And if I switch to the
    // demographics tab, the map shows me only results from California. »).
    async a_emplacement() {
      const page = P();
      await hoverAt(50.5, widget('Emplacement'), { dur: 0.5, ox: 0.8 });       // départ 50,0 (chevron, comme l'original)
      await clickAt(50.75, widget('Emplacement'), { dur: 0.1, ox: 0.8 });
      await coche('Emplacement', 'CA').waitFor({ timeout: 10000 });
      anchor(50.82); await shot('liste_emplacement');
      await hoverAt(51.05, dlg('Emplacement').getByRole('textbox', { name: 'Recherche dans la liste' }), { dur: 0.15, ox: 0.3 });
      await hoverAt(51.5, coche('Emplacement', 'CA'), { dur: 0.38 });           // survol de CA (51,5 → 51,75)
      const co = await box(coche('Emplacement', 'CO'));
      await hoverAt(52.0, null, { xy: { x: co.x + 110, y: co.y }, dur: 0.25 }); // écart à droite (ligne CO), comme l'original
      await clickAt(52.65, coche('Emplacement', 'CA'), { dur: 0.35 });         // CA coché à 52,75 dans l'original
      await shot('ca_coche');
      await hoverAt(53.25, ajouter('Emplacement'), { dur: 0.5 });
      await clickAt(53.4, ajouter('Emplacement'), { dur: 0.08 });
      await widget('Emplacement').getByText('CA', { exact: true }).first().waitFor({ timeout: 15000 });
      await charge();
      log('pastille :', (await widget('Emplacement').innerText()).replace(/\s+/g, ' '), '| scalaires :', JSON.stringify(await scalaires()));
      await at(54.25); anchor(54.25);                                          // valeurs affichées (original 54,5)
      await shot('filtre_emplacement');
      // 54,3 → 55,3 : le curseur remonte vers les onglets ; clic « Démographie » 55,65
      await hoverAt(55.3, onglet('Démographie'), { dur: 0.95 });
      await clickAt(55.65, onglet('Démographie'), { dur: 0.1 });
      await page.getByText('Chiffre d\'affaires par État', { exact: true }).first().waitFor({ timeout: 15000 });
      await charge();
      await page.getByText(/^\$[\d.,]+k? \+$/).first()                   // légende de la carte des États (« $50.1k + »)
        .waitFor({ timeout: 15000 }).catch(() => log('carte des États : légende non trouvée ?'));
      await sleep(200);
      await at(56.5); anchor(56.5);
      await shot('demographie_ca');
    },

    // 56,5 → 65,5 s — fin de la phrase 15 et phrase 16 (« Okay, so let's create a dashboard and add filters to it. »).
    // Le curseur reste sur l'onglet « Démographie » (zoom 6 de l'original sur la carte, 57,3 → 61,6). L'original coupe à 65,6
    // vers le « Delightful Dashboard » (partie B, autre tableau de bord).
    async a_demographie() {
      const page = P();
      log('URL de fin :', page.url());
      await at(61.4); anchor(61.4);
      await at(65.5); anchor(65.5);
      await shot('fin_partie_a');
    },
  };
};
