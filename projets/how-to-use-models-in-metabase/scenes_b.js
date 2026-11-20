/**
 * « How to use models in Metabase » (056), partie B : 101,5 → 230,0 s, rejouée dans Metabase 0.65.6.2 en français.
 * Instants = vidéo d'origine (relevés à 4 i/s, voir NOTES.md). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 *  b_modele    101,5 coupe vers la page « Modèles » ; « + » (Créer un nouveau modèle) au lieu de « New → Model » (absent en
 *              0.65) ; « Utiliser l'éditeur de notebook » ; sélecteur de données (Sample Database → Invoices).
 *  b_editeur   111,05 coupe (saut de l'original) : éditeur d'un NOUVEAU modèle déjà construit, non exécuté ; survols, défilements,
 *              expressions des 4 colonnes personnalisées ; ▶ aperçu ; défilement horizontal ; Sauvegarder → nom → Sauvegarder.
 *  b_question1 172,65 page du modèle ; Nouveau → Question → Nos analyses → le modèle ; Moyenne de Feedback - Account → Rating
 *              par Accounts → Plan (recherche « pl ») ; Visualiser.
 *  b_question2 195 Nouveau → Question → le modèle ; Nombre de lignes par « Compte à forte valeur » et « Mentionne l'odeur » ;
 *              Visualiser → tableau ; résultat à l'écran jusqu'à 229,9 (coupe de la partie C à 230).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const K = require('./commun.js')(M);
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const N = K.N;
  const dlg = K.dlg;
  const api = (m, p, b) => P().evaluate(async ([m, p, b]) => {
    const r = await fetch('/api' + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    const t = await r.text(); try { return JSON.parse(t); } catch (e) { return r.status; }
  }, [m, p, b]);
  const visible = (loc, ms = 2000) => loc.waitFor({ timeout: ms }).then(() => true).catch(() => false);
  const echapSiDialogue = async () => { if (await visible(P().getByRole('dialog').filter({ visible: true }).first(), 300)) await P().keyboard.press('Escape'); };

  /** défilement doux (rAF) d'un conteneur marqué [sel] jusqu'à top (ou left), entre deux ancres t0 → t1 */
  async function defiler(t0, t1, sel, cible, axe = 'top') {
    await at(t0); anchor(t0);
    await P().evaluate(([sel, cible, axe, ms]) => new Promise((ok) => {
      const e = document.querySelector(sel); if (!e) return ok();
      e.style.scrollBehavior = 'auto';
      const prop = axe === 'top' ? 'scrollTop' : 'scrollLeft', d0 = e[prop], st = performance.now();
      const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const f = (n) => { const p = Math.min(1, (n - st) / ms); e[prop] = d0 + (cible - d0) * ease(p); if (p < 1) requestAnimationFrame(f); else ok(); };
      requestAnimationFrame(f);
    }), [sel, cible, axe, M.DEBUG ? 50 : (t1 - t0) * 1000]);
    anchor(t1);
  }
  /** infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » des pastilles de table (0.65, absente de l'original) :
   *  masquée ; à réinstaller après chaque goto */
  const sansInfobulleOnglet = () => P().evaluate(() => {
    const f = () => document.querySelectorAll('[role=tooltip]').forEach(e => { if (/^Ctrl\+clic pour ouvrir/.test(e.textContent.trim())) e.style.visibility = 'hidden'; });
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  });
  /** 156,0-159,5 : défilement horizontal doux (ressort amorti) de l'aperçu jusqu'à « Accounts → Last Name » au bord gauche ;
   *  grille virtualisée : l'en-tête visé n'existe qu'une fois proche, la cible est corrigée dès qu'il apparaît */
  async function defilerApercu(t0, t1) {
    await at(t0); anchor(t0);
    const r = await P().evaluate((ms) => new Promise((ok) => {
      const c = document.querySelector('[data-defil-apercu]'); if (!c) return ok('pas de conteneur');
      c.style.scrollBehavior = 'auto';
      const max = c.scrollWidth - c.clientWidth, w = 2.4;
      let T = max * 0.75, trouve = false, x = c.scrollLeft, v = 0, last = performance.now();
      const st = last;
      const f = (n) => {
        if (!trouve) {
          const h = [...c.querySelectorAll('[role=columnheader]')].find(e => /^Accounts → Last Name/.test(e.textContent.trim()));
          if (h) { T = Math.min(max, c.scrollLeft + h.getBoundingClientRect().left - c.getBoundingClientRect().left - 30); trouve = true; }
        }
        const dt = Math.min(0.05, (n - last) / 1000); last = n;
        v += (w * w * (T - x) - 2 * w * v) * dt; x += v * dt; c.scrollLeft = x;
        if (n - st < ms) requestAnimationFrame(f); else { c.scrollLeft = T; ok(JSON.stringify({ T: Math.round(T), max, trouve })); }
      };
      requestAnimationFrame(f);
    }), (t1 - t0) * 1000);
    log('aperçu défilé', r); anchor(t1);
  }
  /** marque le plus proche ancêtre défilant (vertical ou horizontal) d'un élément */
  async function marquerDefilant(loc, attr, axe) {
    await loc.evaluate((e, [attr, axe]) => {
      let x = e;
      while (x && x !== document.body) {
        const s = getComputedStyle(x);
        const ok = axe === 'y' ? (/(auto|scroll)/.test(s.overflowY) && x.scrollHeight > x.clientHeight + 5)
                               : (/(auto|scroll)/.test(s.overflowX) && x.scrollWidth > x.clientWidth + 5);
        if (ok) { x.setAttribute(attr, '1'); return; }
        x = x.parentElement;
      }
    }, [attr, axe]);
  }
  /** position (scrollTop) qui amène l'élément à y (px du viewport) dans le conteneur marqué */
  const scrollPour = (loc, sel, y) => loc.evaluate((e, [sel, y]) => {
    const c = document.querySelector(sel); return Math.max(0, c.scrollTop + e.getBoundingClientRect().top - y);
  }, [sel, y]);

  // éditeur du NOUVEAU modèle déjà construit (saut de l'original à 111) : requête de preparer_donnees.py (ids.json)
  const ETAT_MODELE = { creationType: 'custom_question', dataset_query: ids.requete_modele, display: 'table', parameterValues: {},
                        type: 'model', visualization_settings: {} };
  const URL_MODELE = '/model/query#' + Buffer.from(JSON.stringify(ETAT_MODELE)).toString('base64');
  const pastille = (nom) => P().getByRole('button', { name: nom + ' close icon', exact: true }).getByText(nom, { exact: true }).first();
  const boutonExec = () => P().getByTestId('run-button').filter({ visible: true }).last();
  const nouveau = () => P().getByRole('button', { name: 'Nouveau', exact: true }).first();
  const visualiser = () => P().getByRole('button', { name: 'Visualiser', exact: true }).filter({ visible: true }).last();
  const metrique = () => P().getByText('Choisissez une fonction ou une métrique', { exact: true }).filter({ visible: true }).first();
  const regrouper = () => P().getByText('Choisissez une colonne pour regrouper par', { exact: true }).filter({ visible: true }).first();
  /** cellule (ligne l, colonne c) de la grille de résultats visible */
  const cellule = (l, c) => P().getByRole('row').filter({ has: P().getByRole('gridcell') }).filter({ visible: true }).nth(l).getByRole('gridcell').nth(c);

  /** Nouveau → Question → (Nos analyses) → le modèle enregistré, aux instants donnés */
  async function nouvelleQuestion(T) {
    const page = P();
    await hoverAt(T.arrivee, nouveau(), { dur: T.durArrivee });
    await clickAt(T.clic, nouveau(), { dur: 0.1 });
    const q = page.getByRole('menuitem', { name: /Question/ }).filter({ visible: true }).first();
    await q.waitFor(); anchor(T.menu);
    await hoverAt(T.question - 0.12, q, { dur: T.durQuestion });
    await at(T.question); anchor(T.question); await K.cliquerLien(q);
    const nos = page.getByRole('menuitem', { name: /Nos analyses/ }).filter({ visible: true }).first();
    const modele = page.getByRole('menuitem', { name: new RegExp('^model icon ' + N.modele.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).filter({ visible: true }).first();
    await nos.or(modele).first().waitFor({ timeout: 15000 }); anchor(T.selecteur); await shot('selecteur_' + T.clic);
    if (!await visible(modele, 300)) {
      await hoverAt(T.nos - 0.15, nos, { dur: T.durNos });
      await clickAt(T.nos, nos, { dur: 0.1 });
      await modele.waitFor({ timeout: 15000 }); anchor(T.nos + 0.1); await shot('nos_analyses_' + T.clic);
    }
    await hoverAt(T.modele - 0.2, modele, { dur: T.durModele });
    await clickAt(T.modele, modele, { dur: 0.1 });
    await metrique().waitFor({ timeout: 20000 }); anchor(T.editeur); await shot('editeur_question_' + T.clic);
  }

  return {
    async b_modele() {
      const page = P();
      // correction de la traduction (apostrophes doublées) : une seule fois si la partie A l'a déjà installée (fusion)
      await K.corrigerTraduction();   // sans effet si la partie A l'a déjà installée
      // mise en place (voir NOTES.md, demande à l'orchestrateur) : fenêtre « Vous pouvez filtrer et résumer n'importe quel
      // modèle… » d'un compte neuf marquée vue (sinon elle couvre la page du modèle à 172,65). Le remappage Account ID → Email
      // est retiré par preparer_donnees.py --reset.
      const moi = await api('GET', '/user/current');
      await api('PUT', `/user/${moi.id}/modal/datasetnewb`);

      // 101,5 : coupe vers la page « Modèles » (l'original : accueil, puis New → Model ; en 0.65 le « + » de cette page)
      const plus = page.getByLabel('Créer un nouveau modèle');
      await K.coupe(101.5, '/browse/models', async () => {
        await plus.waitFor({ timeout: 20000 });
        await page.getByText(N.modeles_exemple[0][0], { exact: true }).first().waitFor({ timeout: 20000 });
        await moveTo(1425, 62, 0.05);
        await sleep(400);
      });
      await shot('modeles');
      // 103,15 : arrivée sur « + » (infobulle « Créer un nouveau modèle »), clic quand l'original clique « Model » (104,75)
      await hoverAt(103.15, plus, { dur: 0.9 });
      await hoverAt(104.3, plus, { dur: 0.4, ox: 0.42, oy: 0.55 });
      await at(104.75); anchor(104.75); await K.cliquerLien(plus);
      const carteNotebook = page.getByRole('heading', { name: /Utiliser l.éditeur de notebook/ }).first();
      const carteNative = page.getByRole('heading', { name: /Utiliser une requête native/ }).first();
      await carteNotebook.waitFor({ timeout: 15000 }); anchor(104.9); await shot('nouveau_modele');
      // 106,4 survol « requête native », 106,9 « éditeur de notebook », clic 108,25
      await hoverAt(106.4, carteNative, { dur: 1.1, oy: -1.2 });
      await hoverAt(106.9, carteNotebook, { dur: 0.4, oy: -1.6 });
      await at(108.25); anchor(108.25); await K.cliquerLien(carteNotebook);
      // 0.65 : petit sélecteur (Sample Database / Nos analyses / Parcourir tout) au lieu de la fenêtre « Pick your starting data »
      const base = page.getByRole('menuitem', { name: /Sample Database/ }).filter({ visible: true }).first();
      await base.waitFor({ timeout: 20000 }); anchor(108.4); await shot('selecteur');
      await hoverAt(108.75, base, { dur: 0.3 });
      await clickAt(108.9, base, { dur: 0.1 });
      const invoices = page.getByRole('menuitem', { name: /Invoices/ }).filter({ visible: true }).first();
      await invoices.waitFor({ timeout: 15000 }); anchor(109.0); await shot('tables');
      await hoverAt(109.75, invoices, { dur: 0.6 });
      await clickAt(109.9, invoices, { dur: 0.1 });
      await page.getByRole('button', { name: 'table icon Invoices' }).first().waitFor({ timeout: 15000 }); anchor(110.3); await shot('invoices');
      // le curseur quitte le carnet avant la coupe (sinon la page suivante s'ouvre « survolée » : croix d'étape visible)
      await hoverAt(110.85, null, { xy: { x: 1150, y: 690 }, dur: 0.45 });
    },

    async b_editeur() {
      const page = P();
      // 111,05 : coupe vers l'éditeur d'un nouveau modèle déjà rempli. 0.65 exécute la requête à l'ouverture (l'original
      // montre l'éditeur non exécuté, bouton ▶) : la 1re requête est retenue, puis annulée dans l'état de l'éditeur (CANCEL_QUERY)
      let tenue = null;
      const garde = (r) => { if (r.request().method() === 'POST' && !tenue) { tenue = r; } else r.fallback(); };
      await page.route('**/api/dataset', garde);
      await K.coupe(111.05, URL_MODELE, async () => {
        await page.getByText('On fait de la science...').first().waitFor({ timeout: 20000 }).catch(() => log('pas de chargement visible'));
        const r = await page.evaluate(() => {
          const el = document.getElementById('root');
          const k = Object.keys(el).find(x => x.startsWith('__reactContainer'));
          const pile = [el[k]]; let store = null, n = 0;
          while (pile.length && n < 50000) { const x = pile.pop(); n++; if (!x) continue;
            const pr = x.memoizedProps; if (pr && pr.store && pr.store.dispatch && pr.store.getState) { store = pr.store; break; }
            if (x.child) pile.push(x.child); if (x.sibling) pile.push(x.sibling); }
          if (!store) return 'store introuvable';
          const q = store.getState().qb;
          if (q.cancelQueryController) q.cancelQueryController.abort();
          store.dispatch({ type: 'metabase/qb/CANCEL_QUERY' });
          return 'annulée, isRunning=' + store.getState().qb.uiControls.isRunning;
        });
        log('requête initiale :', r, tenue ? '(retenue)' : '(non vue)');
        await page.unroute('**/api/dataset', garde);
        await page.getByRole('button', { name: 'Obtenir une réponse' }).filter({ visible: true }).last().waitFor({ timeout: 10000 });
        await page.getByText('Ctrl + enter', { exact: true }).first().waitFor({ timeout: 10000 });
        await sansInfobulleOnglet();
        // partage carnet / aperçu laissé à 548 px (original ≈ 443) : glisser la poignée react-resizable centre ensuite les
        // lignes des jointures (mise en page 0.65 faussée), essai abandonné (NOTES.md)
        await moveTo(1152, 692, 0.2);
        await moveTo(1150, 690, 0.05);
        await sleep(500);
      });
      await shot('editeur_modele');
      const donnees = page.getByText('Données', { exact: true }).first();
      await marquerDefilant(donnees, 'data-defil-notebook', 'y');
      const SEL = '[data-defil-notebook]';
      // 114,4-116,9 : survols Invoices, Moyenne de Payment, Feedback (1re jointure)
      await hoverAt(115.4, page.getByRole('button', { name: 'table icon Invoices' }).first(), { dur: 1.0 });
      await hoverAt(115.9, pastille('Moyenne de Payment'), { dur: 0.45 });
      await hoverAt(116.65, page.getByRole('button', { name: 'table icon Feedback' }).first(), { dur: 0.6 });
      // 117,0-117,4 : défilement (Résumer en haut) ; 117,9 Accounts (2e jointure) ; retour sur Feedback puis Moyenne de Payment
      const titreResumer = page.getByText('Résumer', { exact: true }).filter({ visible: true }).first();
      await defiler(117.0, 117.4, SEL, await scrollPour(titreResumer, SEL, 58));
      await hoverAt(117.95, page.getByRole('button', { name: 'table icon Accounts' }).first(), { dur: 0.5 });
      await hoverAt(118.9, page.getByRole('button', { name: 'table icon Feedback' }).first(), { dur: 0.5 });
      await hoverAt(119.4, pastille('Moyenne de Payment'), { dur: 0.45 });
      await hoverAt(120.7, pastille('Moyenne de Payment'), { dur: 0.8, ox: 0.7 });
      await hoverAt(122.35, page.getByRole('button', { name: 'Changer le type de jointure' }).first(), { dur: 0.9 });
      // 122,4-122,65 : défilement jusqu'à « Colonne personnalisée »
      const titrePerso = page.getByText('Colonne personnalisée', { exact: true }).filter({ visible: true }).last();
      await defiler(122.4, 122.65, SEL, await scrollPour(titrePerso, SEL, 248));
      await shot('colonnes_perso');
      // 123,8 / 126,3 / 128,3 / 130,25 : éditeur d'expression de chaque colonne (l'original referme le précédent ~0,2 s avant)
      const editeur = () => page.locator('.cm-content').filter({ visible: true }).first();
      const ouvrir = async (nom, arrivee, clic, motif) => {
        await hoverAt(arrivee, pastille(nom), { dur: Math.min(0.6, clic - arrivee + 0.45) });
        await clickAt(clic, pastille(nom), { dur: 0.1 });
        if (!await page.waitForFunction((m) => [...document.querySelectorAll('.cm-content')].some(e => e.innerText.includes(m)), motif, { timeout: 2500 }).then(() => true).catch(() => false)) {
          log('éditeur non ouvert : second clic', nom); await pastille(nom).click(); await editeur().waitFor();
        }
        anchor(clic + 0.1); await shot('expr_' + clic);
      };
      await ouvrir(N.valeur_elevee, 123.4, 123.8, N.forte);   // seuil lu dans ids.json (preparer_donnees.py), pas en dur
      await at(125.85); anchor(125.85); await page.keyboard.press('Escape');
      await ouvrir(N.couleur, 126.15, 126.3, 'color');
      await at(128.1); anchor(128.1); await page.keyboard.press('Escape');
      await ouvrir(N.odeur, 128.2, 128.3, 'aroma');
      await at(130.05); anchor(130.05); await page.keyboard.press('Escape');
      await ouvrir(N.jours, 130.1, 130.25, 'day');
      // 132,0 : fenêtre refermée, curseur à droite des colonnes personnalisées (immobile jusqu'à 149,4)
      await at(131.95); anchor(131.95); await page.keyboard.press('Escape');
      const perso = await M.box(titrePerso);
      await hoverAt(132.4, null, { xy: { x: Math.min(perso.x + 830, 1300), y: perso.y + 120 }, dur: 0.6 });
      // 136,4-137,4 : retour en haut du carnet
      await shot('repos');
      await defiler(137.1, 137.5, SEL, 0);
      await shot('retour_haut');
      await hoverAt(141.0, null, { xy: { x: Math.min(perso.x + 845, 1310), y: perso.y + 112 }, dur: 1.5 });
      // 150,3 : ▶ de l'aperçu
      await hoverAt(150.1, boutonExec(), { dur: 0.8 });
      await clickAt(150.3, boutonExec(), { dur: 0.1 });
      await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 });
      await sleep(200); anchor(151.4); await shot('apercu');
      // 152,4-154,4 : survol des colonnes personnalisées de l'aperçu
      await hoverAt(152.4, cellule(1, 3), { dur: 0.9 });
      await hoverAt(153.4, cellule(1, 4), { dur: 0.6 });
      await hoverAt(154.4, cellule(2, 5), { dur: 0.6 });
      await hoverAt(155.6, cellule(7, 5), { dur: 0.9, ox: 0.3 });
      // 156,0-159,5 : défilement horizontal de l'aperçu jusqu'aux colonnes Accounts → …
      await marquerDefilant(page.getByTestId('cell-data').first(), 'data-defil-apercu', 'x');
      await defilerApercu(156.0, 159.5);
      await shot('apercu_droite');
      // 169,25 : « Sauvegarder » → « Enregistrer le modèle »
      const sauver = page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
      await hoverAt(169.15, sauver, { dur: 0.8 });
      await clickAt(169.25, sauver, { dur: 0.1 });
      const nom = dlg().getByRole('textbox', { name: 'Nom' });
      await nom.waitFor({ timeout: 10000 }); anchor(169.4); await shot('enregistrer');
      log('nom proposé :', await nom.inputValue());
      await clickAt(170.0, nom, { dur: 0.5, ox: 0.25 });
      await at(170.15); anchor(170.15); await page.keyboard.press('Control+A');
      await at(170.35); anchor(170.35); await page.keyboard.insertText(N.modele);
      const lieu = dlg().getByRole('button', { name: 'Où souhaitez-vous enregistrer ceci ?' });
      const txtLieu = (await lieu.innerText().catch(() => '')).trim();
      log('emplacement :', txtLieu);
      if (!/Nos analyses/.test(txtLieu)) throw new Error('emplacement inattendu : ' + txtLieu);
      await shot('nom');
      const ok = dlg().getByRole('button', { name: 'Sauvegarder', exact: true });
      await hoverAt(171.45, ok, { dur: 0.9 });
      await clickAt(171.6, ok, { dur: 0.1 });
      await page.waitForURL(/\/model\/\d+/, { timeout: 20000 });
      await page.waitForFunction(() => ![...document.querySelectorAll('[role=dialog]')].some(d => d.offsetParent && /Enregistrer le modèle/.test(d.textContent)), null, { timeout: 15000 }).catch(() => log('fenêtre d\'enregistrement encore visible'));
      anchor(172.15);
      await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 });
      await sleep(200); anchor(172.65); await shot('page_modele');
      const id = page.url().match(/\/model\/(\d+)/)[1];
      log('modèle enregistré', id);
    },

    async b_question1() {
      const page = P();
      await nouvelleQuestion({ arrivee: 172.95, durArrivee: 0.7, clic: 174.0, menu: 174.1, question: 174.95, durQuestion: 0.5,
                               selecteur: 175.2, nos: 176.1, durNos: 0.6, modele: 177.45, durModele: 0.6, editeur: 177.65 });
      // 178,55 métrique ; 179,8 « Moyenne de … » ; 181,0 « Feedback - Account → Rating »
      await hoverAt(178.4, metrique(), { dur: 0.6 });
      await clickAt(178.55, metrique(), { dur: 0.1 });
      const moyenne = dlg().getByText(/^Moyenne de/).first();
      await moyenne.waitFor(); anchor(178.65); await shot('fonctions');
      await hoverAt(179.4, dlg().getByText(/^Somme de/).first(), { dur: 0.6 });
      await hoverAt(179.65, moyenne, { dur: 0.2 });
      await clickAt(179.8, moyenne, { dur: 0.1 });
      const note = dlg().getByText('Feedback - Account → Rating', { exact: true }).first();
      await note.waitFor(); anchor(179.9); await shot('colonnes_moyenne');
      await hoverAt(180.3, dlg().getByText('Moyenne de Payment', { exact: true }).first(), { dur: 0.35 });
      await hoverAt(180.7, note, { dur: 0.3 });
      await clickAt(181.0, note, { dur: 0.1 });
      await page.getByRole('button', { name: /^Moyenne de Feedback - Account → Rating close icon$/ }).first().waitFor();
      await echapSiDialogue(); anchor(181.15); await shot('agregation');
      // 182,55 regroupement ; 183,3 « pl » ; 185,0 « Accounts → Plan »
      const m = await M.box(metrique().or(page.getByRole('button', { name: /^Moyenne de Feedback/ })).first());
      await hoverAt(181.9, null, { xy: { x: 140, y: Math.min(m.y + 330, 760) }, dur: 0.7 });
      await hoverAt(182.4, regrouper(), { dur: 0.5 });
      await clickAt(182.55, regrouper(), { dur: 0.1 });
      const recherche = dlg().getByRole('textbox').or(dlg().getByPlaceholder(/Rechercher|Trouver/)).first();
      await recherche.waitFor({ timeout: 10000 }); anchor(182.65); await shot('liste_regrouper');
      await at(183.3); anchor(183.3);
      await page.keyboard.type('p'); await sleep(M.DEBUG ? 0 : 90); await page.keyboard.type('l');
      const plan = dlg().getByText('Accounts → Plan', { exact: true }).first();
      await plan.waitFor({ timeout: 10000 }); await sleep(150); anchor(183.65); await shot('recherche_pl');
      await hoverAt(184.65, plan, { dur: 0.8 });
      await clickAt(185.0, plan, { dur: 0.1 });
      await page.getByRole('button', { name: /^Accounts → Plan close icon$/ }).first().waitFor();
      await echapSiDialogue(); anchor(185.15); await shot('regroupement');
      const v = await M.box(visualiser());
      await hoverAt(185.6, null, { xy: { x: v.x + 300, y: v.y - 15 }, dur: 0.5 });
      // 193,0 : Visualiser → 3 barres
      await hoverAt(192.75, visualiser(), { dur: 1.1 });
      await clickAt(193.0, visualiser(), { dur: 0.1 });
      await page.waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 3, null, { timeout: 30000 })
        .catch(() => log('graphique non détecté'));
      await sleep(250); anchor(193.65); await shot('barres');
      await hoverAt(194.1, null, { xy: { x: 60, y: 420 }, dur: 0.5 });
    },

    async b_question2() {
      const page = P();
      await nouvelleQuestion({ arrivee: 194.95, durArrivee: 0.2, clic: 195.05, menu: 195.15, question: 195.55, durQuestion: 0.25,
                               selecteur: 195.7, nos: 195.95, durNos: 0.2, modele: 196.3, durModele: 0.15, editeur: 196.45 });
      // 197,6 métrique ; 198,55 « Nombre de lignes » ; 199,55 regroupement ; 201,0 « Compte à forte valeur »
      await hoverAt(197.4, metrique(), { dur: 0.7 });
      await clickAt(197.6, metrique(), { dur: 0.1 });
      const nombre = dlg().getByText('Nombre de lignes', { exact: true }).first();
      await nombre.waitFor(); anchor(197.7); await shot('fonctions2');
      await hoverAt(198.4, nombre, { dur: 0.5 });
      await clickAt(198.55, nombre, { dur: 0.1 });
      await page.getByRole('button', { name: /^Nombre de lignes close icon$|^Nombre close icon$/ }).first().waitFor({ timeout: 10000 })
        .catch(() => log('pastille Nombre non trouvée par son nom'));
      await echapSiDialogue(); anchor(198.65); await shot('nombre');
      await hoverAt(199.4, regrouper(), { dur: 0.6 });
      await clickAt(199.55, regrouper(), { dur: 0.1 });
      const colonne = (nom) => dlg().getByText(nom, { exact: true }).first();
      await colonne(N.valeur_elevee).waitFor(); anchor(199.65); await shot('liste_regrouper2');
      await hoverAt(200.45, colonne(N.couleur), { dur: 0.6 });
      await hoverAt(200.75, colonne(N.valeur_elevee), { dur: 0.25 });
      await clickAt(201.0, colonne(N.valeur_elevee), { dur: 0.1 });
      const p1 = page.getByRole('button', { name: N.valeur_elevee + ' close icon', exact: true }).first();
      await p1.waitFor(); await echapSiDialogue(); anchor(201.15); await shot('regroupement1');
      // 201,8 : « + » du regroupement ; 203,05 « Mentionne l'odeur »
      const plus = page.getByTestId('breakout-step').getByLabel('add icon').first();
      await hoverAt(201.6, plus, { dur: 0.45 });
      await clickAt(201.8, plus, { dur: 0.1 });
      await colonne(N.odeur).waitFor(); anchor(201.9); await shot('liste_regrouper3');
      await hoverAt(202.15, colonne(N.jours), { dur: 0.25 });
      await hoverAt(202.4, colonne(N.odeur), { dur: 0.2 });
      // base d'exemple SQLite : « Mentionne l'odeur » est un entier (0/1), Metabase propose un regroupement en classes ;
      // l'original regroupe par vrai/faux : « Ne pas regrouper en classes » (étape en plus, rapide)
      const strat = dlg().getByRole('option').filter({ hasText: N.odeur }).getByRole('button', { name: 'Stratégie de regroupement en classes' });
      if (await visible(strat, 400)) {
        await hoverAt(202.6, strat, { dur: 0.15 });
        await clickAt(202.75, strat, { dur: 0.1 });
        await shot('strategies');
        const sans = dlg().getByText(/^Ne pas regrouper/).first();
        await sans.waitFor({ timeout: 5000 }); anchor(202.85);
        await clickAt(203.05, sans, { dur: 0.15 });
      } else await clickAt(203.05, colonne(N.odeur), { dur: 0.1 });
      await page.getByRole('button', { name: new RegExp('^' + N.odeur) }).first().waitFor();
      await echapSiDialogue(); anchor(203.15); await shot('regroupement2');
      const d = await M.box(page.getByText('Données', { exact: true }).filter({ visible: true }).first());
      await hoverAt(203.5, null, { xy: { x: 706, y: d.y + 45 }, dur: 0.35 });
      // 211,8 : Visualiser → tableau « Nombre par … »
      await hoverAt(211.65, visualiser(), { dur: 1.0 });
      await clickAt(211.8, visualiser(), { dur: 0.1 });
      await page.getByTestId('cell-data').first().or(page.locator('[data-testid="chart-container"]').first()).first().waitFor({ timeout: 30000 });
      await sleep(300); anchor(212.9); await shot('resultat');
      await hoverAt(213.3, null, { xy: { x: 107, y: 565 }, dur: 0.4 });
      await hoverAt(221.0, null, { xy: { x: 150, y: 590 }, dur: 2.5 });
      await at(229.5); anchor(229.5); await shot('fin');
    },
  };
};
