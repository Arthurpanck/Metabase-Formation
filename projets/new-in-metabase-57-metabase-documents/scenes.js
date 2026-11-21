/**
 * « New in Metabase 57: Metabase documents » (075, 102,6 s) rejoué en français (Metabase 0.65.6.2, édition libre, thème
 * clair). Instants = vidéo d'origine (storyboard.json, relevés à 10 i/s). Un seul écran : le document
 * « Comportement d'achat des clients : rapport du T4 » (collection « Comportement client »), créé par
 * preparer_donnees.py --document au nom du compte de la prise.
 *
 * 0 → 18      : haut du document, puis défilement doux jusqu'à « Ce que nos clients achètent, et quand ».
 * 18 → 24,5   : poignée de « Popularité des catégories » tirée vers le bas ; « Dépense moyenne par saison » glissée à sa
 *               droite (deux graphiques côte à côte) ; séparateur tiré.
 * 24,5 → 31,5 : triple-clic sur un paragraphe, barre de mise en forme (titre 1, lien, code, italique) survolée.
 * 31,5 → 39,95: nouveau paragraphe « Moyen de paiement » passé en titre 1, puis « / ».
 * 39,95 → 53,5: menu « / » (zoom de l'original), « Graphique » → liste des éléments récents, « Nouveau graphique ».
 * 53,5 → 63,3 : à la place de « Ask Metabot » (Metabot : édition Pro + modèle d'IA) : « / » → « Graphique » →
 *               « Nouveau graphique » → « Nouvelle Question » → moyenne du montant d'achat par moyen de paiement.
 * 63,3 → 78   : infobulles des barres, menu « … » du graphique (Modifier…, Remplacer → fenêtre fermée).
 * 78 → 92,6   : icône de commentaire → panneau des commentaires → « @Mathieu … » → envoi → réaction.
 * 92,6 → 102,6: carte de fin (montage.cartes).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep, clickAt, hoverAt, box, moveTo, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const B = M.cfg.base;
  const V = (x, y) => ({ x: x - 154, y: y - 124 });   // px de la vidéo d'origine -> CSS (échelle 1:1)

  async function attendre(loc, ms = 20000) { await loc.first().waitFor({ state: 'visible', timeout: ms }); }
  const cartes = () => P().getByTestId('document-card-embed');
  const carte = (titre) => cartes().filter({ has: P().getByTestId('card-embed-title').getByText(titre, { exact: true }) }).first();
  const para = (debut) => P().locator('.ProseMirror p, .ProseMirror h1').filter({ hasText: debut }).first();
  const titre = (t) => P().locator('.ProseMirror h1').filter({ hasText: t }).first();

  /** conteneur qui défile (le document) */
  const defileur = () => P().evaluateHandle(() => {
    let e = document.querySelector('.ProseMirror');
    while (e && e !== document.body) { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 5) return e; e = e.parentElement; }
    return document.scrollingElement;
  });
  /** défilement doux de t0 à t1 : l'élément loc arrive à y (CSS) ; ancres au début et à la fin */
  async function defiler(t0, t1, loc, y, oy = 0) {
    await at(t0); anchor(t0);
    const b = await loc.boundingBox(); const dy = b.y + b.height * oy - y;
    const h = await defileur();
    const n = M.DEBUG ? 1 : Math.max(2, Math.round((t1 - t0) * 50)), st = Date.now();
    const y0 = await h.evaluate(e => e.scrollTop);
    for (let i = 1; i <= n; i++) {
      const p = i / n, e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      await h.evaluate((el, v) => { el.scrollTop = v; }, y0 + dy * e);
      const w = st + p * (t1 - t0) * 1000 - Date.now(); if (w > 0) await sleep(w);
    }
    await sleep(80); anchor(t1);
  }
  /** glisser à la souris (HTML5 ou poignée) : appui à t, relâché à t + dur */
  async function glisser(t, de, a, dur, pas = null) {
    await at(t); anchor(t);
    await P().mouse.down(); await sleep(120);
    if (pas) for (const q of pas) await moveTo(q.x, q.y, M.DEBUG ? 0.1 : q.dur);
    await moveTo(a.x, a.y, M.DEBUG ? 0.3 : dur);
    await sleep(120); await P().mouse.up(); anchor(t + dur + 0.25);
  }
  async function tripleClic(t, xy, dur = 0.4) {
    await hoverAt(t - 0.2, null, { xy, dur });
    await at(t); anchor(t);
    await P().mouse.click(xy.x, xy.y, { clickCount: 3, delay: 40 });
  }
  async function frappe(t, texte, ms = 70) {
    await at(t); anchor(t);
    for (const ch of texte) { await P().keyboard.type(ch); if (!M.DEBUG) await sleep(ms); }
  }
  async function touche(t, k) { await at(t); anchor(t); await P().keyboard.press(k); }
  /** image de glissement : Chromium sous Xvfb n'affiche pas l'image native du drag HTML5 (la carte qui suit le curseur
   *  dans l'original) ; copie translucide de la carte, déplacée sur dragover, retirée au dépôt */
  const fantome = () => P().evaluate(() => {
    if (window.__fantome) return; window.__fantome = true;
    let g = null, dx = 0, dy = 0;
    document.addEventListener('dragstart', e => {
      // la cible du drag est l'enveloppe .node-cardEmbed, parente de la carte
      const c = (e.target.closest && e.target.closest('[data-testid="document-card-embed"]')) || (e.target.querySelector && e.target.querySelector('[data-testid="document-card-embed"]'));
      if (!c) return;
      const r = c.getBoundingClientRect(); dx = e.clientX - r.x; dy = e.clientY - r.y;
      g = c.cloneNode(true);
      g.style.cssText = `position:fixed;left:0;top:0;width:${r.width}px;height:${r.height}px;opacity:.55;pointer-events:none;z-index:2147483000;transform:translate(${r.x}px,${r.y}px) scale(.6);transform-origin:${dx}px ${dy}px;background:var(--mb-color-bg-white, #fff);border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.18)`;
      document.body.appendChild(g);
    }, true);
    const suivre = e => { if (g && (e.clientX || e.clientY)) g.style.transform = `translate(${e.clientX - dx}px,${e.clientY - dy}px) scale(.6)`; };
    document.addEventListener('dragover', suivre, true); document.addEventListener('drag', suivre, true);
    const fin = () => { if (g) { g.remove(); g = null; } };
    document.addEventListener('drop', fin, true); document.addEventListener('dragend', fin, true);
  });
  /** élément du DOM dont le curseur CSS correspond (poignées sans nom accessible) */
  async function poignee(conteneur, curseur) {
    return conteneur.evaluate((n, c) => {
      for (const e of n.querySelectorAll('*')) if (getComputedStyle(e).cursor === c) { const r = e.getBoundingClientRect(); if (r.width) return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }
      return null;
    }, curseur);
  }

  return {
    // ====================================================================================== 0 → 39,95 : édition
    async edition() {
      const page = P();
      // éléments récents du compte neuf (liste du menu « Graphique », comme celle de l'original) : pages ouvertes avant 0
      for (const [u, n] of [[`/question/${ids.gardees[2]}`], [`/question/${ids.gardees[1]}`], [`/question/${ids.gardees[0]}`], [`/model/${ids.modele}`]]) {
        await page.goto(B + u); await page.waitForLoadState('networkidle').catch(() => {}); await sleep(800);
      }
      await page.goto(`${B}/document/${ids.document}`);
      await attendre(page.getByText('Qui sont nos clients', { exact: true }));
      await fantome();
      await page.waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 10, null, { timeout: 30000 });
      await sleep(1500);
      const c0 = V(1023, 684);
      await moveTo(c0.x, c0.y, 0.01); await sleep(300);
      M.recaler(0); anchor(0); if (M.DEBUG) await shot('haut');

      // 8,25 → 18,0 : défilement doux, « Ce que nos clients achètent, et quand » en haut (y ≈ 303 px de l'original)
      await defiler(8.25, 11.9, titre('Qui sont nos clients'), 70);
      await defiler(12.1, 15.4, carte('Achats par État'), 120);
      await defiler(15.6, 18.0, titre('Ce que nos clients achètent'), V(0, 303).y - 20);
      if (M.DEBUG) await shot('categories');

      // 18,3 : poignée sous « Popularité des catégories » ; 19,0 → 19,8 : tirée vers le bas
      const rzCat = page.locator('.node-resizeNode').filter({ has: carte('Popularité des catégories') }).first();
      const h = await poignee(rzCat, 'row-resize');
      await hoverAt(18.3, null, { xy: h, dur: 0.6 });
      await glisser(19.0, h, { x: h.x, y: h.y + 40 }, 0.6);
      if (M.DEBUG) await shot('agrandi');

      // 20,6 : en-tête de « Dépense moyenne par saison » ; 20,7 → 21,7 : déposée à droite de « Popularité des catégories »
      const sai = carte('Dépense moyenne par saison'), cat = carte('Popularité des catégories');
      const hs = await box(sai.getByTestId('card-embed-title'), 0.5, 0.5);
      await hoverAt(20.45, null, { xy: { x: hs.x + 120, y: hs.y }, dur: 0.5 });
      const bc = await cat.boundingBox();
      // amorce : la session de glisser du navigateur ne démarre qu'après quelques px et ~0,5 s (curseur figé sinon)
      await at(20.45); await P().mouse.down(); await moveTo(hs.x + 126, hs.y + 4, M.DEBUG ? 0.05 : 0.2);
      await moveTo(hs.x + 132, hs.y + 8, M.DEBUG ? 0.05 : 0.3);
      await at(20.7); anchor(20.7);
      await moveTo(bc.x + bc.width - 25, bc.y + bc.height * 0.45, M.DEBUG ? 0.3 : 0.9);
      await sleep(120); await P().mouse.up(); anchor(21.85);
      await sleep(400);
      if (M.DEBUG) await shot('cote_a_cote');

      // 22,35 : séparateur entre les deux graphiques ; 22,8 → 23,4 : tiré de +44 px (948 -> 992 dans l'original)
      const flex = page.locator('.node-resizeNode').filter({ has: cat }).first();
      const sep = await poignee(flex, 'col-resize');
      await hoverAt(22.35, null, { xy: sep, dur: 0.5 });
      await glisser(22.8, sep, { x: sep.x + 44, y: sep.y }, 0.45);
      if (M.DEBUG) await shot('separateur');

      // 23,8 → 24,5 : léger défilement, le paragraphe « Les Vêtements dominent… » en y ≈ 528 px de l'original
      const pv = para('dominent en volume');
      await defiler(23.8, 24.5, pv, V(0, 528).y, 0);
      // 24,65 → 26,1 : le curseur (I) longe la ligne de droite à gauche jusqu'au début ; 26,3 : triple-clic
      const bp = await pv.boundingBox();
      await hoverAt(24.65, null, { xy: { x: bp.x + bp.width * 0.8, y: bp.y + 10 }, dur: 0.35 });
      await hoverAt(26.1, null, { xy: { x: bp.x + 6, y: bp.y + 10 }, dur: 1.3 });
      await tripleClic(26.3, { x: bp.x + 6, y: bp.y + 10 }, 0.15);
      await sleep(300);
      if (M.DEBUG) await shot('selection');

      // 27,25 → 30,65 : barre de mise en forme survolée (code, titre 1, lien, code, italique)
      const bouton = (n) => page.getByRole('button', { name: n, exact: true }).filter({ visible: true }).first();
      const bb = await box(bouton('text_bold icon'));
      await hoverAt(27.25, null, { xy: { x: bb.x - 10, y: bb.y + 40 }, dur: 0.6 });
      await hoverAt(27.5, bouton('format_code icon'), { dur: 0.25 });
      await hoverAt(28.0, bouton('H1'), { dur: 0.4 });
      await hoverAt(29.75, bouton('link icon'), { dur: 0.35 });
      await hoverAt(30.1, bouton('format_code icon'), { dur: 0.3 });
      await hoverAt(30.55, bouton('text_italic icon'), { dur: 0.35 });
      // 30,7 : clic à la fin de « De quoi préparer… » (la sélection disparaît), défilement jusqu'à 31,5
      const pf = para('De quoi préparer');
      let bf = await pf.boundingBox();
      // (la ligne « / » tombe vers y ≈ 300 : le menu, qui s'ouvre vers le bas en 0.65, tient dans la fenêtre zoomée)
      await defiler(30.7, 31.5, pf, 208, 0);
      bf = await pf.boundingBox();
      const fin = await pf.evaluate(p => { const r = document.createRange(); r.selectNodeContents(p); const q = r.getClientRects(); const l = q[q.length - 1]; return { x: l.right, y: l.top + l.height / 2 }; });
      await clickAt(31.75, null, { xy: { x: fin.x + 4, y: fin.y }, dur: 0.25 });
      await P().keyboard.press('End');
      await touche(31.85, 'Enter');
      // 33,2 → 34,5 : « Moyen de paiement »
      await frappe(33.2, 'Moyen de paiement', 70);
      if (M.DEBUG) await shot('nouveau_paragraphe');
      // 36,35 : triple-clic sur la ligne ; 37,72 : « H1 »
      const pm = para('Moyen de paiement');
      const bm = await pm.boundingBox();
      await hoverAt(35.0, null, { xy: { x: bm.x + 160, y: bm.y + bm.height + 22 }, dur: 0.6 });
      await tripleClic(36.0, { x: bm.x + 40, y: bm.y + bm.height / 2 }, 0.6);   // sélection visible ≈ 0,4 s après
      await sleep(250);
      await clickAt(37.2, bouton('H1'), { dur: 0.5 });   // titre appliqué ≈ 0,5 s après le clic (QA : +0,6)
      if (M.DEBUG) await shot('titre1');
      // 38,5 : Entrée (nouvelle ligne) ; 39,95 : « / »  (flèche droite : la sélection du titre se réduit à sa fin)
      // caret à la fin du titre par un clic : après « H1 », la sélection de ProseMirror n'est pas fiable (prises 4-5 : Entrée
      // au DÉBUT du titre, la ligne « / » et le graphique passaient au-dessus) ; une sélection posée dans le DOM est ignorée
      await page.waitForFunction(() => [...document.querySelectorAll('.ProseMirror h1')].some(e => e.textContent.trim() === 'Moyen de paiement'));
      const finTitre = await titre('Moyen de paiement').evaluate(h => { const r = document.createRange(); r.selectNodeContents(h); const q = r.getClientRects(); const l = q[q.length - 1]; return { x: l.right + 3, y: l.top + l.height / 2 }; });
      await clickAt(37.95, null, { xy: finTitre, dur: 0.3 });
      await sleep(350);   // la sélection de l'éditeur suit le clic avec un temps de retard (Entrée trop tôt : titre effacé)
      if (M.DEBUG) await shot('clic_fin_titre');
      await P().keyboard.press('End'); await sleep(80);
      await touche(38.5, 'Enter');
      await sleep(150);
      // la ligne vide doit suivre le titre
      const ok = await page.evaluate(() => { const h = [...document.querySelectorAll('.ProseMirror h1')].find(e => e.textContent.trim() === 'Moyen de paiement'); const n = h.closest('.react-renderer') || h; const s = n.nextElementSibling; return !!s && s.textContent.trim() === ''; });
      if (!ok) throw new Error('la ligne vide ne suit pas le titre « Moyen de paiement »');
      await hoverAt(39.6, null, { xy: V(715, 650), dur: 0.6 });
      await frappe(39.95, '/');
      await attendre(page.getByRole('option', { name: 'Graphique' }));
      if (M.DEBUG) await shot('menu_slash');
      log('Graphique', JSON.stringify(await page.getByRole('option', { name: 'Graphique' }).boundingBox()));   // -> cartes_ref.json (voile)
    },

    // ====================================================================================== 39,95 → 63,3 : graphique
    async graphique() {
      const page = P();
      const option = (n) => page.getByRole('option', { name: n }).filter({ visible: true }).first();
      // 43,4 : survol de « Graphique » (le curseur remonte du bas du menu) ; 45,4 : clic
      const bas = await box(option('Bloc de code'));
      await hoverAt(42.9, null, { xy: { x: bas.x + 60, y: bas.y }, dur: 0.6 });
      await hoverAt(43.4, option('Graphique'), { dur: 0.45, ox: 0.35 });
      await clickAt(45.4, option('Graphique'), { dur: 0.3, ox: 0.35 });
      await attendre(option('Nouveau graphique'));
      if (M.DEBUG) await shot('liste_graphique');
      // 46,0 → 52,0 : survol de la liste (2e, 4e élément, puis « Nouveau graphique ») ; 52,3 : le curseur passe sous la
      // liste, « Parcourir tout » surligné au clavier ; 53,5 : Échap
      const opts = page.getByRole('dialog', { name: 'Boîte de dialogue des commandes' }).getByRole('option');
      await hoverAt(46.0, opts.nth(1), { dur: 0.45, ox: 0.3 });
      await hoverAt(48.0, opts.nth(3), { dur: 0.35, ox: 0.3 });
      await hoverAt(48.4, option('Nouveau graphique'), { dur: 0.3, ox: 0.3 });
      const bpt = await box(option('Parcourir tout'), 0.3, 0.5);
      await hoverAt(52.3, null, { xy: { x: bpt.x + 40, y: bpt.y + 45 }, dur: 0.3 });
      await touche(52.5, 'ArrowDown');
      await touche(53.5, 'Escape');
      await touche(53.6, 'Backspace');   // la ligne redevient vide (0.65 garde le « / » après Échap)
      if (M.DEBUG) await shot('echap');
      // 53,75 : « / » de nouveau ; 54,85 : « Graphique » ; « Nouveau graphique » ; « Nouvelle Question »
      await frappe(53.75, '/');
      await attendre(option('Graphique'));
      await hoverAt(54.4, option('Graphique'), { dur: 0.35, ox: 0.35 });
      await clickAt(54.85, option('Graphique'), { dur: 0.15, ox: 0.35 });
      await attendre(option('Nouveau graphique'));
      await clickAt(55.35, option('Nouveau graphique'), { dur: 0.35, ox: 0.3 });
      await attendre(option('Nouvelle Question'));
      await clickAt(55.85, option('Nouvelle Question'), { dur: 0.3, ox: 0.3 });
      const fen = page.getByRole('dialog', { name: 'Créer une nouvelle question' });
      await attendre(fen);
      await sleep(400);
      if (M.DEBUG) await shot('nouvelle_question');
      // 56,3 → 58,0 : données « Données de comportement d'achat » (recherche)
      await clickAt(56.4, fen.getByPlaceholder(/Rechercher des tables/), { dur: 0.4 });
      await frappe(56.6, 'comportement', 60);
      // 1er résultat : le modèle (collection « Comportement client ») ; viser dans la liste, pas le fil d'Ariane
      const pop = () => page.locator('[data-element-id="mantine-popover"], .mb-mantine-Popover-dropdown').filter({ visible: true }).last();
      const res = pop().getByText("Données de comportement d'achat", { exact: true }).first();
      await attendre(res);
      if (M.DEBUG) await shot('recherche');
      await clickAt(57.95, res, { dur: 0.4 });
      await attendre(fen.getByText('Choisissez une fonction ou une métrique'));
      if (M.DEBUG) await shot('donnees_choisies');
      // 58,7 → 61,4 : Résumer : Moyenne de « Montant d'achat », par « Moyen de paiement »
      await clickAt(58.7, fen.getByText('Choisissez une fonction ou une métrique'), { dur: 0.5 });
      await attendre(pop().getByText(/^Moyenne de/));
      if (M.DEBUG) { await shot('fonctions'); }
      await clickAt(59.25, pop().getByText(/^Moyenne de/).first(), { dur: 0.35 });
      await attendre(pop().getByText("Montant d'achat", { exact: true }));
      await clickAt(59.85, pop().getByText("Montant d'achat", { exact: true }).first(), { dur: 0.35 });
      await attendre(fen.getByText('Choisissez une colonne pour regrouper par'));
      await clickAt(60.65, fen.getByText('Choisissez une colonne pour regrouper par'), { dur: 0.5 });
      await attendre(pop().getByText('Moyen de paiement', { exact: true }));
      if (M.DEBUG) await shot('regroupement');
      await clickAt(61.35, pop().getByText('Moyen de paiement', { exact: true }).first(), { dur: 0.4 });
      await sleep(300);
      if (M.DEBUG) await shot('resume');
      // 62,6 : « Enregistrer et utiliser » -> le graphique remplace la ligne « / » (63,3 dans l'original)
      await hoverAt(62.2, fen.getByRole('button', { name: 'Enregistrer et utiliser' }), { dur: 0.6 });
      await clickAt(62.65, fen.getByRole('button', { name: 'Enregistrer et utiliser' }), { dur: 0.1 });
      const nouveau = cartes().filter({ hasText: 'Moyen de paiement' }).filter({ has: page.getByTestId('chart-container') }).first();
      await attendre(nouveau.getByTestId('chart-container'), 30000);
      // le squelette de chargement est aussi en svg : attendre les libellés de l'axe, puis la peinture
      await page.waitForFunction(() => [...document.querySelectorAll('[data-testid="document-card-embed"] svg text')].some(t => t.textContent.trim() === 'Carte de crédit'), null, { timeout: 30000 });
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      await sleep(80);
      anchor(63.5);
      if (M.DEBUG) await shot('graphique_cree');
    },

    // ====================================================================================== 63,3 → 92,6 : graphique, commentaire
    async commentaire() {
      const page = P();
      const nouveau = cartes().filter({ hasText: 'Moyen de paiement' }).filter({ has: page.getByTestId('chart-container') }).first();
      await hoverAt(64.2, null, { xy: { x: 230, y: 600 }, dur: 0.6 });   // hors des icônes de commentaire (bulle d'URL)
      // 64,4 → 66,0 : défilement, « Moyen de paiement » en y ≈ 300 px de l'original
      await defiler(64.4, 66.0, titre('Moyen de paiement'), V(0, 300).y - 20, 0);
      // 66,9 → 69,8 : infobulles des barres Espèces, Carte de crédit, PayPal
      const barre = async (nom) => nouveau.evaluate((c, n) => {
        const t = [...c.querySelectorAll('svg text')].find(e => e.textContent.trim() === n); const r = t.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y - 40 };
      }, nom);
      const bE = await barre('Espèces'), bC = await barre('Carte de crédit'), bP = await barre('PayPal');
      // ECharts ne met l'infobulle à jour qu'au mousemove suivant l'arrivée : micro-mouvement de 2 px (PIEGES v44)
      const frisson = async (b) => { await moveTo(b.x + 2, b.y - 2, 0.05); await moveTo(b.x, b.y, 0.05); };
      // la prise peut être en retard ici : sans temps réel d'affichage, l'attente est comprimée et l'infobulle n'apparaît
      // qu'à l'action suivante (QA : « Carte de crédit » à 69,4) -> 350 ms réels puis ancre
      await hoverAt(66.9, null, { xy: bE, dur: 0.5 }); await frisson(bE); await sleep(350); anchor(67.05);
      await hoverAt(67.4, null, { xy: bC, dur: 0.3 }); await frisson(bC); await sleep(350); anchor(67.6);
      if (M.DEBUG) await shot('infobulle');
      await hoverAt(69.5, null, { xy: bP, dur: 0.4 }); await frisson(bP); await sleep(250); anchor(69.75);
      // 70,3 : « … » du graphique ; survol des entrées ; 74,7 : « Remplacer » ; 75,85 : fenêtre fermée
      const menu = nouveau.getByRole('button', { name: 'ellipsis icon' });
      await hoverAt(69.9, menu, { dur: 0.3 }); await clickAt(70.3, menu, { dur: 0.1 });
      const item = (n) => page.getByRole('menuitem', { name: n }).filter({ visible: true }).first();
      await attendre(item('Remplacer'));
      if (M.DEBUG) await shot('menu_graphique');
      await hoverAt(70.9, item('Modifier la visualisation'), { dur: 0.35, ox: 0.3 });
      await hoverAt(71.2, item('Modifier la requête'), { dur: 0.2, ox: 0.3 });
      await hoverAt(72.4, item('Modifier la visualisation'), { dur: 0.25, ox: 0.3 });
      await clickAt(74.7, item('Remplacer'), { dur: 0.45, ox: 0.3 });
      const choix = page.getByRole('dialog', { name: 'Choisir une question ou un modèle' });
      await attendre(choix);
      if (M.DEBUG) await shot('remplacer');
      await hoverAt(75.4, null, { xy: await box(choix, 0.6, 0.45), dur: 0.3 });
      await clickAt(75.85, choix.getByRole('button', { name: 'Fermer' }), { dur: 0.4 });
      await choix.waitFor({ state: 'hidden' });
      // 76,0 → 78,0 : vers la droite du graphique, léger défilement vers le haut (57 px)
      const bn = await nouveau.boundingBox();
      await hoverAt(77.0, null, { xy: { x: bn.x + bn.width - 120, y: bn.y + bn.height * 0.35 }, dur: 1.0 });
      await defiler(77.3, 78.0, titre('Moyen de paiement'), (await titre('Moyen de paiement').boundingBox()).y + 57, 0);
      // 79,2 : bord droit du bloc -> icône de commentaire ; 80,3 : clic -> panneau des commentaires
      const bn2 = await nouveau.boundingBox();
      const bh = await titre('Moyen de paiement').boundingBox();
      await hoverAt(79.2, null, { xy: { x: bn2.x + bn2.width - 40, y: bh.y + bh.height / 2 }, dur: 0.6 });
      const ic = page.getByRole('link', { name: 'Commentaires' }).filter({ visible: true });
      await attendre(ic);
      // l'icône la plus proche du haut du graphique
      let best = null, bd = 1e9;
      // l'original commente le titre « Payment method » (icône à droite du titre, au-dessus du graphique)
      const bt = await titre('Moyen de paiement').boundingBox();
      for (let i = 0; i < await ic.count(); i++) { const b = await ic.nth(i).boundingBox(); const e = b && Math.abs(b.y + b.height / 2 - (bt.y + bt.height / 2)); if (b && e < bd) { bd = e; best = ic.nth(i); } }
      await clickAt(80.3, best, { dur: 0.5 });
      const pan = page.getByRole('complementary').filter({ has: page.getByRole('heading', { name: 'Commentaires à ce sujet' }) });
      await attendre(pan);
      if (M.DEBUG) await shot('panneau');
      // 81,1 : champ ; 81,7 → 83,0 : « @Mathieu qu'en penses-tu ? » (mention choisie dans la liste) ; 84,6 : envoi
      const champ = pan.getByRole('textbox').first();
      await clickAt(81.1, champ, { dur: 0.3, ox: 0.2 });
      await frappe(81.7, '@Math', 70);
      await attendre(page.getByText('Mathieu Durand').filter({ visible: true }));
      if (M.DEBUG) { await shot('mention'); await M.dump(); }
      await P().keyboard.press('Enter');
      await frappe(82.3, "qu'en penses-tu ?", 40);
      if (M.DEBUG) await shot('commentaire_saisi');
      await hoverAt(84.4, pan.getByRole('button', { name: 'Envoyer' }), { dur: 0.6 });
      await clickAt(84.6, pan.getByRole('button', { name: 'Envoyer' }), { dur: 0.1 });
      const rep = pan.getByRole('textbox').nth(1);   // 0 : le commentaire, 1 : « Répondre… », 2 : « Ajouter un commentaire… »
      await attendre(rep);
      if (M.DEBUG) await shot('envoye');
      // 85,0 : « Résoudre » ; 85,3 → 89,9 : champ « Répondre… » ; 90,5 : « Ajouter une réaction » ; 92,0 : un émoji
      await hoverAt(85.0, pan.getByRole('button', { name: 'Résoudre' }), { dur: 0.3 });
      await hoverAt(85.3, rep, { dur: 0.3, ox: 0.3 });
      const bm = await box(pan.getByText(/qu'en penses-tu/).first(), 0.5, 0.5);
      await hoverAt(89.4, null, { xy: bm, dur: 0.3 });
      await clickAt(90.0, pan.getByRole('button', { name: 'Ajouter une réaction' }), { dur: 0.4 });   // sélecteur visible ≈ 0,6 s après
      const emo = page.getByLabel('Smiling face with smiling eyes', { exact: true }).filter({ visible: true }).first();
      await attendre(emo);
      if (M.DEBUG) await shot('emojis');
      await clickAt(92.0, emo, { dur: 0.6 });
      await hoverAt(92.4, null, { xy: { x: 1380, y: 560 }, dur: 0.35 });   // dans le panneau : pas d'infobulle de barre
      if (M.DEBUG) await shot('reaction');
      // 92,6 : carte de fin (montage) ; la prise continue jusqu'à la couverture complète
      await at(94.6); anchor(94.6);
    },
  };
};
