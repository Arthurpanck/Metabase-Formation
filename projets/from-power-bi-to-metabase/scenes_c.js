/**
 * « From Power BI to Metabase » (040) — PARTIE C (344,1 s → fin 446 s), rejouée dans Metabase 0.65.6.1 en français.
 * Plage : carte de section « Dashboard » (344,1-348,6) et Power BI n°5 (348,6-360,57) : rien à filmer (la fenêtre Metabase est
 * masquée au montage) ; on y fait SANS TEMPO la navigation vers l'accueil. Passage Metabase M5 360,57 → 427,67 ; ensuite face
 * cam et carte de fin (rien à filmer).
 * Instants = vidéo d'origine (storyboard.json, revérifiés à 4-10 i/s : voir NOTES_C.md). hoverAt(arrivée) puis
 * clickAt(clic, …, { dur: 0.05-0.1 }) ; glissers : appui, trajet, maintien, relâché aux instants de l'original.
 * c_amorce (sans tempo, SUPPRIMÉE à la fusion) : une page de question ouverte (comme la fin de la partie B), recaler(344,1).
 * Écarts 0.65 (détail dans NOTES_C.md) : menu « Nouveau » à 5 entrées (« Tableau de bord » en 4e) ; nom tapé (l'original prend
 * une suggestion du navigateur) ; sélecteur de collection en colonnes ; barre latérale des questions fermée par son bouton
 * (« Fermer la barre latérale », étape en plus, faite vite) ; colonne « Account → Country » ; « Connexion automatique ».
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const NOM = 'Exemple de tableau de bord', COLL = "Collection de l'entreprise", TITRE = "Vue d'ensemble", FILTRE = 'Emplacement';
  const SA = 'Sièges actifs', AA = 'Abonnements actifs', SI = 'Sièges inactifs', AI = 'Abonnements inactifs',
    NE = "Nombre d'événements", AM = 'Abonnements actifs par mois', SP = 'Somme des paiements par pays';
  /** coordonnées d'une image de l'original (1920×1080, fenêtre 1614 px à x 153, y 123) -> px CSS du viewport 1600×827 */
  const css = (fx, fy) => ({ x: Math.round((fx - 153) * 1600 / 1614), y: Math.round((fy - 123) * 1600 / 1614) });
  const cartes = () => P().getByTestId('dashcard');
  const carte = (titre) => cartes().filter({ has: P().getByText(titre, { exact: true }) }).first();
  const bouton = (nom) => P().getByRole('button', { name: nom, exact: true });
  const sauvegarder = () => bouton('Sauvegarder');
  const lateral = () => P().getByTestId('add-card-sidebar');
  const question = (nom) => lateral().getByRole('menuitem', { name: nom, exact: true });
  const nbCartes = () => cartes().count();
  const chargement = () => P().waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'),
    null, { timeout: 30000 }).catch(() => log('chargement encore en cours'));
  const pt = async (loc, fx, fy, dx = 0, dy = 0) => { const b = await loc.boundingBox(); return { x: b.x + b.width * fx + dx, y: b.y + b.height * fy + dy }; };

  /** disposition (titre, x, y, l, h en px) des cartes du tableau de bord */
  async function disposition() {
    return P().evaluate(() => [...document.querySelectorAll('[data-testid=dashcard-container]')].map(e => {
      const b = e.getBoundingClientRect();
      return [e.innerText.split('\n').slice(0, 2).join(' / ').slice(0, 32), Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)];
    }));
  }
  /** disposition finale de l'original (2 × 2 indicateurs à gauche, carte à droite, histogramme et courbe dessous) */
  function verifierDisposition(d, avecTitre) {
    const p = (t) => d.find(x => x[0].includes(t));
    const sa = p(SA), aa = p(AA), si = p(SI), ai = p(AI), sp = p(SP), ne = p(NE), am = p(AM);
    const ok = sa && aa && si && ai && sp && ne && am && sa[2] === aa[2] && sa[2] === sp[2] && si[2] > sa[2] && si[2] === ai[2]
      && si[1] === sa[1] && ai[1] === aa[1] && sp[1] > aa[1] && ne[2] > si[2] && ne[2] === am[2] && am[1] === sp[1]
      && (!avecTitre || d.some(x => x[0] === '' && x[2] < sa[2]));
    log(ok ? 'disposition conforme' : 'ATTENTION disposition NON conforme');
  }
  /** conteneur de défilement de la grille (édition comme lecture) */
  const defilement = () => P().evaluate(() => { const c = document.querySelector('[data-testid=dashboard-parameters-and-cards]'); return c ? Math.round(c.scrollTop) : -1; });
  /** ligne « Modifié il y a … par … » sous le titre (PIÈGES v25) : masquée à chaque rendu */
  async function masquerRevision() {
    await P().evaluate(() => {
      if (window.__sansRevision) return; window.__sansRevision = true;
      const f = () => document.querySelectorAll('div,span,button').forEach(e => {
        if (e.children.length === 0 && /^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  /** titres de cartes et cellules « Page URL » = liens : bulle d'URL de Chrome quand le curseur les survole (PIÈGES v32) ;
   *  jamais cliqués ici */
  async function sansBulleUrl() {
    await P().evaluate(() => {
      if (window.__sansBulle) return; window.__sansBulle = true;
      const f = () => document.querySelectorAll('[data-testid=dashcard] a[href], [data-testid=cell-data] a[href]').forEach(a => a.removeAttribute('href'));
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    });
  }
  /** glisser (react-grid-layout) : le curseur est déjà sur `de` ; appui à t0, trajet jusqu'à t1 (arrivée sur `vers`),
   *  maintien jusqu'à tLacher, relâché */
  async function glisser(t0, t1, tLacher, de, vers) {
    const page = P();
    await at(t0 - 0.15);
    await page.mouse.move(de.x, de.y); await page.mouse.down();
    await sleep(150);                       // react-grid-layout : début du glisser pris en compte avant le 1er mouvement
    anchor(t0);
    await M.moveTo(vers.x, vers.y, M.DEBUG ? 0.4 : Math.max(0.2, t1 - t0 - 0.05));
    anchor(t1);
    await at(tLacher);
    await page.mouse.move(vers.x + 1, vers.y + 1, { steps: 2 });   // petit mouvement final, relâché au repos
    await page.mouse.up();
    anchor(tLacher);
    await sleep(250);
  }
  /** déplacement rectiligne à vitesse constante, par pas de ≤ 20 px, chacun suivi d'une image affichée (requestAnimationFrame) :
   *  react-grid-layout calcule chaque position du glisser sur la disposition déjà rendue ; des mouvements plus rapides que le
   *  rendu, ou en arc, réordonnent les cartes que le titre traverse. Garde la position du curseur du moteur. */
  async function droit(de, vers, dur) {
    const page = P();
    const k = Math.max(20, Math.ceil(Math.hypot(vers.x - de.x, vers.y - de.y) / 20)), st = Date.now();
    for (let i = 1; i <= k; i++) {
      await M.moveTo(de.x + (vers.x - de.x) * i / k, de.y + (vers.y - de.y) * i / k, 0.017);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
      const w = st + (i / k) * dur * 1000 - Date.now(); if (w > 0) await sleep(w);
    }
  }
  /** rattrape le retard de la prise (CPU chargé : ajouts de cartes, rendus) avant un geste dont la durée réelle compte (frappe,
   *  glisser, survol tenu) : si at(t) rend la main sans attendre, l'horloge du tempo est recalée sur t (PIÈGES v4 ; les ancres
   *  gardent leur référence, le montage reste juste). Sans effet en --debug. */
  async function resync(t) {
    const d = Date.now(); await at(t);
    if (!M.DEBUG && Date.now() - d < 5) { M.recaler(t); log('recalé à', t); }
  }
  /** infobulle ECharts / carte visible ? */
  const infobulles = () => P().locator('[role=tooltip]').filter({ visible: true }).count().catch(() => 0);

  // ---------------------------------------------------------------- carte du monde : pays repérés par leur code ISO
  /** point intérieur du pays `code` (ISO_A2) sur la carte des régions : le chemin d'indice i correspond à geoJson.features[i]
   *  (composant React parent) ; point le plus proche de (fx, fy) de la boîte du pays où elementFromPoint renvoie ce chemin */
  async function pays(code, fx = 0.5, fy = 0.5) {
    // la carte se redessine après chaque filtre (vide quelques centaines de ms en prise) : on réessaie jusqu'à 15 s
    let r = null;
    for (const fin = Date.now() + 15000; !r && Date.now() < fin; ) { r = await paysUneFois(code, fx, fy); if (!r) await sleep(150); }
    if (!r) throw new Error('pays introuvable ' + code);
    return r;
  }
  async function paysUneFois(code, fx, fy) {
    return P().evaluate(([code, fx, fy]) => {
      const paths = [...document.querySelectorAll('[data-testid=choropleth-feature]')];
      if (!paths.length) return null;
      const k = Object.keys(paths[0]).find(k => k.startsWith('__reactFiber'));
      let f = paths[0][k]; while (f && !(f.memoizedProps && f.memoizedProps.geoJson)) f = f.return;
      if (!f) return null;
      const i = f.memoizedProps.geoJson.features.findIndex(x => x.properties.ISO_A2 === code);
      const p = paths[i]; if (!p) return null;
      const b = p.getBoundingClientRect();
      const cx = b.x + b.width * fx, cy = b.y + b.height * fy;
      let best = null;
      for (let rr = 0; rr < Math.max(b.width, b.height); rr += 2) {
        for (let a = 0; a < 24; a++) {
          const x = cx + rr * Math.cos(a * Math.PI / 12), y = cy + rr * Math.sin(a * Math.PI / 12);
          if (document.elementFromPoint(x, y) === p) { best = { x, y }; break; }
        }
        if (best) break;
      }
      return best && { ...best, nom: f.memoizedProps.geoJson.features[i].properties.NAME };
    }, [code, fx, fy]).catch(() => null);
  }
  /** carte du monde redessinée (chemins des pays présents) */
  const carteDessinee = () => P().waitForFunction(() => document.querySelectorAll('[data-testid=choropleth-feature]').length > 100,
    null, { timeout: 20000, polling: 100 }).catch(() => log('carte du monde non redessinée'));

  return {
    // ------------------------------------------------------------ amorce SANS tempo (SUPPRIMÉE à la fusion)
    async c_amorce() {
      const page = P();
      // état de la fin de la partie B : une question ouverte
      await page.goto(M.cfg.base + '/question/' + require('./ids.json').questions[SP]);
      await page.getByTestId('choropleth-feature').first().waitFor({ timeout: 30000 }).catch(() => {});
      await sleep(1000);
      await shot('amorce');
      M.recaler(344.1); anchor(344.1);
    },

    // 344,1 → 360,57 : carte « Dashboard » puis Power BI n°5 (fenêtre Metabase masquée au montage) : retour à l'accueil
    async c_accueil() {
      const page = P();
      await at(349.0); anchor(349.0);
      await page.goto(M.cfg.base + '/');
      await bouton('Nouveau').first().waitFor({ timeout: 30000 }).catch(() => page.getByRole('button', { name: 'Nouveau' }).first().waitFor({ timeout: 30000 }));
      await page.getByText(/^(Examples|Exemples)$/).first().waitFor({ timeout: 30000 }).catch(() => {});
      await sleep(1500);
      // curseur de départ : original (1265, 326) dans l'image à 360,6
      const d = css(1265, 326);
      await M.moveTo(d.x, d.y, 0.05);
      await sleep(300);
      anchor(349.1);
      await shot('accueil');
      await at(360.4); anchor(360.4);
    },

    // 360,57 → 369,0 : « …press on New, and then Dashboard, give it a name, and select the collection… »
    async c_nouveau() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await hoverAt(361.2, nouveau, { dur: 0.6, ox: 0.6 });
      await clickAt(361.3, nouveau, { dur: 0.05, ox: 0.6 });
      const tdb = page.getByRole('menuitem', { name: /Tableau de bord/ }).first();
      await tdb.waitFor({ timeout: 10000 });
      anchor(361.45); await shot('menu_nouveau');
      await hoverAt(362.1, tdb, { dur: 0.5, ox: 0.4 });
      await clickAt(362.55, tdb, { dur: 0.05, ox: 0.4 });
      const fen = page.getByRole('dialog').filter({ hasText: 'Nouveau tableau de bord' }).filter({ visible: true }).last();
      const nom = fen.getByLabel('Nom', { exact: true });
      await nom.waitFor({ timeout: 10000 });
      anchor(362.7);
      // l'original reste à droite (1597, 307) puis descend vers le champ (suggestion du navigateur 363,5-363,8)
      const r0 = css(1597, 307);
      await hoverAt(362.95, null, { xy: r0, dur: 0.3 });
      await shot('fenetre_nouveau');
      const nb = await box(nom, 0.62, 0.5);
      await hoverAt(363.3, null, { xy: { x: nb.x, y: nb.y + 34 }, dur: 0.3 });
      await nom.focus();
      // frappe rapide (l'original choisit une suggestion d'autocomplétion : nom rempli à 363,8)
      const d0 = 363.3, d1 = 364.1;
      await resync(d0); anchor(d0);
      for (let i = 0; i < NOM.length; i++) { await at(d0 + i * (d1 - d0) / (NOM.length - 1)); await page.keyboard.type(NOM[i]); }
      anchor(d1);
      const champColl = fen.getByTestId('collection-picker-button');
      await hoverAt(364.7, champColl, { dur: 0.5, ox: 0.3 });
      await clickAt(364.85, champColl, { dur: 0.05, ox: 0.3 });
      const choix = page.getByRole('dialog').filter({ hasText: 'Sélectionner une collection' }).filter({ visible: true }).last();
      const ligne = choix.getByText(COLL, { exact: true }).first();
      await ligne.waitFor({ timeout: 10000 });
      anchor(365.2); await shot('choix_collection');
      await hoverAt(365.9, ligne, { dur: 0.6, ox: 0.35 });
      await clickAt(366.3, ligne, { dur: 0.05, ox: 0.35 });
      const selectionner = choix.getByRole('button', { name: 'Sélectionner', exact: true });
      await hoverAt(367.15, selectionner, { dur: 0.7 });
      await clickAt(367.4, selectionner, { dur: 0.05 });
      await choix.waitFor({ state: 'hidden', timeout: 10000 });
      anchor(367.6);
      log('collection choisie :', await champColl.innerText().catch(() => '?'));
      const creer = fen.getByRole('button', { name: 'Créer', exact: true });
      await hoverAt(368.0, creer, { dur: 0.35 });
      await shot('fenetre_remplie');
      await clickAt(368.4, creer, { dur: 0.05 });
      const graphique = page.getByRole('button', { name: 'Ajouter un graphique' });
      await graphique.waitFor({ timeout: 20000 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).first().waitFor({ timeout: 20000 });
      await masquerRevision();
      anchor(368.95); await shot('edition_vide');
    },

    // 369,0 → 374,5 : « And then you can add the question that you already saved. », « Let's select several questions from here. »
    async c_cartes() {
      const page = P();
      const graphique = page.getByRole('button', { name: 'Ajouter un graphique' });
      await hoverAt(369.55, graphique, { dur: 0.5 });
      await clickAt(369.7, graphique, { dur: 0.05 });
      await question(SP).waitFor({ timeout: 15000 });
      anchor(369.9); await shot('barre_questions');
      // ordre des clics de l'original (arrivée, clic) ; la liste 0.65 est alphabétique (l'ordre des cartes reste celui de l'original)
      const ajouts = [[370.7, 370.85, SA], [371.4, 371.57, AA], [371.75, 371.9, SI], [372.1, 372.25, AI],
        [372.45, 372.6, NE], [372.8, 372.95, AM], [373.4, 373.6, SP]];
      for (const [ta, tc, nom] of ajouts) {
        const n = await nbCartes();
        await hoverAt(ta, question(nom), { dur: nom === SA ? 0.5 : 0.25, ox: 0.3 });
        await clickAt(tc, question(nom), { dur: 0.05, ox: 0.3 });
        await page.waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length > n, n, { timeout: 15000 });
        anchor(tc + 0.1);
      }
      await shot('sept_cartes');
      log('défilement après ajout', await defilement());
      // le curseur quitte la liste vers la grille (original 374,0 : (1185, 783) ; 374,25 : (1073, 790))
      await hoverAt(374.0, null, { xy: css(1185, 783), dur: 0.35 });
      await chargement();
      // molette vers le haut (374,25 → 374,5)
      await resync(374.25); anchor(374.25);
      for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, -150); await sleep(M.DEBUG ? 30 : 50); }
      await sleep(120);
      anchor(374.5);
      log('défilement après molette', await defilement());
      log('disposition après ajout :', JSON.stringify(await disposition()));
      await shot('haut_grille');
    },

    // 374,5 → 381,0 : « And you can easily move and resize these cards to design your layout the way you like. »
    // carte du monde en haut à droite (375,0 → 376,4), « Sièges inactifs » sous « Sièges actifs » (377,0 → 377,85),
    // « Abonnements inactifs » à côté (379,0 → 380,5)
    async c_disposition() {
      const page = P();
      const cm = carte(SP), si = carte(SI), ai = carte(AI), sa = carte(SA), aa = carte(AA);
      // 1) carte du monde, saisie par sa ligne de titre (à droite du titre, à gauche des icônes)
      const mb = await cm.boundingBox();
      const de1 = { x: mb.x + mb.width * 0.42, y: mb.y + 16 };
      await hoverAt(374.75, null, { xy: { x: de1.x + 60, y: de1.y + 14 }, dur: 0.25 });
      await hoverAt(374.95, null, { xy: de1, dur: 0.2 });
      const cible1 = await si.boundingBox(), haut = await sa.boundingBox();
      await glisser(375.0, 375.75, 376.4, de1, { x: de1.x + (cible1.x - mb.x), y: de1.y + (haut.y - mb.y) });
      log('après carte du monde :', JSON.stringify(await disposition()));
      await shot('glisser_carte');
      // 2) « Sièges inactifs » (poussée sous la carte) -> sous « Sièges actifs »
      const sib = await si.boundingBox();
      const de2 = { x: sib.x + sib.width * 0.5, y: sib.y + sib.height * 0.4 };
      await hoverAt(376.75, null, { xy: { x: de2.x + 20, y: de2.y - 40 }, dur: 0.3 });
      await hoverAt(376.95, null, { xy: de2, dur: 0.2 });
      const sab = await sa.boundingBox();
      await glisser(377.0, 377.5, 377.85, de2, { x: de2.x + (sab.x - sib.x), y: de2.y + (sab.y + sab.height + 6 - sib.y) });
      log('après sièges inactifs :', JSON.stringify(await disposition()));
      await shot('glisser_si');
      // 3) « Abonnements inactifs » -> à droite de « Sièges inactifs »
      const sib2 = await si.boundingBox();
      await hoverAt(378.25, null, { xy: { x: sib2.x + sib2.width * 0.55, y: sib2.y + sib2.height * 0.45 }, dur: 0.2 });
      const aib = await ai.boundingBox();
      const de3 = { x: aib.x + aib.width * 0.35, y: aib.y + aib.height * 0.4 };
      await hoverAt(378.75, null, { xy: { x: de3.x - 30, y: de3.y - 20 }, dur: 0.45 });
      await hoverAt(378.95, null, { xy: de3, dur: 0.2 });
      const aab = await aa.boundingBox();
      await glisser(379.0, 379.6, 380.5, de3, { x: de3.x + (aab.x - aib.x), y: de3.y + (sib2.y - aib.y) });
      await sleep(300);
      const disp = await disposition();
      log('DISPOSITION :', JSON.stringify(disp));
      verifierDisposition(disp, false);
      await shot('disposition');
    },

    // 381,0 → 388,4 : « You can also add a text box or a title or description for your dashboard. »
    async c_titre() {
      const page = P();
      await resync(380.6);
      // la barre latérale se ferme (381,2 dans l'original) : bouton « Fermer la barre latérale » (étape 0.65, faite vite)
      const fermer = page.getByRole('button', { name: 'Fermer la barre latérale' });
      await hoverAt(381.0, fermer, { dur: 0.4 });
      await clickAt(381.1, fermer, { dur: 0.05 });
      await lateral().waitFor({ state: 'hidden', timeout: 10000 });
      await sleep(200);
      log('barre fermée :', JSON.stringify(await disposition()));
      anchor(381.25);
      const T = page.getByRole('button', { name: 'Ajouter un titre ou une zone de texte' });
      await hoverAt(381.7, T, { dur: 0.4 });                                  // infobulle (comme l'original)
      await clickAt(382.35, T, { dur: 0.05 });
      const menuT = page.getByRole('menu', { name: 'Ajouter un titre ou une zone de texte' });
      const titre = menuT.getByRole('menuitem', { name: 'Titre' });
      await titre.waitFor({ timeout: 10000 });
      anchor(382.45);
      await hoverAt(382.55, titre, { dur: 0.1 });
      const n = await nbCartes();
      await clickAt(382.65, titre, { dur: 0.05 });
      await page.waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length > n, n, { timeout: 15000 });
      await sleep(150);
      anchor(382.85); await shot('titre_ajoute');
      // le curseur descend sur la carte titre ajoutée en bas (original 383,0-383,25 : curseur texte sur le titre)
      const ht = await cartes().filter({ has: page.getByTestId('editing-dashboard-heading-container') }).first().boundingBox();
      await hoverAt(383.1, null, { xy: { x: ht.x + 230, y: ht.y + ht.height * 0.55 }, dur: 0.22 });
      // frappe « Vue d'ensemble » (383,15 → 383,7)
      const d0 = 383.15, d1 = 383.7;
      await resync(d0); anchor(d0);
      for (let i = 0; i < TITRE.length; i++) { await at(d0 + i * (d1 - d0) / (TITRE.length - 1)); await page.keyboard.type(TITRE[i]); }
      anchor(d1);
      const ct = cartes().filter({ has: page.getByTestId('editing-dashboard-heading-container') }).first();
      let hb = await ct.boundingBox();
      log('carte titre', JSON.stringify(hb), 'défilement', await defilement());
      log('avant glisser titre :', JSON.stringify(await disposition()));
      await shot('titre_saisi');
      // le curseur descend sous le titre puis le saisit par sa marge BASSE (PIÈGES v14)
      await hoverAt(384.0, null, { xy: { x: hb.x + 230, y: Math.min(hb.y + hb.height + 30, 815) }, dur: 0.4 });
      await hoverAt(384.5, null, { xy: { x: hb.x + 245, y: Math.min(hb.y + hb.height + 26, 815) }, dur: 0.4 });
      hb = await ct.boundingBox();
      const de = { x: hb.x + 220, y: hb.y + hb.height - 3 };
      await hoverAt(384.75, null, { xy: de, dur: 0.25 });
      // glisser vers le haut jusqu'à la rangée 0 (384,8 → 385,5, relâché 385,75). En 0.65 :
      // - le champ du titre, encore actif après la frappe, annule le glisser : il perd le focus juste avant l'appui (invisible) ;
      // - un glisser progressif à travers « Sièges inactifs » puis « Sièges actifs » les intervertit (cartes déjà déplacées à la
      //   main) : trajet régulier jusqu'à la rangée 7 (sous les indicateurs), puis saut rapide à la rangée 0 (2 événements), comme
      //   le saut de l'original (défilement de la page pendant le glisser, 385,25)
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
      const sab = await carte(SA).boundingBox(), neb = await carte(NE).boundingBox();
      const y7 = { x: de.x, y: de.y + (neb.y + 46 - hb.y) }, rang0 = { x: de.x, y: de.y - (hb.y - sab.y) + 2 };
      await at(384.8 - 0.15);
      await page.mouse.move(de.x, de.y); await page.mouse.down();
      await sleep(150);
      anchor(384.8);
      await droit(de, y7, 0.4);
      await at(385.25); anchor(385.25);
      await M.moveTo(rang0.x, rang0.y, 0.02);
      anchor(385.3);
      await at(385.75);
      await page.mouse.move(rang0.x + 1, rang0.y + 1, { steps: 2 });
      await page.mouse.up();
      anchor(385.75);
      await sleep(200);
      const disp = await disposition();
      log('après titre :', JSON.stringify(disp), 'défilement', await defilement());
      verifierDisposition(disp, true);
      await shot('titre_en_haut');
      // le curseur glisse le long du titre vers la droite, jusqu'à l'icône de filtre (386,0 → 387,75)
      hb = await ct.boundingBox();
      const filtre = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      const fb = await box(filtre);
      await hoverAt(386.25, null, { xy: { x: hb.x + 230, y: hb.y + hb.height * 0.5 }, dur: 0.4 });
      await hoverAt(387.0, null, { xy: { x: hb.x + 520, y: hb.y + hb.height * 0.5 - 2 }, dur: 0.7 });
      await hoverAt(387.75, null, { xy: { x: fb.x + 20, y: (fb.y + hb.y) / 2 + 10 }, dur: 0.7 });
    },

    // 388,0 → 397,5 : « Also, you can add filters. », « …let's add a region filter, and then we need to connect this filter to
    // the cards on your dashboard. »
    async c_filtre() {
      const page = P();
      await resync(387.8);
      const filtre = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      await hoverAt(388.45, filtre, { dur: 0.4 });                          // infobulle
      await clickAt(388.6, filtre, { dur: 0.05 });
      const item = (nom) => page.getByRole('menuitem', { name: new RegExp('^' + nom) }).first();
      await item(FILTRE).waitFor({ timeout: 10000 });
      anchor(388.75); await shot('menu_filtre');
      const fb = await box(filtre);
      await hoverAt(389.0, null, { xy: { x: fb.x, y: fb.y + 22 }, dur: 0.2 });
      await hoverAt(389.25, item('Regroupement temporel'), { dur: 0.25, ox: 0.6 });
      await hoverAt(389.5, item('Regroupement temporel'), { dur: 0.2, ox: 0.5, dy: 6 });
      await hoverAt(389.9, item(FILTRE), { dur: 0.35, ox: 0.45 });
      await clickAt(390.3, item(FILTRE), { dur: 0.05, ox: 0.45 });
      const termine = page.getByRole('complementary').getByRole('button', { name: 'Terminé', exact: true });
      await termine.waitFor({ timeout: 15000 });
      const selects = page.getByRole('button', { name: /^Sélectionner/ });
      await selects.first().waitFor({ timeout: 15000 });
      anchor(390.7); await shot('mode_filtre');
      log('défilement mode filtre', await defilement());
      // repos à droite (390,3-391,0) puis « Sélectionner… » de « Sièges actifs » (chevron : pas d'infobulle, PIÈGES v15)
      const sel = carte(SA).getByRole('button', { name: /^Sélectionner/ }).first();
      const r = await pt(carte(SP), 0.6, 0.12);
      await hoverAt(390.75, null, { xy: r, dur: 0.4 });
      await hoverAt(391.75, sel, { dur: 0.75, ox: 0.86 });
      await clickAt(392.15, sel, { dur: 0.05, ox: 0.86 });
      const opt = page.getByRole('option').filter({ hasText: /Country/ }).first();
      await opt.waitFor({ timeout: 10000 });
      anchor(392.3); await shot('colonnes');
      log('options :', JSON.stringify(await page.getByRole('option').allInnerTexts()));
      await hoverAt(392.75, opt, { dur: 0.3, ox: 0.35 });
      await clickAt(393.15, opt, { dur: 0.05, ox: 0.35 });
      const auto = page.getByRole('button', { name: 'Connexion automatique', exact: true });
      await auto.waitFor({ timeout: 10000 });
      anchor(393.3); await shot('question_auto');
      const q = page.getByText(/^Connecter automatiquement ce filtre/).first();
      await hoverAt(393.6, q, { dur: 0.3, ox: 0.7 });
      await hoverAt(393.9, auto, { dur: 0.25 });
      const vide = await pt(carte(AM), 0.8, 0.3);          // zone vide de « Abonnements actifs par mois », sur le chemin de « Terminé »
      await clickAt(394.0, auto, { dur: 0.05 });
      await hoverAt(394.3, null, { xy: vide, dur: 0.25 });   // quitte la notification (son bouton « Annuler » apparaît sous le curseur)
      await page.getByText(/connecté automatiquement/).first().waitFor({ timeout: 10000 });
      await page.waitForFunction(() => ![...document.querySelectorAll('button')].some(b => /^Sélectionner/.test(b.innerText || '') && b.offsetParent), null, { timeout: 10000 })
        .catch(() => log('ATTENTION : des cartes restent à relier'));
      anchor(394.45); await shot('auto_connecte');
      // « Terminé » (395,05) puis « Sauvegarder » (397,0) ; l'original passe sous la bulle face cam (curseur invisible)
      await hoverAt(394.85, termine, { dur: 0.4 });
      await clickAt(395.05, termine, { dur: 0.05 });
      await termine.waitFor({ state: 'hidden', timeout: 10000 });
      await carte(SP).getByTestId('choropleth-feature').first().waitFor({ timeout: 20000 }).catch(() => {});
      anchor(395.2); await shot('retour_edition');
      const sv = sauvegarder();
      await hoverAt(396.85, sv, { dur: 1.2 });
      const svb = await box(sv);
      await clickAt(397.0, sv, { dur: 0.05 });
      // le curseur quitte aussitôt « Sauvegarder » (bouton Metabot dessous, PIÈGES v26) ; le tableau de bord se recharge (page
      // vide en prise) : ancres serrées autour du rechargement (1 image), puis le curseur rejoint le repos de l'original (653, 387)
      await hoverAt(397.1, null, { xy: { x: svb.x - 150, y: svb.y + 70 }, dur: 0.08 });
      await page.getByRole('button', { name: /Modifier le tableau de bord/ }).first().waitFor({ timeout: 20000 });
      await masquerRevision(); await sansBulleUrl();
      await carte(SP).getByTestId('choropleth-feature').first().waitFor({ timeout: 20000 }).catch(() => {});
      await chargement();
      anchor(397.134);
      const vb = await carte(SA).boundingBox();                            // disposition de lecture (après rechargement)
      await hoverAt(397.45, null, { xy: { x: vb.x + 215, y: vb.y - 10 }, dur: 0.3 });   // au-dessus des indicateurs, à droite du titre
      await shot('sauve');
    },

    // 397,45 → 413,2 : « And to make the dashboard interactive, hover over a card and click on Select a click behavior, then
    // change the action to update a dashboard filter. », « You need to pick up the filter, and then you need to choose the column… »
    async c_comportement() {
      const page = P();
      await resync(397.5);
      const crayon = page.getByRole('button', { name: /Modifier le tableau de bord/ }).first();
      const vb = await carte(SA).boundingBox(), cr = await box(crayon);
      await hoverAt(398.0, null, { xy: { x: vb.x + 220, y: vb.y - 18 }, dur: 0.5 });
      await hoverAt(398.5, null, { xy: { x: vb.x + 350, y: vb.y - 24 }, dur: 0.5 });
      await hoverAt(399.0, null, { xy: { x: cr.x - 260, y: (cr.y + vb.y) / 2 }, dur: 0.5 });
      await hoverAt(399.5, crayon, { dur: 0.5 });                           // infobulle « Modifier le tableau de bord »
      await clickAt(399.85, crayon, { dur: 0.05 });
      await sauvegarder().waitFor({ timeout: 15000 });
      await carte(SP).getByTestId('choropleth-feature').first().waitFor({ timeout: 20000 }).catch(() => {});
      await resync(400.0); anchor(400.0); await shot('edition_2');
      // survol de la carte du monde : barre d'icônes ; trois icônes survolées (401,2 / 401,95 / 402,6)
      const cm = carte(SP);
      await hoverAt(400.5, null, { xy: await pt(cm, 0.3, 0.07), dur: 0.45 });
      const ic = (nom) => cm.getByLabel(nom, { exact: true }).first();
      await ic('Comportement au clic').waitFor({ timeout: 10000 });
      await hoverAt(401.2, ic('Afficher les options de visualisation'), { dur: 0.6 });
      await hoverAt(401.95, ic('Visualiser autrement'), { dur: 0.5 });
      await hoverAt(402.6, ic('Comportement au clic'), { dur: 0.45 });
      await clickAt(402.8, ic('Comportement au clic'), { dur: 0.05 });
      const maj = page.getByText(/^Mettre à jour un filtre/).first();
      await maj.waitFor({ timeout: 10000 });
      anchor(403.45); await shot('panneau_comportement');
      await hoverAt(404.3, maj, { dur: 0.55, ox: 0.3 });                   // relevé à 10 i/s : arrivée 404,3, clic 404,85
      await clickAt(404.85, maj, { dur: 0.05, ox: 0.3 });
      const empl = page.getByRole('complementary').getByText(FILTRE, { exact: true }).last();
      await empl.waitFor({ timeout: 10000 });
      await resync(405.0); anchor(405.0); await shot('filtres_disponibles');
      await hoverAt(405.6, empl, { dur: 0.55, ox: 0.6, dy: 4 });           // main immobile 405,6 → 407,9
      await clickAt(407.95, empl, { dur: 0.05, ox: 0.6, dy: 4 });
      const col = page.getByRole('option', { name: 'Account → Country', exact: true });   // liste « Colonnes »
      await col.waitFor({ timeout: 10000 });
      anchor(408.15); await shot('colonnes_comportement');
      const eb = await box(empl, 0.6, 0.5);
      await hoverAt(408.9, null, { xy: { x: eb.x + 6, y: eb.y + 30 }, dur: 0.3 });   // flèche sur « COLONNES »
      await hoverAt(409.2, col, { dur: 0.25, ox: 0.25 });
      await clickAt(410.0, col, { dur: 0.05, ox: 0.25 });
      await col.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      anchor(410.1); await shot('colonne_choisie');
      const termine = page.getByRole('complementary').getByRole('button', { name: 'Terminé', exact: true });
      const tb = await box(termine);
      await hoverAt(410.5, null, { xy: { x: tb.x - 250, y: tb.y - 180 }, dur: 0.35 });
      await hoverAt(411.0, termine, { dur: 0.45 });
      await clickAt(411.2, termine, { dur: 0.05 });
      await termine.waitFor({ state: 'hidden', timeout: 10000 });
      await resync(411.4); anchor(411.4);
      await hoverAt(411.7, null, { xy: { x: tb.x + 30, y: tb.y - 40 }, dur: 0.3 });
      const sv = sauvegarder();
      await hoverAt(412.6, sv, { dur: 0.8, ox: 0.6 });
      await clickAt(412.8, sv, { dur: 0.05, ox: 0.6 });
      await hoverAt(413.0, null, { xy: css(1621, 274), dur: 0.2 });         // s'écarte aussitôt (bouton Metabot dessous)
      await page.getByRole('button', { name: /Modifier le tableau de bord/ }).first().waitFor({ timeout: 20000 });
      await masquerRevision(); await sansBulleUrl();
      await carte(SP).getByTestId('choropleth-feature').first().waitFor({ timeout: 20000 }).catch(() => {});
      await chargement();
      anchor(413.034); await shot('sauve_2');                              // rechargement après « Sauvegarder » : 1 image
    },

    // 413,2 → 420,5 : « And after that, when you click on the chart, the whole dashboard will be updated based on the filter… »
    // Russie (415,0), Canada (416,8), États-Unis (418,35)
    async c_pays() {
      const page = P();
      await resync(413.25);
      const filtreVu = (v) => page.getByText(new RegExp('^' + v + '$')).filter({ visible: true }).first();
      await hoverAt(413.5, null, { xy: css(1597, 444), dur: 0.4 });
      const ru = await pays('RU', 0.42, 0.55);
      log('Russie', JSON.stringify(ru));
      await hoverAt(414.25, null, { xy: { x: ru.x + 30, y: ru.y - 25 }, dur: 0.6 });   // entrée par le nord-est
      await hoverAt(414.7, null, { xy: ru, dur: 0.4 });
      await page.mouse.move(ru.x + 2, ru.y + 1, { steps: 2 });
      await shot('survol_russie');
      await clickAt(415.0, null, { xy: ru, dur: 0.05 });
      await filtreVu('RU').waitFor({ timeout: 10000 }).catch(() => log('filtre RU non vu'));
      await page.getByText('1,638').first().waitFor({ timeout: 20000 }).catch(() => log('1,638 non vu'));
      await chargement(); await carteDessinee();
      anchor(415.45); await shot('russie');
      const ca = await pays('CA', 0.45, 0.62);
      await hoverAt(416.5, null, { xy: ca, dur: 1.0 });
      await clickAt(416.8, null, { xy: ca, dur: 0.05 });
      await filtreVu('CA').waitFor({ timeout: 10000 }).catch(() => log('filtre CA non vu'));
      await page.getByText('129').first().waitFor({ timeout: 20000 }).catch(() => log('129 non vu'));
      await chargement(); await carteDessinee();
      anchor(417.0);
      await page.mouse.move(ca.x + 2, ca.y + 1, { steps: 2 });              // infobulle « Canada » (417,7)
      await shot('canada');
      const us = await pays('US', 0.5, 0.45);
      await hoverAt(418.1, null, { xy: us, dur: 0.5 });
      await clickAt(418.35, null, { xy: us, dur: 0.05 });
      await filtreVu('US').waitFor({ timeout: 10000 }).catch(() => log('filtre US non vu'));
      await page.getByText('2,266').first().waitFor({ timeout: 20000 }).catch(() => log('2,266 non vu'));
      await chargement(); await carteDessinee();
      anchor(418.5);
      await page.mouse.move(us.x + 2, us.y + 1, { steps: 2 });
      await shot('etats_unis');
      // le curseur descend un peu au sud (original 420,0 : sous les États-Unis)
      await hoverAt(419.5, null, { xy: { x: us.x + 4, y: us.y + 55 }, dur: 0.6 });
    },

    // 420,5 → 427,67 : « And if you want to go deeper, you can even drill through. », « Just click on any chart and you can zoom
    // in to see the data behind it. » : barre « mai 2022 » (infobulle 422,2), clic 422,8, « Voir ces … » 424,8
    async c_forage() {
      const page = P();
      await resync(419.6);
      const ne = carte(NE);
      await ne.scrollIntoViewIfNeeded().catch(() => {});
      // barre « mai 2022 » : 3e rectangle de la série (ECharts), repérée par l'étiquette d'axe « mai 2022 »
      const barres = await ne.evaluate((c) => [...c.querySelectorAll('svg path')].map(p => p.getBoundingClientRect())
        .filter(b => b.width > 12 && b.height > 8 && b.width < 200).map(b => ({ x: b.x, y: b.y, w: b.width, h: b.height })));
      const ax = await ne.getByText('mai 2022', { exact: true }).first().boundingBox();
      const barre = barres.filter(b => Math.abs(b.x + b.w / 2 - (ax.x + ax.width / 2)) < 30).sort((a, b) => b.h - a.h)[0];
      log('barre mai', JSON.stringify(barre), 'n', barres.length);
      const nb = await ne.boundingBox();
      // trajet : sortie de la carte du monde par la droite, descente le long du bord droit de l'histogramme, puis la barre
      await hoverAt(420.7, null, { xy: { x: nb.x + nb.width + 3, y: nb.y - 30 }, dur: 0.6 });
      await hoverAt(421.6, null, { xy: { x: nb.x + nb.width - 8, y: barre.y + barre.h * 0.5 }, dur: 0.6 });
      const pb = { x: barre.x + barre.w * 0.6, y: barre.y + barre.h * 0.45 };
      await hoverAt(422.2, null, { xy: pb, dur: 0.45 });
      await page.mouse.move(pb.x + 2, pb.y + 1, { steps: 2 });
      await shot('infobulle_barre');
      await clickAt(422.8, null, { xy: pb, dur: 0.05 });
      const voir = page.getByRole('button', { name: /^Voir ces/ }).or(page.getByText(/^Voir ces/)).first();
      await voir.waitFor({ timeout: 10000 });
      anchor(422.95); await shot('menu_forage');
      await hoverAt(423.7, voir, { dur: 0.45, ox: 0.4 });
      await clickAt(424.8, voir, { dur: 0.05, ox: 0.4 });
      await page.getByTestId('cell-data').nth(12).waitFor({ timeout: 20000 });
      await chargement();
      anchor(425.2); await shot('enregistrements');
      // repos sur une ligne du tableau (original (723, 435) dans l'image), dans une colonne sans lien
      await hoverAt(425.6, null, { xy: css(723, 435), dur: 0.35 });
      await at(427.67); anchor(427.67);
      await shot('fin_partie_c');
      log('URL fin :', page.url());
      // face cam et carte de fin : rien à filmer ; quelques secondes de marge
      await at(429.0); anchor(429.0);
    },
  };
};
