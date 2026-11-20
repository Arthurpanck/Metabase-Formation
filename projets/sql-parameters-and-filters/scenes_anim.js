/**
 * Animation plein écran de « SQL parameters and filters » (042) : les trois passages face cam plein cadre de l'original
 * (0-48,25 ; 68,8-76,4 ; 384,8-434,4) remplacés par anim/anim.html (habillage FR, mêmes incrustations, mêmes instants).
 * Servie sur l'origine de Metabase (/anim-fr/…, page.route : polices Lato de Metabase), pilotée par window.etape().
 * Les deux aperçus flottants de l'intro sont de VRAIES captures de Metabase FR, prises pendant la mise en place (sans tempo)
 * sur des questions SQL ad hoc ouvertes par URL ; elles sont rangées dans travail/…/captures_anim/ (non versionné).
 * Instants mesurés image par image sur l'original (30 i/s) ; voir RELEVES ci-dessous.
 *
 * Contrat avec scenes.js : module.exports = (M) => ({ preparer, intro, interlude, resume })
 *   preparer()  : captures + routes + textes (sans tempo, avant l'ancre 0)
 *   intro()     : ouvre l'animation, recaler(0) + anchor(0), étapes de 0 à 48,0 (rend la main page d'animation affichée)
 *   interlude() : coupe à 68,8 (grille 30 i/s) puis étapes jusqu'à 76,2
 *   resume()    : coupe à 384,8 puis résumé, écran de fin et logo jusqu'à 434,3
 */
const fs = require('fs');
const path = require('path');

/* Relevés sur l'original (image par image) :
 *  4,633 aperçu 1 (Premium) · 5,2→5,6 curseur vers le widget · 6,1 liste ouverte · 6,4 curseur dans la recherche
 *  6,9 « Basic » choisi (bouton bleu) · 7,2 clic « Update filter » · 7,4 chargement (courbe estompée) · 8,6 courbe Basic
 *  10,7 code SQL affiché · 14,033 fin de l'aperçu 1 · 16,03 « Field filters » · 16,97 « Basic SQL parameters »
 *  25,63 « Map to DB columns » · 35,43 aperçu 2 (Lead funnel) · 48,2 tout disparaît (coupe vers Metabase de scenes.js)
 *  70,73 val={{placeholder}} · 74,35 val= 'filter value' · 76,25 texte retiré
 *  387,47 titre · 390,50 « Don't map… » · 395,33 val= {{placeholder}} · 402,77 « Work by substitution »
 *  413,90 « Optional clauses… » · 430,60 écran de fin uni #ECF5FA · 431,7-432,4 logo en points (entrée) · 434,4 fin */

module.exports = (M) => {
  const P = () => M.page;
  const { at, anchor, shot, sleep } = M;
  const ids = require(path.join(__dirname, 'ids.json'));
  const DIR = path.join(__dirname, 'anim');
  const CAPT = path.join(__dirname, '../../travail/sql-parameters-and-filters/captures_anim');
  const TYPES = { html: 'text/html; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', json: 'application/json', css: 'text/css' };
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64');
  /** ancres d'une coupe calées sur la grille 30 i/s (PIÈGES v22/v31) */
  const grille = (t) => { const k = Math.ceil(30 * t - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };

  async function etape(t, nom) { await at(t); await P().evaluate(n => window.etape(n), nom); anchor(t); }
  async function ouvrirAnim() {
    await P().goto(M.cfg.base + '/anim-fr/anim.html');
    await P().waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 20000 });
    await P().mouse.move(M.cfg.viewport.w - 2, M.cfg.viewport.h - 2);   // souris hors du cadre (curseur factice masqué par anim.html)
  }
  /** coupe franche vers l'animation (état initial : fond seul), puis horloge recalée (PIÈGES v33) */
  async function coupe(t) {
    const [a, b] = grille(t);
    await at(t - 0.05); anchor(a);
    await ouvrirAnim();
    await sleep(250);
    anchor(b); M.recaler(b);
  }

  // ---------------------------------------------------------------- captures réelles (mise en place, sans tempo)
  const ID_PLAN = '6f1e2a5c-42a0-4b6e-9d3c-0a4211000001';
  const SQL_P1 = "select\n  date_trunc('month', created_at) as created_month,\n  plan,\n  count(*)\nfrom accounts\nwhere plan = {{plan}}\ngroup by created_month, plan\n";
  const carteP1 = () => ({
    dataset_query: { database: ids.db, type: 'native', native: { query: SQL_P1,
      'template-tags': { plan: { id: ID_PLAN, name: 'plan', 'display-name': 'Offre', type: 'text', default: 'Premium' } } } },
    parameters: [{ id: ID_PLAN, type: 'category', target: ['variable', ['template-tag', 'plan']], name: 'Offre', slug: 'plan', default: 'Premium',
      values_query_type: 'list', values_source_type: 'static-list', values_source_config: { values: ['Basic', 'Premium', 'Business'] } }],
    display: 'line', visualization_settings: { 'graph.dimensions': ['created_month', 'plan'], 'graph.metrics': ['count'] }, displayIsLocked: true,
  });
  // aperçu 2 (« Lead funnel » de l'original) : SQL littéral, mêmes nombres ; colonnes stage / ct comme l'original
  const SQL_P2 = "select 'Prospects' as stage, 18760 as ct\nUNION\nselect 'Contactés' as stage, 13856 as ct\nUNION\nselect 'Convertis' as stage, 6350 as ct\norder by ct desc;\n";
  const carteP2 = () => ({
    dataset_query: { database: ids.db, type: 'native', native: { query: SQL_P2, 'template-tags': {} } },
    // nombres à la française (18 760) pour cette seule capture : l'instance garde son format (custom-formatting non posé)
    display: 'table', visualization_settings: { column_settings: { '["name","ct"]': { number_separators: ', ' } } }, displayIsLocked: true,
  });

  // curseur factice du moteur masqué sur les photos (CSSOM : la CSP de Metabase refuse une balise <style> injectée)
  const curseurFactice = (vis) => P().evaluate(v => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, vis);
  async function photo(nom, clip) {
    await curseurFactice(false); await sleep(150);
    await P().screenshot({ path: path.join(CAPT, nom), ...(clip ? { clip } : {}) });
  }
  const centre = async (loc) => { const b = await loc.boundingBox(); return b ? [+(b.x + b.width / 2).toFixed(1), +(b.y + b.height / 2).toFixed(1)] : null; };

  /** ouvre une question SQL ad hoc, panneau « référence des données » fermé, résultat affiché */
  async function ouvrirAdHoc(carte, pret) {
    const page = P();
    await page.goto(M.cfg.base + '/question#' + b64(carte));
    const run = page.getByRole('button', { name: 'Obtenir une réponse' }).first();
    await run.waitFor({ timeout: 30000 });
    await page.getByText('8 tables').first().waitFor({ timeout: 8000 }).catch(() => {});
    const croix = page.locator('[role=complementary] .Icon-close, aside .Icon-close').filter({ visible: true });
    if (await croix.count()) { await croix.first().click(); await page.getByText('8 tables').first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {}); }
    const rep = page.waitForResponse(r => /\/api\/dataset/.test(r.url()) && r.request().method() === 'POST', { timeout: 30000 });
    await run.click();
    await rep; await pret(); await sleep(1200);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.mouse.move(M.cfg.viewport.w - 2, M.cfg.viewport.h - 2);
    await sleep(500);
  }

  async function capturerP1(pos) {
    const page = P();
    const courbe = () => page.getByText(/^Affichage de \d+ lignes$/).first().waitFor({ timeout: 20000 });
    await ouvrirAdHoc(carteP1(), courbe);
    // éditeur replié (« Cette question est écrite en SQL. » + widget), comme l'aperçu de l'original
    await page.locator('.Icon-contract').first().click();
    await page.getByText('Cette question est écrite en SQL.').first().waitFor({ timeout: 8000 }).catch(() => {});
    await page.mouse.move(M.cfg.viewport.w - 2, M.cfg.viewport.h - 2);
    await sleep(900);
    const widget = page.getByRole('button', { name: 'Offre' }).first();
    pos.widget = await centre(widget);
    await photo('p1_premium.png');
    // liste ouverte (Premium en surbrillance)
    await widget.click();
    const recherche = page.getByPlaceholder('Recherche dans la liste');
    await recherche.waitFor({ timeout: 8000 });
    await page.mouse.move(pos.widget[0], pos.widget[1]);   // survol du widget, comme le curseur animé
    await sleep(700);
    pos.recherche = await centre(recherche);
    await photo('p1_liste.png');
    // « Basic » saisi puis choisi : la liste complète revient, Basic en surbrillance, bouton bleu (= original 6,9 s)
    await recherche.fill('Basic'); await sleep(400);
    await page.getByText('Basic', { exact: true }).filter({ visible: true }).last().click();
    await sleep(500);
    const maj = page.getByRole('button', { name: 'Mettre à jour le filtre' }).filter({ visible: true }).first();
    await maj.waitFor({ timeout: 5000 });
    pos.basic = await centre(page.getByText('Basic', { exact: true }).filter({ visible: true }).last());
    pos.maj = await centre(maj);
    await page.mouse.move(pos.basic[0], pos.basic[1]);
    await sleep(500);
    await photo('p1_basic_choisi.png');
    // « Mettre à jour le filtre » : une question SQL ad hoc ne se relance pas seule en 0.65 (courbe estompée + bouton
    // « Obtenir une réponse ») ; l'original (question enregistrée) se relançait : on clique le bouton (photo non gardée)
    await page.mouse.move(pos.maj[0], pos.maj[1]); await sleep(200);
    await maj.click();
    await sleep(800);
    // chargement : réponse retenue pour photographier l'état réel « en cours »
    let lacher; const retenue = new Promise(r => { lacher = r; });
    const route = async (r) => { if (r.request().method() === 'POST') { await retenue; } return r.fallback(); };
    const requete = (u) => /\/api\/(dataset|card\/\d+\/query)/.test(u.pathname);
    await page.route(requete, route);
    const rep = page.waitForResponse(r => requete(new URL(r.url())) && r.request().method() === 'POST', { timeout: 30000 });
    await page.getByRole('button', { name: 'Obtenir une réponse' }).filter({ visible: true }).last().click();
    await page.mouse.move(M.cfg.viewport.w - 2, M.cfg.viewport.h - 2);
    await sleep(1200);
    await photo('p1_chargement.png');
    lacher();
    await rep;
    await page.unroute(requete, route);
    await page.getByText(/^Affichage de \d+ lignes$/).first().waitFor({ timeout: 15000 });
    await sleep(1800);
    await photo('p1_basic.png');
    // code SQL affiché (éditeur déplié)
    await page.locator('.Icon-expand').first().click();
    await page.locator('.cm-content').first().waitFor({ timeout: 8000 });
    await page.getByText('8 tables').first().waitFor({ timeout: 3000 }).catch(() => {});
    const croix = page.locator('[role=complementary] .Icon-close, aside .Icon-close').filter({ visible: true });
    if (await croix.count()) { await croix.first().click(); await sleep(400); }
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await page.mouse.move(M.cfg.viewport.w - 2, M.cfg.viewport.h - 2);
    await sleep(1200);
    await photo('p1_code.png');
    await curseurFactice(true);
  }

  async function capturerP2() {
    const page = P();
    await ouvrirAdHoc(carteP2(), () => page.getByRole('gridcell').first().waitFor({ timeout: 20000 }));
    await sleep(600);
    // partie gauche de la fenêtre (éditeur + tableau, avant le champ de recherche), au format du cadre de l'animation (690 × 492)
    const w = 930, h = Math.round(w * 492 / 690);
    await photo('p2_entonnoir.png', { x: 0, y: 0, width: w, height: h });
    await curseurFactice(true);
  }

  return {
    async preparer() {
      const page = P();
      fs.mkdirSync(CAPT, { recursive: true });
      const pos = { vw: M.cfg.viewport.w, vh: M.cfg.viewport.h };
      await capturerP1(pos);
      await capturerP2();
      fs.writeFileSync(path.join(CAPT, 'positions.json'), JSON.stringify(pos, null, 1));
      M.log('captures de l\'animation :', JSON.stringify(pos));
      await page.route(M.cfg.base + '/anim-fr/**', r => {
        const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', ''));
        const f = rel.startsWith('captures/') ? path.join(CAPT, rel.slice(9)) : path.join(DIR, rel);
        if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
      });
      const textes = fs.existsSync(path.join(DIR, 'textes_fr.json')) ? fs.readFileSync(path.join(DIR, 'textes_fr.json'), 'utf8') : '{}';
      await page.addInitScript(t => { if (location.pathname.startsWith('/anim-fr/')) window.TEXTES = JSON.parse(t); }, textes);
    },

    // 0 → 48,0 : intro (face cam + incrustations de l'original)
    async intro() {
      await ouvrirAnim();
      await sleep(600);
      M.recaler(0); anchor(0); await shot('anim_vide');
      // aperçu flottant n°1 : question SQL filtrée par la variable « Offre » (liste déroulante)
      await etape(4.633, 'p1'); await shot('p1_premium');
      await etape(5.2, 'p1_vers_widget');
      await etape(6.1, 'p1_liste'); await shot('p1_liste');
      await etape(6.4, 'p1_vers_recherche');
      await etape(6.9, 'p1_basic'); await shot('p1_basic_choisi');
      await etape(7.0, 'p1_vers_maj');
      await etape(7.25, 'p1_clic_maj');
      await etape(7.4, 'p1_chargement'); await shot('p1_chargement');
      await etape(8.6, 'p1_resultat'); await shot('p1_basic');
      await etape(10.7, 'p1_code'); await shot('p1_code');
      await etape(14.033, 'p1_fin');
      // deux types de variables SQL
      await etape(16.033, 'ff'); await shot('ff');
      await etape(16.967, 'bsp'); await shot('bsp');
      await etape(25.633, 'ff_colonne'); await shot('ff_colonne');
      // aperçu flottant n°2 : « Lead funnel » (UNION de trois SELECT)
      await etape(35.433, 'p2'); await shot('p2');
      await at(48.0); anchor(48.0);
    },

    // 68,8 → 76,2 : val={{placeholder}} → val= 'filter value' (substitution animée)
    async interlude() {
      await coupe(68.8); await shot('b_vide');
      await etape(70.733, 'b_val'); await shot('b_val');
      await etape(74.35, 'b_subst'); await sleep(M.DEBUG ? 900 : 0); await shot('b_subst');
      await etape(76.2, 'b_fin');
    },

    // 384,8 → 434,3 : diapo de résumé, puis écran de fin (logo en points)
    async resume() {
      await coupe(384.8); await shot('c_vide');
      await etape(387.467, 'c_titre'); await shot('c_titre');
      await etape(390.5, 'c_colonne');
      await etape(395.333, 'c_val');
      await etape(402.767, 'c_subst');
      await etape(413.9, 'c_crochets'); await shot('c_resume');
      await etape(430.6, 'c_fin'); await shot('c_fin');
      await etape(431.7, 'c_logo'); await sleep(M.DEBUG ? 900 : 0); await shot('c_logo');
      await at(434.3); anchor(434.3);
    },
  };
};
