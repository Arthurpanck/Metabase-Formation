/**
 * « How to choose the best chart for your data » (006) rejoué dans Metabase 0.65 en français.
 *
 * L'original est un montage : face cam, diapositives bleues, graphiques Metabase isolés annotés à la main.
 * Adaptation (voir README.md du projet) :
 *   - chaque graphique est une page publique Metabase (preparer_donnees.py), affichée par une COUPE à l'instant d'origine ;
 *   - les annotations dessinées (flèches, ovales, surlignages) deviennent des SURVOLS réels (infobulle, mise en évidence) ;
 *   - face cam, diapositives et aide-mémoire sont remplacés par le tableau de bord public « Quel graphique choisir ? »
 *     (un onglet par famille de graphiques : clic sur l'onglet à l'instant de la diapositive d'origine).
 * Chaque t = instant de la vidéo d'origine (storyboard.json, relevés à 4 i/s ou plus). Aucun clic dans Metabase
 * ne modifie les données : --reset ne fait que vérifier.
 */
const path = require('path');
module.exports = (M) => {
  const { at, anchor, shot, moveTo, hoverAt, clickAt, sleep } = M;
  const P = () => M.page;
  const ids = require(path.join(__dirname, 'ids.json'));
  const BASE = M.cfg.base;
  const SYN = ids.pages.synthese;
  const url = (k, onglet) => k === 'synthese'
    ? `/public/dashboard/${SYN.uuid}` + (onglet ? `?tab=${SYN.tabs[onglet]}` : '')
    : `/public/dashboard/${ids.pages[k].uuid}#titled=false`;

  /** page publique rendue : cartes visibles, graphiques dessinés, plus d'indicateur de chargement */
  async function pret(page) {
    await page.getByTestId('dashcard').first().waitFor({ timeout: 30000 });
    await page.waitForFunction(() => {
      const cartes = [...document.querySelectorAll('[data-testid=dashcard]')];
      return cartes.length && cartes.every(c => c.querySelector('svg text, table, [data-testid=funnel-chart], [class*=Funnel]') || c.innerText.length > 40)
        && !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]');
    }, null, { timeout: 30000 }).catch(() => {});
    await sleep(250);
  }
  /** coupe de montage : l'écran change d'un coup à t ; le chargement est compressé entre t-avant et t */
  async function coupe(t, k, onglet, avant = 0.034) {   // config.montage.ecart_ancres_min = 0.02 : chargement compressé dans 1 image
    const page = P();
    await at(t - avant); await sleep(120); anchor(t - avant);
    await page.goto(BASE + url(k, onglet));
    await pret(page);
    anchor(t);
    await shot(k + (onglet ? '_' + onglet : ''));
  }
  const carte = (titre) => titre ? P().getByTestId('dashcard').filter({ hasText: titre }).first() : P().getByTestId('dashcard').first();
  /** centre d'un texte SVG du graphique (étiquette de valeur, d'axe, de nœud), dans une carte donnée */
  async function txt(s, o = {}) {
    let p = null;
    for (let i = 0; i < 60 && !p; i++) {   // attend le rendu (onglet tout juste ouvert, prise sous charge) : 15 s max
      p = await carte(o.carte).evaluate((c, s) => {
        const t = [...c.querySelectorAll('svg text')].filter(e => e.textContent.trim() === s);
        if (!t.length) return null;
        const r = t[0].getBoundingClientRect(); return r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
      }, s).catch(() => null);
      if (!p) await sleep(250);
    }
    if (!p) throw new Error(`texte « ${s} » introuvable`);
    return { x: p.x + (o.dx || 0), y: p.y + (o.dy || 0) };
  }
  /** centre d'un texte HTML (légende, en-tête d'entonnoir, cellule de tableau) dans une carte */
  async function html(s, o = {}) {
    const b = await carte(o.carte).getByText(s, { exact: true }).first().boundingBox();
    return { x: b.x + b.width / 2 + (o.dx || 0), y: b.y + b.height / 2 + (o.dy || 0) };
  }
  /** point (x, y) en unités des axes d'un nuage de points, à partir des graduations */
  async function val(x, y, o = {}) {
    await carte(o.carte).locator('svg text').first().waitFor({ timeout: 15000 });
    return carte(o.carte).evaluate((c, [x, y]) => {
      const n = [...c.querySelectorAll('svg text')].map(e => {
        const v = parseFloat(e.textContent.replace(/\s/g, '').replace(',', '.')); const r = e.getBoundingClientRect();
        return { v, x: r.x + r.width / 2, y: r.y + r.height / 2 };
      }).filter(e => !isNaN(e.v));
      const yb = Math.max(...n.map(e => e.y)), xg = Math.min(...n.map(e => e.x));
      const ax = n.filter(e => Math.abs(e.y - yb) < 4).sort((a, b) => a.v - b.v), ay = n.filter(e => Math.abs(e.x - xg) < 12 && Math.abs(e.y - yb) >= 4).sort((a, b) => a.v - b.v);
      const lin = (a, b, v, k) => a[k] + (b[k] - a[k]) * (v - a.v) / (b.v - a.v);
      return { x: lin(ax[0], ax[ax.length - 1], x, 'x'), y: lin(ay[0], ay[ay.length - 1], y, 'y') };
    }, [x, y]);
  }
  /** survol d'un point calculé ; le curseur ARRIVE à t */
  async function survol(t, pt, dur = 0.6) { const xy = await pt; await hoverAt(t, null, { xy, dur }); }
  async function onglet(t, nom, dur = 0.45) {
    await clickAt(t, P().getByRole('tab', { name: nom }), { dur });
    await sleep(150); await pret(P()); anchor(t + 0.06);   // chargement des cartes de l'onglet compressé en 2 images
  }
  const pdf = () => P().getByRole('button', { name: 'Télécharger en PDF' });
  const COMPAR = 'Comparaison', COMPO = 'Composition', ETAPES = 'Analyse par étapes', REL = 'Relation';

  return {
    // 0 → 3,9 s : générique (10 graphiques en rafale), puis le titre « Quel graphique choisir ? »
    async generique() {
      const page = P();
      await page.goto(BASE + url('entonnoir')); await pret(page);   // mise en place sans tempo (ids.json change à chaque création)
      await moveTo(1450, 820, 0.05); await sleep(400);
      anchor(0); await shot('depart');
      const rafale = [[0.2, 'courbe'], [0.3, 'budget_h'], [0.4, 'sankey'], [0.5, 'nuage1'], [0.6, 'ex_pivot'],
                      [1.0, 'ex_cascade'], [1.2, 'anneau1'], [1.4, 'ex_aires']];
      for (const [t, k] of rafale) await coupe(t, k);
      await coupe(1.5, 'synthese');
      await hoverAt(2.0, page.getByRole('heading', { name: 'Quel graphique choisir ?' }), { dur: 0.3, ox: 0.6 });
    },

    // 3,9 → 19,1 : introduction (face cam d'origine) — « un graphique en barres ? ou en anneau ? »
    async introduction() {
      await coupe(3.9, 'intro');
      await survol(11.0, txt('1 179', { carte: 'Graphique en barres', dy: 40 }), 0.6); await shot('barres');
      await survol(12.0, html('Jeu de données 1', { carte: 'Graphique en anneau' }), 0.6); await shot('anneau');
      await survol(14.4, html('Jeu de données 2', { carte: 'Graphique en anneau' }), 0.5);
      await survol(16.6, txt('876', { carte: 'Graphique en barres', dy: 40 }), 0.8);
    },

    // 19,1 → 41,3 : l'« aide-mémoire » = le tableau de bord « Quel graphique choisir ? », ses 4 familles (onglets)
    async familles() {
      const page = P();
      await coupe(19.1, 'synthese');
      await hoverAt(21.0, pdf(), { dur: 0.7 }); await shot('telecharger_pdf');
      await sleep(10);
      await hoverAt(23.6, pdf(), { dur: 0.3, dx: -6, dy: 2 });
      await survol(25.5, (async () => { const b = await page.getByRole('tab', { name: COMPAR }).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height + 60 }; })(), 0.9);
      await onglet(28.3, COMPAR); await onglet(29.2, COMPO); await onglet(30.1, ETAPES); await onglet(31.2, REL);
      await shot('onglets');
      await onglet(35.1, COMPAR, 0.6);
      await survol(37.9, txt('3 153', { carte: 'Unités vendues par catégorie de produit', dy: 25 }), 0.7); await shot('parmi_elements');
      await survol(39.9, txt('47,5', { carte: "Chiffre d'affaires mensuel", dy: 10 }), 0.7); await shot('dans_le_temps');
    },

    // 41,3 → 66,8 : barres, puis barres horizontales
    async barres() {
      await coupe(41.3, 'barres');
      await survol(44.6, txt('3 153', { dy: 50 }), 0.6);
      await survol(45.6, txt('2 526', { dy: 50 }), 0.4);
      await survol(46.4, txt('1 840', { dy: 50 }), 0.4);
      await survol(49.55, txt('3 153', { dy: 30 }), 0.6); await shot('comparer_longueurs');
      await survol(50.6, txt('2 526', { dy: 30 }), 0.5);
      await survol(51.5, txt('Électronique', { dy: -30 }), 0.6);
      await survol(52.4, txt('Livres', { dy: -30 }), 0.9); // le long de la ligne de base commune
      await coupe(52.75, 'budget_v');
      await coupe(55.0, 'budget_h');
      await survol(60.2, txt('R&D', { dx: 90 }), 0.7);
      await survol(61.6, txt('Administration', { dx: 60 }), 1.1); // parcours du classement, de haut en bas
      await survol(63.25, txt('1 367', { dx: -60 }), 0.6); await shot('budget_max');
      await survol(65.65, txt('183', { dx: -30 }), 0.8); await shot('budget_min');
    },

    // 66,8 → 100,1 : courbe (face cam d'origine 66,8-69,2 et 93-100,1 → onglet Comparaison)
    async courbe() {
      await coupe(66.8, 'synthese', COMPAR);
      await survol(68.0, txt('49,3', { carte: "Chiffre d'affaires mensuel", dy: 10 }), 0.7);
      await coupe(69.2, 'courbe');
      await survol(73.5, txt('34,6', { dy: 12 }), 0.8);
      await survol(75.5, txt('85,6', { dy: 12 }), 1.4);
      await survol(80.6, txt('34,6', { dy: 12 }), 0.8);
      await survol(81.8, txt('62,1', { dy: 12 }), 0.9); await shot('hausse_avril');
      await survol(83.0, txt('30,9', { dy: 12 }), 0.9); await shot('baisse_juillet');
      await survol(84.7, txt('85,6', { dy: 12 }), 1.3); await shot('remontee');
      await coupe(88.75, 'courbe2');
      await survol(90.6, txt('77,4', { dy: -12 }), 0.8); await shot('deux_annees');
      await coupe(93.0, 'synthese', COMPAR);
      await survol(98.4, txt('193,5', { carte: 'Ventes trimestrielles 2024', dy: 25 }), 0.8); await shot('barres_groupees_synthese');
    },

    // 100,1 → 111,7 : barres groupées, puis trop de barres
    async groupees() {
      await coupe(100.1, 'groupees');
      await survol(102.5, txt('113,7', { dy: 30 }), 0.7);
      await survol(104.75, html('Produit A'), 0.6); await shot('legende');
      await survol(105.6, html('Produit B'), 0.4);
      await coupe(106.8, 'cmd_trim');
      await survol(109.55, txt('Q1 2026', { dy: -120 }), 0.8); await shot('trop_de_barres');
    },

    // 111,7 → 167,3 : composition — camembert, anneau, barres, tableau
    async composition() {
      await coupe(111.7, 'synthese', COMPO); await shot('composition');
      await survol(114.4, txt('24,1%', { carte: 'Origine des prospects' }), 0.8);
      await survol(119.5, txt('23,1%', { carte: 'Origine des prospects' }), 0.8);
      await coupe(122.8, 'leads');
      const bleu = await txt('24,1%'), rouge = await txt('23,1%');
      // centre et rayon de l'anneau (union des parts) -> points juste à l'extérieur d'une part, sans infobulle
      const anneau = await carte().evaluate(c => {
        const ps = [...c.querySelectorAll('svg path')].map(e => e.getBoundingClientRect()).filter(r => r.width > 20 && r.width < 900);
        const x0 = Math.min(...ps.map(r => r.x)), x1 = Math.max(...ps.map(r => r.right)), y0 = Math.min(...ps.map(r => r.y)), y1 = Math.max(...ps.map(r => r.bottom));
        return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, r: (x1 - x0) / 2 };
      });
      const dehors = (p, k = 1.12) => { const dx = p.x - anneau.x, dy = p.y - anneau.y, n = Math.hypot(dx, dy) || 1; return { x: anneau.x + dx / n * anneau.r * k, y: anneau.y + dy / n * anneau.r * k }; };
      await survol(124.6, txt('20,2%'), 0.7);
      await survol(126.1, dehors(rouge, 1.35), 0.6);                 // on sort du graphique : plus d'infobulle à la coupe
      await coupe(126.55, 'leads_sans');
      await survol(127.3, dehors(rouge), 0.6); await shot('rouge_sans_valeur');   // « rouge… »
      await survol(127.9, dehors(bleu), 0.5);                        // « …ou bleue ? »
      await survol(130.45, rouge, 0.5); await shot('rouge');
      await survol(131.6, bleu, 0.6); await shot('bleu');
      await coupe(132.7, 'synthese', COMPO);
      await survol(135.6, html('Réseaux sociaux', { carte: 'Répartition des sources de trafic' }), 0.8);
      await coupe(141.3, 'anneau1');
      await survol(146.4, html('Réseaux sociaux'), 0.7); await shot('reseaux_sociaux');
      await survol(148.7, html('Moteurs de recherche'), 0.5);
      await coupe(152.0, 'anneau2');
      await survol(153.0, html('Réseaux sociaux'), 0.6);
      await survol(153.8, html('Moteurs de recherche'), 0.4);
      await survol(154.6, html('Autres sources'), 0.4); await shot('trois_parts_proches');
      await coupe(155.3, 'trio');
      await survol(156.65, txt('205', { carte: 'Prospects par source', dy: 40 }), 0.6); await shot('barres_prospects');
      await survol(157.8, html('Réseaux sociaux', { carte: 'Prospects par source (tableau)' }), 0.6); await shot('tableau');
      await coupe(161.7, 'synthese', COMPO);
      await survol(163.5, txt('3 153', { carte: 'Unités vendues en ligne et en magasin', dy: 30 }), 0.8);
    },

    // 167,3 → 189,9 : de la barre simple à la barre empilée
    async empilees() {
      await coupe(167.3, 'barres');
      await survol(168.5, txt('3 153', { dy: 50 }), 0.6);
      await survol(170.5, txt('2 526', { dy: 50 }), 0.6);
      await coupe(174.75, 'empilees');
      // positions relevées AVANT les survols : la mise en évidence d'une série masque les étiquettes des autres
      const [tot, enLigne, electro, magasin] = [await txt('3 153', { dy: 12 }), await txt('2 207'), await txt('Électroménager', { dy: -30 }), await txt('1 768')];
      await survol(181.9, tot, 0.7); await shot('total');
      await survol(184.0, enLigne, 0.7); await shot('en_ligne');
      await survol(186.3, electro, 0.6);
      await survol(187.9, magasin, 0.6); await shot('en_magasin');
    },

    // 189,9 → 227,8 : analyse par étapes — entonnoir, Sankey
    async etapes() {
      await coupe(189.9, 'synthese', COMPO);
      await onglet(194.6, ETAPES, 0.6); await shot('etapes');
      await coupe(197.6, 'entonnoir');
      const etape = async (s) => { const h = await html(s); const b = await carte().boundingBox(); return { x: h.x, y: b.y + b.height * 0.5 }; };
      await survol(200.85, etape('E-mail ouvert'), 0.7); await shot('email_ouvert');
      await survol(202.75, etape('Site visité'), 0.7);
      await survol(204.25, etape('Produit ajouté au panier'), 0.6);
      await survol(205.4, etape('Achat finalisé'), 0.5);
      await coupe(208.6, 'sankey');
      await survol(213.0, txt('Visites du site', { dx: -40 }), 0.8);
      await survol(215.5, txt('Rebond', { dx: -40 }), 0.7); await shot('rebond');
      await survol(216.4, txt("Page d'inscription", { dx: -60 }), 0.6);
      await survol(217.5, txt('Inscription abandonnée', { dx: -70 }), 0.6); await shot('abandon');
      await coupe(222.6, 'synthese', ETAPES);
      await survol(224.4, txt('Abonnement payant', { carte: "Parcours d'inscription", dx: -40 }), 0.8);
      await onglet(225.6, REL, 0.6); await shot('relation');
    },

    // 227,8 → 257,6 : relation — trois nuages de points
    async nuages() {
      await coupe(227.8, 'nuage1');
      await survol(230.0, val(10, 60), 0.8);
      await survol(236.6, val(4, 20), 0.8);
      await survol(238.6, val(30, 140), 1.6); await shot('tendance');
      await coupe(239.5, 'nuage2');
      await survol(243.5, val(20, 30), 0.8);
      await survol(247.5, val(39, 9), 0.8); await shot('hors_norme');
      await coupe(250.6, 'nuage3');
      await survol(253.5, val(40, 84), 0.9);
      await survol(255.2, val(52, 80), 0.8); await shot('disperse');
    },

    // 257,6 → 282,4 : conclusion (face cam d'origine) — les 4 familles, l'aide-mémoire à télécharger, fondu
    async conclusion() {
      await coupe(257.6, 'synthese', REL);
      await survol(260.0, val(30, 50, { carte: "Note à l'examen" }), 0.8);
      await onglet(266.25, COMPAR, 0.5); await onglet(266.75, COMPO, 0.35);
      await onglet(267.5, ETAPES, 0.35); await onglet(268.25, REL, 0.35); await shot('quatre_familles');
      await hoverAt(273.2, pdf(), { dur: 0.8 }); await shot('telecharger_fin');
      await at(282.4); anchor(282.4);
    },
  };
};
