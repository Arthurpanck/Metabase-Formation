/**
 * « How to use models in Metabase » (056) — PARTIE A : 0 → 101,5 s de l'original, rejouée dans Metabase 0.65.6.2 en français.
 * Chaque t = instant de l'action dans la vidéo d'origine (relevé à 4 i/s, voir NOTES.md) ; hoverAt/clickAt(t) : le curseur
 * ARRIVE sur la cible à t (le mouvement commence à t - dur).
 *   0 → 30,33   accueil (curseur absent jusqu'à 5,25) ; « Modèles » (barre latérale) ; survol des lignes ; « Bases de données »
 *               → « Sample Database » → survols Accounts / Analytic Events → « Feedback » ; barre latérale refermée ([) ;
 *               clic sur l'Account ID de la ligne 3 (16) → menu → « Afficher les détails » → panneau du compte « Dayne » (16).
 *   30,33       coupe : tableau de bord « Rapport d'enquête » : infobulles Basic / Business, carte « 52 », barre « Forte valeur »
 *               de « Mention de la couleur » (deux fois), curseur au repos à gauche de « Répartition des notes par offre ».
 *   63,0-64,2   (sélecteur d'onglets du navigateur dans l'original) : le curseur monte vers le haut de la fenêtre.
 *   64,25 / 79,42 / 82,42 / 87,75  coupes Sample Database (barre latérale fermée) ↔ tableau de bord (va-et-vient sans clic).
 *   92,25       clic sur le titre « Répartition des notes par offre » → question ; 94,05 « Éditeur » → carnet ;
 *   95,25-100,5 survol de la pastille de données « Résultats de l'enquête » (le modèle).
 * Mise en place (a_accueil, avant anchor(0)) : correctifs du tableau de bord par l'API (à reporter dans preparer_donnees.py,
 * NOTES.md §Données), remappage Account ID → Email retiré, corrigerTraduction().
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const K = require('./commun.js')(M);
  const { at, anchor, sleep, log, hoverAt, clickAt, moveTo, box, shot } = M;
  const P = K.P;
  const N = K.N;
  const ids = K.ids();
  const BASE = M.cfg.base;
  const C = N.cartes;

  const api = async (m, p, data) => {
    const r = await P().request.fetch(BASE + '/api' + p, { method: m, data });
    if (!r.ok()) throw new Error(`${m} ${p} -> ${r.status()} ${(await r.text()).slice(0, 200)}`);
    return r.json().catch(() => null);
  };

  // ---------------------------------------------------------------- mise en place (données, sans tempo) ---------
  /** seuil du modèle préexistant : 1000 redonne exactement les chiffres du tableau de bord de l'original
   *  (« Note selon la valeur du compte » 3,44 / 3,36 ; 62 réponses « Forte valeur » ; compte 87 à 1 492,7 = forte valeur) */
  const SEUIL_ANCIEN = 1000;
  const NOTES = [['Great', '#689636'], ['Good', '#98D9D9'], ['Average', '#85BBEA'], ['Below Average', '#C7B4D8'], ['Poor', '#A48FC4']];
  const OUI = '#69C8C8', NON = '#F7C1C7';
  const DISPOSITION = [['note_moyenne', 0, 0, 9, 5], ['jours_actifs', 0, 5, 9, 2], ['repartition', 9, 0, 15, 7],
    ['note_valeur', 0, 7, 9, 6], ['mention', 9, 7, 9, 6], ['mention_couleur', 18, 7, 6, 3], ['mention_odeur', 18, 10, 6, 3],
    ['par_mois', 0, 13, 24, 5]];
  async function correctifsDonnees() {
    // 1) modèle préexistant (collection personnelle) : seuil de « Compte à forte valeur »
    const q = JSON.parse(JSON.stringify(ids.requete_modele));
    const cas = q.query.expressions[N.valeur_elevee];
    cas[1][0][0][2] = SEUIL_ANCIEN;
    await api('PUT', `/card/${ids.modele_ancien}`, { dataset_query: q });
    // 2) réglages des cartes
    const vs = async (id, upd) => {
      const c = await api('GET', `/card/${id}`);
      await api('PUT', `/card/${id}`, { visualization_settings: { ...c.visualization_settings, ...upd } });
    };
    await vs(ids.cartes.repartition, {   // colonnes du résultat : PLAN, RATING_MAPPED (et non « Accounts__PLAN »)
      'graph.dimensions': ['PLAN', 'RATING_MAPPED'],
      series_settings: Object.fromEntries(NOTES.map(([k, c]) => [k, { color: c }])),
      'graph.series_order': NOTES.map(([k, c]) => ({ key: k, name: k, color: c, enabled: true })),
      'graph.series_order_dimension': 'RATING_MAPPED' });
    const oui = N.series_mention.true, non = N.series_mention.false, ss = {};
    for (const k of ['1', 'true']) ss[k] = { title: oui, color: OUI };      // SQLite : le booléen du modèle vaut 1 / 0
    for (const k of ['0', 'false']) ss[k] = { title: non, color: NON };
    await vs(ids.cartes.mention, { series_settings: ss,
      'graph.series_order': [{ key: '1', name: oui, color: OUI, enabled: true }, { key: '0', name: non, color: NON, enabled: true }],
      'graph.series_order_dimension': N.couleur });
    // 3) disposition : cartes « réponses mentionnent… » plus larges (titre sur une ligne sans « … »)
    const d = await api('GET', `/dashboard/${ids.rapport}`);
    const par = Object.fromEntries(d.dashcards.map(dc => [dc.card_id, dc]));
    const dashcards = DISPOSITION.map(([k, x, y, w, h]) => { const o = par[ids.cartes[k]];
      return { id: o.id, card_id: o.card_id, col: x, row: y, size_x: w, size_y: h, parameter_mappings: [], visualization_settings: o.visualization_settings || {} }; });
    await api('PUT', `/dashboard/${ids.rapport}`, { dashcards });
    // 4) Account ID affiché en nombre (11, 14, 16…) comme l'original : remappage Account ID → Accounts.Email retiré
    for (const f of ['FEEDBACK.ACCOUNT_ID', 'INVOICES.ACCOUNT_ID']) {
      const r = await P().request.fetch(`${BASE}/api/field/${ids.champs[f]}/dimension`, { method: 'DELETE' });
      if (!r.ok()) log('remappage', f, r.status());
    }
  }

  // ---------------------------------------------------------------- outils -------------------------------------
  /** clic sur un lien dont nettoyer() a retiré le href : href remis juste avant le clic minuté */
  async function clicLien(t, loc, o = {}) {
    const dur = o.dur ?? 0.1;
    await at(t - dur);
    const el = await loc.elementHandle();
    await el.evaluate((e) => { for (const a of [e.closest('a'), ...e.querySelectorAll('a')].filter(Boolean))
      if (a.dataset && a.dataset.href) a.setAttribute('href', a.dataset.href); });
    await clickAt(t, loc, { ...o, dur });
    // href retiré juste après le clic (bulle d'URL de Chrome si le curseur reste sur le lien, PIÈGES v34)
    await el.evaluate(e => { for (const a of [e.closest('a'), ...e.querySelectorAll('a')].filter(Boolean)) a.removeAttribute('href'); }).catch(() => {});
  }
  let ici = { x: 0, y: 0 };
  /** survol d'un point ({x,y}) ou d'un élément (locator : position mesurée à t - dur) ; libellé : locator pour --explore */
  async function vers(t, cible, o = {}) {
    const dur = o.dur ?? 0.8;
    await at(t - dur);
    const p = cible && cible.x !== undefined && typeof cible.evaluate !== 'function' ? cible : await box(cible, o.ox, o.oy);
    ici = { x: p.x + (o.dx || 0), y: p.y + (o.dy || 0) };
    await hoverAt(t, o.libelle || (typeof cible.evaluate === 'function' ? cible : null), { xy: ici, dur });
  }
  /** micro-mouvement (2 px) : infobulles qui exigent un dernier mousemove */
  async function micro(dx = 2, dy = 1) { await moveTo(ici.x + dx, ici.y + dy, 0.06); ici = { x: ici.x + dx, y: ici.y + dy }; }
  /** curseur posé sans animation (mise en place d'une coupe) */
  async function poser(x, y) { await moveTo(x, y, 0.03); ici = { x, y }; }

  // nettoyer() retire les href : les <a> ne sont plus des « link » pour Playwright → éléments de liste, titres
  const lienBarre = (nom) => P().getByRole('listitem', { name: nom }).locator('a').first();   // « Parcourir les modèles »…
  const carteTable = (nom) => P().getByRole('heading', { name: nom, exact: true, level: 2 }).first();   // titre d'une carte (table, base) ; .first() : l'infobulle du titre en est une copie
  // survol d'une carte HORS de son titre : sur le titre, la 0.65 affiche une infobulle du nom (absente de l'original)
  // la carte entière (le lien n'est que son titre ; un clic sur la carte navigue aussi) ; la survoler HORS du titre
  const carte = (nom) => P().getByTestId('browse-card').filter({ has: carteTable(nom) }).first();
  const accueil = () => P().getByRole('listitem', { name: 'Accueil' }).first();
  const dashcard = (titre) => P().getByTestId('dashcard').filter({ has: P().getByTestId('legend-caption-title').getByText(titre, { exact: true }) });

  /** tableau de bord rendu : 8 cartes, barres des deux graphiques en lignes, 3 chiffres */
  async function rapportRendu() {
    const page = P();
    await page.getByText(C.repartition, { exact: true }).first().waitFor({ timeout: 30000 });
    await page.waitForFunction(() => {
      const dcs = document.querySelectorAll('[data-testid="dashcard"]');
      const rects = [...document.querySelectorAll('[data-testid="row-chart-container"] svg rect')].filter(r => r.getBoundingClientRect().width > 0);
      const val = [...document.querySelectorAll('[data-testid="scalar-value"]')].filter(e => /\d/.test(e.textContent));
      const courbe = [...document.querySelectorAll('[data-testid="dashcard"] svg path')].length;
      return dcs.length === 8 && rects.length >= 14 && val.length === 3 && courbe > 10;
    }, null, { timeout: 30000 }).catch(() => log('tableau de bord : rendu incomplet'));
    await sleep(400);
  }
  /** positions au repos (avant tout survol, PIÈGES v31) : barres « Good » (Basic, Business, Premium), barre turquoise
   *  « Forte valeur » de « Mention de la couleur », bord gauche de la carte « Répartition des notes par offre » */
  async function positions() {
    return await P().evaluate(([tRep, tMen, oui, non]) => {
      const dcs = [...document.querySelectorAll('[data-testid="dashcard"]')];
      const parTitre = (t) => dcs.find(d => { const c = d.querySelector('[data-testid="legend-caption-title"]'); return c && c.textContent.trim() === t; });
      const rects = (dc, fill) => [...dc.querySelectorAll('svg rect')].filter(r => (r.getAttribute('fill') || '').toUpperCase() === fill)
        .map(r => r.getBoundingClientRect()).filter(b => b.width > 0).sort((a, b) => a.y - b.y || a.x - b.x).map(b => ({ x: b.x, y: b.y, w: b.width, h: b.height }));
      const rep = parTitre(tRep), men = parTitre(tMen);
      const rb = rep.getBoundingClientRect();
      const good = rects(rep, '#98D9D9'), teal = rects(men, oui), pink = rects(men, non);
      const ligne1 = pink[0];
      const t = teal.find(b => Math.abs(b.y - ligne1.y) < 3);
      return { rep: { x: rb.x, y: rb.y, w: rb.width, h: rb.height }, good, forte: t || { x: ligne1.x, y: ligne1.y, w: 20, h: ligne1.h } };
    }, [C.repartition, C.mention, OUI, NON]);
  }
  let POS = null;
  const pt = (b, ox, oy = 0.5) => ({ x: b.x + (ox <= 1 ? b.w * ox : ox), y: b.y + b.h * oy });
  /** repos : juste à l'intérieur du bord gauche de la carte « Répartition… », à la hauteur de la barre k */
  const repos = (k) => ({ x: POS.rep.x + 10, y: POS.good[k].y + POS.good[k].h / 2 });
  /** coupe vers le tableau de bord, curseur posé à (x, y) (marge gauche) */
  const versRapport = (t, x, y) => K.coupe(t, `/dashboard/${ids.rapport}`, async () => {
    await poser(x, y);
    await rapportRendu();
    await attendreEntete();
    POS = await positions();
  });
  /** en-tête du tableau de bord : la 0.65 affiche « Modifié il y a … par … » ≈ 4 s à chaque chargement, puis l'efface et
   *  redescend le titre ; on attend l'état stable (l'original garde « Edited 2 hours ago by you », écart noté) */
  async function attendreEntete() {
    const page = P();
    await page.waitForFunction(() => {
      const b = document.querySelector('[data-testid="dashboard-header"] [data-testid="revision-history-button"]');
      return !b || +getComputedStyle(b).opacity === 0;
    }, null, { timeout: 15000 }).catch(() => log('ligne de révision encore visible'));
    const y = () => page.evaluate(() => { const t = document.querySelector('[data-testid="dashboard-name-heading"]'); return t ? Math.round(t.getBoundingClientRect().y) : 0; });
    for (let i = 0, a = await y(); i < 20; i++) { await sleep(150); const b = await y(); if (b === a) break; a = b; }
    await sleep(300);
  }
  /** coupe vers « Sample Database » (barre latérale fermée, comme l'onglet de l'original) */
  const versBase = (t) => K.coupe(t, '/browse/databases/1', async () => {
    await carteTable('Invoices').waitFor({ timeout: 20000 });
    await fermerBarre();
    await poser(135, 77);
    await sleep(300);
  });
  /** barre latérale ouverte par la 0.65 (pages « Parcourir », table ouverte depuis elles) : refermée par le raccourci [ */
  async function fermerBarre() {
    if (!(await accueil().waitFor({ timeout: 1500 }).then(() => true).catch(() => false))) return;
    await P().keyboard.press('[');
    await accueil().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('barre latérale encore visible'));
    await sleep(450);
  }

  return {
    // ============================================================ 0 → 30,33 ================================
    async a_accueil() {
      const page = P();
      await correctifsDonnees();
      await K.corrigerTraduction();
      await page.goto(BASE + '/');
      await K.nettoyer();
      await accueil().waitFor({ timeout: 30000 });
      await lienBarre('Parcourir les modèles').waitFor({ timeout: 15000 });
      await sleep(1500);
      // curseur absent au début (original : il entre par le haut à 5,25) : posé au bord haut, dessiné hors de la fenêtre
      await poser(1100, -25);
      await page.evaluate(() => window.__fcSet && window.__fcSet(1100, -60));
      await sleep(300);
      M.recaler(0); anchor(0); await shot('accueil');
    },

    async a_modeles() {
      const page = P();
      const modeles = lienBarre('Parcourir les modèles');
      await vers(6.1, modeles, { dur: 0.85, ox: 0.35 });
      await clicLien(6.45, modeles, { ox: 0.35 });
      const table = page.getByRole('table', { name: 'Table des modèles' });
      await table.getByRole('row').nth(6).waitFor({ timeout: 20000 });
      await sleep(200); anchor(6.8); await shot('modeles');
      // 10,0 → 12,0 : parcours des lignes 1, 3, 6 (sans clic), puis repos dans la marge gauche du tableau
      const nom = (k) => table.getByRole('row').nth(k).getByRole('heading').first();
      await vers(10.5, nom(1), { dur: 0.5 });
      await vers(11.0, nom(3), { dur: 0.45 });
      await vers(11.5, nom(6), { dur: 0.45 });
      const bas = await box(table.getByRole('row').nth(6), 0, 1), n6 = await box(nom(6));
      await vers(12.0, { x: n6.x + 4, y: bas.y + 32 }, { dur: 0.45 });   // repos sous le tableau, comme l'original
      // 15,0 → 16,0 : « Bases de données » ; clic 16,6
      const bases = lienBarre('Parcourir les bases de données');
      await vers(16.0, bases, { dur: 1.0, ox: 0.35 });
      await clicLien(16.6, bases, { ox: 0.35 });
      const sample = carteTable('Sample Database');
      await sample.waitFor({ timeout: 20000 });
      await sleep(150); anchor(16.8); await shot('bases');
      // clic sur la carte à droite de son titre, à l'endroit où apparaîtra la carte « Accounts » (hors de son titre)
      await vers(17.5, carte('Sample Database'), { dur: 0.6, ox: 0.46, oy: 0.77 });
      await clicLien(17.85, carte('Sample Database'), { ox: 0.46, oy: 0.77 });
      await carteTable('Accounts').waitFor({ timeout: 20000 });
      await carteTable('Reviews').waitFor({ timeout: 20000 });
      await sleep(150); anchor(18.25); await shot('tables');
      // survols Accounts (18,5) → Analytic Events (19,75) → Feedback (20,5) ; clic 21,1
      await vers(18.5, carte('Accounts'), { dur: 0.2, ox: 0.48 });
      await vers(19.75, carte('Analytic Events'), { dur: 0.5, ox: 0.5 });
      await vers(20.5, carte('Feedback'), { dur: 0.45, ox: 0.5 });
      await clicLien(21.1, carte('Feedback'), { ox: 0.5 });
    },

    async a_feedback() {
      const page = P();
      const cellules = page.getByTestId('cell-data');
      await cellules.nth(7 * 4).waitFor({ timeout: 20000 });
      // la barre latérale s'ouvre avec la table (0.65) ; l'original montre la table seule
      await fermerBarre();
      anchor(21.5); await shot('feedback');
      // ligne 3 : Account ID 16 (Dayne), comme l'original (en-têtes comptés dans cell-data, PIÈGES v27)
      const cellule = cellules.nth(3 * 7 + 1);
      const v = (await cellule.innerText()).trim();
      if (v !== '16') log('ATTENTION : Account ID de la ligne 3 =', v);
      const valeur = cellule.getByText(v, { exact: true }).first();
      await vers(25.75, valeur, { dur: 1.5 });
      await clickAt(26.15, valeur, { dur: 0.1 });
      const voir = page.getByRole('button', { name: /Voir les Feedback de ce Account/ });
      const details = page.getByRole('button', { name: /Afficher les détails/ });
      await details.waitFor({ timeout: 10000 });
      await vers(26.75, voir, { dur: 0.4, ox: 0.3 });
      await vers(27.0, details, { dur: 0.25, ox: 0.3 });
      await clickAt(27.2, details, { dur: 0.1, ox: 0.3 });
      await page.getByRole('dialog').getByRole('heading', { name: 'Dayne' }).waitFor({ timeout: 20000 });
      await sleep(300); anchor(27.75); await shot('fiche');
    },

    // ============================================================ 30,33 → 64,25 : tableau de bord ==========
    async a_rapport() {
      await versRapport(30.33, 34, 80);
      await shot('rapport');
      await vers(31.5, { x: 67, y: 190 }, { dur: 0.9 });
      // barres de « Répartition des notes par offre » : Basic 35,5 → 36,25, Business 36,6 → 37,25
      await vers(35.5, pt(POS.good[0], 14), { dur: 1.0, libelle: dashcard(C.repartition) });
      await micro(); await shot('info_basic');
      await vers(36.6, pt(POS.good[1], 14), { dur: 0.35 });
      await micro(); await shot('info_business');
      await vers(37.5, { x: POS.good[1].x - 34, y: POS.good[1].y + POS.good[1].h / 2 }, { dur: 0.35 });
      await vers(38.5, repos(1), { dur: 0.6 });
      // carte « 52 jours d'activité en moyenne » : 40,0 → 41,0
      const jours = P().getByTestId('dashcard').filter({ hasText: C.jours_actifs }).getByTestId('scalar-value');
      await vers(40.0, jours, { dur: 0.6 });
      await shot('jours');
      await vers(41.5, repos(2), { dur: 0.45 });
      // « Mention de la couleur » : légende 43,25, barre « Forte valeur » 43,55 → 44,4, légende 44,5, repos 44,8
      const legende = dashcard(C.mention).getByTestId('legend-item').filter({ hasText: N.series_mention.true });
      await vers(43.25, legende, { dur: 0.45, ox: 0.4 });
      await vers(43.55, pt(POS.forte, 0.5), { dur: 0.3, libelle: dashcard(C.mention) });
      await micro(); await shot('info_forte');
      await vers(44.5, legende, { dur: 0.12, ox: 0.4 });
      await vers(44.8, repos(1), { dur: 0.3 });
      // repos (curseur caché dans l'original 47,5-54) ; 55,0 → légende 55,5, barre 55,75 → 59,5, légende 59,75, repos 60,25
      await vers(55.0, repos(2), { dur: 0.4 });
      await vers(55.5, legende, { dur: 0.45, ox: 0.4 });
      await vers(55.75, pt(POS.forte, 0.5), { dur: 0.25 });
      await micro(); await shot('info_forte2');
      await vers(57.6, pt(POS.forte, 0.45, 0.55), { dur: 0.5 });   // léger mouvement, infobulle tenue
      await vers(59.75, legende, { dur: 0.25, ox: 0.4 });
      await vers(60.25, repos(1), { dur: 0.45 });
      // 63,0-64,2 : l'original passe par le sélecteur d'onglets du navigateur → le curseur monte vers le haut de la fenêtre
      await vers(63.7, { x: POS.rep.x + 60, y: 6 }, { dur: 1.0 });
    },

    // ============================================================ 64,25 → 92 : va-et-vient, sans clic ======
    async a_tables() {
      await versBase(64.22);   // 1re image de la page : 64,233 (grille 30 i/s)
      await shot('base_onglet');
      // relevé image par image (seek exact) : Accounts 68,5 ; Feedback 69,6-70,1 ; Invoices 71,0-72,5 ; à gauche des cartes
      // 73,5-74,5 ; Accounts 75,0 → Feedback 75,6-76,1 ; Invoices 77,0-78,6 ; à gauche 79,3 ; coupe 79,42
      const acc = carte('Accounts'), fb = carte('Feedback'), inv = carte('Invoices');
      await vers(68.5, acc, { dur: 1.0, ox: 0.6, oy: 0.45 });
      await vers(69.6, fb, { dur: 0.6, ox: 0.6, oy: 0.45 });
      await vers(71.0, inv, { dur: 0.9, ox: 0.6 });
      const bi = await box(inv, 0, 0.5);
      await vers(73.5, { x: bi.x - 82, y: bi.y + 2 }, { dur: 0.6 });
      await vers(75.0, acc, { dur: 0.5, ox: 0.6, oy: 0.45 });
      await vers(75.6, fb, { dur: 0.6, ox: 0.6, oy: 0.45 });
      await vers(77.0, inv, { dur: 0.9, ox: 0.6 });
      await vers(79.3, { x: bi.x - 82, y: bi.y + 2 }, { dur: 0.6 });
    },

    async a_retour() {
      await versRapport(79.42, 150, 284);
      await shot('rapport_2');
      await versBase(82.42);
      await shot('base_2');
      await versRapport(87.73, 145, 285);   // 1re image : 87,733
      await shot('rapport_3');
      await vers(90.5, { x: 120, y: 236 }, { dur: 1.2 });
      // 91,25 → 92,0 : titre de la carte ; 92,25 : clic (vrai geste souris, PIÈGES v37)
      const titre = dashcard(C.repartition).getByTestId('legend-caption-title');
      await vers(92.0, titre, { dur: 0.75, ox: 0.3 });
      await at(92.25); anchor(92.25);
      await K.clicSouris();
      const page = P();
      const ok = await page.waitForURL(/\/question\//, { timeout: 4000 }).then(() => true).catch(() => false);
      if (!ok) { log('titre : pas de navigation, goto'); await page.goto(`${BASE}/question/${ids.cartes.repartition}`); await K.nettoyer(); }
      await page.waitForFunction(() => [...document.querySelectorAll('[data-testid="row-chart-container"] svg rect')].filter(r => r.getBoundingClientRect().width > 0).length >= 12,
        null, { timeout: 20000 }).catch(() => log('question : graphique non détecté'));
      await sleep(300); anchor(93.0); await shot('question');
    },

    // ============================================================ 93 → 101,5 : carnet de la question ======
    async a_carnet() {
      const page = P();
      const editeur = page.getByRole('button', { name: /Éditeur$/ });
      await vers(93.5, editeur, { dur: 0.5 });
      await clickAt(94.05, editeur, { dur: 0.1 });
      const pastille = page.getByRole('button', { name: 'model icon ' + N.modele });
      await pastille.waitFor({ timeout: 15000 });
      await page.getByRole('button', { name: 'Visualiser', exact: true }).waitFor({ timeout: 15000 });
      await K.nettoyer();   // infobulle « Ctrl+clic… » de la pastille masquée (QA)
      await sleep(200); anchor(94.3); await shot('carnet');
      await vers(95.25, pastille, { dur: 0.75, ox: 0.45 });
      await shot('pastille');
      // petits mouvements sur la pastille, comme l'original (96-100)
      await vers(96.75, pastille, { dur: 0.4, ox: 0.5, oy: 0.6 });
      await vers(98.25, pastille, { dur: 0.4, ox: 0.42, oy: 0.55 });
      await vers(99.75, pastille, { dur: 0.4, ox: 0.47, oy: 0.65 });
      const bp = await M.box(pastille, 0.47, 0.65);
      await hoverAt(100.8, null, { xy: { x: bp.x + 10, y: bp.y + 70 }, dur: 0.5 });   // l'original descend à 100,3 (QA)
    },
  };
};
