/**
 * « Click Behavior improves interactivity and usability of your dashboards » (035, short vertical) rejoué dans
 * Metabase 0.65.6.1 en français.
 * Fenêtre PORTRAIT 980×1723 px dans le cadre (Analyse) -> viewport 1000×1758 CSS, DPR 1,5 ; zooms, carte titre et logo
 * au montage (config.json). Instants = vidéo d'origine (storyboard.json, relevés à 4-10 i/s) : hoverAt(arrivée) puis
 * clickAt(clic, …, { dur: 0.05 }).
 * Données : exemple 0.65 remanié comme en 013/014 (« Aperçu e-commerce »), onglet « Démographie » aux 8 cartes de
 * l'original (preparer_donnees.py). --reset retire le comportement au clic posé pendant la prise.
 * Écarts 0.65 : icône « comportement au clic » 5e de la barre de la carte (3e dans l'original) ; colonne « State » (au lieu de
 * « User → State ») : la carte est construite sur la question « Commandes + Personnes » ; « Sauvegarder » directement,
 * sans « Terminé » (comme l'original, qui clique Save).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log } = M;
  const P = () => M.page;
  const carte = (titre) => P().getByTestId('dashcard').filter({ hasText: titre }).first();
  const CARTE = "Chiffre d'affaires par État";
  /** point relatif (fx, fy) d'un élément */
  async function pt(loc, fx, fy) {
    const b = await loc.boundingBox();
    return { x: b.x + b.width * fx, y: b.y + b.height * fy };
  }
  /** arrivée du curseur à ta, clic à tc */
  async function clic(ta, tc, loc, o = {}) {
    await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.5 });
    await clickAt(tc, loc, { ...o, dur: 0.05 });
  }
  /** ligne « Modifié il y a … par … » sous le titre après le PUT du --reset (PIÈGES v25) */
  async function masquerRevision() {
    await P().evaluate(() => {
      const f = () => document.querySelectorAll('div,span,button').forEach(e => {
        if (e.children.length === 0 && /^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  /** titres de cartes = liens vers la question : bulle d'URL de Chrome (« localhost:3000/question#eyJ… ») quand le curseur
   *  les traverse (QA, PIÈGES v3/v23) ; on ne clique jamais ces titres : leur href est retiré, à chaque rendu */
  async function sansBulleUrl() {
    await P().evaluate(() => {
      const f = () => document.querySelectorAll('[data-testid=dashcard] a[href]').forEach(a => a.removeAttribute('href'));
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    });
  }
  async function cartesPretes() {
    await P().waitForFunction(() => document.querySelectorAll('[data-testid=dashcard] svg').length >= 8
      && !document.querySelector('[data-testid=loading-indicator], [data-testid=loading-spinner]'), null, { timeout: 30000, polling: 100 })
      .catch(() => log('cartes pas toutes prêtes'));
  }
  // Texas sur la carte des États : chemin SVG repéré une fois par son infobulle (« State: Texas »), gardé en position
  // relative dans la carte (même géométrie en mode vue avant et après la sauvegarde)
  let TX = null;
  async function trouverTexas() {
    const page = P();
    const c = carte(CARTE);
    const cb = await c.boundingBox();
    const paths = c.locator('svg path');
    const n = await paths.count();
    const bs = [];
    for (let k = 0; k < n; k++) { const b = await paths.nth(k).boundingBox(); if (b) bs.push(b); }
    bs.sort((a, b) => b.width * b.height - a.width * a.height);
    for (const b of bs.slice(0, 12)) {
      const p = { x: b.x + b.width * 0.5, y: b.y + b.height * 0.4 };
      await page.mouse.move(p.x, p.y); await sleep(200);
      const tip = (await page.locator('[role=tooltip]').allInnerTexts().catch(() => [])).join(' ');
      if (/State:\s*Texas/.test(tip)) { TX = { fx: (p.x - cb.x) / cb.width, fy: (p.y - cb.y) / cb.height }; break; }
    }
    if (!TX) throw new Error('Texas introuvable');
    log('Texas', JSON.stringify(TX));
  }
  const texas = async () => pt(carte(CARTE), TX.fx, TX.fy);

  return {
    // 0 → 7,85 s : face cam de l'original (carte titre FR au montage) ; 7,5-11,3 : curseur posé à droite de la carte
    async debut() {
      const page = P();
      await page.mouse.move(995, 1750);   // hors des graphiques pendant leur rendu (infobulle ECharts restée ouverte sinon)
      await page.getByText(CARTE).first().waitFor({ timeout: 60000 });
      await masquerRevision();
      await sansBulleUrl();
      await cartesPretes();
      await trouverTexas();
      const c = await carte(CARTE).boundingBox();
      await M.moveTo(c.x + c.width + 6, c.y + c.height + 6, 0.05);   // original (381, 556) : coin bas droit de la carte
      // infobulle ECharts orpheline sous la position initiale du moteur (560, 1160) : y repasser puis sortir pas à pas
      await page.mouse.move(560, 1160, { steps: 4 }); await sleep(300);
      await page.mouse.move(c.x + c.width + 6, c.y + c.height + 6, { steps: 12 });
      await sleep(1500);
      const tips = await page.locator('[role=tooltip]').filter({ visible: true }).count();
      if (tips) log('infobulle visible au départ', tips);
      M.recaler(0);   // la mise en place ne consomme pas l'horloge du tempo (PIÈGES v4)
      anchor(0);
      await shot('depart');
    },

    // 7,82 → 13,56 : « Here I'm looking at our example demographics dashboard, and when I click on Texas… »
    async survol() {
      const page = P();
      await hoverAt(11.8, null, { xy: await texas(), dur: 0.45 });   // flèche : aucun clic configuré
      await sleep(250);
      await shot('survol_texas');
      await hoverAt(12.5, null, { xy: await pt(carte(CARTE), 0.68, 0.93), dur: 0.45 });
      await shot('repos');
    },

    // 13,94 → 17,64 : « So how do we add a custom click behavior? Well, we can come up here to edit. »
    async edition() {
      const page = P();
      const crayon = page.getByRole('button', { name: /Modifier le tableau de bord/ }).first();
      await clic(16.8, 17.2, crayon, { dur: 0.6 });
      await page.getByText(/Vous êtes en train d'éditer/).waitFor({ timeout: 15000 });
      anchor(17.3);
      await shot('edition');
    },

    // 18,04 → 22,96 : « If you hover over this card, we can click on click behavior. We're going to update a dashboard filter. »
    async comportement() {
      const page = P();
      const c = carte(CARTE);
      await hoverAt(18.15, null, { xy: await pt(c, 0.45, 0.35), dur: 0.45 });   // survol de la carte : la barre d'icônes apparaît
      const icone = c.getByRole('img', { name: 'click icon' });
      await icone.waitFor({ timeout: 10000 });
      await clic(18.5, 19.4, icone, { dur: 0.35 });
      const maj = page.getByText(/^Mettre à jour un filtre/).first();
      await maj.waitFor({ timeout: 10000 });
      anchor(19.5);
      await shot('panneau');
      await clic(21.35, 22.15, maj, { dur: 0.55 });
      await page.getByText(/Choisissez un ou plusieurs filtres/).waitFor({ timeout: 10000 });
      anchor(22.25);
      await shot('filtres');
    },

    // 23,3 → 27,32 : « Let's do it by location, user state, and we'll click save. »
    async filtre() {
      const page = P();
      const panneau = page.locator('aside, [data-testid=sidebar-right], [data-testid=dashboard-sidebar]').filter({ hasText: 'Filtres disponibles' }).last();
      const zone = (await panneau.count()) ? panneau : page;
      const empl = zone.getByText('Emplacement', { exact: true }).last();
      await clic(23.65, 24.2, empl, { dur: 0.75, ox: 0.3 });
      const state = page.getByText('State', { exact: true }).last();
      await state.waitFor({ timeout: 10000 });
      anchor(24.3);
      await shot('colonnes');
      await clic(24.85, 25.25, state, { dur: 0.35, ox: 0.4 });
      await sleep(200);
      await shot('state');
      const sauver = page.getByRole('button', { name: 'Sauvegarder', exact: true });
      await hoverAt(26.0, null, { xy: await pt(sauver, 0.3, 2.2), dur: 0.6 });   // dérive vers le bas à droite, puis le bouton
      await clic(26.85, 27.1, sauver, { dur: 0.6 });
      // le curseur quitte aussitôt le bouton (sinon infobulle « Discuter avec Metabot », PIÈGES v26) et descend vers les graphiques
      await hoverAt(27.75, null, { xy: { x: 640, y: 700 }, dur: 0.6 });
      await page.getByText(/Vous êtes en train d'éditer/).waitFor({ state: 'hidden', timeout: 15000 });
      await cartesPretes();
      anchor(27.85);
      await shot('sauve');
    },

    // 28,74 → 34,94 : « Next, when I click on Texas, you can see the location updates to Texas… »
    async texas() {
      const page = P();
      // le curseur réapparaît sur « Chiffre d'affaires par âge » (27,9), puis glisse vers le Texas (28,9 → 29,6)
      await hoverAt(27.9, null, { xy: await pt(carte("Chiffre d'affaires par âge"), 0.25, 0.12), dur: 0.3 });
      await hoverAt(29.6, null, { xy: await texas(), dur: 0.7 });
      await clickAt(30.05, null, { xy: await texas(), dur: 0.05 });
      const filtre = page.getByText(/Emplacement\s*:\s*TX/).filter({ visible: true }).first();
      await filtre.waitFor({ timeout: 10000 }).catch(() => log('filtre TX non vu'));
      anchor(30.15);
      await shot('tx');
      // 30,4 → 31,05 : sous le filtre « Emplacement » ; 32,7 → 33,5 : un peu à droite et plus bas
      const fb = await page.getByTestId('dashboard-parameters-widget-container').first().boundingBox().catch(() => null);
      const em = await pt(filtre, 0.55, 1.0).catch(() => ({ x: 520, y: 215 }));
      await hoverAt(31.05, null, { xy: { x: em.x, y: em.y + 12 }, dur: 0.85 });   // quitte le Texas dès 30,2 (infobulle au rechargement)
      await cartesPretes();
      await shot('filtre_tx');
      await hoverAt(33.5, null, { xy: { x: em.x + 60, y: em.y + 40 }, dur: 0.8 });
      const t1 = Date.now();
      await shot('fin');
      // tenu jusqu'à la coupe (38,67) : au moins 5 s RÉELLES, sinon le montage fige l'arrivée après un retard (PIÈGES v11)
      await at(38.7);
      if (!M.DEBUG) { const reste = 5300 - (Date.now() - t1); if (reste > 0) await sleep(reste); }
      anchor(38.7);
      await at(40.57); if (!M.DEBUG) await sleep(1500); anchor(40.57);
    },
  };
};
