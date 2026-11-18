/**
 * « Metabase concepts » — PARTIE A : 0 → 67,5 s de l'original (phrases 0 à 7 du storyboard).
 * Rejoué dans Metabase 0.65 en français. Chaque t = instant où le curseur ARRIVE sur la cible dans l'original
 * (mesures à 4 i/s : travail/metabase-concepts/scenario_A/mesures/). Coupes d'origine mesurées à 30 i/s :
 * 13,57 · 28,30 · 30,17 · 33,40 · (67,07 = ouverture de la question après le clic).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log, moveTo } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const DASH = { stats: 4, indicateurs: 1, ventes: 2, campagnes: 3 };
  const CA_CAT = "Chiffre d'affaires par catégorie de produit";

  /** repère « l'action prévue à t commence maintenant » ; le sleep garde un écart réel > 0,05 s avec l'anchor précédent
   *  (sinon composer.py l'ignore quand la prise est en retard sur le tempo) */
  async function marque(t) { await at(t); await sleep(80); anchor(t); }
  /** coupe de montage : l'écran change d'un coup à l'instant t (le chargement est compressé entre t-0,07 et t) */
  async function coupe(t, url, pret) {
    const page = P();
    await at(t - 0.07); await sleep(150); anchor(t - 0.07); // cf. marque()
    await page.goto(BASE + url);
    await pret(page);
    anchor(t);
  }
  /** tableau de bord affiché ET rendu : texte attendu visible, plus aucun indicateur de chargement */
  async function tdbPret(page, textes) {
    for (const t of textes) await page.getByText(t, { exact: true }).first().waitFor({ timeout: 30000 });
    await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
    await sleep(600);
  }
  /** défilement doux à la molette (sous le curseur) */
  async function molette(dy, pas = 6, ms = 45) {
    for (let i = 0; i < pas; i++) { await P().mouse.wheel(0, dy / pas); await sleep(ms); }
  }
  /** conteneur défilant de la barre latérale « Ajouter des questions » */
  const scrollBarre = (top) => P().getByRole('menuitem').first().evaluate((e, top) => {
    let p = e.parentElement;
    while (p && !(/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight)) p = p.parentElement;
    if (p) p.scrollTop = top; return p ? p.scrollTop : null;
  }, top);

  return {
    // 0 → 13,57 s · phrase 0 (« Metabase is a tool for asking questions… »)
    // « Statistiques clients » en mode édition, barre latérale ouverte : on ajoute 4 cartes depuis la liste.
    async a_construction() {
      const page = P();
      // --- mise en place SANS tempo (compressée par anchor(0.06)) ---
      if (!page.url().includes(`/dashboard/${DASH.stats}`)) await page.goto(BASE + `/dashboard/${DASH.stats}`);
      await page.getByLabel('Modifier le tableau de bord').click();
      await page.locator('[aria-label="Ajouter des questions"]').first().click();
      const item = (n) => page.getByRole('menuitem', { name: n, exact: true });
      await item('Abonnement le plus récent').waitFor({ timeout: 20000 });
      await scrollBarre(400); // la liste FR est alphabétique : « Commandes par source… » et « Nombre de commandes » visibles
      await moveTo(1050, 600, 0.05); // position du curseur dans l'original à t=0 (et fin de l'infobulle de la barre d'outils)
      await sleep(800);
      anchor(0); await shot('depart'); // anchor(0) : la vidéo commence ici (mise en place compressée à 0 s)

      const ajout = async (t, nom, o = {}) => {
        const n = await page.getByTestId('dashcard').count();
        await clickAt(t, item(nom), { dur: o.dur ?? 0.2 });
        await page.waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length > n, n, { timeout: 15000 });
      };
      // tableau croisé « Commandes par source et par trimestre » (original : Orders according to sources per quarter)
      await hoverAt(2.25, item('Commandes par source et par trimestre'), { dur: 0.8 });
      await ajout(3.35, 'Commandes par source et par trimestre');
      // courbe « Nombre de commandes » (métrique)
      await hoverAt(4.75, item('Nombre de commandes'), { dur: 0.6 });
      await ajout(5.35, 'Nombre de commandes');
      // écart de version : la liste FR est triée autrement -> on remonte la liste pour « Abonnement le plus récent »
      await marque(5.6); await molette(-300, 6, 50);
      await hoverAt(6.5, item('Abonnement le plus récent'), { dur: 0.45 });
      await ajout(7.1, 'Abonnement le plus récent');
      // ... puis on redescend pour « Nombre d'abonnements »
      await marque(7.4); await molette(260, 6, 50);
      await hoverAt(8.5, item("Nombre d'abonnements"), { dur: 0.5 });
      await ajout(9.1, "Nombre d'abonnements");
      await sleep(1200); await shot('quatre_cartes');
      // le curseur quitte la liste puis sort de la fenêtre par le bas (comme l'original)
      await hoverAt(12.5, null, { xy: { x: 700, y: 800 }, dur: 0.9 });
      await hoverAt(13.1, null, { xy: { x: 300, y: 899 }, dur: 0.5 });
    },

    // 13,57 → 33,40 s · phrases 1-3 (« …probably dashboards », « They are like reports… »)
    // Coupe vers « Indicateurs de l'entreprise », défilement, puis ventes, campagnes, retour.
    async a_tableaux_de_bord() {
      const page = P();
      page.once('dialog', (d) => d.accept().catch(() => {})); // quitter l'édition sans enregistrer (beforeunload)
      await coupe(13.57, `/dashboard/${DASH.indicateurs}`, (p) => tdbPret(p, ["Santé globale de l'activité", 'Objectif de chiffre d\'affaires du trimestre']));
      await shot('indicateurs');
      // petit coup de molette (18,75) puis descente jusqu'en bas de l'onglet (19,75 → 21,5), remontée (22,25 → 22,5)
      await marque(18.7); await molette(120, 3, 40);
      await at(19.0); await molette(-120, 3, 40); anchor(19.1);
      await marque(19.75);
      for (let i = 0; i < 6; i++) { await molette(330, 4, 40); await sleep(80); }
      anchor(21.5); await shot('indicateurs_bas');
      await marque(22.25); await molette(-3000, 4, 40); anchor(22.5);
      await sleep(400); await shot('indicateurs_haut');
      // 28,30 : « Tableau de bord des ventes »
      await coupe(28.30, `/dashboard/${DASH.ventes}`, (p) => tdbPret(p, ['Répartition des produits', 'Produits les plus vendus']));
      await shot('ventes');
      // 30,17 : « Performance des campagnes »
      await coupe(30.17, `/dashboard/${DASH.campagnes}`, (p) => tdbPret(p, ['Tunnel de commande', "Nombre d'abonnements"]));
      await shot('campagnes');
      // 33,40 : retour à « Indicateurs de l'entreprise »
      await coupe(33.40, `/dashboard/${DASH.indicateurs}`, (p) => tdbPret(p, ["Santé globale de l'activité", 'Objectif de chiffre d\'affaires du trimestre']));
      await shot('retour_indicateurs');
    },

    // 39,4 → 56,4 s · phrases 4-6 (filtres) — zoom de l'original 41,3 → 56,7 sur la barre de filtres
    async a_filtres() {
      const page = P();
      const periode = page.getByRole('button', { name: 'Période' }).first();
      const categorie = page.getByRole('button', { name: 'Catégorie de produit' }).first();
      await hoverAt(39.4, null, { xy: { x: 189, y: 237 }, dur: 0.6 });
      await hoverAt(41.25, periode, { dur: 0.5, ox: 0.4 });
      await clickAt(47.6, periode, { dur: 0.2, ox: 0.4 }); await shot('periode');
      const douze = page.getByRole('dialog', { name: 'Période' }).getByRole('button', { name: '12 derniers mois', exact: true });
      await hoverAt(49.25, douze, { dur: 0.9, ox: 0.25 });
      await clickAt(49.6, douze, { dur: 0.15, ox: 0.25 });
      await page.getByText('12 mois précédents').first().waitFor({ timeout: 15000 });
      await clickAt(51.1, categorie, { dur: 0.7, ox: 0.55 }); await shot('categorie');
      const liste = page.getByRole('dialog', { name: 'Catégorie de produit' });
      // on vise la LIGNE de la liste (son texte sert de libellé au traducteur), au point de la case à cocher
      // (curseur « main » comme l'original ; getByText seul viserait la légende du graphique, cf. PIEGES)
      const coche = (n) => liste.getByRole('checkbox', { name: n, exact: true });
      const ligne = (n) => liste.getByRole('listitem').filter({ has: page.getByRole('checkbox', { name: n, exact: true }) }); // « has » : locator RELATIF
      const surCase = async (n) => { const l = await ligne(n).boundingBox(), c = await coche(n).boundingBox(); return { ox: 0, oy: 0.5, dx: Math.round(c.x + c.width / 2 - l.x) }; };
      await hoverAt(52.0, ligne('Tout sélectionner'), { dur: 0.6, ...(await surCase('Tout sélectionner')) });
      await clickAt(52.6, ligne('Tout sélectionner'), { dur: 0.15, ...(await surCase('Tout sélectionner')) });   // décoche tout (original : « Select all »)
      await clickAt(53.6, ligne('Gadget'), { dur: 0.6, ...(await surCase('Gadget')) });
      await hoverAt(54.05, ligne('Gizmo'), { dur: 0.35, ...(await surCase('Gizmo')) });
      await clickAt(54.85, ligne('Gizmo'), { dur: 0.15, ...(await surCase('Gizmo')) }); await shot('gadget_gizmo');
      const etat = await Promise.all(['Doohickey', 'Gadget', 'Gizmo', 'Widget'].map((n) => coche(n).isChecked()));
      if (etat.join() !== 'false,true,true,false') throw new Error('cases inattendues (Doohickey,Gadget,Gizmo,Widget) = ' + etat.join());
      await clickAt(55.9, liste.getByRole('button', { name: /Mettre à jour le filtre|Ajouter un filtre/ }), { dur: 0.6 });
      await page.getByText('2 sélections').first().waitFor({ timeout: 15000 });
      await tdbPret(page, ["Santé globale de l'activité"]);
      anchor(56.4); await shot('filtre');
    },

    // 56,4 → 67,5 s · phrases 6-7 (« …only shows the data about gadgets and gizmos », « To build a dashboard… »)
    // Défilement vers « Analyse approfondie » puis clic sur le TITRE « Chiffre d'affaires par catégorie de produit ».
    async a_vers_question() {
      const page = P();
      await hoverAt(60.25, null, { xy: { x: 805, y: 740 }, dur: 1.2 }); // survol d'une barre (info-bulle) comme l'original
      await hoverAt(61.0, null, { xy: { x: 310, y: 899 }, dur: 0.6 });  // le curseur ressort par le bas
      await hoverAt(65.0, null, { xy: { x: 470, y: 812 }, dur: 0.6 });
      await hoverAt(65.3, null, { xy: { x: 1170, y: 760 }, dur: 0.3 });
      // défilement jusqu'à « Analyse approfondie » (65,6 → 66,2)
      const titre = page.getByTestId('dashcard').filter({ has: page.getByText(CA_CAT, { exact: true }) }).getByText(CA_CAT, { exact: true });
      await marque(65.6);
      const b0 = await titre.boundingBox().catch(() => null);
      const dy = b0 ? Math.max(0, Math.round(b0.y - 330)) : 1000; // titre de la carte vers y≈330 (sous la barre de filtres collante)
      await molette(dy, 8, 55);
      anchor(66.2); await shot('analyse_approfondie');
      await hoverAt(66.5, titre, { dur: 0.3, ox: 0.35 });
      await clickAt(66.85, titre, { dur: 0.15, ox: 0.35 });
      await page.waitForURL(/\/question/, { timeout: 20000 });
      await page.locator('[data-testid="query-visualization-root"], .echarts-for-react, [data-testid="visualization-root"]').first().waitFor({ timeout: 30000 });
      await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
      anchor(67.5);                        // question affichée à 67,5 comme l'original (chargement visible avant)
      await sleep(800); await shot('question');
    },
  };
};
