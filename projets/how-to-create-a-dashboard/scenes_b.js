/**
 * « How to create a dashboard » (012) — PARTIE B (105,0 → 209,7 s de l'original ; phrases 25 à 47 : « okay, let's add a
 * heading » → « …let's for example move this one to tab number one »), rejouée dans Metabase 0.65.6 en français.
 * Instants = vidéo d'origine (storyboard.json, revérifiés à 4 i/s, voir NOTES_b.md). clickAt/hoverAt(t, …) : le curseur
 * ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * État de départ (= fin de la partie A) : « Tableau de bord d'exemple » (Collection de tableaux de bord) EN ÉDITION, un seul
 * onglet, barre latérale des questions ouverte, 4 cartes 12×6 (Nombre de comptes, Chiffre d'affaires et commandes dans le
 * temps / Somme du total par catégorie, Nombre cumulé de comptes). b_amorce (sans tempo) le construit : SUPPRIMÉE à la fusion.
 * Écarts 0.65 (détail dans NOTES_b.md) : la fenêtre de choix de question s'ouvre sur « Nos analyses › Collection de tableaux
 * de bord » (liste alphabétique) au lieu des « Recents » ; les noms des 3 dispositions ne sont que des infobulles/aria
 * (« Grille de KPI »…) ; tout le reste (barre d'outils, menus Titre/Texte, onglets, Pleine largeur, Déplacer vers l'onglet,
 * notification « Carte déplacée ») est identique à l'original.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const NB = 'Nombre de comptes', CA = "Chiffre d'affaires et commandes dans le temps", SOMME = 'Somme du total par catégorie',
    CUMUL = 'Nombre cumulé de comptes', PAR_MOIS = 'Commandes par mois', OFFRE = 'Offre';
  const cartes = () => P().getByTestId('dashcard');
  const carte = (titre) => cartes().filter({ hasText: titre }).first();
  const bouton = (nom) => P().getByRole('button', { name: nom, exact: true });
  const menuT = () => P().getByRole('menu', { name: 'Ajouter un titre ou une zone de texte' });
  const fenetreQuestion = () => P().getByRole('dialog', { name: 'Choisissez par quoi vous voulez remplacer ceci' });

  async function api(method, chemin, data) {
    const r = await P().request.fetch(M.cfg.base + '/api' + chemin, { method, data });
    if (!r.ok()) throw new Error(`${method} ${chemin} -> ${r.status()} ${(await r.text()).slice(0, 300)}`);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  /** nombre de cartes du tableau de bord affiché > n */
  const plusDe = (n) => P().waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length > n, n, { timeout: 15000 });
  /** frappe lettre à lettre répartie de t0 (1re lettre) à t1 (dernière), dans un champ de formulaire (pas d'Échap) */
  async function frappe(t0, t1, txt) {
    await at(t0); anchor(t0);
    const n = txt.length;
    for (let i = 0; i < n; i++) {
      await at(t0 + (t1 - t0) * i / Math.max(1, n - 1));
      await P().keyboard.type(txt[i]);
    }
    anchor(t1);
  }
  /** glisser (react-grid-layout) : le curseur est déjà sur `de` ; appui à t0 - 0,15, mouvement t0 → t1, relâché à t1.
   *  (anchors à t0 et t1 seulement : chaque début de survol t - dur doit rester ≥ 0,06 s après l'anchor précédent) */
  async function glisser(t0, t1, de, vers) {
    const page = P();
    await at(t0 - 0.15);
    await page.mouse.move(de.x, de.y); await page.mouse.down(); await sleep(150);
    anchor(t0);
    await M.moveTo(vers.x, vers.y, M.DEBUG ? 0.6 : Math.max(0.3, t1 - t0 - 0.1));
    await sleep(100); await page.mouse.up();
    anchor(t1);
    await sleep(350);
  }
  /** défilement vertical du conteneur de la page (diagnostic) */
  const defilement = () => P().evaluate(() => [...document.querySelectorAll('*')].filter(e => e.scrollTop > 0).map(e => (e.getAttribute('data-testid') || e.tagName) + ':' + Math.round(e.scrollTop)).join(' ') || '0');
  /** remet la page en haut (en repassant en édition à 137,9, la grille défile seule de ≈ 85 px, en --debug comme en prise
   *  réelle ; l'original reste en haut, et le titre glissé tout en haut serait caché sous l'en-tête). Le style
   *  overflow-anchor:none posé avant n'y change rien (essai r3), il est inoffensif. */
  const hautDePage = async () => {
    const d = await P().evaluate(() => { const c = document.querySelector('[data-testid=dashboard-parameters-and-cards]');
      const d = c ? c.scrollTop : 0; if (c && d) c.scrollTo({ top: 0, behavior: 'instant' }); return Math.round(d); });
    if (d) await P().waitForFunction(() => !(document.querySelector('[data-testid=dashboard-parameters-and-cards]')?.scrollTop > 0), null, { timeout: 3000 }).catch(() => {});
    return d;
  };
  /** disposition (onglet affiché) : titre, x, y, l, h (px) */
  async function disposition() {
    const r = [];
    for (const c of await cartes().all()) {
      const b = await c.boundingBox(); if (!b) continue;
      r.push([(await c.innerText().catch(() => '')).split('\n')[0].slice(0, 30), Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]);
    }
    return r;
  }

  return {
    // ------------------------------------------------------------------ amorce SANS tempo (SUPPRIMÉE à la fusion)
    async b_amorce() {
      const page = P();
      try { await require('./scenes_a.js').visiterRecents(M); } catch (e) { log('visiterRecents indisponible :', e.message); }
      const d = await api('POST', '/dashboard', { name: "Tableau de bord d'exemple", collection_id: 5 });
      await api('PUT', `/dashboard/${d.id}`, { tabs: [], dashcards: [
        { id: -1, card_id: 44, col: 0, row: 0, size_x: 12, size_y: 6 },
        { id: -2, card_id: 48, col: 12, row: 0, size_x: 12, size_y: 6 },
        { id: -3, card_id: 49, col: 0, row: 6, size_x: 12, size_y: 6 },
        { id: -4, card_id: 42, col: 12, row: 6, size_x: 12, size_y: 6 } ] });
      await page.goto(M.cfg.base + `/dashboard/${d.id}`);
      await carte(CUMUL).getByText('Created At: Trimestre').waitFor({ timeout: 30000 });
      await page.getByLabel('Modifier le tableau de bord').click();
      await bouton('Sauvegarder').waitFor({ timeout: 15000 });
      await page.getByRole('button', { name: 'Ajouter des questions' }).click();
      await page.getByRole('menuitem', { name: SOMME }).waitFor({ timeout: 15000 });
      await sleep(1500);
      const cu = await carte(CUMUL).boundingBox();                       // = position finale du curseur de la partie A
      await M.moveTo(cu.x + cu.width * 0.47, cu.y + cu.height + 16, 0.05);
      await sleep(500); await shot('depart');
      M.recaler(105.0);
    },

    // 105,0 → 113,9 s — phrases 25-26 (« okay, let's add a heading, press on T and let's call it Sales Analysis… »)
    async b_titre() {
      const page = P();
      await at(105.0); await shot('depart_partie_b');                  // anchor(105.0) : posé par la fin de la partie A
      const T = page.getByRole('button', { name: 'Ajouter un titre ou une zone de texte' });
      await hoverAt(106.5, T, { dur: 0.5 });
      await clickAt(106.9, T, { dur: 0.12 });
      const titre = menuT().getByRole('menuitem', { name: 'Titre' });
      await titre.waitFor({ timeout: 10000 }); anchor(107.0);
      await hoverAt(107.25, titre, { dur: 0.15 });
      const n = await cartes().count();
      await clickAt(108.35, titre, { dur: 0.2 });
      await plusDe(n); anchor(108.5);
      await frappe(109.4, 112.5, 'Analyse des ventes');                // « Sales Analysis » (109,4 → 112,5)
      await shot('titre_saisi');
      const cu = await carte(CUMUL).boundingBox();
      await hoverAt(113.0, null, { xy: { x: cu.x + cu.width * 0.4, y: cu.y + cu.height - 60 }, dur: 0.4 });
    },

    // 113,9 → 133,0 s — phrases 27-31 (« …let's add some text… You can use markdown… heading one, and here are some text… »)
    async b_texte() {
      const page = P();
      const T = page.getByRole('button', { name: 'Ajouter un titre ou une zone de texte' });
      await hoverAt(114.25, T, { dur: 0.6 });
      await clickAt(114.6, T, { dur: 0.12 });
      const texte = menuT().getByRole('menuitem', { name: 'Texte' });
      await texte.waitFor({ timeout: 10000 }); anchor(114.75);
      await hoverAt(115.0, texte, { dur: 0.18 });
      const n = await cartes().count();
      await clickAt(115.2, texte, { dur: 0.1 });
      await plusDe(n); await sleep(400); anchor(115.3);
      const carteTexte = cartes().last();
      const zone = carteTexte.locator('textarea').first();
      await clickAt(116.6, (await M.vis(zone)) ? zone : carteTexte, { dur: 0.7, ox: 0.3, oy: 0.4 });
      await frappe(117.0, 119.6, '# titre 1');                          // « # heading 1 »
      await at(120.8); await page.keyboard.press('Enter'); anchor(120.8);
      await frappe(121.2, 126.9, 'Ce tableau de bord porte sur les ventes');   // « This Dashboard is about sales »
      await shot('texte_saisi');
      const tb = await carteTexte.boundingBox();
      await hoverAt(127.8, null, { xy: { x: tb.x + tb.width + 60, y: tb.y + tb.height * 0.45 }, dur: 0.7 });
      await clickAt(129.35, null, { xy: { x: tb.x + tb.width + 75, y: tb.y + tb.height * 0.55 }, dur: 0.4 });   // clic hors de la carte (QA : Markdown rendu à 129,5 dans l original)
      await sleep(300); await shot('texte_rendu');
      // molette vers le bas (130,5 → 131,0)
      await at(130.5); anchor(130.5);
      for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 32); await sleep(M.DEBUG ? 30 : 90); }
      anchor(131.0); log('défilement', 'anchor(131.0', await defilement());
    },

    // 133,0 → 138,0 s — phrases 31-33 (« And when you save it, you can see this is the heading and this is the text… let's edit again »)
    async b_enregistrer() {
      const page = P();
      const sauver = bouton('Sauvegarder');
      await hoverAt(133.0, sauver, { dur: 0.9 });
      await clickAt(133.6, sauver, { dur: 0.15 });
      const modifier = page.getByLabel('Modifier le tableau de bord');
      await modifier.waitFor({ timeout: 20000 });
      await carte('titre 1').waitFor({ timeout: 15000 });
      anchor(134.0); await shot('lecture'); log('défilement', 'anchor(134.0', await defilement());
      const tb = await carte('titre 1').boundingBox();
      // on contourne les graphiques par la droite : survolés pendant leur rendu, ils gardent une infobulle orpheline
      const gl = await page.getByTestId('dashboard-grid').boundingBox();
      await hoverAt(134.3, null, { xy: { x: gl.x + gl.width + 45, y: tb.y - 40 }, dur: 0.22 });
      await hoverAt(134.6, null, { xy: { x: tb.x + tb.width * 0.7, y: tb.y + tb.height * 0.45 }, dur: 0.25 });
      const ligne = carte('titre 1').getByText('Ce tableau de bord porte sur les ventes');
      await hoverAt(135.6, ligne, { ox: 0.05, dur: 0.6 });              // original : sélection parasite du texte (non rejouée)
      await hoverAt(136.25, ligne, { ox: 0.6, dur: 0.55 });
      // pas d'« ancrage du défilement » de Chromium quand l'en-tête d'édition s'insère au-dessus de la grille (sinon ≈ 85 px)
      await page.addStyleTag({ content: '[data-testid=dashboard-parameters-and-cards]{overflow-anchor:none}' }).catch(() => {});
      await hoverAt(137.25, modifier, { dur: 0.8 });
      await clickAt(137.9, modifier, { dur: 0.1 });
      await sauver.waitFor({ timeout: 15000 });
      const ecarts = [];                                                 // le défilement parasite arrive pendant le rendu
      for (let i = 0; i < 12; i++) { ecarts.push(await hautDePage()); await sleep(40); }
      await carte(CUMUL).waitFor({ timeout: 15000 });
      ecarts.push(await hautDePage()); log('défilement remis à 0 (édition) :', ecarts.join(','));
      anchor(138.0); await shot('edition_2'); log('défilement', 'anchor(138.0', await defilement());
    },

    // 138,0 → 147,0 s — phrases 33-35 (« okay, and let's move them up here »)
    async b_deplacer() {
      const page = P();
      // carte titre repérée par son conteneur (pendant l'édition du titre, son texte est dans un champ : hasText échoue)
      const titre = cartes().filter({ has: page.getByTestId('editing-dashboard-heading-container') }).first();
      log('défilement remis à 0 (avant glisser) :', await hautDePage());
      const hb = await titre.boundingBox();
      // prise par la marge BASSE de la carte titre : le texte du titre (h2) annule le glisser en 0.65 (sélection de texte)
      const de = { x: hb.x + hb.width * 0.76, y: hb.y + hb.height - 3 };
      await hoverAt(138.5, null, { xy: de, dur: 0.4 });
      const haut = (await carte(NB).boundingBox()).y;                    // 1re rangée de la grille
      await glisser(139.9, 140.9, de, { x: de.x, y: de.y - (hb.y - haut) });
      log('après titre :', JSON.stringify(await disposition())); log('défilement après titre', await defilement()); await shot('titre_en_haut');
      const ct = carte('titre 1');
      const tb = await ct.boundingBox();
      const hb2 = await titre.boundingBox();
      // prise par la marge DROITE de la carte texte, près du bas visible (l'aperçu Markdown annule le glisser en 0.65)
      // (au-dessus de la zone de la poignée de redimensionnement, 40 px du coin bas-droit, et dans la fenêtre)
      const de2 = { x: tb.x + tb.width - 6, y: Math.min(tb.y + tb.height - 52, 860) };
      await hoverAt(141.8, null, { xy: de2, dur: 0.8 });
      await glisser(142.2, 143.9, de2, { x: de2.x + 10, y: de2.y - (tb.y - (hb2.y + hb2.height + 6)) });
      log('après texte :', JSON.stringify(await disposition())); await shot('texte_en_haut');
      // élargir la carte texte (poignée bas-droit) de 12 à 24 colonnes
      const g = await page.getByTestId('dashboard-grid').boundingBox();
      const tb2 = await ct.boundingBox();
      const p0 = { x: tb2.x + tb2.width - 4, y: tb2.y + tb2.height - 4 };   // coin bas-droit = poignée de redimensionnement
      await hoverAt(144.45, null, { xy: p0, dur: 0.45 });
      await glisser(144.6, 145.5, p0, { x: g.x + g.width + 8, y: p0.y });
      log('après élargissement :', JSON.stringify(await disposition())); await shot('texte_large');
      await hoverAt(146.6, null, { xy: { x: g.x + g.width * 0.7, y: p0.y - 20 }, dur: 0.8 });
    },

    // 147,0 → 158,0 s — phrases 35-38 (« …the preset layouts that we have under the section here », « Let's create a new tab and
    // let's select the section », « …several layout options », « let's select the first one… four cards and the heading »)
    async b_onglet_section() {
      const page = P();
      const section = page.getByRole('button', { name: 'Ajouter une section' });
      await hoverAt(148.0, section, { dur: 0.9 });
      await clickAt(148.6, section, { dur: 0.1 });
      const grille = page.getByRole('menu', { name: 'Ajouter une section' }).getByRole('menuitem', { name: 'Grille de KPI' });
      await grille.waitFor({ timeout: 10000 }); anchor(148.75); await shot('menu_section');
      const hb = await cartes().filter({ has: page.getByTestId('editing-dashboard-heading-container') }).first().boundingBox();
      // clic ailleurs (juste au-dessus du titre : un clic SUR le titre ne ferme pas le menu en 0.65) : ferme le menu
      await clickAt(150.0, null, { xy: { x: hb.x + hb.width * 0.54, y: hb.y - 14 }, dur: 0.7 });
      if (!(await grille.waitFor({ state: 'hidden', timeout: 2000 }).then(() => true).catch(() => false))) {
        log('menu des sections encore ouvert : Échap'); await page.keyboard.press('Escape');
        await grille.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
      }
      const plus = page.getByRole('button', { name: 'Créer un nouvel onglet' });
      await clickAt(151.05, plus, { dur: 0.75 });
      await page.getByRole('tab', { name: 'Onglet 2', selected: true }).waitFor({ timeout: 10000 });
      await page.getByRole('button', { name: 'Ajouter un graphique' }).waitFor({ timeout: 10000 }).catch(() => {});
      anchor(151.25); await shot('onglet_2');
      await hoverAt(152.25, section, { dur: 0.9 });
      await clickAt(152.65, section, { dur: 0.1 });
      await grille.waitFor({ timeout: 10000 }); anchor(152.75); await shot('menu_section_2');
      await hoverAt(156.0, grille, { dur: 0.5, oy: 0.4 });
      await clickAt(156.9, grille, { dur: 0.1, oy: 0.4 });
      await page.waitForFunction(() => document.querySelectorAll('[data-testid=dashcard]').length >= 5, null, { timeout: 15000 });
      await page.getByRole('button', { name: 'Sélectionner une question' }).nth(3).waitFor({ timeout: 10000 });
      anchor(157.0); await shot('section_inseree');
    },

    // 158,0 → 175,5 s — phrases 38-40 (« …so this will be way easier… », « So let's type the heading here… »)
    async b_titre_section() {
      const page = P();
      const hb = await cartes().first().boundingBox();
      await hoverAt(158.0, null, { xy: { x: hb.x + hb.width * 0.72, y: hb.y + 2 }, dur: 0.8 });   // immobile sur le haut du titre
      await frappe(169.4, 174.3, 'Saisissez votre titre ici');         // « Here Type your heading »
      await shot('titre_section');
    },

    // 175,5 → 186,6 s — phrases 40-43 (« …you can add a question to each card by pressing on the card… »)
    async b_questions() {
      const page = P();
      const vide = (k) => cartes().nth(k).getByRole('button', { name: 'Sélectionner une question' });   // 1 HG, 2 HD, 3 BG, 4 BD
      let dernier = 174.3;                                                // dernier anchor (fin de la saisie du titre)
      const choisir = async (k, tSurvol, tClic, nom, tSurvolQ, tClicQ) => {
        await hoverAt(tSurvol, vide(k), { dur: Math.min(0.8, tSurvol - dernier - 0.07) });
        await clickAt(tClic, vide(k), { dur: 0.1 });
        const ligne = fenetreQuestion().getByText(nom, { exact: true });
        if (!(await ligne.isVisible().catch(() => false))) {
          await fenetreQuestion().getByText('Collection de tableaux de bord', { exact: true }).first().waitFor({ timeout: 10000 }).catch(() => {});
          if (!(await ligne.isVisible().catch(() => false))) await fenetreQuestion().getByText('Collection de tableaux de bord', { exact: true }).first().click();
        }
        await ligne.waitFor({ timeout: 10000 }); anchor(tClic + 0.3);
        await hoverAt(tSurvolQ, ligne, { dur: Math.min(0.6, tSurvolQ - tClic - 0.37), ox: 0.3 });
        await clickAt(tClicQ, ligne, { dur: 0.1, ox: 0.3 });
        await fenetreQuestion().waitFor({ state: 'hidden', timeout: 10000 });
        await carte(nom).waitFor({ timeout: 15000 });
        anchor(tClicQ + 0.2); dernier = tClicQ + 0.2;
      };
      await choisir(1, 176.0, 176.85, CUMUL, 178.0, 178.55);
      await shot('carte_hg');
      await choisir(2, 179.75, 180.65, NB, 181.5, 181.85);
      await choisir(4, 182.5, 182.65, PAR_MOIS, 183.5, 184.0);
      await choisir(3, 184.75, 184.9, OFFRE, 186.25, 186.4);
      log('section remplie :', JSON.stringify(await disposition())); await shot('section_remplie');
    },

    // 186,6 → 202,5 s — phrases 43-45 (« Now of course we can add a filter from here… », « …adjust the width of the dashboard
    // if you want to make it full width or you don't want… »). Zoom ×2 de montage 187,1 → 194,8 (barre d'outils en haut à droite).
    async b_filtre_largeur() {
      const page = P();
      const filtre = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      await hoverAt(187.0, filtre, { dur: 0.33 });
      await clickAt(187.3, filtre, { dur: 0.1 });
      const date = page.getByText('Sélecteur de date', { exact: true }).last();
      await date.waitFor({ timeout: 10000 }); anchor(187.45); await shot('popover_filtre');
      await hoverAt(188.5, date, { dur: 0.6 });                         // original : « Time »
      await at(191.9); await page.keyboard.press('Escape'); anchor(191.9);
      await date.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      const largeur = page.getByRole('button', { name: 'Basculer la largeur' });
      await hoverAt(192.5, largeur, { dur: 0.45 });
      await clickAt(192.85, largeur, { dur: 0.1 });
      const fen = page.getByRole('dialog', { name: 'Basculer la largeur' });
      const piste = fen.locator('label').first();
      await piste.waitFor({ timeout: 10000 }); anchor(193.0);
      await hoverAt(193.25, piste, { dur: 0.18, ox: 0.12 });
      await clickAt(193.85, piste, { dur: 0.1, ox: 0.12 });            // Pleine largeur : activée
      await sleep(M.DEBUG ? 600 : 150); anchor(194.0); await shot('pleine_largeur');
      log('pleine largeur :', await fen.getByRole('switch').isChecked().catch(e => e.message));
      await hoverAt(195.25, piste, { dur: 0.6, ox: 0.12 });             // l'interrupteur s'est déplacé à droite
      await clickAt(196.1, piste, { dur: 0.15, ox: 0.12 });            // … désactivée
      await sleep(M.DEBUG ? 600 : 150); anchor(196.25); await shot('largeur_normale');
      log('pleine largeur :', await fen.getByRole('switch').isChecked().catch(e => e.message));
      const g = await page.getByTestId('dashboard-grid').boundingBox();
      const repos = { x: g.x + g.width + 29, y: 221 };
      await hoverAt(196.5, null, { xy: repos, dur: 0.18 });
      await clickAt(201.25, null, { xy: repos, dur: 0.1 });            // la fenêtre « Pleine largeur » se ferme (original 201,25)
      await piste.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    },

    // 202,5 → 209,7 s — phrases 46-47 (« Now on the card level you can edit each card, you can move them to another tab, let's
    // for example move this one to tab number one »). Zoom ×2 de montage 204,4 → 211,2 autour de la barre d'icônes de la carte.
    async b_deplacer_onglet() {
      const page = P();
      const cu = carte(CUMUL);
      const b = await cu.boundingBox();
      await hoverAt(203.25, null, { xy: { x: b.x + b.width * 0.95, y: b.y + 38 }, dur: 0.75 });   // la barre d'icônes apparaît
      const icone = cu.locator('.Icon-move_card').first();
      await hoverAt(204.9, icone, { dur: 0.9 });
      await clickAt(205.15, icone, { dur: 0.1 });
      const onglet1 = page.getByRole('menuitem', { name: 'Onglet 1' });
      await onglet1.waitFor({ timeout: 10000 }); anchor(205.3); await shot('menu_deplacer');
      await hoverAt(206.75, onglet1, { dur: 0.7, ox: 0.25 });
      await hoverAt(207.7, onglet1, { dur: 0.5, ox: 0.4 });
      await clickAt(208.6, onglet1, { dur: 0.4, ox: 0.3 });
      await cu.waitFor({ state: 'detached', timeout: 10000 });
      await page.getByText(/^Carte déplacée/).first().waitFor({ timeout: 10000 }).catch(() => {});
      anchor(208.75);
      await hoverAt(209.25, carte(OFFRE), { ox: 0.53, oy: 0.45, dur: 0.4 });   // box() attend la fin de la remontée d'« Offre »
      await at(209.7); anchor(209.7);
      if (M.DEBUG) await sleep(500);
      log('DISPOSITION FINALE onglet 2 :', JSON.stringify(await disposition()));
      log('URL fin :', page.url());
      await shot('fin_partie_b');
      if (process.env.DOC_B) {                 // documentation seulement (DOC_B=1) : grille exacte des 2 onglets après Sauvegarder
        await page.getByRole('tab', { name: 'Onglet 1' }).click(); await sleep(1500); await shot('doc_onglet_1');
        log('DOC onglet 1 (px) :', JSON.stringify(await disposition()));
        await bouton('Sauvegarder').click(); await page.getByLabel('Modifier le tableau de bord').waitFor({ timeout: 20000 });
        const id = page.url().match(/dashboard\/(\d+)/)[1];
        const d = await api('GET', `/dashboard/${id}`);
        log('DOC onglets :', JSON.stringify(d.tabs.map(t => [t.id, t.name, t.position])), 'width :', d.width);
        for (const c of d.dashcards) log('DOC carte', JSON.stringify({ tab: c.dashboard_tab_id, card: c.card_id, col: c.col, row: c.row, size_x: c.size_x, size_y: c.size_y, vs: c.visualization_settings.text || c.visualization_settings.virtual_card?.display || '' }));
      }
    },
  };
};
