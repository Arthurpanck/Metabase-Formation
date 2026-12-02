/**
 * « Les documents Metabase : créer, enrichir, partager » — refonte R5 (création originale, playlist Débutant),
 * Metabase 0.65.8 FR, édition libre. Les instants T.* sont ceux de storyboard.json (référence de tempo), recalés sur les
 * mots de la voix ; composer.py recale l'image sur les ancres. Les cartes (plan, sections, comparaison, abonnement,
 * récapitulatif) sont posées au montage (cartes.py) : pendant qu'elles couvrent l'image, le scénario prépare l'écran suivant.
 *
 *  rapport   partie 1 : le document d'exemple « Comportement d'achat des clients : rapport du T4 », parcouru
 *  creer     partie 2 : « Nouveau » -> « Document », titre, texte, « / » -> « Graphique » (question existante), « Sauvegarder »
 *            -> collection « Comportement client »
 *  enrichir  partie 3 : « / » -> « Titre 1 », « / » -> « Graphique » -> « Nouveau graphique » -> « Nouvelle Question »,
 *            menu « … » du graphique -> « Ajouter un texte d'accompagnement », « Sauvegarder »
 *  partager  partie 4 : la collection, un commentaire avec mention, « Imprimer le document » (vraie boîte d'impression de
 *            Chromium, en français avec LANGUAGE=fr, fermée par xdotool), « Créer un lien public », vue sans compte
 *
 * Prise : LANGUAGE=fr DISPLAY=:99 node outils/enregistrement/moteur.js projets/documents-metabase-debutant --record …
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// instants cibles (s) : storyboard.json ; recalés sur la voix (Whisper medium, horodatage par mot)
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'instants.json'), 'utf8'));

module.exports = (M) => {
  const { at, anchor, recaler, shot, sleep, clickAt, hoverAt, box, moveTo, log } = M;
  const P = () => M.page;
  const ids = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const B = M.cfg.base;
  const DOC = 'Point ventes du trimestre';
  const TITRE2 = 'Comment paient nos clients ?';

  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
  async function attendre(loc, ms = 20000) { await loc.first().waitFor({ state: 'visible', timeout: ms }); }
  const cartes = () => P().getByTestId('document-card-embed');
  const carte = (t) => cartes().filter({ has: P().getByTestId('card-embed-title').getByText(t, { exact: true }) }).first();
  const titre = (t) => P().locator('.ProseMirror h1, .ProseMirror h2').filter({ hasText: t }).first();
  const option = (n) => P().getByRole('option', { name: n }).filter({ visible: true }).first();
  const item = (n) => P().getByRole('menuitem', { name: n }).filter({ visible: true }).first();
  const pop = () => P().locator('[data-element-id="mantine-popover"], .mb-mantine-Popover-dropdown').filter({ visible: true }).last();

  /** coupe franche à l'instant t (sous une carte de montage) : mise en place hors tempo, puis ancre */
  async function coupe(t, fn) {
    await at(t - 0.03); anchor(t - 0.03);
    await fn();
    await peint();
    recaler(t); anchor(t);
  }
  async function frappe(t, texte, ms = 65) {
    await at(t); anchor(t);
    for (const ch of texte) { await P().keyboard.type(ch); if (!M.DEBUG) await sleep(ms); }
  }
  async function touche(t, k) { await at(t); anchor(t); await P().keyboard.press(k); }
  const defileur = () => P().evaluateHandle(() => {
    let e = document.querySelector('.ProseMirror');
    while (e && e !== document.body) { const s = getComputedStyle(e); if (/(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 5) return e; e = e.parentElement; }
    return document.scrollingElement;
  });
  /** défilement doux de t0 à t1 : loc arrive en y (CSS) */
  async function defiler(t0, t1, loc, y) {
    await at(t0); anchor(t0);
    const b = await loc.boundingBox(); const dy = b.y - y;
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
  /** fin du texte d'un élément (pour y poser le curseur de saisie) */
  const finTexte = (loc) => loc.evaluate(h => { const r = document.createRange(); r.selectNodeContents(h); const q = r.getClientRects(); const l = q[q.length - 1]; return { x: l.right + 3, y: l.top + l.height / 2 }; });
  /** infobulle d'une barre : ECharts ne la met à jour qu'au mousemove suivant (micro-mouvement) + temps réel d'affichage */
  async function survolBarre(t, c, nom, dur = 0.5) {
    const b = await c.evaluate((n, x) => {
      const t = [...n.querySelectorAll('svg text')].find(e => e.textContent.trim() === x); const r = t.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y - 60 };
    }, nom);
    await hoverAt(t, null, { xy: b, dur });
    await moveTo(b.x + 2, b.y - 2, 0.05); await moveTo(b.x, b.y, 0.05); await sleep(350); anchor(t + 0.15);
  }

  /** IA masquée (« Exploration IA » du menu « Nouveau », bouton Metabot) : hors sujet ; la vidéo suivante traite de l'IA */
  const masquerIA = () => {
    const f = () => {
      document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.display = 'none'; });
      document.querySelectorAll('[role="menuitem"]').forEach(e => { if (/^\s*Exploration IA\s*$/.test(e.textContent)) e.style.display = 'none'; });
    };
    // impression : marges haut/bas trop petites pour les en-têtes et pieds de page de Chromium (date, URL) -> aucune URL
    try { const s = new CSSStyleSheet(); s.replaceSync('@page { margin: 3mm 14mm }'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; } catch (e) {}
    const flou = () => document.querySelectorAll('input').forEach(e => { if (/\/public\//.test(e.value || '')) e.style.filter = 'blur(5px)'; });
    const go = () => { new MutationObserver(() => { f(); flou(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true }); f(); setInterval(flou, 50); };
    if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go);
  };

  return {
    // ================================================================================== partie 1 : le rapport d'exemple
    async rapport() {
      const page = P();
      await page.addInitScript(`(${masquerIA.toString()})()`);
      if (M.DEBUG) await page.addInitScript(() => { window.print = () => { window.__imprime = true; }; });
      if (!M.DEBUG && process.env.LANGUAGE !== 'fr') log('ATTENTION : LANGUAGE=fr absent, la boîte d\'impression sera en anglais');
      await page.goto(`${B}/document/${ids().document}`);
      await attendre(page.getByText('Qui sont nos clients', { exact: true }));
      log('IA masquée ?', await page.evaluate(() => [...document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]')].map(e => e.style.display).join(',')));
      await page.waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 10, null, { timeout: 30000 });
      await sleep(1500);
      await moveTo(1180, 640, 0.01); await sleep(300);
      recaler(0); anchor(0);
      if (M.DEBUG) await shot('rapport_haut');
      // la carte « 1. À quoi sert un document ? » se retire : le rapport, puis un parcours lent
      await hoverAt(T.r_survol, null, { xy: { x: 700, y: 330 }, dur: 1.2 });
      await defiler(T.r_def1[0], T.r_def1[1], titre('Qui sont nos clients'), 90);
      await survolBarre(T.r_barre, carte("Répartition des clients par tranche d'âge"), '26-35', 0.8);
      if (M.DEBUG) await shot('rapport_barre');
      await hoverAt(T.r_barre + 1.2, null, { xy: { x: 1330, y: 300 }, dur: 0.6 });
      await defiler(T.r_def2[0], T.r_def2[1], titre('Ce que nos clients achètent'), 90);
      if (M.DEBUG) await shot('rapport_categories');
      // le curseur longe les barres de « Popularité des catégories » (pas de passage immobile)
      const bpc = await carte('Popularité des catégories').boundingBox();
      await hoverAt(T.r_def2[1] + 1.2, null, { xy: { x: bpc.x + bpc.width * 0.3, y: bpc.y + 70 }, dur: 1.0 });
      await hoverAt(T.r_def3[0] - 0.4, null, { xy: { x: bpc.x + bpc.width * 0.75, y: bpc.y + 70 }, dur: 2.2 });
      await defiler(T.r_def3[0], T.r_def3[1], titre('Ce qui fait grimper'), 90);
      await survolBarre(T.r_def3[1] + 0.9, carte('Montant moyen par catégorie : abonnés et non-abonnés'), 'Bijoux', 0.9);
      if (M.DEBUG) await shot('rapport_bas');
      await at(T.r_fin); anchor(T.r_fin);
    },

    // ================================================================================== partie 2 : créer un document
    async creer() {
      const page = P();
      // sous la carte de comparaison : accueil
      await coupe(T.c_accueil, async () => {
        await page.goto(B + '/');
        await attendre(page.getByRole('button', { name: 'Nouveau' }));
        await sleep(1500);
        await moveTo(1000, 520, 0.01);
      });
      if (M.DEBUG) await shot('accueil');
      const nouveau = page.getByRole('banner').getByRole('button', { name: 'Nouveau' });
      await hoverAt(T.c_nouveau - 0.6, nouveau, { dur: 1.0 });
      await clickAt(T.c_nouveau, nouveau, { dur: 0.2 });
      await attendre(item('Document'));
      if (M.DEBUG) await shot('menu_nouveau');
      await clickAt(T.c_document, item('Document'), { dur: 0.5 });
      const champTitre = page.getByRole('textbox', { name: 'Titre du document' });
      await attendre(champTitre);
      await sleep(300); await peint(); anchor(T.c_document + 0.5);
      if (M.DEBUG) await shot('document_vierge');
      await clickAt(T.c_titre - 0.3, champTitre, { dur: 0.4, ox: 0.15 });
      await frappe(T.c_titre, DOC, 70);
      await touche(T.c_texte - 0.5, 'Enter');
      await sleep(400);
      await frappe(T.c_texte, 'Ce trimestre, les vêtements restent notre première catégorie de ventes.', 45);
      if (M.DEBUG) await shot('texte');
      await touche(T.c_slash - 0.6, 'Enter');
      await frappe(T.c_slash, '/');
      await attendre(option('Graphique'));
      if (M.DEBUG) await shot('menu_slash');
      await clickAt(T.c_graphique, option('Graphique'), { dur: 0.6, ox: 0.35 });
      await attendre(option('Nouveau graphique'));
      await frappe(T.c_recherche, 'Achats', 90);
      const res = option(/Achats par catégorie/);
      await attendre(res);
      if (M.DEBUG) await shot('recherche_question');
      await clickAt(T.c_inserer, res, { dur: 0.5, ox: 0.35 });
      const c1 = carte('Achats par catégorie');
      await attendre(c1.getByTestId('chart-container'), 30000);
      await page.waitForFunction(() => [...document.querySelectorAll('[data-testid="document-card-embed"] svg text')].some(t => t.textContent.trim() === 'Vêtements'), null, { timeout: 30000 });
      await peint(); anchor(T.c_inserer + 0.6);
      if (M.DEBUG) await shot('graphique_insere');
      await survolBarre(T.c_barre, c1, 'Vêtements', 0.8);
      await hoverAt(T.c_barre + 1.5, null, { xy: { x: 1300, y: 230 }, dur: 0.8 });
      // « Sauvegarder » -> collection
      const sauver = page.getByRole('button', { name: 'Sauvegarder' });
      await hoverAt(T.c_sauver - 0.5, sauver, { dur: 0.8 });
      await clickAt(T.c_sauver, sauver, { dur: 0.15 });
      const fen = page.getByRole('dialog').filter({ hasText: 'Où devons-nous enregistrer ce document' });
      await attendre(fen);
      if (M.DEBUG) await shot('ou_enregistrer');
      await clickAt(T.c_collection, fen.getByText('Comportement client', { exact: true }), { dur: 0.8 });
      await clickAt(T.c_selectionner, fen.getByRole('button', { name: 'Sélectionner' }), { dur: 0.7 });
      await attendre(page.getByText('Document créé'));
      await peint(); anchor(T.c_selectionner + 0.5);
      if (M.DEBUG) await shot('document_cree');
      await hoverAt(T.c_selectionner + 1.2, null, { xy: { x: 520, y: 26 }, dur: 1.0 });   // fil d'Ariane « Comportement client »
      await at(T.c_fin); anchor(T.c_fin);
    },

    // ================================================================================== partie 3 : enrichir
    async enrichir() {
      const page = P();
      const c1 = carte('Achats par catégorie');
      // ligne vide sous le graphique (ProseMirror en garde une après un bloc inséré)
      const dernier = page.locator('.ProseMirror > .node-paragraph').last();
      await coupe(T.e_debut, async () => {
        await page.mouse.move(800, 700);
        const n = await page.locator('.ProseMirror > *').count();
        log('blocs', n, await page.locator('.ProseMirror > *').evaluateAll(es => es.map(e => e.tagName + ':' + (e.className || '').slice(0, 30)).join(' | ')));
        // document court : espace blanc sous le contenu pour pouvoir remonter la ligne « / » (menu ouvert vers le bas)
        await page.evaluate(() => { document.querySelector('.ProseMirror').style.paddingBottom = '480px'; });
        const bl = await dernier.boundingBox(); const hd = await defileur();
        await hd.evaluate((e, dy) => { e.scrollTop += dy; }, bl.y - 330);
        log('ligne « / » en y =', (await dernier.boundingBox()).y);
        await moveTo(760, 560, 0.01);
      });
      const bd = await dernier.boundingBox();
      await clickAt(T.e_ligne, null, { xy: { x: bd.x + 30, y: bd.y + bd.height / 2 }, dur: 0.6 });
      await sleep(300);
      await frappe(T.e_slash1, '/');
      await attendre(option('Titre 1'));
      if (M.DEBUG) await shot('menu_slash_titre');
      await clickAt(T.e_titre1, option('Titre 1'), { dur: 0.6, ox: 0.3 });
      await sleep(250);
      await frappe(T.e_titre1 + 0.45, TITRE2, 40);
      await page.waitForFunction((t) => [...document.querySelectorAll('.ProseMirror h1')].some(e => e.textContent.trim() === t), TITRE2);
      if (M.DEBUG) await shot('titre1');
      // nouvelle ligne après le titre (sélection de ProseMirror en retard : clic en fin de titre, 350 ms, Fin, Entrée)
      await clickAt(T.e_slash2 - 0.8, null, { xy: await finTexte(titre(TITRE2)), dur: 0.3 });
      await sleep(350); await page.keyboard.press('End'); await sleep(80);
      await touche(T.e_slash2 - 0.4, 'Enter');
      await sleep(150);
      const ok = await page.evaluate((t) => { const h = [...document.querySelectorAll('.ProseMirror h1')].find(e => e.textContent.trim() === t); const n = h && (h.closest('.react-renderer') || h); const s = n && n.nextElementSibling; return !!s && s.textContent.trim() === ''; }, TITRE2);
      if (!ok) throw new Error('la ligne vide ne suit pas le titre');
      await frappe(T.e_slash2, '/');
      await attendre(option('Graphique'));
      await clickAt(T.e_graphique, option('Graphique'), { dur: 0.5, ox: 0.35 });
      await attendre(option('Nouveau graphique'));
      await clickAt(T.e_nouveau, option('Nouveau graphique'), { dur: 0.45, ox: 0.3 });
      await attendre(option('Nouvelle Question'));
      if (M.DEBUG) await shot('nouveau_graphique');
      await clickAt(T.e_question, option('Nouvelle Question'), { dur: 0.4, ox: 0.3 });
      const fen = page.getByRole('dialog', { name: 'Créer une nouvelle question' });
      await attendre(fen); await sleep(400);
      if (M.DEBUG) await shot('nouvelle_question');
      await clickAt(T.e_donnees, fen.getByPlaceholder(/Rechercher des tables/), { dur: 0.5 });
      await frappe(T.e_donnees + 0.2, 'comportement', 40);
      const r = pop().getByText("Données de comportement d'achat", { exact: true }).first();
      await attendre(r);
      await clickAt(T.e_donnees + 1.35, r, { dur: 0.35 });
      await attendre(fen.getByText('Choisissez une fonction ou une métrique'));
      if (M.DEBUG) await shot('donnees');
      await clickAt(T.e_moyenne, fen.getByText('Choisissez une fonction ou une métrique'), { dur: 0.5 });
      await attendre(pop().getByText(/^Moyenne de/));
      await clickAt(T.e_moyenne + 0.55, pop().getByText(/^Moyenne de/).first(), { dur: 0.3 });
      await attendre(pop().getByText("Montant d'achat", { exact: true }));
      await clickAt(T.e_moyenne + 1.15, pop().getByText("Montant d'achat", { exact: true }).first(), { dur: 0.35 });
      await attendre(fen.getByText('Choisissez une colonne pour regrouper par'));
      await clickAt(T.e_par, fen.getByText('Choisissez une colonne pour regrouper par'), { dur: 0.5 });
      await attendre(pop().getByText('Moyen de paiement', { exact: true }));
      await clickAt(T.e_par + 0.8, pop().getByText('Moyen de paiement', { exact: true }).first(), { dur: 0.4 });
      await sleep(300);
      if (M.DEBUG) await shot('resume');
      const eu = fen.getByRole('button', { name: 'Enregistrer et utiliser' });
      await hoverAt(T.e_utiliser - 0.4, eu, { dur: 0.6 });
      await clickAt(T.e_utiliser, eu, { dur: 0.1 });
      const c2 = cartes().filter({ hasText: 'Moyen de paiement' }).filter({ has: page.getByTestId('chart-container') }).first();
      await attendre(c2.getByTestId('chart-container'), 30000);
      await page.waitForFunction(() => [...document.querySelectorAll('[data-testid="document-card-embed"] svg text')].some(t => t.textContent.trim() === 'Carte de crédit'), null, { timeout: 30000 });
      await peint(); anchor(T.e_utiliser + 0.7);
      if (M.DEBUG) await shot('graphique_cree');
      // le titre et le nouveau graphique en vue
      await hoverAt(T.e_utiliser + 1.0, null, { xy: { x: 300, y: 600 }, dur: 0.5 });
      await defiler(T.e_defil[0], T.e_defil[1], titre(TITRE2), 110);
      await survolBarre(T.e_barre, c2, 'Carte de crédit', 0.7);
      if (M.DEBUG) await shot('infobulle');
      // menu « … » du graphique
      const menu = c2.getByRole('button', { name: 'ellipsis icon' });
      await hoverAt(T.e_menu - 0.5, menu, { dur: 0.7 });
      await clickAt(T.e_menu, menu, { dur: 0.1 });
      await attendre(item('Remplacer'));
      if (M.DEBUG) await shot('menu_graphique');
      await hoverAt(T.e_m_visu, item('Modifier la visualisation'), { dur: 0.4, ox: 0.3 });
      await hoverAt(T.e_m_requete, item('Modifier la requête'), { dur: 0.3, ox: 0.3 });
      await hoverAt(T.e_m_telecharger, item('Télécharger les résultats'), { dur: 0.4, ox: 0.3 });
      await hoverAt(T.e_texte - 0.6, item(/texte d.accompagnement/), { dur: 0.6, ox: 0.3 });
      await clickAt(T.e_texte, item(/texte d.accompagnement/), { dur: 0.1, ox: 0.3 });
      await sleep(500);
      if (M.DEBUG) await shot('texte_accompagnement');
      await frappe(T.e_saisie, 'La carte de crédit arrive en tête, PayPal juste derrière.', 45);
      if (M.DEBUG) await shot('texte_saisi');
      await defiler(T.e_haut[0], T.e_haut[1], page.getByRole('textbox', { name: 'Titre du document' }), 120);
      const sauver = page.getByRole('button', { name: 'Sauvegarder' });
      await hoverAt(T.e_sauver - 0.6, sauver, { dur: 0.9 });
      await clickAt(T.e_sauver, sauver, { dur: 0.1 });
      await sauver.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => log('« Sauvegarder » encore visible'));
      await peint(); anchor(T.e_sauver + 0.6);
      if (M.DEBUG) await shot('sauve');
      await hoverAt(T.e_sauver + 1.0, null, { xy: { x: 1300, y: 160 }, dur: 0.8 });
      await at(T.e_fin); anchor(T.e_fin);
    },

    // ================================================================================== partie 4 : partager et utiliser
    async partager() {
      const page = P();
      // la carte « 4. » couvre : haut du document
      await coupe(T.p_debut, async () => {
        const h = await defileur(); await h.evaluate(e => { e.scrollTop = 0; });
        await page.mouse.move(900, 300); await moveTo(900, 300, 0.01);
      });
      // fil d'Ariane -> la collection
      const fil = page.getByRole('banner').getByRole('link', { name: /Comportement client/ }).first();
      await hoverAt(T.p_fil - 0.7, fil, { dur: 1.0 });
      await clickAt(T.p_fil, fil, { dur: 0.1 });
      const ligne = page.getByRole('main').getByText(DOC, { exact: true }).first();
      await attendre(ligne); await sleep(300); await peint(); anchor(T.p_fil + 0.6);
      if (M.DEBUG) await shot('collection');
      await hoverAt(T.p_ligne, ligne, { dur: 0.9 });
      await clickAt(T.p_ouvrir, ligne, { dur: 0.3 });
      await attendre(titre(TITRE2)); await page.waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg text').length > 10, null, { timeout: 30000 });
      await peint(); anchor(T.p_ouvrir + 0.7);
      // commentaire sur le titre « Comment paient nos clients ? »
      await hoverAt(T.p_ouvrir + 1.0, null, { xy: { x: 400, y: 600 }, dur: 0.6 });
      await defiler(T.p_defil[0], T.p_defil[1], titre(TITRE2), 140);
      const bt = await titre(TITRE2).boundingBox();
      await hoverAt(T.p_comm - 0.9, null, { xy: { x: bt.x + 500, y: bt.y + bt.height / 2 }, dur: 0.6 });
      const ic = page.getByRole('link', { name: 'Commentaires' }).filter({ visible: true });
      await attendre(ic);
      let best = null, bdist = 1e9;
      for (let i = 0; i < await ic.count(); i++) { const b = await ic.nth(i).boundingBox(); const e = b && Math.abs(b.y + b.height / 2 - (bt.y + bt.height / 2)); if (b && e < bdist) { bdist = e; best = ic.nth(i); } }
      await clickAt(T.p_comm, best, { dur: 0.5 });
      const pan = page.getByRole('complementary').filter({ has: page.getByRole('heading', { name: 'Commentaires à ce sujet' }) });
      await attendre(pan);
      if (M.DEBUG) await shot('panneau');
      const champ = pan.getByRole('textbox').first();
      await clickAt(T.p_champ, champ, { dur: 0.4, ox: 0.2 });
      await frappe(T.p_champ + 0.4, '@Math', 80);
      await attendre(page.getByText('Mathieu Durand').filter({ visible: true }));
      if (M.DEBUG) await shot('mention');
      await P().keyboard.press('Enter');
      await frappe(T.p_mention, 'pouvez-vous vérifier ces chiffres ?', 45);
      const env = pan.getByRole('button', { name: 'Envoyer' });
      await hoverAt(T.p_envoyer - 0.5, env, { dur: 0.6 });
      await clickAt(T.p_envoyer, env, { dur: 0.1 });
      await attendre(pan.getByRole('textbox').nth(1));
      await peint(); anchor(T.p_envoyer + 0.5);
      await hoverAt(T.p_envoyer + 0.9, null, { xy: { x: 1300, y: 600 }, dur: 0.5 });   // hors des boutons du commentaire (infobulle)
      if (M.DEBUG) await shot('commentaire_envoye');
      // fermer le panneau
      const fermer = pan.getByRole('button', { name: 'Fermer', exact: true });
      await hoverAt(T.p_fermer - 0.5, fermer, { dur: 0.7 });
      await clickAt(T.p_fermer, fermer, { dur: 0.1 });
      await pan.waitFor({ state: 'hidden', timeout: 8000 }).catch(() => log('panneau encore visible'));
      await defiler(T.p_haut[0], T.p_haut[1], page.getByRole('textbox', { name: 'Titre du document' }), 120);
      // « … » du document -> « Imprimer le document » : vraie boîte d'impression du navigateur (page figée pendant ce temps)
      const plus = page.getByRole('main').getByRole('button', { name: /Plus d.options/ }).first();
      const bp = await box(plus);
      await hoverAt(T.p_plus1 - 0.8, null, { xy: { x: bp.x - 120, y: bp.y + 120 }, dur: 0.8 });
      await clickAt(T.p_plus1, plus, { dur: 0.6 });
      await attendre(item('Imprimer le document'));
      if (M.DEBUG) await shot('menu_document');
      await hoverAt(T.p_imprimer - 0.5, item('Imprimer le document'), { dur: 0.4, ox: 0.3 });
      await clickAt(T.p_imprimer, item('Imprimer le document'), { dur: 0.1, ox: 0.3 });
      anchor(T.p_imprimer + 0.05);
      if (M.DEBUG) { log('print appelé', await page.evaluate(() => !!window.__imprime)); }
      // la boîte est dessinée par le navigateur : aucune ancre possible dans la page ; on attend en temps réel
      await at(T.p_echap); anchor(T.p_echap);
      if (!M.DEBUG) execSync('xdotool key Escape', { env: { ...process.env } });
      await sleep(600);
      await peint(); anchor(T.p_echap + 0.4);
      // « … » -> « Créer un lien public »
      await clickAt(T.p_plus2, plus, { dur: 0.7 });
      await attendre(item('Créer un lien public'));
      await hoverAt(T.p_lien - 0.4, item('Créer un lien public'), { dur: 0.4, ox: 0.3 });
      await clickAt(T.p_lien, item('Créer un lien public'), { dur: 0.1, ox: 0.3 });
      const part = page.getByRole('dialog').filter({ has: page.getByRole('heading', { name: 'Partage public' }) });
      await attendre(part.getByRole('button', { name: 'Copier le lien' }));
      await peint(); anchor(T.p_lien + 0.6);
      if (M.DEBUG) await shot('partage_public');
      const url = await part.getByRole('textbox').first().inputValue();
      await hoverAt(T.p_copier - 0.5, part.getByRole('button', { name: 'Copier le lien' }), { dur: 0.8 });
      await clickAt(T.p_copier, part.getByRole('button', { name: 'Copier le lien' }), { dur: 0.1 });
      if (M.DEBUG) await shot('copie');
      // vue d'un lecteur sans compte (badge de montage) : session effacée, lien public dans la même fenêtre
      await coupe(T.p_public, async () => {
        await page.context().clearCookies();
        await page.goto(B + new URL(url).pathname);
        await attendre(page.getByText(TITRE2, { exact: true }));
        await page.waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg text').length > 10, null, { timeout: 30000 });
        await sleep(800);
        await page.mouse.move(1350, 500); await moveTo(1350, 500, 0.01);
      });
      if (M.DEBUG) await shot('vue_publique');
      await hoverAt(T.p_public + 1.0, null, { xy: { x: 1200, y: 420 }, dur: 1.0 });
      const h = await defileur();
      await defiler(T.p_pdefil[0], T.p_pdefil[1], page.getByText(TITRE2, { exact: true }).first(), 120);
      if (M.DEBUG) await shot('vue_publique_bas');
      await at(T.p_fin); anchor(T.p_fin);
      await at(T.fin); anchor(T.fin);
    },
  };
};
