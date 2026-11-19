/**
 * « Visualizing data with maps | Metabase tutorial » (025) — rejouée dans Metabase 0.65.6.1 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Données : base d'exemple, table People ; rien n'est sauvegardé (preparer_donnees.py ne fait que vérifier).
 * Cartes : les gestes sur les cartes Leaflet (glissé, rectangle de filtre, points, cases de la grille) sont visés par
 * latitude / longitude (geo.js) ; la carte des États (SVG) par l'index du chemin de chaque État (relevé en exploration).
 * Écarts 0.65 : « Nouveau → Question → Sample Database → People → Visualiser » au lieu de « Ask a question → Simple question » ;
 * options de la carte ouvertes par la roue de l'icône Carte ; glissé de la carte vers le Kansas avant les zooms (la voix
 * « on peut se déplacer ») car la vue initiale 0.65 est centrée plus au nord.
 */
const { ecran } = require('./geo.js');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log, vis } = M;
  const P = () => M.page;
  const X = (x) => x * 1.25, Y = (y) => (y - 79) * 1.25;   // px de l'original (1280×720, barre Chrome 79 px) → px CSS
  const barre = () => P().getByRole('complementary').filter({ visible: true }).last();
  const ligne = (nom) => barre().getByText(nom, { exact: true }).first();
  const dansLigne = (nom, label) => ligne(nom).locator(`xpath=ancestor::*[.//button[@aria-label="${label}"]][1]`).getByRole('button', { name: label }).first();
  const pop = () => P().getByRole('dialog').filter({ visible: true }).last();
  const carteBox = () => box(P().locator('.leaflet-container').first());
  /** survol d'un point (lat, lon) sur la carte Leaflet */
  async function survolGeo(t, lat, lon, o = {}) {
    const p = await ecran(P(), lat, lon);
    if (!p) { log('ecran() sans tuile', lat, lon); return; }
    await hoverAt(t, null, { xy: { x: p.x + (o.dx || 0), y: p.y + (o.dy || 0) }, dur: o.dur ?? 0.4 });
  }
  /** niveau de zoom affiché (tuiles de fond) */
  const niveau = () => P().evaluate(() => {
    const t = [...document.querySelectorAll('img.leaflet-tile')].filter(i => !/api\/tiles/.test(i.src)).pop();
    return t ? +t.src.match(/\/(\d+)\/\d+\/\d+\.png/)[1] : null;
  });
  /** molette de zoom (-60 px = un niveau Leaflet, en test comme en prise à dpr 1,5) à la position du curseur */
  async function zoomMolette(t, n = 1) {
    await at(t); anchor(t);
    const z0 = await niveau();
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, -60); await sleep(M.DEBUG ? 600 : 350); }
    await sleep(M.DEBUG ? 1200 : 250);
    log('zoom', z0, '->', await niveau());
  }
  /** point ramené dans la carte (marge de 40 px) : un glissé qui part hors de la carte sélectionne du texte */
  async function dansCarte(p) {
    const b = await P().locator('.leaflet-container').first().boundingBox();
    return { x: Math.min(b.x + b.width - 40, Math.max(b.x + 40, p.x)), y: Math.min(b.y + b.height - 40, Math.max(b.y + 40, p.y)) };
  }
  /** glissé de carte (pan) : de a à b en dur s, à partir de t */
  async function glisser(t, a, b, dur) {
    a = await dansCarte(a); b = await dansCarte(b);
    await hoverAt(t, null, { xy: a, dur: 0.3 });
    await P().mouse.down(); await sleep(80);
    await M.moveTo(b.x, b.y, M.DEBUG ? 0.3 : dur);
    await P().mouse.up(); anchor(t + dur + 0.1);
  }
  // chemins de la carte des États (ordre des entités du GeoJSON « us_states » de Metabase, relevé en exploration)
  const ETAT = { Texas: 22, Arkansas: 14, Mississippi: 31, Alabama: 28, Georgia: 30, 'South Carolina': 32, 'North Carolina': 36, Virginia: 39, 'West Virginia': 41 };
  async function pointEtat(nom) {
    return P().evaluate((i) => {
      const svg = [...document.querySelectorAll('svg')].sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
      const path = svg.querySelectorAll('path')[i], r = path.getBoundingClientRect();
      for (let k = 0; k < 400; k++) {
        const a = k * 0.7, d = k * 0.0025;
        const x = r.x + r.width * (0.5 + d * Math.cos(a)), y = r.y + r.height * (0.5 + d * Math.sin(a));
        if (document.elementFromPoint(x, y) === path) return { x, y };
      }
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, ETAT[nom]);
  }
  async function survolEtat(t, nom, dur = 0.4) {
    await hoverAt(t, null, { xy: await pointEtat(nom), dur });
    if (M.cfg.explore_etats) await shot('etat_' + nom);
  }
  /** barre de l'histogramme entre deux graduations « 80° W » / « 70° W » de l'axe des x */
  async function pointBarre(de, a) {
    return P().evaluate(([de, a]) => {
      const txt = [...document.querySelectorAll('svg text')];
      const g = (s) => txt.find(e => e.textContent.trim() === s)?.getBoundingClientRect();
      const r1 = g(de), r2 = g(a);
      if (!r1 || !r2) return null;
      return { x: (r1.x + r1.width / 2 + r2.x + r2.width / 2) / 2, y: r1.y - 30 };
    }, [de, a]);
  }

  return {
    // 0 → 12,4 s : accueil, Nouveau → Question → Sample Database → People → Visualiser
    async accueil() {
      const page = P();
      await page.getByText(/Essayez ces radiographies/).first().waitFor({ timeout: 30000 });
      const nav = page.getByTestId('main-navbar-root');
      if (await vis(nav)) { await page.mouse.click(1000, 150); await page.keyboard.press('['); await sleep(600); }
      await sleep(1000);
      await M.moveTo(X(810), Y(625), 0.05);
      M.recaler(0); anchor(0);
      await shot('accueil');
      const nouveau = page.getByRole('button', { name: /Nouveau/ }).first();
      await hoverAt(6.6, nouveau, { dur: 0.9 });
      await clickAt(7.55, nouveau, { dur: 0.15 });
      await clickAt(9.4, page.getByRole('menuitem', { name: /Question/ }).first(), { dur: 0.6 });
      const entree = (nom) => page.getByRole('menuitem', { name: nom }).filter({ visible: true }).first()
        .or(page.getByRole('option', { name: nom }).filter({ visible: true }).first()).first();
      await clickAt(10.4, entree(/Sample Database/), { dur: 0.5 });
      await shot('tables');
      await clickAt(12.0, entree(/table icon People/), { dur: 0.6 });
      const visualiser = page.getByRole('button', { name: 'Visualiser' }).first();
      await clickAt(12.9, visualiser, { dur: 0.6 });
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 20000 });
      await sleep(400);
      anchor(13.3);
      await shot('people');
    },

    // 12,4 → 23,7 s : table People, défilement horizontal jusqu'à Latitude
    async table() {
      const page = P();
      await hoverAt(14.0, null, { xy: { x: X(827), y: Y(352) }, dur: 0.7 });
      await at(14.75); anchor(14.75);
      for (let i = 0; i < 14; i++) { await page.mouse.wheel(60, 0); await sleep(M.DEBUG ? 20 : 110); }
      anchor(16.5);
      await shot('colonnes');
      const cellule = page.getByTestId('header-cell').getByText('Longitude', { exact: true }).first();
      const bx = await box(cellule);
      await hoverAt(23.0, null, { xy: { x: bx.x, y: bx.y + 72 }, dur: 1.0 });
    },

    // 23,7 → 46 s : Visualisation → Carte (carte à épingles), options, avertissement de troncature
    async carte() {
      const page = P();
      await clickAt(24.0, page.getByText('Visualisation', { exact: true }).last(), { dur: 0.45 });
      await shot('visualisations');
      const icone = page.getByRole('option', { name: /Carte/ }).getByRole('img').first()
        .or(page.getByText('Carte', { exact: true }).first()).first();
      await hoverAt(25.7, icone, { dur: 0.9, oy: 0.5 });
      await clickAt(26.0, icone, { dur: 0.1 });
      await page.locator('.leaflet-container img.leaflet-tile').first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(27.2);   // l'original affiche la carte à 27,25 s (la 0.65 est ≈ 1 s plus rapide : QA)
      const roue = page.getByRole('option', { name: /Carte/ }).getByRole('button', { name: 'gear icon' }).first();
      await clickAt(27.5, roue, { dur: 0.5 });
      await page.getByText('Options Carte').first().waitFor({ timeout: 10000 });
      anchor(27.8);
      const c = await carteBox();
      await hoverAt(28.6, null, { xy: { x: c.x + 0.4 * (await P().locator('.leaflet-container').first().boundingBox()).width, y: c.y + 60 }, dur: 0.8 });
      await shot('options_carte');
      const triangle = page.locator('.leaflet-container').locator('xpath=..').locator('.Icon-warning').first()
        .or(page.locator('.Icon-warning').first()).first();
      await hoverAt(34.8, triangle, { dur: 1.0 });
      await shot('troncature');
    },

    // 46 → 69 s : glisser la carte, zoomer, rectangle de filtre sur le Kansas, survol des points
    async filtre() {
      const page = P();
      const cb = await page.locator('.leaflet-container').first().boundingBox();
      const centre = { x: cb.x + cb.width / 2, y: cb.y + cb.height / 2 };
      const k = await ecran(page, 38.5, -97.5);
      await glisser(46.2, k, centre, 1.3);
      await shot('glisse');
      const plus = page.getByLabel('Zoom in').first();
      await hoverAt(48.4, plus, { dur: 0.7 });
      await clickAt(49.2, plus, { dur: 0.1 });
      await clickAt(49.65, plus, { dur: 0.1 });
      await sleep(M.DEBUG ? 1500 : 300);
      if (M.cfg.zoom_molette_filtre) {
        await hoverAt(50.3, null, { xy: centre, dur: 0.5 });
        await zoomMolette(50.45, 1);
      } else await hoverAt(50.45, null, { xy: centre, dur: 0.6 });
      await shot('zoom');
      const rect = page.getByRole('button', { name: /Dessiner un rectangle/ }).first();
      await hoverAt(52.9, rect, { dur: 0.9 });
      await clickAt(53.85, rect, { dur: 0.1 });
      // rectangle de l'original : Latitude 36,3448 → 40,3346, Longitude −102,2796 → −93,3440
      const a = await ecran(page, 40.3346, -102.2796), b = await ecran(page, 36.3448, -93.3440);
      await hoverAt(55.3, null, { xy: a, dur: 0.8 });
      await at(58.15); anchor(58.15);
      await page.mouse.down(); await sleep(60);
      await M.moveTo(b.x, b.y, M.DEBUG ? 0.3 : 0.85);
      await page.mouse.up(); anchor(59.1);
      await page.getByText(/^Affichage de \d+ lignes$/).first().waitFor({ timeout: 20000 }).catch(() => log('lignes filtrées ?'));   // 97 (98 en prise : arrondi des px à dpr 1,5)
      await page.locator('.leaflet-marker-icon').first().waitFor({ timeout: 15000 }).catch(() => log('pas de marqueurs'));
      await sleep(M.DEBUG ? 1500 : 500);
      anchor(59.6);
      await shot('filtre');
      // survols de points (ID 2419 Abilene, 262 Hardy, 2196 Clifton, 48 Morrowville, 2149 Marysville, 273 Hiawatha)
      const pin = { dy: -6 };
      await survolGeo(60.2, 38.7840047, -97.1523432, { ...pin, dur: 0.6 });
      await shot('pin_2419');
      const pastille = page.getByText(/^Latitude est compris entre/).first();
      await hoverAt(60.9, pastille, { dur: 0.5, ox: 0.6 });
      await hoverAt(62.0, null, { xy: { x: cb.x + 0.18 * cb.width, y: cb.y + 0.15 * cb.height }, dur: 0.9 });
      await survolGeo(64.0, 40.0203256, -97.8166682, { ...pin, dur: 0.8 });
      await shot('pin_262');
      await survolGeo(64.5, 39.5533571, -97.2362132, pin);
      await survolGeo(65.25, 39.9879628, -97.1458337, pin);
      await survolGeo(65.75, 39.8700699, -96.6936811, pin);
      await survolGeo(66.75, 39.8391125, -95.5968961, { ...pin, dur: 0.6 });
      await shot('pin_273');
    },

    // 69 → 100,1 s : retour à la base, People, Résumer → Regrouper par State (carte des États), survols
    async regions() {
      const page = P();
      await clickAt(69.6, page.getByTestId('head-crumbs-container').getByText('Sample Database', { exact: true }).first(), { dur: 0.6 });
      const tuile = page.getByRole('main').getByText('People', { exact: true }).first();
      await tuile.waitFor({ timeout: 20000 });
      const nav = page.getByTestId('main-navbar-root');
      if (await vis(nav)) { await page.keyboard.press('['); await sleep(400); }
      anchor(70.0);
      await shot('base');
      await hoverAt(71.2, tuile, { dur: 0.8 });
      await clickAt(71.85, tuile, { dur: 0.1 });
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(72.3);
      await hoverAt(73.5, null, { xy: { x: X(1099) - 200, y: Y(440) }, dur: 0.8 });
      const resumer = page.getByRole('button', { name: /Résumer/ }).first();
      await hoverAt(74.25, resumer, { dur: 0.6 });
      await clickAt(74.9, resumer, { dur: 0.1 });
      await barre().getByText('Regrouper par').first().waitFor({ timeout: 10000 });
      anchor(75.2);
      await hoverAt(76.0, barre().getByText('Nombre', { exact: true }).first(), { dur: 0.6 });
      await hoverAt(76.75, barre().getByPlaceholder(/Rechercher/).first(), { dur: 0.5 });
      await hoverAt(78.25, ligne('State'), { dur: 1.0 });
      await clickAt(79.0, ligne('State'), { dur: 0.1 });
      await page.getByText(/Nombre par State/).first().waitFor({ timeout: 20000 });
      await page.getByText('194 +', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(400); anchor(79.6);
      await shot('carte_etats');
      const t = await pointEtat('Texas');
      // repos hors de la carte (à droite du SVG) : sinon l'infobulle d'un État apparaît avant le Texas (QA : Alabama)
      const svgBox = await page.evaluate(() => { const r = [...document.querySelectorAll('svg')].sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0].getBoundingClientRect(); return { x: r.right, y: r.top + r.height / 2 }; });
      await hoverAt(83.0, null, { xy: { x: svgBox.x + 60, y: t.y - 10 }, dur: 1.2 });
      await survolEtat(86.0, 'Texas', 1.0);
      await survolEtat(87.25, 'Arkansas', 0.6);
      await survolEtat(88.5, 'Mississippi', 0.6);
      await survolEtat(89.0, 'Alabama', 0.35);
      await survolEtat(89.5, 'Georgia', 0.35);
      await survolEtat(89.9, 'South Carolina', 0.3);
      await survolEtat(90.05, 'North Carolina', 0.12);
      await survolEtat(90.5, 'Virginia', 0.35);
      await shot('virginie');
      const v = await pointEtat('Virginia');
      await hoverAt(94.75, null, { xy: { x: v.x + 90, y: v.y + 30 }, dur: 0.3 });
      await survolEtat(99.0, 'West Virginia', 0.3);
      const lienPeople = page.getByTestId('head-crumbs-container').getByText('People', { exact: true }).first()
        .or(page.getByRole('link', { name: 'People', exact: true }).first()).first();
      await hoverAt(99.5, lienPeople, { dur: 0.5 });
      await clickAt(100.1, lienPeople, { dur: 0.1 });
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(100.6);
      await shot('people_retour');
    },

    // 100,8 → 125 s : Résumer → Longitude (histogramme par 10°), puis tranches de 1 degré
    async histogramme() {
      const page = P();
      await hoverAt(101.6, null, { xy: { x: X(680), y: Y(200) }, dur: 0.8 });
      const resumer = page.getByRole('button', { name: /Résumer/ }).first();
      await hoverAt(107.6, resumer, { dur: 0.9 });
      await clickAt(107.95, resumer, { dur: 0.1 });
      await barre().getByText('Regrouper par').first().waitFor({ timeout: 10000 });
      anchor(108.3);
      await hoverAt(109.0, ligne('Name'), { dur: 0.7 });
      await hoverAt(110.75, ligne('Longitude'), { dur: 0.9 });
      await clickAt(113.1, ligne('Longitude'), { dur: 0.15 });
      await page.getByText(/Nombre par Longitude/).first().waitFor({ timeout: 20000 });
      await page.locator('svg text').filter({ hasText: '80° W' }).first().waitFor({ timeout: 20000 });
      await sleep(400); anchor(113.6);
      await shot('histogramme');
      const b1 = await pointBarre('80° W', '70° W'), b2 = await pointBarre('90° W', '80° W'), b3 = await pointBarre('100° W', '90° W');
      if (b1) {
        await hoverAt(117.5, null, { xy: { x: b1.x + 40, y: b1.y + 25 }, dur: 1.4 });
        await hoverAt(117.75, null, { xy: b1, dur: 0.25 });
        await shot('barre_80');
        await hoverAt(118.5, null, { xy: b2, dur: 0.5 });
        await hoverAt(119.25, null, { xy: b3, dur: 0.5 });
        await shot('barre_100');
      } else log('graduations introuvables');
      const binLong = dansLigne('Longitude', 'Stratégie de regroupement en classes');
      await hoverAt(119.9, ligne('Longitude'), { dur: 0.6 });
      await hoverAt(121.9, binLong, { dur: 0.6 });
      await clickAt(122.35, binLong, { dur: 0.1 });
      const opt = (s) => page.getByText(s, { exact: true }).filter({ visible: true }).last();
      await opt('Regrouper par classes tous les 10 degrés').waitFor({ timeout: 10000 });
      await shot('menu_tranches');
      await hoverAt(122.9, opt('Regrouper par classes tous les 10 degrés'), { dur: 0.4 });
      await hoverAt(123.25, opt('Regrouper par classes tous les 1 degré'), { dur: 0.3 });
      await clickAt(123.85, opt('Regrouper par classes tous les 1 degré'), { dur: 0.1 });
      await page.getByText(/Longitude: 1°/).first().waitFor({ timeout: 20000 }).catch(() => log('titre 1° ?'));
      await sleep(300); anchor(124.3);
      await shot('histogramme_1');
    },

    // 124 → 150 s : « + » sur Latitude → carte en grille (1° × 10°), puis Latitude par tranches de 1 degré
    async grille() {
      const page = P();
      await hoverAt(124.6, ligne('Email'), { dur: 0.5 });
      await hoverAt(127.5, ligne('Source'), { dur: 0.8 });
      // défilement de la liste (comme l'original à 128 s) : la ligne Latitude, en bas, a son « + » hors de la zone visible (QA)
      await at(128.0); anchor(128.0);
      for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 60); await sleep(M.DEBUG ? 20 : 90); }
      anchor(128.7);
      await hoverAt(129.25, ligne('Latitude'), { dur: 0.5 });
      const plusLat = dansLigne('Latitude', 'Ajouter une dimension');
      // au survol, la ligne Latitude (libellé « Regroupement en classes automatique ») déborde du panneau à droite :
      // défilement horizontal du panneau jusqu'au « + » (sinon le curseur sort du cadre, QA)
      await sleep(150);
      await plusLat.scrollIntoViewIfNeeded().catch(e => log('scroll +', e.message.slice(0, 60)));
      await plusLat.evaluate(b => {   // marge de 24 px à droite du « + »
        for (let e = b.parentElement; e; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 2) { e.scrollLeft += 24; break; }
      });
      await sleep(150);
      const pb = await box(plusLat);
      const vue = await page.evaluate(() => [innerWidth, innerHeight]);
      if (pb.x > vue[0] - 8 || pb.y > vue[1] - 60) log('« + » de Latitude hors champ', JSON.stringify(pb));
      await hoverAt(130.5, plusLat, { dur: 0.6, ox: 0.3 });
      await page.getByRole('tooltip').filter({ visible: true }).first().waitFor({ timeout: 3000 }).catch(() => log('pas d\'infobulle sur « + »'));
      await shot('plus_latitude');
      await clickAt(134.6, plusLat, { dur: 0.1, ox: 0.3 });
      await page.locator('.leaflet-container img.leaflet-tile').first().waitFor({ timeout: 20000 });
      await page.locator('.leaflet-container path.leaflet-interactive').first().waitFor({ timeout: 20000 }).catch(() => log('cases ?'));
      await sleep(M.DEBUG ? 1500 : 500); anchor(135.2);
      await shot('grille_10');
      const cb = await page.locator('.leaflet-container').first().boundingBox();
      await hoverAt(141.0, null, { xy: { x: cb.x + cb.width * 0.5, y: cb.y + cb.height * 0.55 }, dur: 1.0 });
      await survolGeo(141.7, 35, -85.5, { dur: 0.5 });
      await shot('case_53');
      await survolGeo(141.95, 35, -104.5, { dur: 0.25 });
      await hoverAt(142.25, null, { xy: { x: cb.x + cb.width * 0.7, y: cb.y + cb.height * 0.75 }, dur: 0.3 });
      await hoverAt(143.25, ligne('Latitude'), { dur: 0.8 });
      await survolGeo(144.2, 45, -75.5, { dur: 0.8 });
      await survolGeo(144.9, 45, -72.5, { dur: 0.5 });
      const binLat = dansLigne('Latitude', 'Stratégie de regroupement en classes');
      await hoverAt(145.9, binLat, { dur: 0.8 });
      await clickAt(147.1, binLat, { dur: 0.1 });
      const opt = (s) => page.getByText(s, { exact: true }).filter({ visible: true }).last();
      await opt('Regrouper par classes tous les 20 degrés').waitFor({ timeout: 10000 });
      await hoverAt(147.75, opt('Regrouper par classes tous les 20 degrés'), { dur: 0.4 });
      await hoverAt(148.0, opt('Regrouper par classes tous les 10 degrés'), { dur: 0.2 });
      await hoverAt(148.3, opt('Regrouper par classes tous les 1 degré'), { dur: 0.25 });
      await clickAt(148.65, opt('Regrouper par classes tous les 1 degré'), { dur: 0.1 });
      await page.getByText(/Latitude: 1°/).first().waitFor({ timeout: 20000 }).catch(() => log('titre lat 1° ?'));
      await sleep(M.DEBUG ? 2500 : 900); anchor(149.6);
      await shot('grille_1');
    },

    // 149,5 → 191,2 s : survols et zooms sur la carte de chaleur, puis image fixe
    async chaleur() {
      const page = P();
      const cb = await page.locator('.leaflet-container').first().boundingBox();
      await hoverAt(149.9, null, { xy: { x: cb.x + cb.width * 0.62, y: cb.y + cb.height * 0.7 }, dur: 0.4 });
      await hoverAt(151.0, null, { xy: { x: cb.x + cb.width * 0.55, y: cb.y + cb.height * 0.5 }, dur: 0.8 });
      await survolGeo(152.0, 38.5, -99.5, { dur: 0.8 });
      await shot('case_1');
      await zoomMolette(153.3, 1);
      await zoomMolette(153.95, 1);
      await survolGeo(154.4, 40.5, -110.5, { dur: 0.3 });
      await survolGeo(154.8, 39.5, -103.5, { dur: 0.3 });
      // 3ᵉ zoom de l'original (155,0) non repris : la vue de départ 0.65 est déjà un niveau plus près (niveau 4 → 6)
      const p = await ecran(page, 38.5, -97.5);
      if (p) await glisser(155.3, p, { x: cb.x + cb.width * 0.45, y: cb.y + cb.height * 0.5 }, 0.3);
      await shot('zoom_chaleur');
      await survolGeo(156.0, 36.5, -93.5, { dur: 0.3 });
      await survolGeo(156.3, 37.5, -95.5, { dur: 0.25 });
      await survolGeo(156.6, 38.5, -95.5, { dur: 0.25 });
      await shot('case_12');
      await survolGeo(156.9, 40.5, -95.5, { dur: 0.25 });
      const q = await ecran(page, 39.5, -96.5);
      if (q) await glisser(157.0, q, { x: q.x + 40, y: q.y - 30 }, 0.4);
      await hoverAt(159.9, null, { xy: { x: X(600), y: 96 }, dur: 1.2 });   // en-tête : pas d'infobulle pendant l'image fixe
      await shot('fin');
      await at(191.2); anchor(191.2);
    },
  };
};
