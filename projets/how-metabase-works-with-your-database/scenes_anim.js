/**
 * 062 — passages « tableau lumineux » de l'original (présentatrice qui dessine le schéma) rejoués SANS la présentatrice :
 * schéma animé français plein cadre (anim/anim.html, servi sur l'origine de Metabase sous /anim-fr/).
 * Chaque tracé démarre à l'instant où la présentatrice le commence dans l'original (storyboard.schema.elements, 4 i/s) ;
 * ses gestes qui pointent un élément deviennent une surbrillance (« montrer:… ») ; quelques points lumineux (« flux:… »)
 * illustrent le trajet de la requête, des résultats et des métadonnées quand la voix le décrit.
 * Le plein cadre vient du montage (zoom ×1920/1610 centré, config.json > montage.zooms).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep } = M;
  const P = () => M.page;
  const { coupe } = require('./commun.js')(M);
  const DIR = path.join(__dirname, 'anim');
  const CAPT = path.join(__dirname, '../../travail/how-metabase-works-with-your-database/captures_anim');
  const FR_TABLEAU = {"E-commerce Insights": "Indicateurs e-commerce", "Overview": "Vue d'ensemble", "Portfolio Performance": "Performance du catalogue", "Website Analysis": "Analyse du site", "Date Range": "Période", "Date Grouping": "Regroupement", "Product Category": "Catégorie de produit", "Vendor": "Fournisseur", "Overall Business Health": "Santé de l'activité", "Business KPIs look strong based on the consistent MoM revenue growth following the growth in the number of orders": "Des indicateurs solides : le chiffre d'affaires progresse chaque mois, au rythme des commandes", "Revenue per quarter": "Chiffre d'affaires du trimestre", "Revenue goal for this quarter": "Objectif de chiffre d'affaires du trimestre", "Total orders this quarter": "Commandes du trimestre", "Revenue and orders over time": "Chiffre d'affaires et commandes dans le temps", "Revenue": "Chiffre d'affaires", "Orders": "Commandes"};
  const TYPES = { html: 'text/html; charset=utf-8', ttf: 'font/ttf', png: 'image/png', json: 'application/json' };
  // éléments déjà dessinés (rétablis sans animation à chaque retour sur le schéma)
  const deja = ['t_metabase', 'g_axe_y', 'g_axe_x', 'g_courbe', 'c_votre', 't_votre'];

  /** étape du schéma à l'instant t (tracé : ajouté à `deja`) */
  async function etape(t, id, dur) {
    await at(t);
    await P().evaluate(([i, d]) => window.etape(i, d), [id, dur ?? null]);
    if (!/^(montrer|flux|effacer|vignette)/.test(id)) deja.push(id);
    anchor(t);
  }
  const graphe = 'g_axe_y,g_axe_x,g_courbe';
  const pret = async () => {
    await P().waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 15000 });
    await P().evaluate(ids => window.etat(ids), deja);
    await P().evaluate(() => window.vignette('/anim-fr/captures/tableau.png'));
    await sleep(300);
  };
  const retour = (t) => coupe(t, '/anim-fr/anim.html', pret);

  async function miseEnPlace() {
    const page = P();
    fs.mkdirSync(CAPT, { recursive: true });
    // vignette 291-302 s : capture réelle (FR) du tableau de bord d'exemple, à la place du « Quarterly KPIs » de l'original
    await page.goto(M.cfg.base + '/dashboard/1');
    await page.getByTestId('dashcard').first().waitFor({ timeout: 30000 });
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="dashcard"] svg path').length > 30, null, { timeout: 30000 }).catch(() => {});
    if (await page.getByRole('link', { name: 'Accueil' }).isVisible().catch(() => false)) await page.keyboard.press('[');
    await page.mouse.move(1517, 843);
    await sleep(2500);
    // libellés du contenu d'exemple (anglais) traduits à l'affichage pour la vignette (QA : vignette entièrement en anglais)
    await page.evaluate(fr => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) { const t = n.data.trim(); if (fr[t]) n.data = n.data.replace(t, fr[t]); else if (/^Product Category:?$/.test(t)) n.data = n.data.replace('Product Category', fr['Product Category']); }
      document.querySelectorAll('svg text').forEach(e => { const t = e.textContent.trim(); if (fr[t]) e.textContent = fr[t]; });
    }, FR_TABLEAU);
    await sleep(300);
    // cadrage : du titre du tableau de bord au bas de la 2ᵉ rangée de cartes, sur la largeur des cartes
    const cl = await page.evaluate(() => {
      const r = [...document.querySelectorAll('[data-testid="dashcard"]')].map(e => e.getBoundingClientRect()).filter(b => b.width > 50);
      const x0 = Math.min(...r.map(b => b.left)) - 14, x1 = Math.max(...r.map(b => b.right)) + 14;
      const h = document.querySelector('[data-testid="dashboard-name-heading"]') || document.querySelector('h2');
      const y0 = (h ? h.getBoundingClientRect().top : 60) - 18;
      const w = x1 - x0, ht = Math.min(843 - y0, w * 0.75);
      return { x: Math.max(0, x0), y: Math.max(0, y0), width: w, height: ht };
    });
    await page.screenshot({ path: path.join(CAPT, 'tableau.png'), clip: cl });
    await page.route(M.cfg.base + '/anim-fr/**', r => {
      const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', ''));
      const f = rel.startsWith('captures/') ? path.join(CAPT, rel.slice(9)) : path.join(DIR, rel);
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
    });
    const textes = fs.existsSync(path.join(DIR, 'textes_fr.json')) ? fs.readFileSync(path.join(DIR, 'textes_fr.json'), 'utf8') : '{}';
    await page.addInitScript(t => { if (location.pathname.startsWith('/anim-fr/')) window.TEXTES = JSON.parse(t); }, textes);
    await page.goto(M.cfg.base + '/anim-fr/anim.html');
    await pret();
    await page.mouse.move(759, 422);
    M.recaler(0);
  }

  return {
    // 0 → 62,80 : le schéma de départ (Metabase, graphique, votre base) ; requête, résultats ; SQL, puis l'éditeur
    async s01() {
      await miseEnPlace();
      anchor(0); await shot('depart');
      await etape(16.0, 'montrer:' + graphe);
      await etape(18.0, 'montrer:c_votre,t_votre');
      await etape(24.6, 'f_requete', 1.6);
      await etape(26.4, 'flux:f_requete');
      await etape(26.6, 't_requete', 1.3); await shot('requete');
      await etape(31.0, 'f_resultats', 1.05);
      await etape(32.05, 't_resultats', 1.1);
      await etape(33.6, 'flux:f_resultats'); await shot('resultats');
      await etape(34.2, 'montrer:' + graphe);
      await etape(38.0, 'montrer:c_votre,t_votre');
      await etape(42.0, 'montrer:' + graphe);
      await etape(45.0, 'montrer:f_requete,t_requete,f_resultats,t_resultats');
      await etape(51.5, 't_sql', 1.0); await shot('sql');
      await etape(59.9, 't_editeur', 1.1); await shot('editeur');
    },
    // 78,93 → 84,10 : « … une boîte noire » (rien de nouveau sur le schéma)
    async s03() { await retour(78.93); await etape(80.0, 'montrer:t_sql'); },
    // 92,57 → 101,43 : « … une autre façon : l'éditeur »
    async s05() { await retour(92.57); await etape(96.6, 'montrer:t_editeur'); },
    async s07() { await retour(115.43); },
    async s09a() { await retour(126.33); },
    async s09b() { await retour(133.8); await etape(134.0, 'montrer:' + graphe); },
    // 142,67 → 148,47 : tout ce qui est construit dans l'éditeur est traduit en SQL : « & »
    async s11a() {
      await retour(142.67);
      await etape(143.5, 'montrer:t_editeur,t_sql');
      await etape(147.0, 't_et', 0.75); await shot('et');
    },
    // 152,23 → 183,80 : la « magie » ; comment Metabase connaît-il vos colonnes ? synchronisations et analyses
    async s11b() {
      await retour(152.23);
      await etape(155.0, 'montrer:t_editeur,t_et,t_sql');
      await etape(167.0, 'montrer:c_votre,t_votre');
      await etape(176.8, 'montrer:c_votre,t_votre');
    },
    async s13a() { await retour(191.03); },
    // 203,40 → 373,77 : base de l'application, métadonnées, mise en cache
    async s13b() {
      await retour(203.4);
      await etape(207.5, 'montrer:f_requete,t_requete');
      await etape(217.5, 'c_appli', 1.5);
      await etape(218.75, 't_appli', 1.3);
      await etape(220.25, 'f_meta', 0.5);
      await etape(221.0, 't_meta', 2.1);
      await etape(223.4, 'flux:f_meta'); await shot('meta');
      await etape(224.5, 'montrer:c_appli,t_appli');
      await etape(234.0, 'montrer:t_meta');
      await etape(236.0, 'montrer:c_votre,t_votre');
      await etape(244.5, 'montrer:c_appli,t_appli,c_votre,t_votre');
      await etape(258.0, 'montrer:c_appli,t_appli');
      await etape(266.0, 'montrer:t_meta');
      await etape(268.0, 'flux:f_meta');
      await etape(274.0, 'montrer:t_editeur,t_et,t_sql');
      await etape(282.9, 'f_appli', 0.6);
      await etape(283.8, 'flux:f_appli'); await shot('appli');
      await etape(291.13, 'vignette_on'); await shot('vignette');
      await etape(296.0, 'flux:f_requete');
      await etape(298.5, 'flux:f_resultats');
      await etape(302.2, 'vignette_off');
      await etape(305.0, 'montrer:f_requete,t_requete,f_resultats,t_resultats');
      await etape(326.0, 'montrer:f_appli');
      await etape(328.0, 'montrer:c_votre,t_votre');
      await etape(330.9, 't_cache', 2.75); await shot('cache');
      await etape(335.5, 'montrer:c_appli,t_appli');
      await etape(338.0, 'flux:f_appli');
      await etape(340.0, 'montrer:f_requete,t_requete');
      await etape(346.5, 'montrer:t_cache');
      await etape(362.4, 'montrer:c_votre,t_votre');
    },
    // 389,40 → 430,00 : persistance des modèles
    async s15() {
      await retour(389.4);
      await etape(400.1, 'f_modeles', 1.1);
      await etape(401.15, 't_modeles', 1.6); await shot('modeles');
      await etape(406.0, 'flux:f_modeles');
      await etape(410.0, 'montrer:c_votre,t_votre');
      await etape(418.0, 'montrer:t_metabase,' + graphe);
      await at(429.9);
    },
  };
};
