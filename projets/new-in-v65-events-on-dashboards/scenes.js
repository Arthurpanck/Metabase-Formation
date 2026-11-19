/**
 * Scénario de « New in v65: Events on dashboards » (037), rejoué dans Metabase 0.65.6.1 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Départ : tableau de bord d'exemple traduit « Aperçu e-commerce » (preparer_donnees.py), panneau fermé, événements masqués.
 * 0-27,75 : voix seule, curseur immobile sur le graphique du haut ; 28,75-31,3 : « … » → « Événements » ;
 * 31,4 : COUPE de l'original (page déjà défilée sur « Commandes par catégorie de produit ») → saut de défilement entre deux ancres ;
 * 32-33,4 : remontée ; 34,95 : case « Événements Exemples » ; survols des marqueurs ; 37,4-38,25 : descente ; 46 : carte de fin.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const carte = (nom) => P().getByTestId('dashcard').filter({ has: P().getByText(nom, { exact: true }) }).first();
  const HAUT = "Chiffre d'affaires et commandes dans le temps", BAS = 'Commandes par catégorie de produit';
  const marqueur = (c, nom) => carte(c).getByRole('button', { name: nom }).first();

  /** conteneur qui défile (ancêtre défilant de la carte) : position cible pour qu'une carte arrive sous la barre des filtres */
  async function cibleDefilement(nom) {
    return carte(nom).evaluate((el) => {
      let s = el.parentElement;
      while (s && !(s.scrollHeight > s.clientHeight + 5 && /(auto|scroll)/.test(getComputedStyle(s).overflowY))) s = s.parentElement;
      s = s || document.scrollingElement;
      const barre = document.querySelector('[data-testid="dashboard-parameters-widget-container"]') || document.querySelector('[data-testid="dashboard-parameters-and-cards"]');
      const bas = barre ? barre.getBoundingClientRect().bottom : 220;
      window.__defile = s;
      return s.scrollTop + el.getBoundingClientRect().top - bas - 14;
    });
  }
  /** défilement animé (ease) jusqu'à y en dur secondes ; dur = 0 : saut (coupe de l'original) */
  async function defiler(y, dur) {
    await P().evaluate(([y, dur]) => new Promise((ok) => {
      const s = window.__defile || document.scrollingElement, y0 = s.scrollTop, t0 = performance.now();
      s.style.scrollBehavior = 'auto';   // le conteneur de Metabase défile en « smooth » : le saut de la coupe s'animerait
      if (!dur) { s.scrollTop = y; return ok(); }
      const e = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
      const pas = () => { const p = Math.min(1, (performance.now() - t0) / (dur * 1000)); s.scrollTop = y0 + (y - y0) * e(p); p < 1 ? requestAnimationFrame(pas) : ok(); };
      requestAnimationFrame(pas);
    }), [y, M.DEBUG ? 0 : dur]);
  }

  return {
    async evenements() {
      const page = P();
      await carte(HAUT).waitFor({ timeout: 30000 });
      await carte(BAS).getByText('Widget').filter({ visible: true }).first().waitFor();
      await page.getByText(/Modifié il y a/).first().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
      // départ : curseur posé sur le graphique du haut, à droite de la dernière barre (pas d'infobulle)
      const g = await carte(HAUT).boundingBox();
      await moveTo(g.x + g.width * 0.955, g.y + g.height * 0.55, 0.05);
      await sleep(1500);
      M.recaler(0); anchor(0); await shot('depart');

      // 28,75 : sur « … » de l'en-tête ; 30,15 : clic ; 30,75 → 31,3 : « Événements »
      const plus = page.getByRole('button', { name: /Déplacer, mettre à la corbeille/ }).first();
      await hoverAt(28.75, plus, { dur: 1.0 });
      await clickAt(30.15, plus, { dur: 0.1 });
      const itemEv = page.getByRole('menuitem', { name: 'Événements' }).or(page.getByRole('menu').getByText('Événements', { exact: true })).first();
      await itemEv.waitFor(); anchor(30.3); await shot('menu');
      await hoverAt(30.75, itemEv, { dur: 0.45 });
      await clickAt(31.3, itemEv, { dur: 0.1 });
      const panneau = page.getByRole('complementary').filter({ hasText: 'Créer un événement' }).first();
      await panneau.getByText('Événements Exemples').waitFor();
      await sleep(600);   // le tableau de bord se recentre à l'ouverture du panneau : mesurer après
      // 31,4 : coupe de l'original → la page est déjà défilée sur « Commandes par catégorie de produit »
      const yBas = await cibleDefilement(BAS);
      await at(31.32); anchor(31.32);   // QA : coupe juste après le clic (l'original garde le menu jusqu'à la coupe)
      await defiler(yBas, 0);
      await sleep(80); anchor(31.35); await shot('coupe');

      // 32,0 → 33,4 : remontée en haut de la page (curseur au milieu de la page)
      await hoverAt(31.95, null, { xy: { x: 1060, y: 560 }, dur: 0.45 });
      await at(32.0); anchor(32.0);
      await defiler(0, 1.4);
      anchor(33.4); await shot('haut');

      // 34,5 : case « Événements Exemples » ; 34,95 : clic → les 2 événements sont cochés, marqueurs sous l'axe
      const caseTl = panneau.getByRole('checkbox').first();
      await hoverAt(34.5, caseTl, { dur: 0.5 });
      await clickAt(34.95, caseTl, { dur: 0.1 });
      await marqueur(HAUT, 'Refonte marketing').waitFor();
      anchor(35.1); await shot('coche');

      // 35,9 / 36,75 : marqueurs du graphique du haut (infobulles)
      // trajet sous les barres (QA : infobulle parasite de la barre Q3 2025) : marge droite du graphique, puis sous l'axe
      const mq = await box(marqueur(HAUT, 'Refonte marketing'));
      const gh = await carte(HAUT).boundingBox();
      await hoverAt(35.4, null, { xy: { x: gh.x + gh.width + 30, y: mq.y + 34 }, dur: 0.3 });
      await hoverAt(35.75, null, { xy: { x: mq.x + 40, y: mq.y + 34 }, dur: 0.35 });
      await hoverAt(35.9, marqueur(HAUT, 'Refonte marketing'), { dur: 0.15 });
      await hoverAt(36.75, marqueur(HAUT, 'Lancement de produit'), { dur: 0.6 });
      // 37,4 → 38,25 : descente jusqu'à « Commandes par catégorie de produit » (curseur écarté sous le graphique)
      const yBas2 = await cibleDefilement(BAS);
      await hoverAt(37.35, null, { xy: { x: 640, y: 760 }, dur: 0.5 });
      await at(37.4); anchor(37.4);
      await defiler(yBas2, 0.85);
      anchor(38.25); await shot('bas');

      // 38,75 / 39,75 : marqueurs du graphique du bas ; tenu jusqu'à 45,3
      await hoverAt(38.75, marqueur(BAS, 'Lancement de produit'), { dur: 0.5 });
      await hoverAt(39.75, marqueur(BAS, 'Refonte marketing'), { dur: 0.7 });
      await shot('refonte_bas');
      // 45,3 → 46,0 : le curseur descend vers le tableau croisé
      const tc = await carte('Commandes par source et par trimestre').boundingBox().catch(() => null);
      await hoverAt(46.0, null, { xy: { x: tc ? tc.x + tc.width * 0.35 : 500, y: tc ? Math.min(850, tc.y + 120) : 800 }, dur: 0.7 });
      await at(46.2); anchor(46.2); await shot('fin');
    },
  };
};
