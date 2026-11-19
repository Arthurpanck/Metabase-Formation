/**
 * « New in Metabase 51: Add more context in your tooltips » (027) — rejouée dans Metabase 0.65.6.1 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Deux questions NON enregistrées, ouvertes par URL (preparer_donnees.py → ids.json) :
 *   barres     : « 5 métriques par Account → Country » (Invoices), infobulle enrichie puis réglée (puces retirées / ajoutée) ;
 *   entonnoir  : « 6 métriques par Table Utilisateurs - user_id → Date: Semaine » (entonnoir recréé dans un Postgres frère).
 * Écarts 0.65 : la liste « Colonnes d'infobulle supplémentaires » part vide en 0.65 → préremplie dans la question (comme
 * l'original 0.51) ; titre automatique « métriques 5 par… » (traduction 0.65) corrigé en « 5 métriques par… » dans la page.
 */
const ids = require('./ids.json');
/** corrige une chaîne de la traduction officielle 0.65 (« métrique ${0} » → « ${0} métrique ») dans le document HTML */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  const FIX = { '${ 0 } metric': ['${ 0 } métrique', '${ 0 } métriques'] };
  await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabaseUserLocalization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const [k, v] of Object.entries(msgs)) if (FIX[k]) v.msgstr = FIX[k];
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}
/** ancres d'une coupe calées sur la grille 30 i/s (PIÈGES v22) */
const grille = (t) => { const k = Math.ceil(30 * t); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const roue = () => P().getByRole('button', { name: 'gear icon' }).first();
  const onglet = (n) => P().getByRole('tab', { name: n, exact: true });
  const termine = () => P().getByRole('button', { name: 'Terminé', exact: true });
  const champInfobulle = () => P().getByRole('textbox', { name: 'Saisir des noms de colonnes' });
  /** croix d'une puce de « Colonnes d'infobulle supplémentaires » */
  const croixPuce = (nom) => champInfobulle().locator('xpath=ancestor::*[.//button or .//*[@role="button"]][1]')
    .getByText(nom, { exact: true }).locator('xpath=following-sibling::*[1]');
  const option = (nom) => P().getByRole('option', { name: nom, exact: true });
  /** croix d'une série de l'axe Y (onglet Données) */
  const croixSerie = (nom) => P().getByRole('button', { name: new RegExp(`^grabber icon #[0-9A-F]{6} ${nom}( chevrondown icon)? ellipsis icon close icon$`) })
    .getByRole('button', { name: 'close icon' });
  const legende = (nom) => P().locator('[data-testid="legend-item"]').filter({ hasText: new RegExp(`^${nom}$`) }).first();

  /** barres du graphique (path SVG), de gauche à droite */
  const barres = async () => (await P().evaluate(() => {
    const svg = [...document.querySelectorAll('main svg')].sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
    return [...svg.querySelectorAll('path')].map(p => p.getBoundingClientRect()).filter(r => r.width > 30 && r.height > 20)
      .map(r => ({ x: r.x + r.width / 2, y: r.y, h: r.height }));
  })).sort((a, b) => a.x - b.x);
  /** survol d'une barre (i = rang, 0 = US) un peu sous son sommet */
  async function survolBarre(t, i, o = {}) {
    const b = (await barres())[i];
    await hoverAt(t, null, { xy: { x: b.x + (o.dx || 0), y: b.y + Math.min(200, b.h * 0.4) }, dur: o.dur ?? 0.5 });
  }
  /** marqueurs ECharts d'une série (couleur de trait), de gauche à droite */
  const marqueurs = (couleur) => P().evaluate((c) => {
    const svg = [...document.querySelectorAll('main svg')].sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
    return [...svg.querySelectorAll('path')].filter(p => (p.getAttribute('stroke') || '').toUpperCase() === c)
      .map(p => p.getBoundingClientRect()).filter(b => b.width >= 4 && b.width <= 16 && Math.abs(b.width - b.height) < 2)
      .map(b => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 })).sort((a, b) => a.x - b.x);
  }, couleur);
  const RECHERCHE = '#509EE3', PAIEMENT = '#98D9D9';
  /** survol du point n (0 = 28 déc., 17 = 26 avril) d'une série : arrivée par le dessous, micro-mouvement final */
  async function survolPoint(t, couleur, n, o = {}) {
    const m = await marqueurs(couleur);
    if (m.length < 2) { log('marqueurs absents', couleur, m.length); return; }
    // 18 semaines régulièrement espacées : x par l'espacement (un marqueur peut manquer), y du marqueur le plus proche
    const x = m[0].x + n * (m[m.length - 1].x - m[0].x) / 17;
    const p = m.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
    if (Math.abs(p.x - x) > 4) log('marqueur', n, 'interpolé', m.length);
    const y = Math.abs(p.x - x) <= 4 ? p.y : p.y;
    await hoverAt(t - 0.15, null, { xy: { x, y: y + 14 }, dur: o.dur ?? 0.5 });
    await hoverAt(t, null, { xy: { x: x + 1, y: y + 1 }, dur: 0.15 });
  }
  const tableau = () => P().getByTestId('query-display-tabular-toggle').locator('label').first();
  const cellule = (ligne, col) => P().getByTestId('cell-data').filter({ visible: true }).nth((ligne + 1) * 6 + col);   // les 6 premières « cell-data » sont les en-têtes

  return {
    // 0 → 88,75 s : barres « Chiffre d'affaires total » par pays ; infobulle enrichie, puis réglée dans « Affichage »
    barres: async () => {
      const page = P();
      await corrigerTraduction(page, M.cfg.base);
      await page.goto(M.cfg.base + ids.url_q1);
      await page.getByText('5 métriques par Account').first().waitFor({ timeout: 30000 });
      await page.getByText('$769.9k').first().waitFor({ timeout: 30000 });
      await sleep(1500);
      await M.moveTo(560, 330, 0.2);
      M.recaler(0); anchor(0);
      await shot('depart');
      // US : infobulle 5 lignes (l'original l'affiche à 38,8 s ; le curseur entre dans la barre en fin de trajet)
      await survolBarre(38.8, 0, { dur: 0.5 });
      await shot('infobulle_us');
      // vers la roue sans traverser d'autre barre (QA : infobulle « RO ») : sortie par le haut, puis le long de l'axe
      await hoverAt(54.9, null, { xy: { x: 95, y: 150 }, dur: 0.4 });
      await hoverAt(55.7, null, { xy: { x: 60, y: 830 }, dur: 0.6 });
      await hoverAt(56.5, roue(), { dur: 0.6 });
      await clickAt(56.8, roue(), { dur: 0.1 });
      await clickAt(57.9, onglet('Affichage'), { dur: 0.6 });
      await page.getByText('Colonnes d\'infobulle supplémentaires').waitFor({ timeout: 15000 });
      await shot('affichage');
      await hoverAt(60.3, onglet('Données'), { dur: 0.5 });
      await hoverAt(62.8, onglet('Affichage'), { dur: 0.5 });
      await hoverAt(64.6, champInfobulle(), { dur: 0.8, ox: 0.3 });
      await clickAt(65.5, croixPuce('Commandes'), { dur: 0.5 });
      await clickAt(66.6, croixPuce('Max de Payment'), { dur: 0.6 });
      await survolBarre(67.6, 0, { dur: 0.5 });                     // infobulle 3 lignes
      await shot('infobulle_3');
      await clickAt(69.7, croixPuce('Min de Payment'), { dur: 0.5 });
      await survolBarre(70.2, 0, { dur: 0.45 });                    // infobulle 2 lignes
      await shot('infobulle_2');
      await clickAt(72.75, champInfobulle(), { dur: 0.5, ox: 0.4 });
      await clickAt(73.5, option('Max de Payment'), { dur: 0.45 });
      await sleep(300);
      if (await page.getByRole('listbox').filter({ visible: true }).count()) await page.keyboard.press('Escape');
      await survolBarre(74.6, 0, { dur: 0.5 });                     // infobulle 3 lignes avec Max
      await shot('infobulle_max');
      await survolBarre(75.5, 2, { dur: 0.4 });                     // MX
      await hoverAt(76.25, tableau(), { dur: 0.5 });
      await clickAt(76.6, tableau(), { dur: 0.1 });
      await cellule(0, 0).waitFor({ timeout: 15000 }); anchor(76.8);
      await shot('tableau');
      // survols du tableau (pas de clic)
      const parcours = [[77.5, 7, 3], [77.9, 1, 2], [78.25, 3, 4], [78.75, 10, 3], [79.0, 0, 4], [79.4, 0, 1], [81.0, 4, 2],
        [83.0, 8, 1], [85.0, 5, 3], [87.0, 2, 1]];
      for (const [t, l, c] of parcours) await hoverAt(t, cellule(l, c), { dur: Math.min(0.5, 0.35 + (t > 79.5 ? 0.6 : 0)) });
      // coupe franche vers l'éditeur de la question 2
      const [a, b] = grille(89.07);   // coupe nette de l'original à 89,07 s (QA)
      await at(89.0); anchor(a);
      await page.goto(M.cfg.base + ids.url_q2.replace('/question#', '/question/notebook#'));
      await page.getByRole('button', { name: 'Visualiser' }).waitFor({ timeout: 30000 });
      await page.getByText('Utilisateurs mobile', { exact: true }).first().waitFor({ timeout: 15000 });
      await sleep(300);
      anchor(b);
    },
    // 88,75 → 194 s : entonnoir ; on garde les trois étapes, puis on ajoute visiteurs, ordinateur et mobile à l'infobulle
    entonnoir: async () => {
      const page = P();
      await shot('editeur');
      await hoverAt(92.75, page.getByRole('button', { name: /Table Utilisateurs/ }).first(), { dur: 0.9 });
      await hoverAt(94.6, page.getByText('Visiteurs', { exact: true }).first(), { dur: 0.9 });
      await hoverAt(96.0, page.getByRole('button', { name: 'Visualiser' }), { dur: 0.8 });
      await clickAt(96.3, page.getByRole('button', { name: 'Visualiser' }), { dur: 0.1 });
      await page.getByText('5,690').first().waitFor({ timeout: 30000 });
      await sleep(400); anchor(97.6);
      await M.moveTo(700, 450, 0.4);
      await shot('six_series');
      await hoverAt(111.5, roue(), { dur: 0.9 });
      await clickAt(112.0, roue(), { dur: 0.1 });
      await croixSerie('Utilisateurs ordinateur').waitFor({ timeout: 15000 });
      await clickAt(114.1, croixSerie('Utilisateurs ordinateur'), { dur: 0.6 });
      await clickAt(114.8, croixSerie('Utilisateurs mobile'), { dur: 0.4 });
      await clickAt(115.5, croixSerie('Visiteurs'), { dur: 0.4 });
      await page.getByText('59.5%').first().waitFor({ timeout: 15000 });
      await shot('trois_series');
      await clickAt(117.2, termine(), { dur: 0.8 });
      await page.getByText('59.5%').first().waitFor({ timeout: 15000 });
      await hoverAt(119.5, null, { xy: { x: 640, y: 280 }, dur: 1.0 });
      await hoverAt(122.5, legende('Recherche'), { dur: 0.9 });
      await shot('legende_recherche');
      await hoverAt(124.2, null, { xy: { x: 330, y: 200 }, dur: 0.5 });
      await hoverAt(125.5, legende('Paiement'), { dur: 0.6 });
      await hoverAt(126.5, legende('Confirmation de paiement'), { dur: 0.5 });
      await shot('legende_confirmation');
      await hoverAt(128.0, null, { xy: { x: 600, y: 300 }, dur: 0.8 });
      await survolPoint(132.25, RECHERCHE, 6, { dur: 1.2 });           // 8 février
      await shot('point_fevrier');
      await survolPoint(134.5, RECHERCHE, 16, { dur: 0.9 });           // 19 avril
      await shot('point_avril');
      await hoverAt(137.5, null, { xy: { x: 1250, y: 560 }, dur: 0.8 });
      await survolPoint(141.5, RECHERCHE, 17, { dur: 0.9 });           // 26 avril : semaine pas finie
      await shot('point_fin');
      await hoverAt(146.9, roue(), { dur: 1.0 });
      await clickAt(147.2, roue(), { dur: 0.1 });
      await clickAt(148.4, onglet('Affichage'), { dur: 0.5 });
      await champInfobulle().waitFor({ timeout: 15000 });
      await clickAt(150.75, champInfobulle(), { dur: 0.6, ox: 0.4 });
      await option('Visiteurs').waitFor({ timeout: 15000 });
      await shot('menu_colonnes');
      await hoverAt(152.6, option('Visiteurs'), { dur: 0.6 });
      await clickAt(153.4, option('Visiteurs'), { dur: 0.1 });
      await clickAt(155.1, option('Utilisateurs ordinateur'), { dur: 0.5 });
      await clickAt(155.8, option('Utilisateurs mobile'), { dur: 0.4 });
      await sleep(250);
      await shot('trois_puces');
      await clickAt(156.9, termine(), { dur: 0.7 });
      await page.getByText('59.5%').first().waitFor({ timeout: 15000 });
      await sleep(500);
      await survolPoint(159.75, RECHERCHE, 17, { dur: 1.2 });          // infobulle 6 lignes
      await shot('infobulle_6');
      await survolPoint(163.25, PAIEMENT, 17, { dur: 0.8 });           // même infobulle, ligne Paiement en avant
      await shot('infobulle_paiement');
      await at(193.9); anchor(193.9);
    },
  };
};
