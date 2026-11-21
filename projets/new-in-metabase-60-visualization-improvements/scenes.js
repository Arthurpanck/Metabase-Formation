/**
 * Scénario de « New in Metabase 60: Visualization improvements » (077), rejoué dans Metabase 0.65 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4-60 i/s par le sous-agent Analyse).
 * Plan 1 (5,0-23,25) : question ad hoc « Invoices + Products » (config.json > start) en tableau ; défilements, roue
 *   « Visualisation » → onglet « Affichage » → « Figer les colonnes » (4) et « Figer les lignes » (2) → « Terminé »,
 *   puis le tableau défile sous le curseur (colonnes et lignes figées).
 * Plan 2 (23,25-54,6) : coupe vers la courbe ad hoc « Somme de Price » par Created At: Trimestre et Category ;
 *   roue → « Affichage » → « Empiler les séries » (0.65 : nouveau nom de « Split series into panels », même réglage
 *   graph.split_panels) → onglet « Données » → « … » de Doohickey → type d'affichage Barres → « … » de Gizmo → Aires.
 * Px du cadre de l'original -> CSS : ((x − 155) / 1,0599, (y − 123) / 1,0599).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const S = 1611 / 1520;
  const css = (x, y) => ({ x: (x - 155) / S, y: (y - 123) / S });

  /** curseur dessiné visible / masqué (hors fenêtre dans l'original) */
  const curseur = (v) => P().evaluate((v) => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, v).catch(() => {});

  /** nettoyage permanent : Metabot, infobulles Mantine, bulles d'URL (href) */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip').forEach(e => { e.style.display = 'none'; });
        // traduction 0.65.6.3 : « On » rendu « Le » dans « Afficher les points sur les lignes » (popover de série)
        document.querySelectorAll('[role="dialog"] button').forEach(b => {
          const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
          for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue === 'Le') n.nodeValue = 'Activé';
        });
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }

  /** l'écran est réellement peint (sous charge, la peinture suit le DOM avec retard : PIÈGES v49) */
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
  /** conteneur défilant du tableau (le plus grand élément dont le contenu dépasse) */
  async function defiler(dx, dy, dur) {
    await P().evaluate(async ({ dx, dy, dur }) => {
      const els = [...document.querySelectorAll('main *')].filter(e => {
        const s = getComputedStyle(e);
        return (e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(s.overflowY)) || (e.scrollWidth > e.clientWidth + 20 && /(auto|scroll)/.test(s.overflowX));
      });
      const e = els.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
      if (!e) return;
      const x0 = e.scrollLeft, y0 = e.scrollTop, t0 = performance.now();
      const ease = (u) => 1 - Math.pow(1 - u, 3);
      await new Promise(r => {
        const pas = () => {
          const u = Math.min(1, (performance.now() - t0) / (dur * 1000));
          // scrollTo « instant », axe par axe : en mode fenêtré, le conteneur défile en douceur et chaque affectation
          // relance une animation (le défilement suivant figeait l'autre axe à mi-course, prise 1)
          const o = { behavior: 'instant' };
          if (dx) o.left = x0 + dx * ease(u);
          if (dy) o.top = y0 + dy * ease(u);
          e.scrollTo(o);
          if (u < 1) requestAnimationFrame(pas); else r();
        };
        requestAnimationFrame(pas);
      });
    }, { dx, dy, dur: M.DEBUG ? 0.05 : dur });
  }
  /** défiler à l'instant t de l'original (ancres au début et à la fin du défilement) */
  async function defilerA(t, dx, dy, dur) {
    await at(t); anchor(t);
    await defiler(dx, dy, dur);
    anchor(t + dur);
  }
  /** écart horizontal pour amener l'en-tête de colonne `nom` à `x` (px CSS) */
  async function ecartColonne(nom, x) {
    const b = await box(P().getByTestId('header-cell').filter({ hasText: nom }).first(), 0, 0.5);
    return b.x - x;
  }
  const roue = () => P().getByTestId('viz-settings-button').locator('xpath=following-sibling::*[1]').or(P().getByRole('button', { name: 'gear icon' })).last();
  const interrupteur = (libelle) => P().getByRole('switch', { name: libelle }).locator('xpath=..');

  return {
    async tableau() {
      const page = P();
      await nettoyer();
      await page.getByTestId('header-cell').filter({ hasText: 'Date Received' }).first().waitFor({ timeout: 30000 });
      await sleep(800);
      // 5,0 → 9,2 : curseur presque immobile sur « Date Received », ligne 8-9
      const repos = css(920, 615);
      await moveTo(repos.x, repos.y, 0.05);
      await sleep(600);
      M.recaler(0); anchor(0); await shot('depart');

      // 9,2 : défilement vertical rapide (1ʳᵉ ligne : ID 1 → 28) ; 10,0 → 11,75 : horizontal jusqu'à « Date Received »
      let hLigne = await page.evaluate(() => { const c = [...document.querySelectorAll('[data-testid="cell-data"]')].slice(0, 40).map(e => e.getBoundingClientRect().top); const u = [...new Set(c.map(Math.round))].sort((a, b) => a - b); return u[1] - u[0]; });
      log('hauteur de ligne', hLigne);
      if (!(hLigne > 20 && hLigne < 60)) hLigne = 36;   // prise 2 : mesure invalide en mode fenêtré, le défilement vertical n'avait pas lieu
      await defilerA(9.2, 0, 27 * hLigne, 0.37);
      await shot('vertical');
      const dxDate = await ecartColonne('Date Received', -15);
      await defilerA(10.0, dxDate, 0, 1.75);
      await shot('horizontal');

      // 11,5 → 11,78 : vers la roue « Visualisation », clic 11,83
      const r = roue();
      await clickAt(11.83, r, { dur: 0.33 });
      const affichage = page.getByRole('tab', { name: 'Affichage' });
      await affichage.waitFor({ timeout: 8000 }); await peint(); anchor(11.95); await shot('reglages');
      // 12,95 : onglet « Affichage », clic 13,08
      await hoverAt(12.95, affichage, { dur: 0.6 });
      await clickAt(13.08, affichage, { dur: 0.1 });
      const figerC = interrupteur('Figer les colonnes');
      await page.getByRole('tab', { name: 'Affichage', selected: true }).waitFor({ timeout: 8000 }).catch(() => log('onglet non sélectionné'));
      await figerC.waitFor(); await peint(); anchor(13.15); await shot('affichage');
      // 13,5 → 14,05 : vers « Figer les colonnes », clic 14,2
      await hoverAt(14.05, figerC, { dur: 0.55 });
      await clickAt(14.2, figerC, { dur: 0.1 });
      await page.getByRole('switch', { name: 'Figer les colonnes', checked: true }).waitFor({ timeout: 8000 }).catch(() => log('interrupteur non coché'));
      await peint(); anchor(14.27);
      const nbC = page.getByRole('textbox', { name: /colonnes à figer/ }).or(page.getByLabel(/colonnes à figer/)).first();
      await nbC.waitFor({ timeout: 5000 }).catch(() => log('champ colonnes absent'));
      await peint(); anchor(14.47); await shot('colonnes_figees');
      // 14,5 → 15,0 : l'original passe sur le champ « Nombre de colonnes à figer » (déjà à 4) ; en 0.65.6.3 il est vide
      // et rien n'est figé : clic dans le champ et saisie de 4 (étape en plus, faite pendant ce passage)
      await clickAt(14.6, nbC, { dur: 0.3, ox: 0.3 });
      await page.keyboard.type('4', { delay: 40 });
      anchor(14.75);
      // 15,25 : « Figer les lignes », clic 15,5, puis 2 dans « Nombre de lignes à figer » (même étape en plus)
      const figerL = interrupteur('Figer les lignes');
      await hoverAt(15.25, figerL, { dur: 0.4 });
      await clickAt(15.45, figerL, { dur: 0.1 });
      await page.getByRole('switch', { name: 'Figer les lignes', checked: true }).waitFor({ timeout: 8000 }).catch(() => log('interrupteur non coché'));
      await peint(); anchor(15.5);
      const nbL = page.getByRole('textbox', { name: /lignes à figer/ }).first();
      await nbL.waitFor({ timeout: 5000 });
      await peint(); anchor(15.55); await shot('lignes_figees');
      await clickAt(15.75, nbL, { dur: 0.2, ox: 0.3 });
      await page.keyboard.type('2', { delay: 40 });
      anchor(15.85);
      // 16,0 : « Terminé », clic 16,2
      const termine = page.getByRole('button', { name: 'Terminé' });
      await hoverAt(16.05, termine, { dur: 0.2 });
      await clickAt(16.2, termine, { dur: 0.1 });
      await affichage.waitFor({ state: 'hidden', timeout: 5000 });
      await peint(); anchor(16.3); await shot('tableau_fige');
      // 16,6 → 17,0 : la main se pose sur le tableau et n'en bouge plus jusqu'à 22,8
      const pose = css(940, 700);
      await hoverAt(17.0, null, { xy: pose, dur: 0.4 });
      // 17,2 → 22,4 : le tableau défile sous le curseur (lignes et colonnes figées restent en place)
      const maxX = 4000;
      await defilerA(17.2, maxX, 0, 0.7);
      await shot('droite');
      await defilerA(18.0, 0, 38 * hLigne, 1.2);
      await defilerA(19.3, -160, 0, 0.2);
      await defilerA(19.55, 0, 13 * hLigne, 0.45);
      await defilerA(20.03, -420, 0, 0.42);
      await shot('gauche');
      await defilerA(20.87, 260, 0, 0.26);
      await defilerA(22.0, -300, 0, 0.4);
      await shot('fin_tableau');
      // 22,85 → 23,2 : le curseur sort de la fenêtre par le haut (il y reste jusqu'à 31,1)
      const sortie = css(620, 125);
      await hoverAt(23.15, null, { xy: { x: sortie.x, y: 1 }, dur: 0.3 });
      await curseur(false);
    },

    async graphique() {
      const page = P();
      const ids = require('./ids.json');
      const card = {
        dataset_query: { database: 1, type: 'query', query: { 'source-table': ids.PRODUCTS, aggregation: [['sum', ['field', ids['PRODUCTS.PRICE'], null]]],
          breakout: [['field', ids['PRODUCTS.CREATED_AT'], { 'temporal-unit': 'quarter' }], ['field', ids['PRODUCTS.CATEGORY'], null]] } },
        display: 'line', displayIsLocked: true, visualization_settings: {},
      };
      // 23,25 : coupe franche
      await at(23.22); anchor(23.22);
      await sleep(250);
      await page.goto(M.cfg.base + '/question#' + Buffer.from(JSON.stringify(card)).toString('base64'));
      await nettoyer();
      await page.waitForFunction(() => [...document.querySelectorAll('main svg text')].some(e => e.textContent.trim() === 'Somme de Price'), null, { timeout: 30000 });
      await page.waitForFunction(() => document.querySelectorAll('main svg path').length > 8);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await curseur(false);
      const haut = css(620, 125);
      await page.mouse.move(haut.x, 1);
      await peint(); anchor(23.25); await shot('graphique');

      // 31,1 : le curseur entre par le haut et descend vers la roue « Visualisation » (arrivée 31,55, clic 31,85)
      await at(31.1); await curseur(true);
      const r = roue();
      await hoverAt(31.55, r, { dur: 0.45 });
      await clickAt(31.85, r, { dur: 0.1 });
      const affichage = page.getByRole('tab', { name: 'Affichage' });
      await affichage.waitFor({ timeout: 8000 }); await peint(); anchor(31.93); await shot('reglages');
      // 32,4 : survol de « Created At: Trimestre », puis onglet « Affichage » (32,9), clic 33,1
      await hoverAt(32.5, page.getByText('Created At: Trimestre', { exact: true }).filter({ visible: true }).first(), { dur: 0.3, ox: 0.4 });
      await hoverAt(32.9, affichage, { dur: 0.35 });
      await clickAt(33.1, affichage, { dur: 0.1 });
      const empiler = interrupteur('Empiler les séries');
      await page.getByRole('tab', { name: 'Affichage', selected: true }).waitFor({ timeout: 8000 }).catch(() => log('onglet non sélectionné'));
      await empiler.waitFor(); await peint(); anchor(33.2); await shot('affichage');
      // 33,25 → 34,6 : sur le libellé « Empiler les séries » ; 34,75 interrupteur, clic 35,05
      await hoverAt(33.6, page.getByText('Empiler les séries', { exact: true }), { dur: 0.35, ox: 0.3 });
      await hoverAt(34.5, page.getByText('Empiler les séries', { exact: true }), { dur: 0.8, ox: 0.9 });
      await hoverAt(34.75, empiler, { dur: 0.25 });
      await clickAt(35.05, empiler, { dur: 0.1 });
      await page.waitForFunction(() => [...document.querySelectorAll('main svg text')].filter(e => e.textContent.trim() === '100').length >= 3, null, { timeout: 8000 }).catch(() => log('panneaux non détectés'));
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await peint(); anchor(35.1); await shot('panneaux');

      // 38,5 → 40,5 : la flèche parcourt les panneaux, puis s'arrête au coin des axes (40,5 → 44,9)
      for (const [t, x, y] of [[38.5, 540, 360], [39.0, 680, 348], [39.5, 668, 396], [40.0, 660, 472], [40.5, 700, 784]]) {
        await hoverAt(t, null, { xy: css(x, y), dur: t === 38.5 ? 0.5 : 0.45 });
      }
      await hoverAt(40.9, null, { xy: css(700, 796), dur: 0.3 });
      await shot('axes');
      // 44,9 → 45,5 : onglet « Données », clic 45,73
      const donnees = page.getByRole('tab', { name: 'Données' });
      await hoverAt(45.5, donnees, { dur: 0.6 });
      await clickAt(45.73, donnees, { dur: 0.1 });
      const ligne = (serie) => page.getByRole('listitem', { name: serie });
      await page.getByRole('tab', { name: 'Données', selected: true }).waitFor({ timeout: 8000 }).catch(() => log('onglet non sélectionné'));
      await ligne('Doohickey').waitFor(); await peint(); anchor(45.8); await shot('donnees');
      // 46,2 → 47,4 : vers le « … » de Doohickey, clic 47,7
      const points = (serie) => ligne(serie).getByRole('button', { name: 'ellipsis icon' });
      await hoverAt(46.4, null, { xy: css(240, 480), dur: 0.4 });
      await hoverAt(47.4, points('Doohickey'), { dur: 0.6 });
      await clickAt(47.7, points('Doohickey'), { dur: 0.1 });
      const pop = page.getByRole('dialog').filter({ visible: true }).last();
      await pop.getByText('Type d’affichage').waitFor({ timeout: 6000 }); await peint(); anchor(47.8); await shot('popover_doohickey');
      // 48,1 → 48,5 : survol de « Forme de la ligne » ; 48,9 : 3ᵉ bouton de « Type d'affichage » (barres), clic 49,1
      await hoverAt(48.5, pop.getByText('Forme de la ligne'), { dur: 0.4, ox: 0.6 });
      const barres = pop.getByRole('button', { name: 'bar icon' });
      await hoverAt(48.95, barres, { dur: 0.4 });
      await clickAt(49.1, barres, { dur: 0.1 });
      await pop.getByText('Forme de la ligne').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('popover non raccourci'));
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await peint(); anchor(49.2); await shot('barres');
      // 49,6 → 50,55 : la main redescend le long de la liste (Gadget 50,0, Gizmo 50,5) ; le popover se ferme
      await hoverAt(50.0, ligne('Gadget'), { dur: 0.4, ox: 0.6 });
      await hoverAt(50.5, ligne('Gizmo'), { dur: 0.4, ox: 0.7 });
      await at(50.55); await page.keyboard.press('Escape');
      await pop.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => log('popover Doohickey encore ouvert'));
      anchor(50.6);
      if (!(await page.getByRole('tab', { name: 'Données' }).isVisible())) throw new Error('Échap a fermé le volet');
      // 50,95 : « … » de Gizmo, clic 51,1
      await hoverAt(50.95, points('Gizmo'), { dur: 0.3 });
      await clickAt(51.1, points('Gizmo'), { dur: 0.1 });
      const pop2 = page.getByRole('dialog').filter({ visible: true }).filter({ has: page.getByRole('textbox').and(page.locator('[value="Gizmo"]')) }).last();
      const pop2b = page.getByRole('dialog').filter({ visible: true }).last();
      await pop2b.getByText('Type d’affichage').waitFor({ timeout: 6000 });
      log('popover Gizmo :', await pop2.count());
      await peint(); anchor(51.2); await shot('popover_gizmo');
      // 51,4 → 51,5 : « Forme de la ligne », puis 2ᵉ bouton (aires), clic 51,97
      await hoverAt(51.5, pop2b.getByText('Forme de la ligne'), { dur: 0.25, ox: 0.6 });
      const aires = pop2b.getByRole('button', { name: 'area icon' });
      await hoverAt(51.85, aires, { dur: 0.3 });
      await clickAt(51.97, aires, { dur: 0.1 });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await peint(); anchor(52.05); await shot('aires');
      // 52,2 → 53,0 : la flèche file vers « Terminé » sans cliquer ; le popover se ferme pendant le dézoom (52,4)
      await at(52.35); await page.keyboard.press('Escape');
      anchor(52.4);
      await hoverAt(53.0, null, { xy: css(410, 860), dur: 0.6 });
      await shot('final');
      await at(54.6); anchor(54.6);
      await sleep(M.DEBUG ? 0 : 1200);
      anchor(55.8);
    },
  };
};
