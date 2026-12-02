/**
 * « Les modèles Metabase » (création originale, refonte R6), Metabase 0.65.8 en français, plein cadre 1600×900 CSS.
 * Pas de vidéo d'origine : chaque instant vient de la VOIX.
 *   T(n, d)        = début de la réplique n (temps.json, sinon brouillon du storyboard) + d secondes (mis à l'échelle) ;
 *   W(n, re, d)    = instant du premier mot de la réplique n qui correspond à re (mots.json, Whisper de la voix finale) ;
 *                    à défaut T(n, d).
 * Pendant le motion design et les diapositives (montage : plans_originaux / cartes), Metabase prépare l'écran suivant hors champ.
 *
 * Scènes : attente → creer (partie 1) → questions (2) → transformer (3) → metadonnees (4) → sql (5) → fin.
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log, moveTo } = M;
  const P = () => M.page;
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const ids = lire('ids.json');
  const N = lire('noms.json');
  const SB = lire('storyboard.json');
  const TEMPS = lire('temps.json');
  const MOTS = lire('mots.json');
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));
  const ORDRE = SB.phrases.map(p => p.id);
  const suivante = (n) => ORDRE[ORDRE.indexOf(n) + 1];
  const debut = (n) => (TEMPS && TEMPS[n] != null) ? TEMPS[n] : PH[n].t;
  const finP = (n) => (suivante(n) != null ? debut(suivante(n)) : M.cfg.montage.duree);
  const ratio = (n) => {
    if (!TEMPS || suivante(n) == null) return 1;
    return Math.min(1.4, Math.max(0.6, (finP(n) - debut(n)) / (PH[n].fin - PH[n].t + 0.5)));
  };
  const T = (n, d = 0) => +(debut(n) + d * ratio(n)).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function W(n, re, d, apres = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const m = MOTS.find(([w, s]) => s >= a + apres && s <= b && re.test(norm(w)));
      if (m) return +m[1].toFixed(3);
      log(`mot ${re} absent de la réplique ${n} : défaut`);
    }
    return T(n, d);
  }
  const B = M.cfg.base;
  const ETAT = { modele: ids && ids.modele ? '/model/' + ids.modele : null };   // URL du modèle de l'enquête (remplie par creer)
  const REPOS = { x: 1480, y: 840 };
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  async function ancrePeinte(t) { await peint(); anchor(t); }
  const popover = () => P().locator('[data-element-id="mantine-popover"], [role=dialog]').filter({ visible: true }).last();

  /** nettoyage permanent (affichage seulement) */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        // page « Modèles » vide : vidéo YouTube (anglais) intégrée -> masquée (aucun appel YouTube, REFONTE §1.4)
        document.querySelectorAll('iframe[src*="youtube"]').forEach(e => { (e.closest('div') || e).style.display = 'none'; });
        document.querySelectorAll('img[alt^="Miniature de la vidéo"]').forEach(e => { e.style.visibility = 'hidden'; });
        // infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » des pastilles de table
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip, [role=tooltip]').forEach(e => {
          if (/Ctrl\s*\+\s*clic|nouvel onglet/i.test(e.textContent || '')) e.style.display = 'none';
        });
        // traductions 0.65 : apostrophes doublées, caractère parasite après « dans »
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const v = n.nodeValue;
          if (v.includes("''")) n.nodeValue = v.replace(/''/g, "'");
          // pastille de filtre non traduite (0.65.8) : « ID is 11 » -> « ID est 11 »
          if (/^ID is \d+$/.test(v)) n.nodeValue = v.replace(' is ', ' est ');
          if (/dans[\u0000-\u001f\u007f-\u009f￰-￿]/.test(v)) n.nodeValue = v.replace(/dans[\u0000-\u001f\u007f-\u009f￰-￿]+/, 'dans');
        }
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true, characterData: true }); }
    });
  }
  /** navigation hors champ (pendant une diapositive ou un motion design) */
  async function aller(url, attendre) {
    await P().goto(B + url);
    await nettoyer();
    if (attendre) await attendre();
    await sleep(M.DEBUG ? 300 : 800);
  }
  /** saisie lettre par lettre (insertText : pas d'autocomplétion déclenchée par des touches) */
  async function saisir(t, texte, ms = 45) {
    await at(t); anchor(t);
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(ms); }
    anchor(t + texte.length * ms / 1000);
  }
  /** frappe avec de vraies touches (autocomplétion de l'éditeur d'expression) */
  async function taper(t, texte, ms = 55) {
    await at(t); anchor(t);
    for (const ch of texte) { await P().keyboard.type(ch); if (!M.DEBUG) await sleep(ms); }
    anchor(t + texte.length * ms / 1000);
  }
  /** frappe de t0 à t1 ; o.mots : mots insérés d'un bloc (l'autocomplétion ne propose que le mot complet, cf. R1) */
  async function frappe(t0, t1, texte, o = {}) {
    await at(t0); anchor(t0);
    const jetons = o.mots ? texte.match(/[A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]/g) : [...texte];
    const n = jetons.length, st = Date.now(), d = Math.max(0, (t1 - t0) * 1000);
    for (let i = 0; i < n; i++) {
      await P().keyboard.insertText(jetons[i]);
      if (!M.DEBUG) { const w = st + ((i + 1) / n) * d - Date.now(); if (w > 0) await sleep(w); }
    }
    if (t1 > t0 + 0.06) anchor(t1);
  }
  const editeurExpr = () => P().locator('.cm-content').filter({ visible: true }).last();
  const nomChamp = () => P().getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
  const termine = () => P().getByRole('button', { name: /^(Terminé|Mettre à jour)$/ }).filter({ visible: true }).last();
  /** défile le notebook (conteneur défilant qui contient l'étape « Données ») ; cible = sélecteur de texte amené à y px
   *  du haut du conteneur, sinon tout en bas. Une marge basse (affichage seulement) permet de remonter la dernière étape :
   *  sinon l'éditeur d'expression s'ouvre sous le bord de la zone. */
  async function defilerNotebook(t, dur = 0.6, cible = null, y = 300) {
    await at(t); anchor(t);
    await P().evaluate(async ([dur, cible, y]) => {
      let e = [...document.querySelectorAll('*')].find(x => x.children.length === 0 && x.textContent.trim() === 'Données');
      while (e && !(e.scrollHeight > e.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
      if (!e) return;
      e.style.paddingBottom = '460px';
      let versY = e.scrollHeight - e.clientHeight;
      if (cible) {
        const els = [...e.querySelectorAll('button, div, span')].filter(x => x.textContent.trim() === cible && x.offsetParent);
        const c = els[els.length - 1];
        if (c) versY = e.scrollTop + c.getBoundingClientRect().top - e.getBoundingClientRect().top - y;
      }
      const a = e.scrollTop, b = Math.max(0, versY), st = performance.now();
      window.__defil = [a, b, e.scrollHeight, e.clientHeight];
      await new Promise(r => { const f = (now) => { const p = Math.min(1, (now - st) / (dur * 1000)); const q = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; e.scrollTop = a + (b - a) * q; p < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
    }, [M.DEBUG ? 0.05 : dur, cible, y]);
    log('défilement', JSON.stringify(await P().evaluate(() => window.__defil)));
    anchor(t + dur);
  }
  /** amène un élément (en-tête de colonne…) au centre de son conteneur défilant, en douceur */
  async function defilerVers(t, loc) {
    await at(t); anchor(t);
    await loc.evaluate((e, d) => e.scrollIntoView({ behavior: d ? 'instant' : 'smooth', inline: 'center', block: 'nearest' }), M.DEBUG);
    await sleep(M.DEBUG ? 200 : 700); anchor(t + 0.7);
  }
  /** glisser rapide (poignée du notebook) : arrivée 0,3 s, glissé 0,4 s */
  async function glisser(t, de, a) {
    await at(t); anchor(t);
    await moveTo(de.x, de.y, M.DEBUG ? 0.05 : 0.3);
    await P().mouse.down(); await sleep(80);
    await moveTo(a.x, a.y, M.DEBUG ? 0.1 : 0.4);
    await sleep(60); await P().mouse.up();
    anchor(t + 0.9);
  }
  /** cadre réel (px CSS) d'un élément pendant la prise -> zones.json (montage.py y centre les zooms) */
  const ZONES = {};
  async function zone(nom, loc) {
    const b = await loc.boundingBox().catch(() => null);
    if (!b) { log('zone ' + nom + ' introuvable'); return; }
    ZONES[nom] = { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
    if (!M.DEBUG) fs.writeFileSync(path.join(__dirname, 'zones.json'), JSON.stringify(ZONES, null, 1));
  }
  const cadreEditeur = () => editeurExpr().locator('xpath=ancestor::*[@data-element-id="mantine-popover" or @role="dialog"][1]');
  const bouton = (nom) => P().getByRole('button', { name: nom }).filter({ visible: true });

  return {
    async attente() {
      await nettoyer();
      await P().getByText(/Camille/).first().waitFor({ timeout: 30000 }).catch(() => {});
      await moveTo(REPOS.x, REPOS.y, 0.05);
      M.recaler(0); anchor(0); await shot('accueil');
    },

    // ---------------- partie 1 : créer un modèle (répliques 18-30) ----------------
    async creer() {
      const page = P();
      // hors champ (diapositive de la partie 1) : accueil, barre latérale ouverte
      await at(T(17)); anchor(T(17));
      await aller('/', async () => { await page.getByRole('link', { name: /Modèles/ }).first().waitFor({ timeout: 20000 }); });
      await moveTo(700, 500, 0.05);
      await ancrePeinte(T(17, 1)); await shot('accueil_p1');
      // 18 : barre latérale « Modèles », puis le « + »
      await clickAt(W(18, /barre/, 1.6), page.getByRole('link', { name: /Modèles/ }).first(), { dur: 0.8 });
      const plus = page.getByLabel('Créer un nouveau modèle').or(page.getByRole('button', { name: /nouveau modèle/i })).first();
      await plus.waitFor({ timeout: 20000 }); await ancrePeinte(W(18, /barre/, 1.6) + 0.4);
      await shot('page_modeles');
      await clickAt(W(18, /plus/, 4.2), plus, { dur: 0.7 });
      const notebook = page.getByText(/^Utiliser l.éditeur de notebook$/).first();
      await notebook.waitFor({ timeout: 20000 }); await ancrePeinte(W(18, /plus/, 4.2) + 0.4);
      // 19 : notebook ou SQL
      await hoverAt(W(19, /notebook/, 2.5), notebook, { dur: 0.6 });
      await hoverAt(W(19, /sql/, 4.0), page.getByText('Utiliser une requête native').first(), { dur: 0.6 });
      await clickAt(W(19, /sql/, 4.0) + 1.0, notebook, { dur: 0.6 });
      // 20 : Sample Database > Invoices
      const db = page.getByText('Sample Database', { exact: true }).filter({ visible: true }).first();
      await db.waitFor({ timeout: 20000 }); await ancrePeinte(W(19, /sql/, 4.0) + 1.4); await shot('selecteur');
      await clickAt(W(20, /factures/, 1.0), db, { dur: 0.6 });
      await clickAt(W(20, /invoices/, 2.2), page.getByText('Invoices', { exact: true }).filter({ visible: true }).first(), { dur: 0.6 });
      await page.getByRole('button', { name: /Choisissez une fonction ou une métrique/ }).or(page.getByText('Choisissez une fonction ou une métrique')).first().waitFor({ timeout: 20000 });
      await ancrePeinte(W(20, /invoices/, 2.2) + 0.4); await shot('invoices');
      // 21 : Résumer : Moyenne de Payment par Account ID
      await clickAt(W(21, /resume/, 0.3), page.getByText('Choisissez une fonction ou une métrique').first(), { dur: 0.6 });
      await clickAt(W(21, /moyenne/, 1.4), popover().getByText(/^Moyenne de/).first(), { dur: 0.5 });
      await clickAt(W(21, /payment|paiement/, 2.2), popover().getByText('Payment', { exact: true }).first(), { dur: 0.5 });
      await shot('moyenne');
      await clickAt(W(21, /account/, 3.2), page.getByText('Choisissez une colonne pour regrouper par').first(), { dur: 0.6 });
      await clickAt(W(21, /account/, 3.2) + 0.7, popover().getByText('Account ID', { exact: true }).first(), { dur: 0.5 });
      await shot('resume');
      // fin de 21 : la zone du notebook est agrandie (poignée tirée vers le bas) pour garder les jointures à l'écran
      await M.dragAt(W(21, /account/, 3.2) + 1.6, { x: 800, y: 549 }, { x: 800, y: 846 }, 0.6);
      // 22 : Joindre des données (après le résumé : « Résultats précédents ») -> Sample Database -> Feedback
      await clickAt(W(22, /join/, 0.3), bouton('Joindre des données').last(), { dur: 0.6 });
      await clickAt(W(22, /join/, 0.3) + 0.8, popover().getByText('Sample Database', { exact: true }).first(), { dur: 0.45 });
      await clickAt(W(22, /feedback/, 2.6), popover().getByText('Feedback', { exact: true }).first(), { dur: 0.5 });
      await shot('feedback');
      // « sur l'identifiant du compte » : Account ID (résultats précédents) = Account ID (Feedback)
      await clickAt(W(22, /identifiant/, 4.2), popover().getByText('Account ID', { exact: true }).first(), { dur: 0.5 });
      await clickAt(W(22, /compte/, 4.9, 0.5), popover().getByText('Account ID', { exact: true }).first(), { dur: 0.5 });
      await shot('condition'); await zone('jointure', page.getByRole('button', { name: /Colonne de droite/ }).last());
      // 23 : jointure interne
      await clickAt(W(23, /interne/, 0.6), page.getByLabel('Changer le type de jointure').last(), { dur: 0.6 });
      await shot('types'); await zone('typejointure', popover());
      await clickAt(W(23, /interne/, 0.6) + 0.6, popover().getByText('Jointure interne', { exact: true }).first(), { dur: 0.4 });
      await hoverAt(W(23, /repondu/, 3.0), null, { xy: { x: 760, y: 780 }, dur: 0.8 });
      // 24 : Joindre des données -> Accounts, sur Account ID = ID
      await clickAt(W(24, /join/, 0.6), bouton('Joindre des données').last(), { dur: 0.6 });
      await clickAt(W(24, /join/, 0.6) + 0.7, popover().getByText('Sample Database', { exact: true }).first(), { dur: 0.4 });
      await clickAt(W(24, /accounts/, 2.0), popover().getByText('Accounts', { exact: true }).first(), { dur: 0.5 });
      // la condition Account ID = ID est remplie toute seule (clé étrangère d'Invoices vers Accounts) : survolée
      await hoverAt(W(24, /accounts/, 2.0) + 1.3, page.getByRole('button', { name: /Colonne de droite/ }).last(), { dur: 0.6 });
      await shot('accounts');
      // 25 : colonne personnalisée (le notebook défile jusqu'aux boutons d'étape)
      await defilerNotebook(W(25, /logique/, 0.5), 0.7, 'Colonne personnalisée', 330);
      await clickAt(W(25, /personnalis/, 2.0), bouton('Colonne personnalisée').last(), { dur: 0.6 });
      await editeurExpr().waitFor({ timeout: 10000 }); await editeurExpr().click();
      await ancrePeinte(W(25, /personnalis/, 2.0) + 0.3); await shot('editeur_vide');
      // 26 : case([Moyenne de Payment] > 1000, "Forte valeur", "Standard")
      const t26 = T(26, 0.2), k26 = Math.min(1, (T(27, 0.4) - 0.5 - t26) / 8.25);   // gestes ramenés dans le créneau de la voix
      const u26 = (d) => +(t26 + d * k26).toFixed(3);
      await frappe(t26, u26(3.4), 'case([Moyenne de Payment] > 1000, ', { mots: true });
      await frappe(u26(3.6), u26(5.4), '"Forte valeur", "Standard")', { mots: true });
      await clickAt(u26(6.0), nomChamp(), { dur: 0.5 });
      await frappe(u26(6.1), u26(7.2), N.forte_valeur);
      await shot('expr_forte'); await zone('expr1', cadreEditeur());
      await clickAt(u26(7.8), termine(), { dur: 0.45 });
      // 27 : case([Feedback - Account → Rating] >= 4, "Oui", "Non")
      const plusCol = page.getByRole('button', { name: new RegExp(N.forte_valeur) }).locator('xpath=following::*[contains(@class,"Icon-add")][1]');
      await clickAt(T(27, 0.4), plusCol, { dur: 0.5 });
      await editeurExpr().waitFor({ timeout: 10000 }); await editeurExpr().click();
      const t27 = T(27, 1.0), k27 = Math.min(1, (T(28) - 0.6 - t27) / 6.45);
      const u27 = (d) => +(t27 + d * k27).toFixed(3);
      await frappe(t27, u27(3.6), 'case([Feedback - Account → Rating] >= 4, "Oui", "Non")', { mots: true });
      await clickAt(u27(4.1), nomChamp(), { dur: 0.5 });
      await frappe(u27(4.2), u27(5.0), N.satisfait);
      await shot('expr_satisfait'); await zone('expr2', cadreEditeur());
      await clickAt(u27(6.0), termine(), { dur: 0.45 });
      await shot('colonnes');
      // 28 : la zone d'aperçu reprend sa place, puis « Obtenir une réponse »
      await glisser(T(28) - 0.5, { x: 800, y: 847 }, { x: 800, y: 470 });
      await clickAt(W(28, /lance/, 1.0) + 0.2, page.getByRole('button', { name: 'Obtenir une réponse' }).last(), { dur: 0.5 });
      await page.getByTestId('cell-data').filter({ hasText: /Forte valeur|Standard/ }).first().waitFor({ timeout: 30000 });
      await ancrePeinte(W(28, /lance/, 1.0) + 0.6); await shot('apercu');
      await hoverAt(Math.max(W(28, /trois/, 3.0), W(28, /lance/, 1.0) + 1.5), page.getByTestId('header-cell').filter({ hasText: 'Moyenne de Payment' }).first(), { dur: 0.7 });
      await hoverAt(W(28, /colonnes/, 5.0), page.getByTestId('header-cell').filter({ hasText: N.forte_valeur }).first(), { dur: 0.6 });
      await hoverAt(W(28, /colonnes/, 5.0) + 0.8, page.getByTestId('header-cell').filter({ hasText: N.satisfait }).first(), { dur: 0.5 });
      // 29 : Sauvegarder -> nom, description, collection « Nos analyses »
      await clickAt(W(29, /enregistre/, 0.4), bouton('Sauvegarder').first(), { dur: 0.7 });
      const fen = () => page.getByRole('dialog').filter({ visible: true }).last();
      const nom = fen().getByLabel('Nom').or(fen().locator('input[name=name]')).first();
      await nom.waitFor({ timeout: 10000 }); await ancrePeinte(W(29, /enregistre/, 0.4) + 0.3); await shot('fenetre');
      await clickAt(W(29, /resultat/, 1.6) - 0.3, nom, { dur: 0.4 });
      await P().keyboard.press('Control+a');
      await frappe(W(29, /resultat/, 1.6), W(29, /resultat/, 1.6) + 1.0, N.modele);
      const desc = fen().getByLabel('Description').or(fen().locator('textarea')).first();
      await clickAt(W(29, /description/, 3.4) - 0.2, desc, { dur: 0.4 });
      await frappe(W(29, /description/, 3.4), W(29, /description/, 3.4) + 1.6, N.modele_description);
      await shot('fenetre_remplie');
      await clickAt(W(29, /description/, 3.4) + 2.2, fen().getByRole('button', { name: 'Sauvegarder' }), { dur: 0.5 });
      await page.getByText(N.modele, { exact: true }).first().waitFor({ timeout: 30000 });
      await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 });
      await ancrePeinte(W(29, /description/, 3.4) + 2.7);
      // 30 : la page du modèle
      await hoverAt(Math.max(T(30, 0.6), W(29, /description/, 3.4) + 3.3), null, { xy: { x: 900, y: 600 }, dur: 1.0 });
      await shot('modele');
      ETAT.modele = new URL(page.url()).pathname;
    },

    // ---------------- partie 2 : des questions à partir du modèle (32-37) ----------------
    async questions() {
      const page = P();
      await at(T(31)); anchor(T(31));
      await aller(ETAT.modele, async () => { await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 }); });
      await moveTo(1200, 300, 0.05); await ancrePeinte(T(31, 1)); await shot('p2_depart');
      // 32 : + Nouveau > Question > Nos analyses > Résultats de l'enquête
      await clickAt(W(32, /cree/, 0.4), bouton(/Nouveau/).first(), { dur: 0.7 });
      await clickAt(W(32, /question/, 1.2), page.getByRole('menuitem', { name: /^Question/ }).or(page.getByText('Question', { exact: true })).first(), { dur: 0.5 });
      await page.getByText('Nos analyses', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await ancrePeinte(W(32, /question/, 1.2) + 0.3); await shot('selecteur_p2');
      await clickAt(W(32, /analyses/, 2.6), page.getByText('Nos analyses', { exact: true }).filter({ visible: true }).last(), { dur: 0.5 });
      await shot('nos_analyses');
      await clickAt(W(32, /modele/, 3.8), page.getByText(N.modele, { exact: true }).filter({ visible: true }).last(), { dur: 0.6 });
      await page.getByText('Choisissez une fonction ou une métrique').first().waitFor({ timeout: 20000 });
      await ancrePeinte(W(32, /modele/, 3.8) + 0.4); await shot('notebook_modele');
      // 33 : le notebook ne contient que le modèle
      await hoverAt(W(33, /notebook/, 0.8), page.getByRole('button', { name: new RegExp(N.modele) }).first(), { dur: 0.7 });
      await hoverAt(W(33, /modele/, 3.4), page.getByText('Choisissez une fonction ou une métrique').first(), { dur: 0.7 });
      // 34 : Moyenne de … Rating, par Plan, Visualiser
      await clickAt(W(34, /resume/, 0.3), page.getByText('Choisissez une fonction ou une métrique').first(), { dur: 0.5 });
      await clickAt(W(34, /moyenne/, 1.0), popover().getByText(/^Moyenne de/).first(), { dur: 0.5 });
      await shot('colonnes_modele');
      await clickAt(W(34, /rating|note/, 1.8), popover().getByText(/Rating$/).first(), { dur: 0.5 });
      await clickAt(W(34, /plan|offre/, 2.6), page.getByText('Choisissez une colonne pour regrouper par').first(), { dur: 0.5 });
      await clickAt(W(34, /plan|offre/, 2.6) + 0.6, popover().getByText(/Plan$/).first(), { dur: 0.45 });
      await clickAt(W(34, /visualise/, 4.2), bouton('Visualiser').first(), { dur: 0.6 });
      await page.locator('[data-testid=query-visualization-root] svg, .echarts-for-react').first().waitFor({ timeout: 30000 });
      await ancrePeinte(W(34, /visualise/, 4.2) + 0.5); await shot('q1');
      await hoverAt(W(34, /chaque/, 5.6), null, { xy: { x: 1000, y: 868 }, dur: 0.8 });
      // 35 : même question, regroupée par « Compte à forte valeur »
      await clickAt(W(35, /deuxieme/, 0.3), bouton('Éditeur').first(), { dur: 0.6 });
      const regroupement = () => page.getByRole('button', { name: /Plan/ }).filter({ hasText: /Plan/ }).last();
      await regroupement().waitFor({ timeout: 15000 });
      await clickAt(W(35, /regroupe/, 3.2) - 0.1, regroupement(), { dur: 0.6 });
      await clickAt(Math.max(W(35, /forte/, 4.0), W(35, /regroupe/, 3.2) + 0.6), popover().getByText(N.forte_valeur, { exact: true }).first(), { dur: 0.5 });
      await shot('q2_notebook');
      await clickAt(W(35, /regle/, 5.0), bouton('Visualiser').first(), { dur: 0.6 });
      await page.getByText(N.forte, { exact: true }).first().waitFor({ timeout: 30000 }).catch(() => {});
      await ancrePeinte(W(35, /regle/, 5.0) + 0.5); await shot('q2');
      await hoverAt(W(35, /reutilise/, 7.5), null, { xy: { x: 1000, y: 868 }, dur: 0.8 });
      // 36 : nombre de réponses par « Client satisfait »
      await clickAt(W(36, /troisieme/, 0.3), bouton('Éditeur').first(), { dur: 0.6 });
      const metrique = () => page.getByRole('button', { name: /Moyenne de/ }).last();
      await metrique().waitFor({ timeout: 15000 });
      const t36 = Math.max(W(36, /nombre/, 1.6) - 0.3, W(36, /troisieme/, 0.3) + 1.0);
      await clickAt(t36, metrique(), { dur: 0.5 });
      await clickAt(t36 + 0.45, popover().getByRole('button', { name: 'Retour' }).first(), { dur: 0.3 });
      await clickAt(Math.max(W(36, /lignes/, 2.2), t36 + 0.9), popover().getByText('Nombre de lignes', { exact: true }).first(), { dur: 0.45 });
      const regroupement2 = () => page.getByRole('button', { name: new RegExp(N.forte_valeur) }).last();
      const c36 = Math.max(W(36, /client/, 3.0), t36 + 1.5);
      await clickAt(c36, regroupement2(), { dur: 0.5 });
      await clickAt(Math.max(W(36, /satisfait/, 3.6), c36 + 0.55), popover().getByText(N.satisfait, { exact: true }).first(), { dur: 0.45 });
      await shot('q3_notebook');
      await clickAt(Math.max(W(36, /compter/, 4.6), c36 + 1.3), bouton('Visualiser').first(), { dur: 0.5 });
      await page.locator('[data-testid=query-visualization-root] svg, .echarts-for-react').first().waitFor({ timeout: 30000 });
      await ancrePeinte(Math.max(W(36, /compter/, 4.6), c36 + 1.3) + 0.5); await shot('q3');
      // 37 : curseur au repos
      await hoverAt(T(37, 0.5), null, { xy: { x: 1300, y: 868 }, dur: 1.0 });
    },

    // ---------------- partie 3 : transformer une question en modèle (39-45) ----------------
    async transformer() {
      const page = P();
      await at(T(38)); anchor(T(38));
      await aller('/question/' + ids.ventes, async () => { await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 }); });
      await moveTo(1200, 500, 0.05); await ancrePeinte(T(38, 1)); await shot('ventes');
      // 39-40 : la question « Ventes détaillées »
      await hoverAt(W(40, /vente/, 0.8), page.getByText(N.ventes, { exact: true }).first(), { dur: 0.8 });
      await hoverAt(W(40, /produit/, 3.0), page.getByTestId('cell-data').filter({ hasText: /Shoes|Bench|Shirt/ }).nth(1), { dur: 0.6 });
      await hoverAt(W(40, /client/, 4.2), page.getByTestId('cell-data').filter({ hasText: /Hudson Borer/ }).nth(2), { dur: 0.5 });
      await hoverAt(W(40, /remise/, 5.6), page.getByTestId('header-cell').filter({ hasText: N.avec_remise }).first(), { dur: 0.6 });
      await hoverAt(W(40, /age/, 6.8), page.getByTestId('header-cell').filter({ hasText: N.age }).first(), { dur: 0.5 });
      // 41 : le notebook : deux jointures, deux colonnes personnalisées
      await clickAt(W(41, /jointures/, 0.4), bouton('Éditeur').first(), { dur: 0.6 });
      await page.getByText('Joindre des données').first().waitFor({ timeout: 15000 });
      await ancrePeinte(W(41, /jointures/, 0.4) + 0.4); await shot('ventes_notebook');
      await hoverAt(W(41, /jointures/, 0.4) + 0.9, page.getByRole('button', { name: /Products/ }).first(), { dur: 0.5 });
      await hoverAt(W(41, /personnalisees/, 2.2), page.getByRole('button', { name: new RegExp(N.avec_remise) }).first(), { dur: 0.7 });
      await clickAt(W(41, /analyses/, 5.0), bouton('Visualisation').first(), { dur: 0.7 });
      await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 }); await ancrePeinte(W(41, /analyses/, 5.0) + 0.4);
      // 42 : menu « … » > Transformer en modèle
      const t42 = W(42, /modele/, 2.4) - 0.1;
      await clickAt(t42, page.getByLabel('Déplacer, mettre à la corbeille, et plus…').first(), { dur: 0.7 });
      await zone('menu', page.getByRole('menu').filter({ visible: true }).last());
      await hoverAt(Math.max(W(42, /menu/, 3.0) + 0.4, t42 + 0.5), page.getByRole('menuitem', { name: 'Transformer en modèle' }), { dur: 0.4 });
      await clickAt(Math.max(W(42, /transformer/, 4.6, 1.0) + 0.5, t42 + 1.8), page.getByRole('menuitem', { name: 'Transformer en modèle' }), { dur: 0.15 });
      const fen = () => page.getByRole('dialog').filter({ visible: true }).last();
      await fen().getByRole('button', { name: 'Transformer ceci en modèle' }).waitFor({ timeout: 10000 });
      await ancrePeinte(Math.max(W(42, /transformer/, 4.6, 1.0) + 0.5, t42 + 1.8) + 0.3); await shot('fenetre_transformer'); await zone('dialogue', fen());
      // 43 : les trois avantages
      const puces = fen().locator('li');
      await hoverAt(W(43, /metadonnees/, 2.6), puces.nth(0), { dur: 0.6, ox: 0.3 });
      await hoverAt(W(43, /recherche/, 5.2), puces.nth(1), { dur: 0.6, ox: 0.3 });
      await hoverAt(W(43, /creation/, 7.8), puces.nth(1), { dur: 0.6, ox: 0.3, oy: 0.85 });
      // 44 : je confirme
      await clickAt(W(44, /confirme/, 0.3), fen().getByRole('button', { name: 'Transformer ceci en modèle' }), { dur: 0.6 });
      await page.getByText(/maintenant un modèle/).first().waitFor({ timeout: 15000 }).catch(() => log('pas de message « modèle »'));
      await ancrePeinte(W(44, /confirme/, 0.3) + 0.4); await shot('converti');
      await hoverAt(W(44, /modele/, 2.0), page.getByText(N.ventes, { exact: true }).first(), { dur: 0.7 });
      // 45 : la page Modèles (barre latérale)
      const t45 = W(45, /voici/, 2.6) - 0.2;
      await clickAt(t45, page.getByRole('button', { name: 'Afficher/masquer la barre latérale' }), { dur: 0.6 });
      await clickAt(t45 + 0.9, page.getByRole('link', { name: /Modèles/ }).first(), { dur: 0.5 });
      await page.getByText(N.ventes, { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 15000 });
      await ancrePeinte(t45 + 1.3); await shot('page_modeles_2');
      await hoverAt(t45 + 1.9, page.getByText(N.ventes, { exact: true }).filter({ visible: true }).last(), { dur: 0.7 });
    },

    // ---------------- partie 4 : les métadonnées (50-59) ----------------
    async metadonnees() {
      const page = P();
      await at(T(46)); anchor(T(46));
      await aller(ETAT.modele, async () => { await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 }); });
      await moveTo(1200, 300, 0.05); await ancrePeinte(T(46, 1)); await shot('p4_depart');
      // 50 : menu « … » > Modifier les métadonnées
      await clickAt(W(50, /menu/, 2.0), page.getByLabel(/Déplacer, mettre à la corbeille/).first(), { dur: 0.7 });
      await clickAt(W(50, /metadonnees/, 3.6), page.getByRole('menuitem', { name: /Modifier les métadonnées/ }), { dur: 0.5 });
      const entete = (txt) => page.getByTestId('header-cell').filter({ hasText: txt }).first();
      await entete('Moyenne de Payment').waitFor({ timeout: 20000 });
      await ancrePeinte(W(50, /metadonnees/, 3.6) + 0.4); await shot('editeur_meta');
      // 55 : il s'ouvre sur « Account ID » : Clé étrangère -> Accounts → ID
      await hoverAt(W(55, /account/, 1.2), entete('Account ID'), { dur: 0.6 });
      await hoverAt(W(55, /cle/, 2.6), page.getByLabel('Type de colonne').or(page.getByText('Clé étrangère', { exact: true })).first(), { dur: 0.6 });
      const cible = page.locator('input').filter({ visible: true }).and(page.locator('[value*="ID"]')).last();
      await hoverAt(W(55, /comptes/, 4.6), cible, { dur: 0.5, ox: 0.3 });
      // 51 : Moyenne de Payment -> Paiement moyen
      await clickAt(W(51, /moyenne/, 1.0), entete('Moyenne de Payment'), { dur: 0.6 });
      const nomAff = () => page.getByLabel("Nom d’affichage").or(page.getByLabel("Nom d'affichage")).first();
      await nomAff().waitFor({ timeout: 10000 });
      await clickAt(W(51, /renomme/, 3.6) - 0.4, nomAff(), { dur: 0.5 });
      await P().keyboard.press('Control+a');
      await frappe(W(51, /renomme/, 3.6), W(51, /renomme/, 3.6) + 0.9, N.paiement);
      await shot('meta_nom');
      // 52 : description
      const desc = () => page.getByLabel('Description').first();
      await clickAt(W(52, /description/, 1.0), desc(), { dur: 0.5 });
      await frappe(W(52, /description/, 1.0) + 0.2, W(52, /description/, 1.0) + 2.2, N.desc_paiement);
      // 53 : Type de colonne -> Devise
      const typeCol = () => page.getByLabel('Type de colonne').or(page.getByText('Aucun type sémantique')).first();
      await clickAt(W(53, /type/, 0.8), typeCol(), { dur: 0.5 });
      await shot('meta_types');
      await frappe(W(53, /montant/, 2.0), W(53, /montant/, 2.0) + 0.5, 'Dev');
      await clickAt(W(53, /devise/, 3.2), popover().getByText('Devise', { exact: true }).or(page.getByRole('option', { name: 'Devise' })).first(), { dur: 0.5 });
      await shot('meta_devise');
      // 54 : « Feedback - Account → Rating » -> « Note » + description
      await defilerVers(W(54, /rating/, 0.3), entete('Feedback - Account → Rating'));
      await clickAt(W(54, /rating/, 0.3) + 0.8, entete('Feedback - Account → Rating'), { dur: 0.6 });
      await clickAt(W(54, /note/, 2.6) - 0.4, nomAff(), { dur: 0.5 });
      await P().keyboard.press('Control+a');
      await frappe(W(54, /note/, 2.6), W(54, /note/, 2.6) + 0.3, N.note);
      await clickAt(W(54, /description/, 3.8), desc(), { dur: 0.5 });
      await frappe(W(54, /description/, 3.8) + 0.2, W(54, /description/, 3.8) + 2.0, N.desc_note);
      await shot('meta_note');
      // 56 : Enregistrer les modifications
      await clickAt(W(56, /enregistre/, 0.3), bouton('Enregistrer les modifications').first(), { dur: 0.7 });
      await page.getByTestId('header-cell').filter({ hasText: N.paiement }).first().waitFor({ timeout: 30000 });
      await ancrePeinte(W(56, /enregistre/, 0.3) + 0.5); await shot('modele_meta');
      await hoverAt(W(56, /paiement/, 3.4), page.getByTestId('header-cell').filter({ hasText: N.paiement }).first(), { dur: 0.7 });
      // 57 : clic sur un identifiant de compte -> fiche du compte
      const cellule = page.getByTestId('cell-data').filter({ hasText: /^11$/ }).first();
      await clickAt(W(57, /clic/, 2.4), cellule, { dur: 0.7 });
      await shot('menu_compte');
      await clickAt(W(57, /fiche/, 4.0), popover().getByText('Afficher les détails', { exact: true }).first(), { dur: 0.5 });
      await page.getByText(/ID (est|is) 11/).first().waitFor({ timeout: 20000 }).catch(() => log('fiche du compte ?'));
      await ancrePeinte(W(57, /fiche/, 4.0) + 0.5); await shot('fiche_compte');
      // 58 : nouvelle question sur le modèle : noms clairs, description au survol
      await clickAt(W(58, /nouvelle/, 0.4), bouton(/Nouveau/).first(), { dur: 0.6 });
      await clickAt(W(58, /nouvelle/, 0.4) + 0.7, page.getByRole('menuitem', { name: /^Question/ }).or(page.getByText('Question', { exact: true })).first(), { dur: 0.4 });
      await clickAt(W(58, /nouvelle/, 0.4) + 1.4, page.getByText('Nos analyses', { exact: true }).filter({ visible: true }).last(), { dur: 0.4 });
      await clickAt(W(58, /nouvelle/, 0.4) + 2.1, page.getByText(N.modele, { exact: true }).filter({ visible: true }).last(), { dur: 0.45 });
      await page.getByText('Choisissez une fonction ou une métrique').first().waitFor({ timeout: 20000 });
      const t58 = Math.max(W(58, /colonnes/, 2.4), W(58, /nouvelle/, 0.4) + 2.8);
      await clickAt(t58, page.getByText('Choisissez une fonction ou une métrique').first(), { dur: 0.5 });
      await clickAt(t58 + 0.7, popover().getByText(/^Moyenne de/).first(), { dur: 0.45 });
      await shot('liste_colonnes');
      const ligne = popover().getByRole('option', { name: new RegExp('^' + N.paiement) }).or(popover().getByText(N.paiement, { exact: true })).first();
      await hoverAt(t58 + 0.8, ligne, { dur: 0.3 }); await zone('liste', popover());
      // l'infobulle de description a un délai d'apparition : survol de l'icône tôt, attente de la description
      await hoverAt(t58 + 1.05, ligne.getByLabel('Plus d’infos').or(ligne.getByLabel("Plus d'infos")).first(), { dur: 0.4 });
      await page.getByText(N.desc_paiement).filter({ visible: true }).first().waitFor({ timeout: 4000 }).catch(() => log('description au survol absente'));
      await ancrePeinte(t58 + 2.6); await shot('description_survol'); await zone('colonnes', page.getByText(N.desc_paiement).filter({ visible: true }).first().locator('xpath=ancestor::*[@data-element-id="mantine-popover" or @role="dialog" or @role="tooltip"][1]'));
      // 59 : la recherche (la description reste affichée jusqu'au début de la réplique)
      await at(T(59, 0.0)); await page.keyboard.press('Escape'); anchor(T(59, 0.0));
      await clickAt(Math.max(W(59, /recherche/, 0.5) - 0.3, T(59, 0.6)), page.getByRole('button', { name: 'Search' }).or(page.getByText('Rechercher...')).first(), { dur: 0.5 });
      await frappe(Math.max(W(59, /recherche/, 0.5), T(59, 0.9)), Math.max(W(59, /recherche/, 0.5), T(59, 0.9)) + 0.25, 'enquête', { mots: true });
      await sleep(M.DEBUG ? 2000 : 0);
      await page.getByText(N.modele_description).or(page.getByText(N.modele, { exact: true })).filter({ visible: true }).first().waitFor({ timeout: 15000 }).catch(() => log('résultat de recherche ?'));
      await ancrePeinte(Math.max(W(59, /recherche/, 0.5), T(59, 0.9)) + 0.7); await shot('recherche');
      await hoverAt(W(59, /metabot/, 6.0), page.getByText(N.modele_description).filter({ visible: true }).first(), { dur: 0.8 });
    },

    // ---------------- partie 5 : toujours à jour (63) ----------------
    async sql() {
      const page = P();
      await at(T(60)); anchor(T(60));
      await page.keyboard.press('Escape');
      // hors champ : question « Moyenne de Note par Compte à forte valeur » sur le modèle, ouverte dans le notebook
      const id = parseInt(ETAT.modele.split('/').pop(), 10);
      const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 'card__' + id,
        aggregation: [['avg', ['field', 'RATING', { 'base-type': 'type/Integer' }]]],
        breakout: [['field', N.forte_valeur, { 'base-type': 'type/Text' }]] } }, display: 'bar', visualization_settings: {} };
      await aller('/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'),
        async () => { await page.getByLabel('Afficher le SQL').first().waitFor({ timeout: 30000 }); });
      await moveTo(900, 640, 0.05); await ancrePeinte(T(60, 1)); await shot('p5_notebook');
      // 63 : « Afficher le SQL »
      await hoverAt(W(63, /notebook/, 1.6), page.getByRole('button', { name: new RegExp(N.modele) }).first(), { dur: 0.7 });
      await clickAt(W(63, /sql/, 3.4), page.getByLabel('Afficher le SQL').first(), { dur: 0.7 });
      await page.getByText('SQL pour cette question').waitFor({ timeout: 20000 });
      await ancrePeinte(W(63, /sql/, 3.4) + 0.5); await shot('sql'); await zone('sql', page.getByText('SQL pour cette question').locator('xpath=..'));
      await hoverAt(W(63, /modele/, 7.0), page.locator('.cm-line').filter({ hasText: 'Forte' }).first(), { dur: 0.8 });
      await hoverAt(W(63, /000|mille/, 8.6), page.locator('.cm-line').filter({ hasText: '1000' }).first(), { dur: 0.5 });
      await shot('sql_regle');
    },

    async fin() {
      // motion design et récapitulatif jusqu'à la fin : Metabase reste immobile dessous
      await at(T(64)); anchor(T(64));
      await moveTo(REPOS.x, REPOS.y, 0.05);
      const fin = M.cfg.montage.duree;
      await at(fin); anchor(fin);
    },
  };
};
