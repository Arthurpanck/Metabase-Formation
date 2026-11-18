/**
 * Partie Metabase (53,4 → 241 s de l'original ; phrases 11 à 48), Metabase 0.65 en français.
 * Instants = vidéo d'origine, relevés à 4 i/s par le sous-agent Analyse (storyboard.json : t = arrivée, t_clic = clic).
 * clickAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, moveTo } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const T = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'intro', 'textes_fr.json'), 'utf8')); } catch (e) { return {}; } })();

  // ---- aides ----
  const nouveau = () => P().getByRole('button', { name: 'Nouveau' }).first();
  const modale = () => P().getByRole('dialog').last();
  const popover = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').last();
  const boutonVisu = () => P().getByText('Visualisation', { exact: true }).last();
  /** rectangles des barres du graphique (SVG ECharts) */
  async function barres() {
    const loc = P().locator('main svg path[fill], main svg rect[fill]'), out = [];
    for (let i = 0, n = await loc.count(); i < n; i++) { const b = await loc.nth(i).boundingBox(); if (b && b.width > 30 && b.height > 15 && b.width < 1400) out.push(b); }
    return out;
  }
  /** incrustation centrée sur la page (comme le titre de l'original) : fond blanc semi-opaque, texte bleu */
  async function incrustation(t, texte) {
    await at(t);
    await P().evaluate((tx) => {
      const d = document.createElement('div'); d.id = '__incrustation';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;' +
        'background:rgba(255,255,255,.35);opacity:0;transition:opacity .3s;pointer-events:none;';
      const box = document.createElement('div'); box.textContent = tx;
      ['max-width:1180px', 'padding:18px 40px', 'border-radius:16px', 'background-color:rgba(255,255,255,.94)', 'box-shadow:0 6px 30px rgba(0,0,0,.08)', 'text-align:center',
        'font-family:Lato,sans-serif', 'font-size:68px', 'line-height:1.12', 'font-weight:400', 'color:#509EE3']
        .forEach(r => { const [k, v] = r.split(/:(.*)/); box.style.setProperty(k, v, 'important'); });
      d.appendChild(box);
      document.body.appendChild(d); d.getBoundingClientRect(); d.style.opacity = 1;
    }, texte);
    anchor(t); await shot('incrustation');
  }
  async function finIncrustation(t) {
    await at(t);
    await P().evaluate(() => { const d = document.getElementById('__incrustation'); if (d) { d.style.opacity = 0; setTimeout(() => d.remove(), 400); } });
    anchor(t);
  }

  return {
    // 53,4 → 60 s — phrase 11 : accueil, Nouveau → Question
    async accueil() {
      const page = P();
      await at(53.4); anchor(53.4);
      await page.goto(BASE + '/');
      await page.getByText('Essayez ces radiographies', { exact: false }).waitFor({ timeout: 30000 });
      await sleep(400); anchor(53.46); await shot('accueil');   // > 53,4 + 0,05 : sinon composer.py ignore l'ancre
      await hoverAt(56.0, null, { xy: { x: 900, y: 640 }, dur: 1.2 });  // curseur au repos, hors des liens (bulle d'URL de Chrome)
      await clickAt(58.0, nouveau(), { dur: 1.2 });
      const q = page.getByRole('menuitem', { name: 'Question' });
      // lien à URL très longue (…/notebook#eyJ…) : bulle d'état de Chrome au survol -> href court (la navigation passe par le routeur)
      await q.evaluate(e => { const a = e.closest('a') || e.querySelector('a') || e; if (a.getAttribute('href')) a.setAttribute('href', '/question/notebook'); }).catch(() => {});
      await hoverAt(59.5, q, { dur: 0.6 });
      await clickAt(59.75, q, { dur: 0.1 });
    },

    // 60 → 79,25 s — phrases 12 à 15 : choix des données (0.65 : liste en ligne + « Parcourir tout » au lieu des onglets)
    async donnees() {
      const page = P();
      const tout = page.getByText('Parcourir tout', { exact: true });
      await tout.waitFor({ timeout: 20000 }); anchor(60.0); await shot('donnees_depart');
      await hoverAt(61.3, page.getByText('Sample Database', { exact: true }).first(), { dur: 0.8 });
      await clickAt(62.6, tout, { dur: 0.7 });
      const m = modale();
      await m.getByText('Éléments récents', { exact: true }).waitFor({ timeout: 15000 }); anchor(62.9); await shot('modale');
      await clickAt(65.0, m.getByText('Éléments récents', { exact: true }), { dur: 0.8 }); await shot('recents');
      await clickAt(66.3, m.getByText('Bases de données', { exact: true }), { dur: 0.6 });
      await clickAt(67.1, m.getByText('Sample Database', { exact: true }), { dur: 0.5 }); await shot('tables_1');
      await clickAt(68.8, m.getByText('Nos analyses', { exact: true }), { dur: 0.8 }); await shot('nos_analyses');
      await clickAt(69.6, m.getByText('Examples', { exact: true }).first(), { dur: 0.5 }); await shot('exemples');
      await clickAt(76.3, m.getByText('Bases de données', { exact: true }), { dur: 1.0 });
      await clickAt(77.1, m.getByText('Sample Database', { exact: true }), { dur: 0.5 }); await shot('tables');
      const prod = m.getByText('Products', { exact: true });
      await hoverAt(78.0, prod, { dur: 0.6 });
      await clickAt(79.1, prod, { dur: 0.1 });
    },

    // 79,25 → 111,6 s — phrases 16 à 20 : éditeur, aperçu, incrustation de la question, fermeture de l'aperçu
    async editeur() {
      const page = P();
      const filtre = page.getByText('Ajoutez des filtres pour affiner votre réponse');
      await filtre.waitFor({ timeout: 20000 }); anchor(79.3); await shot('editeur');
      const apercu = page.getByTestId('step-preview-button').first();
      await hoverAt(84.5, page.getByTestId('query-builder-root').getByText('Données', { exact: true }).first(), { dur: 1.2 });
      await hoverAt(89.75, apercu, { dur: 1.0 }); await shot('apercu_infobulle');
      await clickAt(91.75, apercu, { dur: 0.1 });
      await page.locator('[data-testid="preview-root"], [data-testid="step-preview-0-0"]').first().waitFor({ timeout: 20000 }).catch(() => {});
      anchor(92.0); await shot('apercu');
      await incrustation(99.6, T.question || 'Quel est le prix total des ventes pour chaque catégorie de produits au cours des 3 derniers mois ?');
      await finIncrustation(106.7);
      const fermer = page.getByRole('img', { name: 'close icon' }).first();
      await hoverAt(109.25, fermer, { dur: 1.0 });
      await clickAt(109.8, fermer, { dur: 0.1 });
      await hoverAt(111.25, filtre, { dur: 0.9 });
      await clickAt(111.6, filtre, { dur: 0.1 }); await shot('colonnes_filtre');
    },

    // 111,6 → 126 s — phrases 20 à 22 : filtre Created At, 3 derniers mois
    async filtre() {
      const page = P();
      const pop = popover();
      const ca = pop.getByText('Created At', { exact: true }).first();
      await hoverAt(114.5, pop.getByText('Category', { exact: true }).first(), { dur: 1.0 });
      await hoverAt(118.0, pop.getByText(/Expression personnalisée/).first(), { dur: 1.2 }); await shot('expression');
      await hoverAt(122.25, ca, { dur: 1.0 });
      await clickAt(122.8, ca, { dur: 0.1 }); await shot('raccourcis_dates');
      const trois = page.getByText(/^3 derniers mois$/).first();
      await hoverAt(123.75, trois, { dur: 0.6 });
      await clickAt(125.6, trois, { dur: 0.1 }); await shot('filtre_applique');
    },

    // 126 → 150,6 s — phrases 23 à 26 : Somme de Price par Category, Visualiser
    async resumer() {
      const page = P();
      const fonction = page.getByText('Choisissez une fonction ou une métrique');
      await hoverAt(128.5, page.getByTestId('query-builder-root').getByText('Résumer', { exact: true }).first(), { dur: 1.2 });
      await hoverAt(132.0, fonction, { dur: 1.0 });
      await clickAt(132.4, fonction, { dur: 0.1 }); await shot('fonctions');
      const pop = popover();
      await hoverAt(135.0, pop.getByRole('option', { name: 'Nombre de lignes' }), { dur: 0.8 });
      await hoverAt(138.0, pop.getByRole('option', { name: /^Maximum de/ }), { dur: 1.0 });
      const somme = pop.getByRole('option', { name: /^Somme de/ }).first();
      await hoverAt(141.3, somme, { dur: 1.0 });
      await clickAt(141.9, somme, { dur: 0.1 }); await shot('somme_de');
      const price = popover().getByText('Price', { exact: true }).first();
      await hoverAt(143.4, price, { dur: 0.6 });
      await clickAt(143.75, price, { dur: 0.1 });
      const regrouper = page.getByText('Choisissez une colonne pour regrouper par');
      await hoverAt(145.5, regrouper, { dur: 0.9 });
      await clickAt(147.3, regrouper, { dur: 0.1 }); await shot('regrouper');
      const cat = popover().getByText('Category', { exact: true }).first();
      await hoverAt(148.0, cat, { dur: 0.5 });
      await clickAt(148.8, cat, { dur: 0.1 }); await shot('regroupe');
      const visualiser = page.getByRole('button', { name: 'Visualiser' });
      await hoverAt(150.25, visualiser, { dur: 0.9 });
      await clickAt(150.6, visualiser, { dur: 0.1 });
    },

    // 150,6 → 171 s — phrases 26 à 28 : graphique, vue tableau, tri décroissant, retour au graphique
    async resultat() {
      const page = P();
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 30000 }); anchor(151.3); await shot('barres');
      const bs = await barres();
      bs.sort((a, b) => a.x - b.x);   // Doohickey, Gadget, Gizmo, Widget : l'original survole Gizmo puis Widget
      const g = bs[bs.length - 2], w = bs[bs.length - 1];
      await hoverAt(153.0, null, { xy: { x: g.x + g.width / 2, y: g.y + g.height * 0.6 }, dur: 0.9 });
      await hoverAt(154.5, null, { xy: { x: w.x + w.width / 2, y: w.y + w.height * 0.6 }, dur: 0.6 }); await shot('infobulle_widget');
      await hoverAt(155.6, null, { xy: { x: w.x - 40, y: w.y + w.height * 0.85 }, dur: 0.6 });
      const bascule = page.getByRole('radio', { name: 'Basculer vers les données' }).locator('..');
      await hoverAt(160.0, bascule, { dur: 1.2 });
      await clickAt(160.5, bascule, { dur: 0.1 }); await shot('tableau');
      const entete = page.getByTestId('header-cell').getByText(/^Somme de Price$/).first();
      await hoverAt(163.2, entete, { dur: 1.4 });   // arrivée tardive : pas d'infobulle « Aucune description » avant le clic
      await clickAt(163.5, entete, { dur: 0.1 }); await shot('menu_entete');
      const desc = page.getByRole('button', { name: /arrow_down|Trier par ordre décroissant|chevrondown/ }).first();
      await hoverAt(164.9, desc, { dur: 0.6 });
      await clickAt(165.4, desc, { dur: 0.1 }); await shot('trie');
      const graphe = page.getByRole('radio', { name: 'Basculer vers la visualisation' }).locator('..');
      await hoverAt(167.75, graphe, { dur: 1.2 });
      await clickAt(168.1, graphe, { dur: 0.1 }); await shot('barres_triees');
    },

    // 171 → 181 s — phrases 29 à 31 : réglages, type de graphique « Lignes » (Row)
    async reglages() {
      const page = P();
      const roue = page.getByRole('button', { name: 'gear icon' });
      await clickAt(172.8, roue, { dur: 1.0 }); await shot('reglages');
      await clickAt(176.0, boutonVisu(), { dur: 0.9 }); await shot('types');
      const lignes = page.getByRole('option', { name: /Barres horizontales$/ }).getByRole('button', { name: 'horizontal_bar icon' });
      await hoverAt(179.5, lignes, { dur: 0.8 });
      await clickAt(179.9, lignes, { dur: 0.1 }); await shot('row');
      const termine = page.getByRole('button', { name: 'Terminé' });   // l'original ferme le panneau (« Done ») à 183,0 s
      await hoverAt(182.5, termine, { dur: 1.2 });
      await clickAt(183.0, termine, { dur: 0.1 }); await shot('panneau_ferme');
    },

    // 181 → 199 s — phrases 32 à 36 : clic sur la 1re barre → Voir ces Products, retour, éditeur
    async exploration() {
      const page = P();
      await page.waitForTimeout(800);
      const bars = (await barres()).sort((a, b) => a.y - b.y);   // barres horizontales : la plus haute = la plus grande (tri décroissant)
      const top = bars[0];
      await hoverAt(185.75, null, { xy: { x: top.x + top.width * 0.6, y: top.y + top.height / 2 }, dur: 1.2 }); await shot('infobulle');
      await clickAt(186.6, null, { xy: { x: top.x + top.width * 0.6, y: top.y + top.height / 2 }, dur: 0.1 }); await shot('menu_barre');
      const voir = page.getByText(/^Voir ces/).first();
      await hoverAt(187.5, voir, { dur: 0.6 });
      await clickAt(188.1, voir, { dur: 0.1 });
      await page.getByText(/^Category (est|is) /).first().waitFor({ timeout: 20000 });
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 }); await sleep(300); anchor(188.4); await shot('liste');
      await hoverAt(193.75, page.getByText(/^Category (est|is) /).first(), { dur: 1.2 });
      await at(196.2); anchor(196.2);
      await page.goBack();
      await page.getByRole('button', { name: 'gear icon' }).waitFor({ timeout: 20000 }); await sleep(300); anchor(196.3); await shot('retour');
      const ed = page.getByRole('button', { name: /Éditeur$/ }).first();
      await hoverAt(198.25, ed, { dur: 1.0 }); await shot('infobulle_editeur');
      await clickAt(198.65, ed, { dur: 0.1 });
    },

    // 199 → 233 s — phrases 37 à 44 : filtre sur les données résumées (Somme de Price > 200), aperçu
    async filtre_resume() {
      const page = P();
      await page.getByText('Visualiser', { exact: true }).waitFor({ timeout: 20000 }); anchor(198.9); await shot('editeur_complet');
      await hoverAt(204.0, page.getByTestId('step-filter-0-0').getByLabel('add icon').first(), { dur: 1.2 });
      await hoverAt(207.0, page.getByTestId('step-summarize-0-0').getByLabel('add icon').first(), { dur: 0.8 });
      const filtreBas = page.getByTestId('action-buttons').getByRole('button', { name: 'Filtre' });
      await hoverAt(211.5, filtreBas, { dur: 1.2 });
      await clickAt(211.85, filtreBas, { dur: 0.1 }); await shot('nouveau_filtre');
      const pop = popover();
      await hoverAt(218.25, pop.getByText('Category', { exact: true }).first(), { dur: 0.8 });
      const sp = pop.getByText(/^Somme de Price$/).first();
      await hoverAt(219.0, sp, { dur: 0.5 });
      await clickAt(223.9, sp, { dur: 0.1 }); await shot('somme_price');
      const op = page.getByRole('button', { name: 'Opérateur de filtre' });
      await hoverAt(224.5, op, { dur: 0.5 });
      await clickAt(225.1, op, { dur: 0.1 }); await shot('operateurs');
      const sup = page.getByRole('menuitem', { name: 'Supérieur à', exact: true });
      await hoverAt(226.0, sup, { dur: 0.6 });
      await clickAt(226.4, sup, { dur: 0.1 });
      const dlg = page.getByRole('dialog', { name: 'Ajoutez des filtres pour affiner votre réponse' });
      const champ = dlg.getByRole('textbox').first();
      await clickAt(227.4, champ, { dur: 0.4 });
      await at(227.9); anchor(227.9);   // pas typeLines : son Échap fermerait la fenêtre du filtre
      await page.keyboard.type('200', { delay: M.DEBUG ? 0 : 110 }); anchor(228.25);
      const ajouter = dlg.getByRole('button', { name: 'Ajouter un filtre' });
      await clickAt(228.65, ajouter, { dur: 0.35 }); await shot('filtre_200');
      const apercu = page.getByTestId('step-preview-button').last();
      await clickAt(229.5, apercu, { dur: 0.6 });
      await sleep(300);
      await at(229.8); anchor(229.8); await page.mouse.wheel(0, 160); await sleep(400); anchor(230.3); await shot('apercu_final');
      await hoverAt(232.0, null, { xy: { x: 700, y: 560 }, dur: 1.5 });
    },

    // 239,6 → fin : la page s'efface vers la carte de fin (logo Metabase sur fond bleu clair), plein écran au montage
    async fin() {
      const page = P();
      await at(239.6);
      await page.evaluate((logo) => {
        const d = document.createElement('div');
        d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#EDF3FA;opacity:0;transition:opacity .9s ease;display:flex;align-items:center;justify-content:center;cursor:none';
        d.innerHTML = '<img src="' + logo + '" alt="">';
        const im = d.querySelector('img');   // logo.svg porte width/height en dur et Metabase a des règles sur img : forcer la taille
        im.style.setProperty('width', '126px', 'important'); im.style.setProperty('height', 'auto', 'important'); im.style.setProperty('max-width', 'none', 'important');
        document.body.appendChild(d); d.getBoundingClientRect(); d.style.opacity = 1;
        const c = document.getElementById('__fakecur'); if (c) c.style.visibility = 'hidden';
      }, BASE + '/intro-fr/logo.svg');
      anchor(239.6);
      await at(245.4); anchor(245.4); await shot('carte_fin');
    },
  };
};
