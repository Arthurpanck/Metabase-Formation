/**
 * « New in Metabase 55: Keyboard shortcuts everywhere » (074, 45,05 s) rejoué en français (Metabase 0.65.6.2, thème
 * clair). Instants = vidéo d'origine (storyboard.json, relevés à 30 i/s ; t_clic = dernière image avant le changement).
 *
 * 0 → 13,2     : tableau de bord « Aperçu e-commerce » ; touches 1, 2, 3, 2 (onglets), [ puis [ (barre latérale).
 * 13,2 → 16,5  : C puis D (« Nouveau tableau de bord »), croix de la fenêtre.
 * 16,5 → 20,0  : C puis M (nouveau modèle).
 * 20,0 → 34,93 : ? (fenêtre « Raccourcis »), défilement de « Général », catégories Tableaux de bord, Collections,
 *                Questions, Admin, Questions, Collections, Général.
 * 34,93 → 45,05 : coupe au noir et carte de fin (montage.cartes).
 */
module.exports = (M) => {
  const { at, anchor, sleep, clickAt, hoverAt, moveTo, log } = M;
  const P = () => M.page;
  const K = 1340 / 1477;                                       // px vidéo de l'original -> px CSS
  // l'image capturée suit l'ancre posée « écran peint » d'environ 0,2 s pour les fenêtres (fondu d'apparition) et la liste
  // des catégories (mesuré à 10 i/s sur le rendu de la prise 3 ; les onglets du tableau de bord, eux, tombent juste)
  const LAT = 0.2;
  const css = (x, y) => ({ x: (x - 290) / K, y: (y - 110) / K });

  /** Metabot (absent de l'original) masqué ; bulles d'URL de Chrome : href retirés, navigation par le routeur */
  const masques = () => P().evaluate(() => {
    if (window.__masques) return; window.__masques = true;
    const f = () => {
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/i.test(b.getAttribute('aria-label') || '')) b.style.visibility = 'hidden'; });
      document.querySelectorAll('a[href]').forEach(a => { a.dataset.h = a.getAttribute('href'); a.removeAttribute('href'); });
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[data-h]');
      if (!a || e.defaultPrevented) return;
      e.preventDefault();
      window.history.pushState({}, '', a.dataset.h); window.dispatchEvent(new PopStateEvent('popstate'));
    }, true);
  }).catch(() => {});

  /** l'écran est peint (deux images) : une ancre posée au seul changement du DOM précède l'image (QA : +0,3 à +0,6 s) */
  const peint = async () => { await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {}); await sleep(60); };
  /** touche(s) du clavier ; t = instant où l'original AFFICHE le résultat. Avec pret (attente du nouvel état), l'appui
   *  est ancré juste avant t et le temps de réaction de Metabase est compressé : l'image change à t, pas 0,5 s après. */
  async function touches(t, ks, pret = null, ecart = 0.17) {
    for (let i = 0; i < ks.length; i++) {
      const ti = t - 0.05 - (ks.length - 1 - i) * ecart;
      await at(ti);
      if (i === ks.length - 1) anchor(pret ? t - 0.05 : t);
      await P().keyboard.press(ks[i]);
    }
    if (pret) { await pret(); await peint(); anchor(t); }
    log('touches', ks.join(' '));
    if (M.DEBUG) { await cartesChargees(); await M.shot('touche_' + ks.join('_').replace(/[^a-zA-Z0-9_]/g, '')); }
  }
  /** défilement animé de la liste de la fenêtre « Raccourcis » (vers le bas : 1, vers le haut : 0), sans molette
   *  (les événements de molette prennent jusqu'à 5 s en mode fenêtré sous Xvfb) */
  const defiler = (vers, ms) => P().evaluate(([vers, ms]) => {
    const d = [...document.querySelectorAll('[role=dialog] *')].find(e => e.scrollHeight > e.clientHeight + 20 &&
      /auto|scroll/.test(getComputedStyle(e).overflowY));
    if (!d) return 'aucun';
    d.scrollTo({ top: vers ? d.scrollHeight : 0, behavior: 'smooth' }); return 'ok';
  }, [vers, ms]).then(r => log('défilement', r));
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const categorie = (n) => dlg().getByRole('tab', { name: n, exact: true });
  /** onglet du tableau de bord sélectionné et graphiques dessinés (nombre de svg stable) */
  const ongletPret = (n) => async () => {
    await P().getByRole('main').getByRole('tab', { name: n, selected: true }).first().waitFor({ timeout: 15000 });
    let prec = -1, stable = 0;
    for (let i = 0; i < 100 && stable < 3; i++) {
      const c = await P().locator('[data-testid=dashcard] svg, [data-testid=dashcard] canvas').count();
      stable = c > 0 && c === prec ? stable + 1 : 0; prec = c; await sleep(60);
    }
  };
  const barre = (etat) => () => P().getByText('Nos analyses', { exact: true }).first().waitFor({ state: etat, timeout: 10000 });
  const visible = (loc) => () => loc.waitFor({ state: 'visible', timeout: 15000 });
  /** clic sur une catégorie de la fenêtre « Raccourcis » : arrivée du curseur un peu avant, clic, ancre quand la nouvelle
   *  liste est affichée (t = changement visible de l'original) */
  async function categorieA(t, n, dur) {
    const loc = categorie(n);
    await hoverAt(t - 0.12, loc, { dur });
    await at(t - 0.05); anchor(t - 0.05);
    await loc.click({ delay: 40 });
    await dlg().getByRole('tab', { name: n, exact: true, selected: true }).waitFor({ timeout: 10000 });
    await peint(); anchor(t);
    if (M.DEBUG) await M.shot('categorie');
  }
  const cartesChargees = async () => {
    await sleep(400);
    for (let i = 0; i < 60; i++) {
      const n = await P().locator('[data-testid="loading-indicator"], .LoadingSpinner, [data-testid="loading-spinner"]').filter({ visible: true }).count().catch(() => 0);
      if (!n) break; await sleep(250);
    }
  };

  return {
    tableau: async () => {
      // mise en place (sans tempo) : tableau de bord chargé, onglets visités une fois (cache), retour à « Vue d'ensemble »
      await P().waitForSelector('text=Aperçu e-commerce', { timeout: 60000 });
      await masques();
      await cartesChargees();
      const c0 = css(1341, 363);
      await moveTo(c0.x, c0.y, 0.05);
      await P().evaluate(() => { document.activeElement && document.activeElement.blur(); document.body.focus(); });
      for (const k of ['2', '3', '1']) { await P().keyboard.press(k); await cartesChargees(); }
      await sleep(1500);
      anchor(0); M.recaler(0);

      await touches(7.2, ['1']);
      await touches(7.43, ['2'], ongletPret('Performance du portefeuille'));
      await touches(8.07, ['3'], ongletPret('Analyse du site web'));
      await touches(8.7, ['2'], ongletPret('Performance du portefeuille'));
      await touches(10.33, ['BracketLeft'], barre('visible'));
      await touches(11.47, ['BracketLeft'], barre('hidden'));
    },

    nouveau: async () => {
      await touches(13.4 - LAT, ['c', 'd'], visible(dlg().getByText('Nouveau tableau de bord')));
      const croix = dlg().getByRole('button', { name: /Fermer|Close/ }).first();
      await croix.waitFor({ state: 'visible', timeout: 10000 });
      await hoverAt(14.5, croix, { dur: 0.2 });
      await clickAt(14.6, croix, { dur: 0.08, pause: 0 });
      await P().getByRole('dialog').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await peint(); anchor(14.87);
      await P().evaluate(() => { document.activeElement && document.activeElement.blur(); });
      await touches(16.5, ['c', 'm'], async () => { await P().waitForURL(/model\/new/, { timeout: 15000 }); await visible(P().getByText(/requête native/).first())(); });
      await masques();
    },

    raccourcis: async () => {
      await touches(20.07 - LAT - 0.1, ['Shift+Slash'], visible(P().getByRole('dialog').getByText('Raccourcis', { exact: true }).first()));
      await dlg().waitFor({ state: 'visible', timeout: 10000 });
      const liste = dlg().getByRole('tabpanel').first();
      // le curseur se promène sur la liste « Général » (20,4 → 24,2), défilement 22,4-22,7 puis retour 23,2-23,4
      const p1 = css(1000, 520), p2 = css(990, 525), p3 = css(1010, 600);
      await hoverAt(21.0, null, { xy: p1, dur: 0.6 });
      await hoverAt(22.2, null, { xy: p2, dur: 0.6 });
      await at(22.4); await defiler(1, 300); anchor(22.4);
      await at(23.2); await defiler(0, 200); anchor(23.2);
      await hoverAt(24.2, null, { xy: p3, dur: 0.6 });
      await categorieA(25.96 - LAT, 'Tableaux de bord', 1.2);
      await categorieA(26.93 - LAT, 'Collections', 0.45);
      await categorieA(27.83 - LAT, 'Questions', 0.45);
      await categorieA(29.07 - LAT, 'Admin', 0.5);
      await categorieA(30.47 - LAT, 'Questions', 0.5);
      await categorieA(31.07 - LAT, 'Collections', 0.35);
      await categorieA(32.0 - LAT, 'Général', 0.45);
      await at(34.93); anchor(34.93);
      await sleep(600);
    },
  };
};
