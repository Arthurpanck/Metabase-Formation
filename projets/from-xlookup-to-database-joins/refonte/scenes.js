/**
 * Refonte « Jointures dans Metabase » (Intermédiaire 05) : démonstration « des colonnes de deux tables dans une même
 * question », Metabase 0.65.6.1 en français, base d'exemple (tables Commandes / Produits, preparer_donnees.py).
 * Temps = temps de la VIDÉO FINALE non habillée (plan.py -> temps.json) : la prise commence au bloc B (recaler).
 * Chaque geste G[nom] tombe sur le mot qui le nomme. Règle de lisibilité : trajet à vitesse bornée (≈ 700 px/s en
 * sortie 1080p), arrivée 0,45 s AVANT le clic, clic ancré (anchor(t) : le recalage ne comprime pas l'arrêt).
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { at, shot, sleep, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const TEMPS = JSON.parse(fs.readFileSync(path.join(__dirname, 'temps.json')));
  const G = TEMPS.G, DUR = TEMPS.DUR, B0 = TEMPS.blocs.B[0];   // DUR : durée de chaque trajet (plan.py : distance à l'écran / 700 px/s)
  let DERN = -1;
  const anchor = (t) => { if (t < DERN + 0.02) { log(`ancre ${t.toFixed(2)} ramenée après ${DERN.toFixed(2)}`); t = DERN + 0.02; } DERN = t; M.anchor(t); };
  const VMAX = 650 / 1.2;      // px CSS / s (1 px CSS = 1,2 px de sortie)
  const ARRET = 0.55;
  // la page doit avoir fini de se redessiner avant un trajet : sinon le curseur (élément de la page) n'est pas repeint
  // pendant le travail qui suit un clic et le trajet paraît 2 à 3 fois trop rapide une fois recalé (première prise)
  const calme = () => M.DEBUG ? null : P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 300))))).catch(() => {});
  let pos = { x: 1180, y: 640 };
  const trajet = (xy, min = 0.6) => Math.min(1.3, Math.max(min, Math.hypot(xy.x - pos.x, xy.y - pos.y) / VMAX));
  async function survoler(t, loc, o = {}) {
    const xy = o.xy || await M.box(loc, o.ox, o.oy);
    let dur = o.dur ?? trajet(xy, o.min);
    if (t - dur < DERN + 0.05) { dur = Math.max(0.35, t - DERN - 0.05); log(`trajet raccourci à ${dur.toFixed(2)} s avant ${t.toFixed(2)}`); }
    await at(t - dur); await calme(); anchor(t - dur);
    await M.moveTo(xy.x, xy.y, M.DEBUG ? 0.05 : dur); pos = xy;
    await at(t); anchor(t);
    if (M.DEBUG) await shot('survol');
  }
  async function cliquer(t, loc, o = {}) {
    const xy = await M.box(loc, o.ox, o.oy);
    await survoler(t - ARRET, null, { xy, min: o.min, dur: o.dur });
    await at(t); anchor(t);
    await loc.click({ delay: 70, timeout: 15000 });
    if (M.DEBUG) await shot('clic');
  }
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip, [role=tooltip]').forEach(e => {
          if (/Ctrl\s*\+\s*clic|nouvel onglet/i.test(e.textContent || '')) e.style.display = 'none';
        });
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  const bouton = (nom) => P().getByRole('button', { name: nom }).filter({ visible: true });
  const popover = () => P().locator('[data-element-id="mantine-popover"]').filter({ visible: true }).last();
  const entete = (re) => P().getByTestId('header-cell').filter({ hasText: re }).first();
  const affichage = () => P().getByText(/Affichage (de|des)/).first();

  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': ids.commandes } }, display: 'table', visualization_settings: {} };

  return {
    async demo() {
      const page = P();
      await page.goto(M.cfg.base + '/question#' + Buffer.from(JSON.stringify(q)).toString('base64'));
      await nettoyer();
      await affichage().waitFor({ timeout: 30000 });
      await sleep(1500);
      await M.moveTo(pos.x, pos.y, 0.05);
      await sleep(800);
      M.recaler(B0); anchor(B0);
      await shot('depart');

      // d1 : la table Commandes : des montants (Total), aucune catégorie
      await survoler(G.survol_total, entete(/^Total$/), { min: 0.9, dur: DUR.survol_total });
      await survoler(G.survol_vide, null, { xy: { x: 900, y: 138 }, min: 0.8, dur: DUR.survol_vide });

      // d2 : « Éditeur », « Joindre des données », Sample Database, « Produits »
      await cliquer(G.editeur, bouton(/Éditeur/), { min: 0.8, dur: DUR.editeur });
      await page.getByText('Joindre des données', { exact: true }).last().waitFor({ timeout: 15000 });
      await cliquer(G.joindre, bouton('Joindre des données').last(), { min: 0.8, dur: DUR.joindre });
      await cliquer(G.sample, popover().getByText('Sample Database', { exact: true }), { min: 0.5, dur: DUR.sample });
      await cliquer(G.produits, popover().getByText('Produits', { exact: true }), { min: 0.6, dur: DUR.produits });
      await shot('liste_gauche');

      // d3 : la clé commune « ID produit » des deux côtés (la liste de gauche s'ouvre d'office)
      await cliquer(G.cle_g, popover().getByRole('option', { name: 'ID produit', exact: true }), { min: 0.6, dur: DUR.cle_g });
      await cliquer(G.cle_d, popover().getByRole('option', { name: 'ID produit', exact: true }), { min: 0.6, dur: DUR.cle_d });
      await shot('condition');

      // d4 : « Visualiser » : les colonnes de Produits arrivent à droite, dont la catégorie
      await cliquer(G.visualiser, bouton('Visualiser'), { min: 0.9, dur: DUR.visualiser });
      await affichage().waitFor({ timeout: 30000 }); await sleep(300); anchor(G.visualiser + 0.9);
      await survoler(G.survol_cols, entete(/Titre/), { min: 0.9, dur: DUR.survol_cols });
      await survoler(G.survol_cat, entete(/Catégorie/), { min: 0.6, dur: DUR.survol_cat });
      await shot('resultat');

      // d5 : retour à l'éditeur, « Résumer », « Somme de ... », « Total »
      await cliquer(G.editeur2, bouton(/Éditeur/), { min: 0.8, dur: DUR.editeur2 });
      await bouton('Résumer').last().waitFor({ timeout: 15000 });
      await cliquer(G.resumer, bouton('Résumer').last(), { min: 0.8, dur: DUR.resumer });
      await cliquer(G.somme, popover().getByRole('option', { name: 'Somme de ...' }), { min: 0.5, dur: DUR.somme });
      await cliquer(G.total, popover().getByRole('option', { name: 'Total', exact: true }), { min: 0.5, dur: DUR.total });

      // d6 : regrouper par « Catégorie » (section Produits)
      await cliquer(G.regrouper, page.getByText(/Choisissez une colonne pour regrouper/).last(), { min: 0.8, dur: DUR.regrouper });
      await cliquer(G.section_produits, popover().getByText('Produits', { exact: true }), { min: 0.6, dur: DUR.section_produits });
      await cliquer(G.categorie, popover().getByRole('option', { name: 'Catégorie', exact: true }), { min: 0.5, dur: DUR.categorie });
      await shot('resume');

      // d7 : « Visualiser » : chiffre d'affaires par catégorie ; survol de la barre Widget
      await cliquer(G.visualiser2, bouton('Visualiser'), { min: 1.0, dur: DUR.visualiser2 });
      await page.getByText('Affichage de 4 lignes').waitFor({ timeout: 30000 }); await sleep(600); anchor(G.visualiser2 + 1.0);
      // barre « Widget » (la 4e) : abscisse de son libellé d'axe, à mi-hauteur de la barre
      const w = await page.getByText('Widget', { exact: true }).last().boundingBox({ timeout: 3000 }).catch(() => null);
      await survoler(G.survol_barre, null, { xy: { x: w ? Math.round(w.x + w.width / 2) : 1394, y: 520 }, min: 1.0, dur: DUR.survol_barre });
      await M.moveTo(pos.x + 2, pos.y + 1, 0.1);
      await shot('graphique');
      await at(G.fin); anchor(G.fin);
    },
  };
};
