/**
 * « From Power BI to Metabase » (040) — PARTIE A : 0 → 207,93 s de l'original, rejouée dans Metabase 0.65.6.1 en français.
 * Chaque t = instant de l'action dans la vidéo d'origine (storyboard.actions, relevé à 4 i/s : t_arrivee / t_clic).
 * clickAt(t, …) / hoverAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 *   0 → 77,5      face cam, carte, Power BI n°1 : fenêtre Metabase invisible ; l'accueil attend dessous.
 *   77,5 → 114,5  M1 : Bases de données → Sample Database → Analytic Events ; Admin → Métadonnées des tables → Accounts →
 *                 Plan : type sémantique « Catégorie » ; Appli principale ; barre latérale → « Ajoutez vos données » (CSV).
 *   114,5 → 147   carte « Workflow » + Power BI n°2 : retour à l'accueil sous la carte (mise en place sans tempo).
 *   147 → 207,93  M2 : Examples, Nouveau → Question, Orders ⨝ Products, filtre Created At « 3 derniers mois »,
 *                 Somme de Total par Products → Category, Visualiser, vue tableau, Sauvegarder dans « Mon super tableau de
 *                 bord » (fenêtre « Sélectionner une collection ou un tableau de bord ») → tableau de bord en mode édition.
 * Mise en place (a_amorce, invisible) : type sémantique de PLAN remis à « Aucun » (la prise le passe à « Catégorie »),
 * tuiles de l'accueil créées en VISITANT les pages (Accounts, Abonnements actifs par mois, Mon super tableau de bord,
 * Analytic Events, Invoices), « Aujourd''hui » corrigé (corrigerTraduction), retour à l'accueil.
 * Détails, écarts de version, état final : NOTES_A.md.
 */
/** traduction officielle 0.65.6.1 : apostrophes doublées (« Aujourd''hui » dans les raccourcis de date du filtre, 179,3 s) :
 *  corrigées dans _metabaseUserLocalization du document HTML (PIEGES v15, même correction que how-to-use-dashboard-filters) */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  const corrige = (x) => x.replace(/''/g, "'");
  await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
            if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(corrige);
          }
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log, moveTo, box } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const api = async (m, p, data) => {
    const r = await P().request.fetch(BASE + '/api' + p, { method: m, data });
    if (!r.ok()) throw new Error(`${m} ${p} -> ${r.status()}`);
    return r.json().catch(() => null);
  };
  // ancres calées sur la grille 30 i/s autour d'une coupe (PIEGES v22, v31)
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };

  // ---------- liens sans bulle d'URL de Chrome (« localhost:3001/… » en bas à gauche, vue en prise réelle) ----------
  // sur TOUTE la page : chaque <a href> perd son href (gardé dans data-href, role="link" et curseur main conservés), remis au
  // mousedown du clic (la navigation reste celle de Metabase) puis retiré 30 ms après le clic (PIEGES v23, v32 généralisés)
  const SANS_BULLE = () => {
    if (window.__sansBulle) return; window.__sansBulle = true;
    const retirer = (a) => {
      if (a.dataset.libre || !a.hasAttribute('href')) return;
      a.dataset.href = a.getAttribute('href'); a.removeAttribute('href');
      if (!a.hasAttribute('role')) a.setAttribute('role', 'link');
      a.style.cursor = 'pointer';
    };
    const tout = () => document.querySelectorAll('a[href]').forEach(retirer);
    tout();
    // le document lui-même (documentElement n'existe pas encore quand le script d'initialisation s'exécute)
    new MutationObserver(tout).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    document.addEventListener('mousedown', (e) => {
      const a = e.target.closest && e.target.closest('a[data-href]');
      if (a) { a.dataset.libre = '1'; a.setAttribute('href', a.dataset.href); }
    }, true);
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[data-libre]');
      if (a) setTimeout(() => { delete a.dataset.libre; tout(); }, 30);
    }, true);
  };
  /** marque l'élément (attribut stable : le locator d'origine peut changer quand le DOM bouge) */
  let nCible = 0;
  const marquer = async (loc) => {
    const id = 'a' + (++nCible);
    await loc.first().evaluate((e, id) => { (e.closest('a') || e).dataset.cible = id; }, id);
    return P().locator(`[data-cible="${id}"]`);
  };
  /** arrivée à tA, clic à tC sur un lien */
  async function cliquerLien(tA, tC, loc, o = {}) {
    const l = await marquer(loc);
    await hoverAt(tA, l, o);
    await clickAt(tC, l, { ...o, dur: Math.max(0.03, Math.min(0.1, tC - tA)) });
  }
  /** arrivée à tA (déplacement de durée o.dur), clic à tC sans bouger */
  async function arriverCliquer(tA, tC, loc, o = {}) {
    await hoverAt(tA, loc, o);
    await clickAt(tC, loc, { ...o, dur: Math.max(0.03, Math.min(0.1, tC - tA)) });
  }
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  /** --debug : position (px CSS) d'éléments agrandis par les zooms de l'original -> NOTES_A.md */
  const mesure = async (nom, loc) => {
    if (!M.DEBUG) return;
    const b = await loc.boundingBox().catch(() => null);
    log('MESURE', nom, b ? [b.x, b.y, b.x + b.width, b.y + b.height].map(Math.round).join(' ') : '?');
  };
  const pop = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  const barre = () => P().getByRole('complementary').first();
  const barreOuverte = async () => P().getByRole('link', { name: 'home icon Accueil' }).isVisible().catch(() => false);

  /** retrouve les objets par leur NOM (chaque instance de mise au point a ses propres id) */
  async function objets() {
    const meta = await api('GET', '/database/1/metadata');
    const tables = {}; for (const t of meta.tables) tables[t.name] = t;
    const plan = tables.ACCOUNTS.fields.find(f => f.name === 'PLAN');
    const cards = await api('GET', '/card?f=all');
    const carte = cards.find(c => c.name === 'Abonnements actifs par mois' && !c.archived);
    const tdb = (await api('GET', '/dashboard')).find(d => d.name === 'Mon super tableau de bord' && !d.archived);
    return { tables, plan, carte, tdb };
  }
  const urlTable = (id) => '/question#' + Buffer.from(JSON.stringify({
    dataset_query: { database: 1, type: 'query', query: { 'source-table': id } }, display: 'table', visualization_settings: {},
  })).toString('base64');

  return {
    // ---------------------------------------------------------------------------------------------------------------
    // mise en place invisible : métadonnées remises à l'état de l'original, récents de l'accueil, accueil
    async a_amorce() {
      const page = P();
      page.on('dialog', (d) => d.accept().catch(() => {}));
      if (process.env.TRADUCTION_BRUTE !== '1') await corrigerTraduction(page, BASE);
      await page.addInitScript(SANS_BULLE);
      await page.evaluate(SANS_BULLE);
      const o = await objets();
      // original : PLAN « No semantic type » avant la démonstration (la prise le passe à « Catégorie »)
      await api('PUT', `/field/${o.plan.id}`, { semantic_type: null });
      // tuiles de l'accueil (original à 78 s, « Pick up where you left off » : Invoices, Analytic Events, My awesome dashboard,
      // Active subscriptions by month, Accounts) : consultations réelles, de la plus ancienne à la plus récente. Compte neuf :
      // 0.65 les présente sous « Voici quelques éléments populaires » (mêmes objets, ordre propre à Metabase)
      const visites = [urlTable(o.tables.ACCOUNTS.id), `/question/${o.carte.id}`, `/dashboard/${o.tdb.id}`,
        urlTable(o.tables.ANALYTIC_EVENTS.id), urlTable(o.tables.INVOICES.id)];
      for (const u of visites) {
        await page.goto(BASE + u);
        await page.waitForLoadState('networkidle').catch(() => {});
        await sleep(1200);
      }
      const attendus = ['table:' + o.tables.INVOICES.id, 'table:' + o.tables.ANALYTIC_EVENTS.id, 'dashboard:' + o.tdb.id];
      const t0 = Date.now(); let vus = '';
      while (Date.now() - t0 < 60000) {
        try {
          const v = await api('GET', '/activity/recents?context=views');
          vus = (v.recents || []).slice(0, 3).map((x) => `${x.model}:${x.id}`).join(' ');
          if (vus === attendus.join(' ')) break;
        } catch (e) { /* nouvel essai */ }
        await sleep(1000);
      }
      log(vus === attendus.join(' ') ? `récents prêts (${((Date.now() - t0) / 1000).toFixed(1)} s)` : `ATTENTION récents : ${vus}`);
      await page.goto(BASE + '/');
      await page.getByText('Reprenez là où vous vous êtes arrêté').or(page.getByText(/Abed/)).first().waitFor({ timeout: 20000 }).catch(() => {});
      await page.waitForLoadState('networkidle').catch(() => {});
      await sleep(1500);
      if (!(await barreOuverte())) await page.getByRole('button', { name: 'Afficher/masquer la barre latérale' }).click();
      // original : flèche immobile sous les tuiles, à gauche (≈ 477, 525 CSS)
      await moveTo(470, 560, 0.05);
      await sleep(500);
      M.recaler(0);
      anchor(0);
      await shot('accueil');
    },

    // ---------------------------------------------------------------------------------------------------------------
    // 77,5 → 92,2 : « Bases de données » (barre latérale) → Sample Database → Analytic Events (phrases 17-18)
    async a_bases() {
      const page = P();
      await at(77.5); anchor(77.5);
      await cliquerLien(81.4, 81.52, page.getByRole('link', { name: 'database icon Bases de données' }), { dur: 0.9 });
      const tuile = page.getByRole('main').getByRole('link', { name: 'Sample Database' });
      await tuile.first().waitFor({ timeout: 20000 }); await sleep(200); anchor(82.1);
      await shot('bases');
      await mesure('tuile Sample Database', tuile.first());
      await mesure('tuile Ajouter une base', page.getByRole('main').getByText('Ajouter une base de données').first());
      // clic sur l'icône de la tuile (toute la carte est cliquable) : sur le nom, une infobulle « Sample Database » s'ouvre
      const hb = await box(page.getByRole('main').getByRole('heading', { name: 'Sample Database' }), 0, 0);
      const icone = { x: hb.x + 16, y: hb.y - 52 };
      await hoverAt(83.9, null, { xy: icone, dur: 0.8 });
      await clickAt(84.25, null, { xy: icone, dur: 0.05 });
      const ae = page.getByRole('main').getByRole('link', { name: 'Analytic Events' });
      await ae.first().waitFor({ timeout: 20000 }); await sleep(200); anchor(84.35);
      await shot('tables');
      await mesure('tuile Accounts', page.getByRole('main').getByRole('link', { name: 'Accounts' }).first());
      await mesure('tuile Reviews', page.getByRole('main').getByRole('link', { name: 'Reviews' }).first());
      await cliquerLien(85.05, 85.45, ae, { dur: 0.6, ox: 0.35 });
      await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 });
      // original : table affichée sans barre latérale (0.65 la laisse ouverte) -> raccourci « [ » (invisible)
      if (await barreOuverte()) {
        await page.keyboard.press('[');
        await page.getByRole('link', { name: 'home icon Accueil' }).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('barre latérale toujours ouverte'));
      }
      await sleep(300); anchor(86.1);
      await shot('analytic_events');
      // 86,1 → 92,2 : main immobile sur une ligne (4e ligne, colonne Timestamp)
      // (le clic sur la tuile a laissé la main vers (870, 270) : petit glissement, comme l'original)
      await hoverAt(86.6, null, { xy: { x: 860, y: 286 }, dur: 0.5 });
    },

    // ---------------------------------------------------------------------------------------------------------------
    // 92,2 → 108,7 : Admin → Métadonnées des tables → Sample Database → Accounts → Plan : « Catégorie » (phrases 19-20)
    async a_metadonnees() {
      const page = P();
      const param = page.getByRole('banner').getByRole('button', { name: 'Paramètres' });
      await arriverCliquer(93.4, 93.65, param, { dur: 0.9 });
      const admin = page.getByRole('menuitem', { name: /Admin$/ }).first();
      await admin.waitFor({ timeout: 10000 }); anchor(93.9);
      await shot('menu_parametres');
      await arriverCliquer(94.9, 96.55, admin, { dur: 0.7, ox: 0.3 });
      const nav = page.getByRole('navigation', { name: 'Barre de navigation' });
      const onglet = nav.getByRole('link', { name: 'Métadonnées des tables' });
      await onglet.waitFor({ timeout: 20000 }); await sleep(200); anchor(96.7);
      await shot('admin');
      await cliquerLien(98.3, 98.4, onglet, { dur: 1.0 });
      const sdb = page.getByText('Sample Database', { exact: true }).first();
      const accounts = page.getByRole('main').getByText('Accounts', { exact: true }).first()
        .or(page.getByText('Accounts', { exact: true }).first()).first();
      await accounts.waitFor({ timeout: 20000 }); await sleep(200); anchor(98.6);
      await shot('metadonnees');
      // original : sélecteur de base (99,8) puis « Sample Database » (100,85). 0.65 : arborescence déjà dépliée sur la seule
      // base -> la main se pose sur « Sample Database » (sans clic : un clic replierait la liste), puis va sur Accounts
      await hoverAt(99.4, sdb, { dur: 0.7, ox: 0.5 });
      await hoverAt(100.85, sdb, { dur: 0.6, ox: 0.25 });
      await arriverCliquer(101.95, 102.65, accounts, { dur: 0.6, ox: 0.4 });
      const plan = page.getByLabel('Plan', { exact: true }).first();
      await plan.waitFor({ timeout: 20000 }); await sleep(200); anchor(102.75);
      await shot('accounts');
      // original : défilement jusqu'à PLAN (104,4-105,1) ; 0.65 : PLAN déjà visible -> clic sur sa carte (hors du nom,
      // qui est un champ éditable) : le panneau « Paramètres du champ » s'ouvre à droite
      const cartePlan = plan.locator('xpath=ancestor::*[@role="button" or @data-testid][1]');
      const bp = await plan.boundingBox();
      await hoverAt(104.6, null, { xy: { x: bp.x + 380, y: bp.y + 22 }, dur: 0.7 });
      await clickAt(104.75, null, { xy: { x: bp.x + 380, y: bp.y + 22 }, dur: 0.05 });
      const sem = page.getByRole('textbox', { name: /Type sémantique/ }).or(page.getByPlaceholder(/type sémantique/i)).first();
      await sem.waitFor({ timeout: 15000 }); await sleep(250); anchor(105.0);
      await shot('champ_plan');
      await mesure('carte Plan', plan.locator('xpath=ancestor::div[contains(@class, "Card") or @role="button"][1]'));
      await mesure('nom Plan', plan);
      await mesure('champ Type sémantique', sem);
      await arriverCliquer(105.35, 105.4, sem, { dur: 0.3, ox: 0.4 });
      const cat = page.getByRole('option', { name: /icon Catégorie$/ }).first();
      await cat.waitFor({ state: 'attached', timeout: 10000 });
      await shot('types_ouverts');
      // 105,6 → 106,7 : parcours de la liste (molette vers le haut jusqu'à « Catégorie », section « Commun »)
      // zone VISIBLE de la liste déroulante = conteneur défilant de l'option, coupé au bas de la fenêtre
      const zone = () => cat.evaluate((e) => {
        let p = e.parentElement;
        while (p && !(p.scrollHeight > p.clientHeight + 5 && /(auto|scroll)/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
        const r = (p || e.parentElement).getBoundingClientRect(), o = e.getBoundingClientRect();
        return { haut: Math.max(r.top, 0), bas: Math.min(r.bottom, innerHeight), x: r.left, l: r.width, oh: o.top, ob: o.bottom };
      });
      let z = await zone();
      await hoverAt(105.7, null, { xy: { x: z.x + z.l * 0.45, y: (z.haut + z.bas) / 2 }, dur: 0.3 });
      for (let i = 0; i < 40; i++) {
        z = await zone();
        if (z.oh > z.haut + 25 && z.ob < z.bas - 25) break;
        await page.mouse.wheel(0, z.oh <= z.haut + 25 ? -60 : 60);
        await sleep(M.DEBUG ? 80 : 50);
      }
      log('liste des types : Catégorie à y =', Math.round(z.oh), 'zone', Math.round(z.haut), '-', Math.round(z.bas));
      await at(106.4); anchor(106.4);
      log('MESURE liste des types (zone visible)', [z.x, z.haut, z.x + z.l, z.bas].map(Math.round).join(' '));
      await shot('liste_categorie');
      await arriverCliquer(106.75, 106.9, cat, { dur: 0.35, ox: 0.3 });
      await page.waitForFunction(() => [...document.querySelectorAll('input')].some(i => i.value === 'Catégorie'), null, { timeout: 10000 }).catch(() => log('valeur Catégorie non vue'));
      anchor(107.1);
      await shot('categorie');
      // 107,1 → 108,62 : la main remonte en haut à droite ; « Exit admin » (0.65 : bouton de l'appli -> « Appli principale »)
      const appli = nav.getByRole('button').last();
      await arriverCliquer(107.85, 107.95, appli, { dur: 0.75 });
      const principale = page.getByRole('menuitem', { name: /Appli principale/ }).or(page.getByText('Appli principale', { exact: true })).first();
      await principale.waitFor({ timeout: 10000 });
      await shot('menu_appli');
      await clickAt(108.62, principale, { dur: 0.35, ox: 0.4 });
      await page.getByRole('button', { name: 'Nouveau' }).waitFor({ timeout: 20000 });
      // le toast « Type sémantique de Plan mis à jour » (≈ 5 s en 0.65) suivrait sur l'accueil : l'original l'a déjà
      // retiré à 108,8 -> fermé (sans le curseur) au changement de page
      await page.evaluate(() => document.querySelectorAll('[aria-label="undo-list"]').forEach(e => { e.style.visibility = 'hidden'; }));
      await page.waitForLoadState('networkidle').catch(() => {});
      await sleep(200); anchor(108.7);
      await shot('retour_accueil');
    },

    // ---------------------------------------------------------------------------------------------------------------
    // 108,7 → 114,5 : barre latérale, « Ajoutez vos données » → CSV (phrase 21)
    async a_ajout() {
      const page = P();
      log('barre latérale ouverte au retour :', await barreOuverte());
      const nouveau = page.getByRole('button', { name: 'Nouveau' });
      const bn = await box(nouveau);
      await hoverAt(109.4, null, { xy: { x: bn.x + 95, y: bn.y + 14 }, dur: 0.6 });   // à droite de « + Nouveau »
      const burger = page.getByRole('button', { name: 'Afficher/masquer la barre latérale' });
      if (!(await barreOuverte())) {
        await arriverCliquer(110.8, 110.95, burger, { dur: 1.2 });
        await page.getByRole('button', { name: 'add_data icon Ajoutez vos données' }).waitFor({ timeout: 10000 });
        await sleep(250); anchor(111.1);
      } else {
        log('ATTENTION barre déjà ouverte : survol du bouton seulement');
        await hoverAt(110.8, burger, { dur: 1.2 });
      }
      await shot('barre_ouverte');
      const ajoutez = page.getByRole('button', { name: 'add_data icon Ajoutez vos données' });
      await arriverCliquer(111.85, 112.0, ajoutez, { dur: 0.5, ox: 0.45 });
      const csv = dlg().getByText('CSV', { exact: true });
      await csv.waitFor({ timeout: 10000 }); await sleep(200); anchor(112.2);
      await shot('ajouter_des_donnees');
      await mesure('fenêtre Ajouter des données', dlg());
      await mesure('lien Ajoutez vos données', ajoutez);
      // original : menu « Upload CSV / Connect Google Sheets » ; 0.65 : fenêtre « Ajouter des données » (Base de données / CSV)
      await arriverCliquer(113.0, 113.15, csv, { dur: 0.5, ox: 0.3 });
      await page.getByText('Importer des fichiers CSV').first().waitFor({ timeout: 10000 }).catch(() => log('panneau CSV non vu'));
      anchor(113.3);
      await shot('csv');
      await at(114.5); anchor(114.5);
    },

    // ---------------------------------------------------------------------------------------------------------------
    // 115,03 → 147,03 : carte « Workflow » puis Power BI : retour à l'accueil (invisible)
    async a_transition() {
      const page = P();
      const [a, b] = grille(115.1);
      await at(a); anchor(a);
      await page.keyboard.press('Escape');
      await page.goto(BASE + '/');
      await page.getByRole('button', { name: 'Nouveau' }).waitFor({ timeout: 20000 });
      await page.waitForLoadState('networkidle').catch(() => {});
      if (!(await barreOuverte())) await page.getByRole('button', { name: 'Afficher/masquer la barre latérale' }).click();
      await sleep(800);
      await moveTo(420, 545, 0.05);   // original 147,5 : flèche immobile à gauche, hors des tuiles
      anchor(b);
      await shot('accueil_m2');
      await at(147.0); anchor(147.0);
    },

    // ---------------------------------------------------------------------------------------------------------------
    // 147 → 171,3 : Examples, défilement, Nouveau → Question → Orders (phrases 27-33)
    async a_nouveau() {
      const page = P();
      const examples = page.getByRole('link', { name: 'folder icon Examples' });
      await cliquerLien(152.55, 153.05, examples, { dur: 0.9, ox: 0.4 });
      await page.getByRole('main').getByText('Orders + People').first().waitFor({ timeout: 20000 });
      await sleep(200); anchor(153.6);
      await shot('examples');
      await hoverAt(154.8, null, { xy: { x: 760, y: 470 }, dur: 1.1 });
      const molette = async (t0, t1, dy, n = 10) => {
        await at(t0); anchor(t0);
        for (let i = 0; i < n; i++) { await page.mouse.wheel(0, dy / n); if (!M.DEBUG) await sleep(((t1 - t0) * 1000) / n); }
        await sleep(100); anchor(t1);
      };
      await molette(154.9, 156.3, 700);
      await shot('examples_bas');
      await molette(156.8, 158.2, -800);
      const nouveau = page.getByRole('button', { name: 'Nouveau' });
      await arriverCliquer(160.5, 160.65, nouveau, { dur: 1.4, ox: 0.6 });
      const question = page.getByRole('menuitem', { name: /Question/ }).first();
      await question.waitFor({ timeout: 10000 }); await sleep(150); anchor(161.1);
      await shot('menu_nouveau');
      await mesure('bouton Nouveau', nouveau);
      await mesure('menu Nouveau', page.getByRole('menu').filter({ visible: true }).last());
      await arriverCliquer(168.55, 168.8, question, { dur: 0.5, ox: 0.35 });
      // 0.65 : éditeur + petite liste (Sample Database / Nos analyses / Parcourir tout) au lieu de « Pick your starting data »
      const sdb = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).first();
      await sdb.waitFor({ timeout: 15000 }); await sleep(150); anchor(169.1);
      await shot('choisir_donnees');
      await arriverCliquer(169.9, 170.0, sdb, { dur: 0.6, ox: 0.4 });   // étape en plus (base) : faite vite
      const orders = page.getByText('Orders', { exact: true }).filter({ visible: true }).first();
      await orders.waitFor({ timeout: 10000 });
      await arriverCliquer(171.0, 171.15, orders, { dur: 0.45, ox: 0.4 });
      await page.getByRole('button', { name: 'Joindre des données' }).waitFor({ timeout: 15000 });
      await sleep(150); anchor(171.3);
      await shot('notebook_orders');
    },

    // ---------------------------------------------------------------------------------------------------------------
    // 171,3 → 191,85 : jointure Products, colonne personnalisée (survol), filtre, résumé, regroupement (phrases 33-37)
    async a_editeur() {
      const page = P();
      const joindre = page.getByRole('button', { name: 'Joindre des données' });
      await arriverCliquer(172.9, 173.05, joindre, { dur: 0.9 });
      const sdb = pop().getByText('Sample Database', { exact: true }).first();
      const products = () => pop().getByText('Products', { exact: true }).first();
      await sdb.or(products()).first().waitFor({ timeout: 10000 });
      await shot('jointure_liste');
      if (!(await products().isVisible().catch(() => false))) await arriverCliquer(173.6, 173.65, sdb, { dur: 0.35, ox: 0.4 });   // étape en plus
      await products().waitFor({ timeout: 10000 });
      await arriverCliquer(174.0, 174.2, products(), { dur: 0.3, ox: 0.4 });
      await page.getByTestId('step-join-0-0').or(page.getByText('Products', { exact: true })).first().waitFor({ timeout: 15000 });
      await sleep(250); anchor(174.6);
      await shot('jointure');
      for (const n of ['Données', 'Joindre des données', 'Filtre', 'Résumer']) await mesure('étape ' + n, page.getByText(n, { exact: true }).filter({ visible: true }).first());
      await mesure('bouton Visualiser', page.getByRole('button', { name: 'Visualiser', exact: true }));
      // 176,5 → 177,9 : survol du bouton « Colonne personnalisée » (sous la jointure) avec son infobulle
      const perso = page.getByRole('button', { name: 'Colonne personnalisée' }).first();
      await hoverAt(176.5, perso, { dur: 1.0 });
      await shot('infobulle_colonne_perso');
      const filtre = page.getByText('Ajoutez des filtres pour affiner votre réponse');
      await arriverCliquer(178.25, 178.35, filtre, { dur: 0.35, ox: 0.4 });
      const ca = pop().getByText('Created At', { exact: true }).first();
      await ca.waitFor({ timeout: 10000 });
      await shot('colonnes_filtre');
      await arriverCliquer(179.0, 179.35, ca, { dur: 0.4, ox: 0.4 });
      const trois = page.getByText(/^3 derniers mois$/).filter({ visible: true }).first();
      await trois.waitFor({ timeout: 10000 });
      await shot('raccourcis_dates');
      await arriverCliquer(179.8, 180.35, trois, { dur: 0.35, ox: 0.4 });
      await trois.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await sleep(150); anchor(180.5);
      await shot('filtre');
      const fonction = page.getByText('Choisissez une fonction ou une métrique');
      await arriverCliquer(181.7, 181.85, fonction, { dur: 0.8, ox: 0.4 });
      const somme = pop().getByRole('option', { name: /^Somme de/ }).first();
      await somme.waitFor({ timeout: 10000 });
      await shot('fonctions');
      await arriverCliquer(182.55, 182.85, somme, { dur: 0.45, ox: 0.4 });
      const total = pop().getByText('Total', { exact: true }).first();
      await total.waitFor({ timeout: 10000 });
      await shot('colonnes_somme');
      await arriverCliquer(184.15, 184.3, total, { dur: 0.5, ox: 0.4 });
      const regrouper = page.getByText('Choisissez une colonne pour regrouper par');
      await arriverCliquer(185.1, 185.45, regrouper, { dur: 0.7, ox: 0.4 });
      const recherche = pop().getByRole('textbox').or(pop().getByPlaceholder(/Rechercher/)).first();
      await recherche.waitFor({ timeout: 10000 });
      await shot('colonnes_regroupement');
      // 185,85 → 186,1 : « ca » dans le champ de recherche de la liste
      await at(185.85); anchor(185.85);
      if (!(await recherche.evaluate(e => e === document.activeElement).catch(() => false))) await recherche.focus();
      await page.keyboard.type('c'); await at(186.1); await page.keyboard.type('a'); anchor(186.1);
      const category = pop().getByText('Category', { exact: true }).first();
      await category.waitFor({ timeout: 10000 });
      await shot('recherche_ca');
      await arriverCliquer(186.85, 186.95, category, { dur: 0.6, ox: 0.4 });
      await page.getByText(/Products → Category/).first().waitFor({ timeout: 10000 });
      anchor(187.0);
      // 187,4 → 190 : main sur le bouton « Colonne personnalisée » de la rangée du bas (zoom de l'original)
      const persoBas = page.getByText('Colonne personnalisée', { exact: true }).filter({ visible: true }).last();
      await hoverAt(187.4, persoBas, { dur: 0.4, oy: 0.7 });
      await shot('boutons_bas');
      await mesure('bouton bas Filtre', page.getByText('Filtre', { exact: true }).filter({ visible: true }).last());
      await mesure('bouton bas Colonne personnalisée', persoBas);
      await mesure('bouton Visualiser', page.getByRole('button', { name: 'Visualiser', exact: true }));
      await hoverAt(189.8, persoBas, { dur: 1.2, ox: 0.6, oy: 0.85 });
    },

    // ---------------------------------------------------------------------------------------------------------------
    // 191,85 → 207,93 : Visualiser, vue tableau, Sauvegarder dans « Mon super tableau de bord » (phrases 38-41)
    async a_resultat() {
      const page = P();
      const visualiser = page.getByRole('button', { name: 'Visualiser', exact: true });
      await arriverCliquer(191.6, 191.85, visualiser, { dur: 1.0 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(300); anchor(192.1);
      await shot('barres');
      // 192,1 → 195,1 : main immobile en bas à gauche, près du bouton « Visualisation »
      const visu = page.getByRole('button', { name: /^Visualisation/ }).first();
      const bv = await box(visu);
      await hoverAt(192.7, null, { xy: { x: bv.x + 20, y: bv.y + 2 }, dur: 0.6 });
      const versTableau = page.getByRole('radio', { name: 'Basculer vers les données' }).locator('..');
      await arriverCliquer(196.05, 196.3, versTableau, { dur: 1.0 });
      await page.getByTestId('header-cell').filter({ hasText: /Somme de Total/ }).first().waitFor({ timeout: 15000 });
      await sleep(150); anchor(196.6);
      await shot('tableau');
      const sauver = page.getByRole('button', { name: 'Sauvegarder' }).filter({ visible: true }).first();
      await arriverCliquer(200.7, 200.85, sauver, { dur: 1.2, ox: 0.4 });
      const fen = page.getByRole('dialog', { name: /Enregistrer une nouvelle question|Sauvegarder une nouvelle question/ });
      const ou = page.getByRole('button', { name: /Où souhaitez-vous enregistrer ceci/ }).or(fen.getByTestId('dashboard-and-collection-picker-button')).first();
      await ou.waitFor({ timeout: 15000 }); await sleep(250); anchor(201.1);
      await shot('enregistrer');
      log('nom proposé :', await fen.getByRole('textbox').first().inputValue().catch(() => '?'));
      log('emplacement proposé :', await ou.innerText().catch(() => '?'));
      await arriverCliquer(202.1, 202.3, ou, { dur: 0.7, ox: 0.35 });
      const sel = page.getByRole('dialog', { name: 'Sélectionner une collection ou un tableau de bord' });
      const tdb = sel.getByText('Mon super tableau de bord', { exact: true }).filter({ visible: true }).first();
      await tdb.waitFor({ timeout: 15000 }); await sleep(250); anchor(202.6);
      await shot('choisir_emplacement');
      await arriverCliquer(203.5, 203.8, tdb, { dur: 0.6, ox: 0.4 });
      const choisir = sel.getByRole('button', { name: 'Sélectionner ce tableau de bord' });
      await arriverCliquer(204.85, 205.05, choisir, { dur: 0.7, ox: 0.5 });
      await sel.waitFor({ state: 'hidden', timeout: 10000 });
      await shot('emplacement_choisi');
      const ok = fen.getByRole('button', { name: 'Sauvegarder' });
      await arriverCliquer(205.6, 205.95, ok, { dur: 0.5, ox: 0.5 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).first().waitFor({ timeout: 30000 });
      await page.getByTestId('dashcard').nth(2).waitFor({ timeout: 20000 }).catch(() => log('3e carte non vue'));
      await sleep(600); anchor(207.1);
      await shot('tableau_de_bord');
      await mesure('nouvelle carte', page.getByTestId('dashcard').nth(2));
      await hoverAt(207.5, null, { xy: { x: 1150, y: 600 }, dur: 0.4 });
      await at(207.93); anchor(207.93);
      await shot('fin_partie_a');
    },
  };
};
