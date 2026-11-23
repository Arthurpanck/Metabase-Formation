/**
 * Scénario de « Metabot - Meet your new AI data assistant » (081), rejoué dans Metabase 0.65.6.3 en français,
 * avec un VRAI Metabot (fournisseur Anthropic, modèle Haiku 5.5, configuré par preparer_donnees.py hors caméra).
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 *
 * L'original interroge un CSV « Fintech Dataset » (moyens de paiement, score de fraude) : transposé sur Sample Database
 * (même forme de réponse : 4 barres, puis un camembert) :
 *   Q1 « Montre-moi les catégories de produits les plus fréquentes dans les commandes de plus de 100 $. »
 *   Q2 « Peux-tu afficher ces données en camembert ? »
 *   SQL fautif sur ACCOUNTS (PLAN = Basic, sans guillemets) -> « Laissez Metabot le corriger » -> en 0.65 la correction
 *     arrive DANS L'ÉDITEUR (différences rouge/vert, ✓ / ✗) et non dans le chat -> acceptée (✓) au lieu des guillemets tapés
 *   Q3 « Remplace « Basic » par une variable SQL nommée plan. » (l'original demande comment créer des variables SQL et vante
 *     la documentation intégrée : Metabot de l'édition libre n'a pas d'outil de documentation et refuse ces questions)
 *   Q4 « Dis-moi ce que tu peux faire » (collée, jamais envoyée)
 * Autres écarts de version : pas d'entrée Metabot dans la palette (bouton « Discuter avec Metabot (Ctrl+E) ») ; pas d'icône
 * « Explain this chart » (survol du bouton Metabot à la place).
 * Les questions sont COLLÉES d'un coup (insertText), comme dans l'original.
 * 0-14,25 s et 181,75 s → fin : face cam / carte de fin de l'original remplacées par des cartes (montage.cartes).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep } = M;
  const P = () => M.page;
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
  const panneau = () => P().locator('[data-testid="metabot-chat"], [data-testid^="metabot"]').first();
  const champ = () => P().getByRole('textbox').filter({ visible: true }).last();
  // réponse de Metabot terminée = un pouce « thumbs_up » de plus sous les réponses
  const pouces = () => P().getByRole('button', { name: 'thumbs_up icon' }).count();
  const attendreReponse = async (avant, max = 120000) => {
    const t = Date.now();
    while (Date.now() - t < max) { if (await pouces() > avant) break; await sleep(250); }
    if (await pouces() <= avant) throw new Error('Metabot n\'a pas répondu en ' + max / 1000 + ' s');
    await peint();
  };
  const paragraphes = () => P().locator('p').count();
  // attend le DÉBUT du texte de la réponse (deux paragraphes de plus qu'à l'envoi : bulle de la question, puis réponse)
  // ou une proposition dans l'éditeur SQL (différences + bouton ✓), qui arrive AVANT le texte du chat
  const coche = () => P().getByRole('button', { name: 'check icon' }).filter({ visible: true }).count();
  const attendreDebut = async (p0, max = 120000) => {
    const t = Date.now();
    while (Date.now() - t < max) { if (await paragraphes() > p0 + 1 || await coche() > 0) return; await sleep(100); }
  };
  const coller = async (t, texte) => { await at(t); anchor(t); await P().keyboard.insertText(texte); await peint(); };

  // texte indicatif du champ de Metabot non traduit en 0.65.6.3 (« Ask about your data. Type @ to mention items. ») ->
  // version courte (une ligne) de la traduction officielle voisine « Posez des questions sur vos données, et tapez @ pour
  // mentionner un élément », par CSS (une réécriture de l'attribut boucle avec ProseMirror)
  // (la CSP de Metabase interdit <style> en ligne : feuille construite, adoptée par le document)
  const traduire = () => P().evaluate(() => {
    const f = new CSSStyleSheet();
    f.replaceSync('[data-placeholder="Ask about your data. Type @ to mention items."]::before' +
      '{ content: "Posez une question. Tapez @ pour mentionner un élément." !important; }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, f];
    // libellé non traduit au-dessus des sources d'une réponse (« Data source used ») : nœud texte exact, hors champ de saisie
    const T = { 'Data source used': 'Source de données utilisée', 'Data sources used': 'Sources de données utilisées' };
    const fix = (r) => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const k = n.data.trim(); if (T[k] && !n.parentElement?.closest('[contenteditable=true]')) n.data = n.data.replace(k, T[k]); } };
    fix(document.body);
    // « Modifié il y a … par Metabot Demo » sous le titre du modèle (absent de l'original) : masqué (méthode de la vidéo 072)
    const rev = () => document.querySelectorAll('button').forEach(e => {
      if (/^Modifié il y a/.test((e.textContent || '').trim())) e.style.visibility = 'hidden'; });
    rev(); new MutationObserver(rev).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(ms => { for (const m of ms) {
      if (m.type === 'characterData') { if (m.target.parentNode) fix(m.target.parentNode); continue; }
      for (const a of m.addedNodes) fix(a.nodeType === 3 ? a.parentNode || document.body : a); } })
      .observe(document.body, { subtree: true, childList: true, characterData: true });
  });

  /** traduction 0.65.6.3 : chaînes corrompues du dictionnaire (« 0\u00199ms » pour « 0ms », « d\u0019envoi »,
   *  « C''est ici… ») corrigées dans le JSON de traduction servi avec la page (même méthode que la vidéo 072) */
  async function corrigerTraduction(page) {
    const origine = new URL(M.cfg.base).origin;
    const corrige = (x) => x.replace(/^0\u00199ms$/, '0 ms').replace(/''/g, "'")
      .replace(/\u0000([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/([A-Za-zé])[\u0000\u0002\u0019]([A-Za-zé])/g, '$1’$2').replace(/[\u0000\u000f]([?!:;»])/g, '\u202f$1')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '\u00a0');
    await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json);
            for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs))
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(corrige);
            return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
          } catch (e) { return m; }
        });
      await route.fulfill({ response: rep, body: html });
    });
  }

  return {
    async depart() {
      const page = P();
      await corrigerTraduction(page);
      await page.goto(M.cfg.base + '/model/' + require('./ids.json').modele);
      await page.getByText('Commandes', { exact: true }).first().waitFor({ timeout: 20000 });
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 20000 });
      await traduire();
      await moveTo(1250, 420, 0.05); await sleep(1200);   // marge droite du tableau (pas de cellule en surbrillance)
      M.recaler(0); anchor(0); await shot('depart');
    },

    async ouvrirMetabot() {
      const page = P();
      // 16,0-16,25 : la barre « Rechercher… » (l'original : « Ask Metabot or search », qui ouvre une palette avec une ligne
      // Metabot). En 0.65 la palette n'a pas d'entrée Metabot : le bouton dédié « Discuter avec Metabot (Ctrl+E) » est juste
      // à côté -> survol de la recherche, puis survol du bouton (infobulle) dès 18,3 et clic à 20,9 (même instant que l'original).
      const recherche = page.getByRole('button', { name: /Rechercher|Search/ }).first();
      await hoverAt(16.0, recherche, { dur: 0.8 });
      const entree = page.getByRole('button', { name: /Discuter avec Metabot/ }).first();
      await hoverAt(18.3, entree, { dur: 0.9 });
      await shot('infobulle_metabot');
      await clickAt(20.9, entree, { dur: 0.2 });
      await champ().waitFor({ timeout: 10000 }); await peint(); anchor(21.5); await shot('panneau');
    },

    async question1() {
      const page = P();
      await clickAt(22.3, champ(), { dur: 0.6 });
      await coller(23.4, 'Montre-moi les catégories de produits les plus fréquentes dans les commandes de plus de 100 $.');
      await shot('q1_collee');
      const n = await pouces();
      await at(24.0); anchor(24.0); await page.keyboard.press('Enter');
      await sleep(400); await peint(); anchor(24.25); await shot('q1_envoyee');
      await page.locator('.echarts-for-react, [data-testid="query-visualization-root"] svg').first().waitFor({ timeout: 120000 });
      await peint(); anchor(35.25); await shot('q1_graphique');
      await attendreReponse(n);
      anchor(37.0); await shot('q1_reponse');
    },

    async question2() {
      const page = P();
      await clickAt(45.0, champ(), { dur: 0.3 });
      await coller(45.1, 'Peux-tu afficher ces données en camembert ?');
      const n = await pouces();
      await at(46.1); anchor(46.1); await page.keyboard.press('Enter');
      await sleep(400); await peint(); anchor(46.25); await shot('q2_envoyee');
      await attendreReponse(n);
      anchor(55.5); await shot('q2_camembert');
      // 55,9 : bandeau « Metabot n'est pas parfait. Vérifiez les résultats. »
      const bandeau = page.getByText(/n.est pas parfait/).filter({ visible: true }).first();
      await hoverAt(57.0, bandeau, { dur: 0.9, oy: 1.0, dy: 14 });   // juste sous le texte (QA : la flèche cachait « parfait. »)
      await shot('bandeau');
    },

    async editeur() {
      const page = P();
      const ed = page.getByRole('button', { name: /Éditeur/ }).filter({ visible: true }).first();
      await hoverAt(62.4, ed, { dur: 0.9 });
      await clickAt(62.6, ed, { dur: 0.1 });
      await sleep(800); await peint(); anchor(62.9); await shot('editeur');
      if (M.DEBUG) await M.dump();
      // l'original affiche le SQL de la question dès l'ouverture de l'éditeur : ici bouton « Afficher le SQL » (63,2)
      const voirSql = page.getByRole('switch', { name: 'Afficher le SQL' }).filter({ visible: true }).first();
      await clickAt(63.2, voirSql, { dur: 0.3 });
      await page.getByText(/SELECT/).filter({ visible: true }).first().waitFor({ timeout: 15000 });
      await peint(); anchor(63.5); await shot('sql_question');
      await hoverAt(65.0, page.getByRole('button', { name: /Total est supérieur à 100/ }).filter({ visible: true }).first(), { dur: 1.0 });
      await hoverAt(69.5, page.getByText(/SELECT/).filter({ visible: true }).first(), { dur: 1.0 });
      const vis = page.getByRole('button', { name: /Visualisation$/ }).filter({ visible: true }).first();
      await hoverAt(71.25, vis, { dur: 0.8 });
      await clickAt(71.5, vis, { dur: 0.1 });
      await sleep(800); await peint(); anchor(71.75); await shot('retour_visu');
      await hoverAt(73.0, null, { xy: { x: 560, y: 470 }, dur: 0.8 });   // curseur au repos dans le graphique (QA : « Éditeur » restait survolé)
      if (M.DEBUG) await M.dump();
    },

    async expliquer() {
      const page = P();
      // 74-84 : l'original survole l'icône « Explain this chart » (infobulle), sans cliquer
      if (M.DEBUG) await M.dump();
      const ic = page.getByRole('button', { name: /Expliquer|Explain|Analyser|insight/i }).filter({ visible: true }).first();
      const cible = (await M.vis(ic)) ? ic : page.getByRole('button', { name: /Discuter avec Metabot/ }).first();
      await hoverAt(77.0, cible, { dur: 0.8 });   // infobulle dès le début de « Metabot reste à portée de clic » (QA)
      await shot('expliquer');
    },

    async nouveauSQL() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await hoverAt(84.6, nouveau, { dur: 0.8 });
      await clickAt(85.4, nouveau, { dur: 0.2 });
      const sql = page.getByRole('menuitem', { name: /Requête SQL/ }).first();
      await sql.waitFor(); await peint(); anchor(85.75); await shot('menu_nouveau');
      await hoverAt(86.75, sql, { dur: 0.5 });
      await clickAt(87.0, sql, { dur: 0.1 });
      await moveTo(520, 330, M.DEBUG ? 0.05 : 0.6);   // hors du chat : le survol d'une bulle y fait apparaître « copier » (QA)
      const cm = page.locator('.cm-content').first();
      await cm.waitFor({ timeout: 15000 }); await peint(); anchor(87.75); await shot('editeur_sql');
      if (M.DEBUG) await M.dump();
      await clickAt(92.8, cm, { dur: 0.6 });
      await coller(93.4, 'SELECT\n  *\nFROM\n  ACCOUNTS\nWHERE\n  PLAN = Basic\nLIMIT\n  10');
      await shot('sql_colle');
      const run = page.getByRole('button', { name: 'Obtenir une réponse' }).filter({ visible: true }).first();
      await hoverAt(95.25, run, { dur: 0.8 });
      await clickAt(96.1, run, { dur: 0.1 });
      const corriger = page.getByRole('button', { name: /Laissez Metabot le corriger/ }).first();
      await corriger.waitFor({ timeout: 30000 }); await peint(); anchor(97.9); await shot('erreur');
      if (M.DEBUG) await M.dump();
      await hoverAt(98.4, page.getByText(/no such column/).filter({ visible: true }).first(), { dur: 0.6 });
      await clickAt(100.4, corriger, { dur: 0.6 });
      anchor(100.5);
      // curseur amené sur le code TOUT DE SUITE (sans attendre 103,25 : Haiku répond en quelques secondes et la proposition
      // apparaîtrait pendant que la voix commente encore la requête d'origine) ; l'attente est étirée jusqu'à 122,9 au montage
      const l6 = await M.box(page.locator('.cm-line').filter({ hasText: 'PLAN = Basic' }).first(), 0.15);
      await moveTo(l6.x, l6.y, M.DEBUG ? 0.05 : 0.9);
      await shot('correction_demandee');
      // 0.65 : la correction n'arrive pas dans le chat (original : explication + SQL corrigé à recopier) mais directement
      // dans l'éditeur, en différences (rouge / vert, PLAN = 'Basic'), avec ✓ Accepter / ✗ Refuser
      const accepter = page.getByRole('button', { name: 'check icon' }).filter({ visible: true }).first();
      await attendreDebut(1e9); await peint(); anchor(122.9);   // premières différences (✓ visible)
      await accepter.waitFor({ timeout: 120000 }); await sleep(800); await peint(); anchor(124.5); await shot('correction_proposee');
      await hoverAt(125.0, page.locator('.cm-line').filter({ hasText: "'Basic'" }).first(), { dur: 0.9, ox: 0.2 });
    },

    async accepterCorrection() {
      const page = P();
      // 129,4-132,1 : l'original ajoute les guillemets à la main ; ici on accepte la proposition de Metabot (✓)
      const accepter = page.getByRole('button', { name: 'check icon' }).filter({ visible: true }).first();
      await hoverAt(130.0, accepter, { dur: 0.8 });
      await clickAt(130.7, accepter, { dur: 0.1 });
      await accepter.waitFor({ state: 'hidden', timeout: 15000 }); await peint(); anchor(131.0); await shot('correction_acceptee');
      const run = page.getByRole('button', { name: 'Obtenir une réponse' }).filter({ visible: true }).first();
      await hoverAt(133.0, run, { dur: 0.8 });
      await clickAt(133.4, run, { dur: 0.1 });
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
      await peint(); anchor(134.25); await shot('resultats');
    },

    async question3() {
      const page = P();
      await clickAt(139.0, champ(), { dur: 0.6 });
      await coller(140.3, 'Remplace « Basic » par une variable SQL nommée plan.');
      const n = await pouces(), p0 = await paragraphes();
      await at(141.4); anchor(141.4); await page.keyboard.press('Enter');
      await sleep(400); await peint(); anchor(141.5); await shot('q3_envoyee');
      await attendreDebut(p0); await peint(); anchor(162.0); await shot('q3_debut');
      await attendreReponse(n); anchor(168.0); await shot('q3_reponse');
    },

    async question4() {
      const page = P();
      await clickAt(176.25, champ(), { dur: 0.6 });
      await coller(177.1, 'Dis-moi ce que tu peux faire');   // jamais envoyée, comme dans l'original
      await hoverAt(177.75, null, { xy: { x: 1300, y: 420 }, dur: 0.6 });
      await at(182.3); anchor(182.3); await shot('fin');
    },
  };
};
