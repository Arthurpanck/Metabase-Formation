/**
 * « How do charts mislead? Data visualization pitfalls and Simpson's Paradox » (031) rejoué dans Metabase 0.65 en français.
 *
 * L'original est un montage animé (graphiques au style Metabase, titres, diapositives, vignette face cam), sans interface.
 * Adaptation (voir README.md du projet) :
 *   - chaque état de l'animation = une page publique Metabase (preparer_donnees.py), affichée par une COUPE à l'instant
 *     d'origine (milieu du fondu de l'original) ; un changement d'échelle = la même question avec un autre réglage d'axe ;
 *   - les annotations (cercles, cadres, flèches, pastille de survol) deviennent des SURVOLS réels : infobulle ECharts,
 *     mise en évidence d'une barre, d'un point ou d'une série (survol de la légende : les autres séries se grisent) ;
 *   - la vignette face cam et la carte de fin « Subscribe » ne sont pas reprises.
 * Chaque t = instant de la vidéo d'origine (storyboard.json, relevés à 4 i/s). Aucun clic : --reset ne fait que vérifier.
 */
const path = require('path');
module.exports = (M) => {
  const { at, anchor, shot, moveTo, hoverAt, sleep } = M;
  const P = () => M.page;
  const ids = require(path.join(__dirname, 'ids.json'));
  const BASE = M.cfg.base;
  const url = (k) => `/public/dashboard/${ids.pages[k].uuid}#titled=false`;
  const REPOS = { x: 1590, y: 893 };   // coin bas droit, hors des graphiques

  /** masque l'en-tête (bouton PDF), le pied « Propulsé par » et le menu « … » des cartes, sans changer la mise en page */
  async function nettoyer(page) {
    await page.evaluate(() => {
      const f = () => document.querySelectorAll('[data-testid=embed-frame-header] button, [data-testid=embedding-footer], [data-testid=public-or-embedded-dashcard-menu]')
        .forEach(e => { e.style.visibility = 'hidden'; });
      f(); if (!window.__obsNettoyer) { window.__obsNettoyer = new MutationObserver(f); window.__obsNettoyer.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  /** page publique rendue : cartes visibles, graphiques dessinés, plus d'indicateur de chargement */
  async function pret(page) {
    await page.getByTestId('dashcard').first().waitFor({ timeout: 30000 });
    await page.waitForFunction(() => {
      const cartes = [...document.querySelectorAll('[data-testid=dashcard]')];
      const graphiques = cartes.filter(c => c.querySelector('[data-testid=visualization-root]') && !c.querySelector('.text-card-markdown, [class*=TextCard]'));
      // camembert : au moins 3 secteurs dessinés (sinon la carte « Avril » n'affiche que sa légende pendant ~0,7 s)
      const secteursOk = cartes.every(c => !/^\s*Avril/.test(c.innerText) || c.querySelectorAll('svg path').length >= 3);
      return cartes.length && secteursOk && graphiques.every(c => c.querySelectorAll('svg text').length > 2 || c.querySelector('svg path'))
        && !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]');
    }, null, { timeout: 30000 }).catch(() => {});
    await nettoyer(page);
    await sleep(400);   // fin des animations d'entrée ECharts (camembert)
  }
  /** coupe de montage : l'écran change d'un coup à t ; le chargement est compressé entre t-avant et t */
  async function coupe(t, k) {
    // ancres calées sur la grille 30 i/s (PIEGES v22) : aucune image ne tombe pendant le chargement compressé
    const kk = Math.ceil(t * 30 - 1e-6), a1 = (kk - 1) / 30 + 0.004, a2 = kk / 30 - 0.002;
    const page = P();
    await at(a1); await sleep(120); anchor(a1);
    await page.goto(BASE + url(k));
    await pret(page);
    // le curseur est resté au même endroit : petit mouvement pour rétablir l'infobulle / la mise en évidence de l'original
    const c = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('__fcpos')); } catch (e) { return null; } });
    if (c && !(c.x === 1590 && c.y === 893)) { await page.mouse.move(c.x + 2, c.y + 1); await sleep(350); }
    anchor(a2);
    await shot(k);
  }
  /** carte (dashcard) d'un graphique : par son titre, sinon la première qui contient un graphique */
  const carte = (titre, i = 0) => {
    const g = P().getByTestId('dashcard').filter({ has: P().locator('svg text') });
    return titre ? g.filter({ hasText: titre }).nth(i) : g.nth(i);
  };
  /** centre du n-ième texte SVG égal à s (étiquette de valeur, d'axe) dans une carte */
  async function txt(s, o = {}) {
    let p = null;
    for (let i = 0; i < 60 && !p; i++) {   // attend le rendu (prise sous charge) : 15 s max
      p = await carte(o.carte, o.ci).evaluate((c, [s, n, barre]) => {
        const tous = [...c.querySelectorAll('svg text')], cx = e => { const r = e.getBoundingClientRect(); return r.x + r.width / 2; };
        const xmin = Math.min(...tous.map(cx));
        const t = tous.filter(e => e.textContent.trim().replace(/\s/g, ' ') === s && (!barre || cx(e) > xmin + 40));   // barre : pas les graduations de l'axe
        if (t.length <= n) return null;
        const r = t[n].getBoundingClientRect(); return r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
      }, [s.replace(/\s/g, ' '), o.n || 0, !!o.barre]).catch(() => null);
      if (!p) await sleep(250);
    }
    if (!p) throw new Error(`texte « ${s} » introuvable`);
    return { x: p.x + (o.dx || 0), y: p.y + (o.dy || 0) };
  }
  /** centre d'un texte HTML (légende, carte de texte) */
  async function html(s, o = {}) {
    const zone = o.carte ? P().getByTestId('dashcard').filter({ hasText: o.carte }).first() : P();
    const b = await zone.getByText(s, { exact: !o.partiel }).first().boundingBox();
    return { x: b.x + b.width * (o.ox ?? 0.5) + (o.dx || 0), y: b.y + b.height / 2 + (o.dy || 0) };
  }
  /** point (catégorie x, valeur v) d'un graphique, d'après l'étiquette x et les graduations de l'axe gauche ou droit */
  async function pt(xLabel, v, o = {}) {
    const x = (await txt(xLabel, { carte: o.carte })).x;
    const y = await carte(o.carte).evaluate((c, [v, droite]) => {
      const num = s => /^\s*[-−]?\d/.test(s) ? parseFloat(s.replace(/[^0-9,.\-]/g, '').replace(',', '.')) : NaN;
      const n = [...c.querySelectorAll('svg text')].map(e => { const r = e.getBoundingClientRect(); return { v: num(e.textContent), x: r.x + r.width / 2, y: r.y + r.height / 2 }; })
        .filter(e => !isNaN(e.v));
      const xs = n.map(e => e.x), bord = droite ? Math.max(...xs) : Math.min(...xs);
      const ax = n.filter(e => Math.abs(e.x - bord) < 25).sort((a, b) => a.v - b.v);
      const a = ax[0], b = ax[ax.length - 1];
      return a.y + (b.y - a.y) * (v - a.v) / (b.v - a.v);
    }, [v, !!o.droite]);
    return { x: x + (o.dx || 0), y: y + (o.dy || 0) };
  }
  /** graduation de l'axe (gauche ou droit) de valeur v */
  async function graduation(v, o = {}) {
    return carte(o.carte).evaluate((c, [v, droite]) => {
      const num = s => /^\s*[-−]?\d/.test(s) ? parseFloat(s.replace(/[^0-9,.\-]/g, '').replace(',', '.')) : NaN;
      const n = [...c.querySelectorAll('svg text')].map(e => { const r = e.getBoundingClientRect(); return { v: num(e.textContent), x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width }; })
        .filter(e => !isNaN(e.v));
      const xs = n.map(e => e.x), bord = droite ? Math.max(...xs) : Math.min(...xs);
      const g = n.filter(e => Math.abs(e.x - bord) < 25 && Math.abs(e.v - v) < 1e-6)[0];
      return { x: g.x + (droite ? g.w / 2 + 6 : -g.w / 2 - 6), y: g.y };
    }, [v, !!o.droite]);
  }
  /** survol d'un point calculé ; le curseur ARRIVE à t */
  async function survol(t, pt, dur = 0.6) {
    const xy = await pt; await hoverAt(t, null, { xy, dur });
    await P().mouse.move(xy.x + 2, xy.y + 1, { steps: 2 });   // mouvement final : ECharts garde l'infobulle (sinon elle s'éteint à l'arrivée)
  }
  const repos = (t, dur = 0.6) => hoverAt(t, null, { xy: REPOS, dur });
  /** carte de texte du récapitulatif (titre de la carte) */
  const recap = (titre) => html(titre, { partiel: true, ox: 1, dx: 260, dy: 30 });   // dans la carte, à droite du texte
  const R1 = '1–2 · Graphiques en courbes', R2 = '3–4 · Les pièges', R3 = '5–6 · Creuser';
  const DEP = 'Dépenses marketing et inscriptions';

  return {
    // 0 → 20 : aperçu (double axe, puis les deux créations publicitaires)
    async apercu() {
      const page = P();
      await page.addInitScript(() => {   // en-tête (PDF), pied « Propulsé par », menu « … » masqués dès le 1er rendu de chaque page
        const f = () => document.querySelectorAll('[data-testid=embed-frame-header] button, [data-testid=embedding-footer], [data-testid=public-or-embedded-dashcard-menu]')
          .forEach(e => { e.style.visibility = 'hidden'; });
        new MutationObserver(f).observe(document.documentElement, { childList: true, subtree: true });
      });
      await page.goto(BASE + url('g1')); await pret(page);   // mise en place sans tempo
      await moveTo(REPOS.x, REPOS.y, 0.05); await sleep(300);
      M.recaler(0); anchor(0); await shot('depart');
      const mois = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin'], dep = [40, 55, 62, 78, 91, 110];
      await survol(4.5, pt(mois[0], dep[0]), 0.9);
      for (let i = 1; i < 6; i++) await survol(4.5 + i * 0.35, pt(mois[i], dep[i]), 0.3);
      await shot('pastille_juin');
      await repos(9.9, 0.5);
      await coupe(10.65, 'g8');
      await survol(11.75, txt('18,1 %', { dy: 110 }), 0.6); await shot('a_gagne');
      await repos(14.2, 0.5);
      await coupe(15.0, 'g8b');
      const BM = await txt('22,0 %', { dy: 110 }), BD = await txt('12,2 %', { dy: 70 });
      await survol(18.5, BM, 0.6);
      await survol(19.25, BD, 0.5); await shot('b_gagne');
      await repos(19.9, 0.15);
    },

    // 20 → 44,5 : plan de la vidéo (récapitulatif à 3 cartes)
    async plan() {
      await coupe(20.1, 'recap');
      await survol(25.9, recap(R1), 0.8);
      await survol(31.3, recap(R2), 0.8);
      await survol(36.6, recap(R3), 0.8); await shot('plan');
      await repos(43.5, 0.8);
    },

    // 44,5 → 104 : 1. causalité implicite
    async causalite() {
      await coupe(44.5, 'g1');
      const GG = await graduation(80), GD = await graduation(2000, { droite: true });
      await survol(48.0, GG, 0.7);
      await survol(49.6, GD, 0.8); await shot('axes');
      const mois = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin'], dep = [40, 55, 62, 78, 91, 110];
      await survol(51.75, pt(mois[0], dep[0]), 0.9);
      const tt = [52.25, 52.75, 53.0, 53.5, 54.0];
      for (let i = 1; i < 6; i++) await survol(tt[i - 1], pt(mois[i], dep[i]), i === 1 ? 0.4 : 0.25);
      await shot('juin');
      await repos(55.2, 0.7);   // sinon la série Inscriptions reste grisée et l'axe droit masqué
      await survol(59.9, GG, 0.9);
      await survol(61.6, GD, 0.9);
      await repos(63.9, 0.6);
      await coupe(64.6, 'g1_zero');
      // positions relevées au repos : pendant le survol d'une série, Metabase masque l'axe de l'autre
      const J1 = await pt('Juin', 110), J2 = await pt('Juin', 2300, { droite: true }), M1 = await pt('Mars', 62), M2 = await pt('Mars', 1615, { droite: true });
      await survol(65.4, J1, 0.6);
      await survol(66.4, J2, 0.4); await shot('juin_ecart');
      await survol(71.2, M1, 0.8);
      await survol(72.4, M2, 0.4);
      await coupe(79.75, 'g1_zero_t');
      await repos(80.75, 0.6);
      await coupe(93.0, 'g1b');
      const B1 = await pt('Avr.', 39), B2 = await pt('Avr.', 1885, { droite: true });
      await survol(98.4, B1, 0.8); await shot('barres');
      await survol(100.2, B2, 0.6);
      await repos(103.3, 0.5);
    },

    // 104 → 161,7 : 2. croisements trompeurs
    async croisements() {
      await coupe(104.0, 'g2');
      const C1 = await pt('T4', 3.4), C2 = await pt('T4', 4.9, { droite: true });
      await survol(110.4, C1, 0.7);
      await survol(111.8, C2, 0.5);
      await repos(113.0, 0.5); await sleep(300);   // pendant le survol d'une série, Metabase masque l'axe de l'autre : mesurer au repos
      // le croisement (cercle de l'original) : intersection des segments T2-T3 des deux courbes
      const a1 = await pt('T2', 2.6), a2 = await pt('T3', 3.0), b1 = await pt('T2', 6.2, { droite: true }), b2 = await pt('T3', 5.5, { droite: true });
      const s = (b1.y - a1.y) / ((a2.y - a1.y) - (b2.y - b1.y));
      const croix = { x: a1.x + s * (a2.x - a1.x), y: a1.y + s * (a2.y - a1.y) };
      M.log('croisement', JSON.stringify({ a1, a2, b1, b2, croix }));
      await survol(114.25, croix, 0.9); await shot('croisement');
      await coupe(137.75, 'g2_axes');
      await coupe(139.0, 'g2_axes_t');
      await repos(139.9, 0.7);
      await coupe(150.4, 'g2b_t');
      await survol(153.0, pt('T2', 2.6, { carte: "Chiffre d'affaires (M€)" }), 0.8);
      await survol(155.0, pt('T2', 6.2, { carte: "Taux d'attrition (%)" }), 0.8); await shot('deux_panneaux');
      await repos(160.6, 0.6);
    },

    // 161,7 → 216,5 : récapitulatif, puis 3. l'axe Y tronqué
    async axe_tronque() {
      await coupe(161.7, 'recap2');
      await survol(163.0, recap(R2), 0.8);
      await repos(166.4, 0.5);
      await coupe(167.25, 'g3');
      await survol(174.0, pt('Entreprise', 3.6), 0.7); await shot('entreprise');
      await survol(175.2, pt('Gratuit', 3.05), 0.6);
      await survol(177.6, graduation(3), 0.8);
      await survol(180.9, graduation(3), 0.3);
      await survol(182.2, graduation(4), 0.6); await shot('un_point');
      await repos(184.4, 0.5);
      await coupe(185.0, 'g3_zero');
      await survol(186.8, pt('Gratuit', 1.5), 0.7);
      await coupe(188.0, 'g3_zero_t');
      await survol(189.4, pt('Entreprise', 1.9), 0.7);
      await survol(198.0, pt('Gratuit', 1.0), 0.5);
      await survol(198.5, pt('Essentiel', 1.2), 0.3);
      await survol(198.75, pt('Pro', 1.3), 0.2);
      await survol(199.25, pt('Entreprise', 1.4), 0.3); await shot('fleches');
      await repos(200.6, 0.6);
      await repos(215.6, 0.6);
    },

    // 216,5 → 240,75 : courbes : partir de zéro ou non
    async courbe() {
      await coupe(216.5, 'g4');
      await survol(220.75, pt('Déc.', 7.9), 0.8); await shot('decembre');
      await coupe(227.0, 'g4_zero');
      await survol(227.8, pt('Déc.', 7.9), 0.5);
      await repos(239.5, 0.6);
    },

    // 240,75 → 315,9 : 4. bases décalées (barres empilées)
    async bases() {
      await coupe(240.75, 'g5');
      await survol(256.2, pt('Janv.', 1400), 0.8);
      await survol(258.6, pt('Févr.', 1560), 0.5); await shot('fevrier');
      await survol(260.3, pt('Mars', 1455), 0.5);
      await survol(262.2, pt('Avr.', 1700), 0.5);
      await survol(266.1, html('Payant'), 0.8); await shot('payant_seul');
      await repos(274.6, 0.5);
      await coupe(275.5, 'g5b');
      await coupe(276.0, 'g5b_t');
      await survol(276.5, txt('420', { dy: 80 }), 0.5); await shot('payant_fevrier');
      await repos(300.4, 0.4);
      await coupe(301.5, 'g6_t');
      await survol(303.6, pt('Avr.', 405, { carte: 'Inscriptions par mois' }), 0.8);
      await survol(306.6, txt('21%', { carte: 'Avril' }), 0.8); await shot('camembert');
      await repos(315.3, 0.4);
    },

    // 315,9 → 381,25 : récapitulatif, puis 5. même moyenne, autre histoire
    async moyennes() {
      await coupe(315.9, 'recap3');
      await survol(317.0, recap(R3), 0.8);
      await repos(325.9, 0.5);
      await coupe(326.5, 'g7');
      const MA = await txt('100 k€', { barre: true, dy: 60 }), MB = await txt('100 k€', { barre: true, n: 1, dy: 60 });
      await survol(330.6, MA, 0.7);
      await survol(332.2, MB, 0.7); await shot('moyennes');
      await repos(335.6, 0.5);
      await coupe(336.25, 'g7b');
      await survol(340.0, txt('400 k€', { barre: true, dy: 160 }), 0.7); await shot('baleine');
      await coupe(340.75, 'g7b_t');
      await repos(374.0, 0.5);
      await coupe(374.6, 'vide');
    },

    // 381,25 → 412,75 : 6. paradoxe de Simpson
    async simpson() {
      await coupe(381.25, 'g8');
      const A = await txt('18,1 %', { dy: 110 }), B = await txt('14,7 %', { dy: 110 });   // relevés avant les survols (la mise en évidence masque les autres étiquettes)
      await survol(386.6, A, 0.7);
      await survol(388.6, B, 0.6);
      await survol(390.75, A, 0.6); await shot('a_gagne');
      await repos(393.0, 0.4);
      await coupe(393.6, 'g8b');
      const BM = await txt('22,0 %', { dy: 110 }), BD = await txt('12,2 %', { dy: 70 });
      await survol(395.6, BM, 0.6);
      await survol(397.4, BD, 0.6);
      await survol(400.25, BM, 0.6); await shot('b_gagne');
      await coupe(402.75, 'g8b_t');
      await repos(412.2, 0.5);
    },

    // 412,75 → 462,4 : facteur de confusion ou médiateur ?
    async confusion() {
      await coupe(412.75, 'g9_1');
      await coupe(417.75, 'g9_2');
      await survol(423.5, txt('81 %', { carte: 'Part du mobile', dx: -60 }), 0.8);
      await coupe(429.5, 'g9_3');
      await survol(430.3, txt('22,0 %', { carte: 'par appareil', dy: 60 }), 0.7); await shot('b_gagne');
      await repos(435.0, 0.4);
      await coupe(435.5, 'g9_4');
      await survol(441.5, txt('81 %', { carte: 'Part du mobile', ci: 1, dx: -60 }), 0.8);
      await coupe(449.0, 'g9_5');
      await survol(449.6, txt('18,1 %', { carte: 'deux créations', dy: 60 }), 0.7); await shot('a_gagne');
      await repos(461.8, 0.5);
    },

    // 462,4 → 508 : récapitulatif final, puis fondu (montage.fondu_fin)
    async conclusion() {
      await coupe(462.4, 'recap');
      await survol(472.6, recap(R1), 0.8);
      await survol(478.6, recap(R2), 0.8);
      await survol(481.6, recap(R3), 0.8); await shot('fin');
      await repos(487.5, 0.8);
      await at(500);
    },
  };
};
