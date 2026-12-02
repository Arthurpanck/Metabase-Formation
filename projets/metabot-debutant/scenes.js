/**
 * « Metabot, votre assistant pour prendre en main Metabase » : création originale (Débutant), Metabase 0.65.8 FR,
 * thème clair, avec un VRAI Metabot (fournisseur Anthropic, modèle Haiku 5.5, réglé hors caméra par preparer_donnees.py).
 * Les instants t sont ceux de script_fr.json (référence de tempo) ; composer.py recale l'image sur les ancres.
 *
 *   0 - 31     carte de titre animée (montage.cartes) ; l'accueil est figé derrière
 *  31 - 66     ouvrir Metabot (bouton à côté de la recherche) ; Q1 « quelles données puis-je explorer ? » ;
 *              Q2 « comment je fais pour voir le nombre de commandes par mois ? » -> graphique créé
 *  66 - 79     « Éditeur » : les étapes choisies par Metabot (table, Résumer)
 *  79 - 115    depuis l'éditeur : Q3 regroupement utile (-> source des clients), Q4 filtre « plus de 100 $ » ; « Éditeur »
 * 115 - 157    Q5 colonne personnalisée « Type de client » (condition + dates) ; « Éditeur » -> clic sur la colonne : formule
 * 157 - 183    Q6 une courbe par mois et par type de client ; bandeau « Metabot n'est pas parfait » ; « Éditeur »
 * 183 - fin    carte de récapitulatif (montage.cartes), puis ajouter_fin.py
 *
 * Les réponses de l'IA varient : le texte de la voix ne les cite pas mot pour mot. Les ancres posées à l'APPARITION de
 * chaque réponse absorbent la latence (3 à 20 s) au montage. SANS_IA=1 : s'arrête avant le premier envoi (crédits).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, recaler } = M;
  const P = () => M.page;
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80))))).catch(() => {});
  const visible = (loc) => loc.filter({ visible: true }).first();
  const champ = () => P().locator('.ProseMirror').filter({ visible: true }).last();
  const pouces = () => P().getByRole('button', { name: 'thumbs_up icon' }).count();
  const editeurBtn = () => visible(P().getByRole('button', { name: /Éditeur$/ }));
  const metabotBtn = () => visible(P().getByRole('button', { name: /Discuter avec Metabot/ }));

  /** réponse de Metabot terminée = un pouce « thumbs_up » de plus */
  async function attendreReponse(avant, max = 150000) {
    const t = Date.now();
    while (Date.now() - t < max) { if (await pouces() > avant) break; await sleep(250); }
    if (await pouces() <= avant) throw new Error('Metabot n\'a pas répondu en ' + max / 1000 + ' s');
    await peint();
  }
  /** frappe régulière d'une question (≈ 32 car./s), ancrée au début et à la fin */
  async function taper(t, texte) {
    await at(t); anchor(t);
    await P().keyboard.type(texte, { delay: M.DEBUG ? 0 : 22 });
    await peint(); anchor(t + texte.length / 32);
  }
  /** envoie la question à t, puis attend la fin de la réponse ; ancre t_rep à l'apparition de la réponse */
  async function envoyer(t, t_rep, attendreGraphique = false) {
    const page = P();
    const n = await pouces();
    if (process.env.SANS_IA) { await shot('sans_ia'); throw new Error('SANS_IA : arrêt avant l\'envoi'); }
    const url0 = page.url();
    await at(t); anchor(t); await page.keyboard.press('Enter');
    await sleep(300); await peint(); anchor(t + 0.2);
    if (attendreGraphique) {
      const t0 = Date.now();
      while (Date.now() - t0 < 150000 && page.url() === url0) await sleep(200);
      await page.locator('.echarts-for-react, [data-testid="query-visualization-root"] svg').first().waitFor({ timeout: 60000 }).catch(() => {});
    }
    await attendreReponse(n);
    await sleep(500); await peint(); anchor(t_rep);
  }
  async function ouvrirEditeur(t) {
    const page = P();
    await hoverAt(t - 0.6, editeurBtn(), { dur: 0.6 });
    await clickAt(t, editeurBtn(), { dur: 0.1 });
    await visible(page.getByText('Résumer', { exact: true })).waitFor({ timeout: 20000 });
    await sleep(300); await peint(); anchor(t + 0.3);
  }

  // texte indicatif du champ non traduit en 0.65.8 (« Ask about your data. Type @ to mention items. ») -> CSS (réécrire
  // l'attribut boucle avec ProseMirror, PIÈGES v65) ; « Data source used » -> nœud texte exact
  const traduire = () => P().evaluate(() => {
    const f = new CSSStyleSheet();
    f.replaceSync('[data-placeholder="Ask about your data. Type @ to mention items."]::before' +
      '{ content: "Posez une question. Tapez @ pour mentionner un élément." !important; }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, f];
    const T = { 'Data source used': 'Source de données utilisée', 'Data sources used': 'Sources de données utilisées', 'Give feedback': 'Donner un avis' };
    const fix = (r) => { if (!r) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const k = n.data.trim(); if (T[k] && !n.parentElement?.closest('[contenteditable=true]')) n.data = n.data.replace(k, T[k]); } };
    fix(document.body);
    new MutationObserver(ms => { for (const m of ms) {
      if (m.type === 'characterData') { fix(m.target.parentNode); continue; }
      for (const a of m.addedNodes) fix(a.nodeType === 3 ? a.parentNode : a); } })
      .observe(document.body, { subtree: true, childList: true, characterData: true });
  });

  /** traduction 0.65.x : chaînes abîmées du dictionnaire (« C''est ici… », caractères de contrôle), comme 072/081 */
  async function corrigerTraduction(page) {
    const origine = new URL(M.cfg.base).origin;
    const corrige = (x) => x.replace(/^0\u00199ms$/, '0 ms').replace(/''/g, "'")
      .replace(/\u0000([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/([A-Za-zé])[\u0000\u0002\u0019]([A-Za-zé])/g, '$1’$2').replace(/[\u0000\u000f]([?!:;»])/g, ' $1')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ');
    await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json);
            for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs))
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(s => typeof s === 'string' ? corrige(s) : s);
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
      await page.goto(M.cfg.base + '/');
      await visible(page.getByRole('button', { name: 'Nouveau' })).waitFor({ timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await traduire();
      await moveTo(800, 560, 0.05); await sleep(M.DEBUG ? 300 : 2500);
      recaler(0); anchor(0); await shot('accueil');
    },

    async ouvrir() {
      const page = P();
      // 32-38,5 : « cliquez sur cette icône, à côté de la recherche, ou tapez Ctrl + E »
      await hoverAt(33.4, visible(page.getByRole('button', { name: 'Search' })), { dur: 1.0 });
      await hoverAt(35.2, metabotBtn(), { dur: 0.8 });
      await shot('infobulle');
      await clickAt(36.9, metabotBtn(), { dur: 0.1 });
      await champ().waitFor({ timeout: 15000 }); await peint(); anchor(37.2); await shot('panneau');
    },

    async q1Donnees() {
      // 39-45,5 : « quelles données puis-je explorer ici ? »
      await clickAt(39.6, champ(), { dur: 0.6 });
      await taper(40.3, 'Je débute dans Metabase : quelles données puis-je explorer ici ?');
      await envoyer(43.4, 45.4);
      await shot('q1');
      // 45,5-53 : la réponse (liste des tables) : le curseur la parcourt
      await hoverAt(47.0, null, { xy: { x: 1300, y: 330 }, dur: 1.0 });
      await hoverAt(50.5, null, { xy: { x: 1300, y: 470 }, dur: 1.5 });
    },

    async q2Graphique() {
      const page = P();
      // 53,5-60,5 : « comment je fais pour voir le nombre de commandes par mois ? » -> graphique
      await clickAt(54.0, champ(), { dur: 0.6 });
      await taper(54.7, 'Comment je fais pour voir le nombre de commandes par mois ?');
      await envoyer(57.6, 60.4, true);
      await shot('q2');
      await hoverAt(62.5, null, { xy: { x: 560, y: 420 }, dur: 1.0 });
    },

    async editeur1() {
      const page = P();
      // 66,5-79 : « j'ouvre l'Éditeur : la table Commandes, puis Résumer : le nombre, par mois »
      await ouvrirEditeur(68.2);
      await shot('editeur1');
      if (M.DEBUG) await M.dump();
      await hoverAt(72.6, visible(page.getByText('Commandes', { exact: true })), { dur: 0.9 });
      await hoverAt(75.4, visible(page.getByText(/^Nombre/)), { dur: 0.9 });
      await hoverAt(77.0, visible(page.getByText(/^Date de commande/)), { dur: 0.8 });
    },

    async q3Regroupement() {
      // 79,5-91 : « d'où viennent ces commandes … je le demande, depuis l'éditeur »
      await clickAt(83.0, champ(), { dur: 0.8 });
      await taper(83.8, "Je veux savoir d'où viennent ces commandes. Ajoute un regroupement utile.");
      await envoyer(89.6, 91.0, true);
      await shot('q3');
      await hoverAt(93.5, visible(P().getByText('Organic', { exact: true }).or(P().getByText('Facebook', { exact: true }))), { dur: 1.0 });
      await hoverAt(97.0, null, { xy: { x: 600, y: 470 }, dur: 1.0 });
    },

    async q4Filtre() {
      // 99,5-106,5 : « un filtre se demande de la même façon : seulement les commandes de plus de 100 $ »
      // (pas « l'année dernière » : 2025 = début des données, tous les clients y sont « Nouveau » à la question suivante)
      await clickAt(100.0, champ(), { dur: 0.6 });
      await taper(100.7, 'Garde seulement les commandes de plus de 100 $.');
      await envoyer(103.3, 105.6, true);
      await shot('q4');
      // 106,5-115 : « dans l'éditeur, je retrouve le filtre et le nouveau regroupement »
      await ouvrirEditeur(107.6);
      await shot('editeur2');
      if (M.DEBUG) await M.dump();
      const page = P();
      await hoverAt(110.0, visible(page.getByText(/^Total est/)), { dur: 0.9 });
      await hoverAt(112.4, visible(page.getByText(/Source$/)), { dur: 0.9 });
    },

    async q5Colonne() {
      // 115,5-133,5 : colonne personnalisée « Type de client »
      await clickAt(118.2, champ(), { dur: 0.8 });
      await taper(119.2, 'Ajoute une colonne personnalisée « Type de client » : « Fidèle » si le client était inscrit depuis plus d\'un an à la date de la commande, sinon « Nouveau ». Puis compte les commandes par type de client.');
      await envoyer(132.4, 134.2, true);
      await shot('q5');
      await hoverAt(136.5, null, { xy: { x: 560, y: 450 }, dur: 1.0 });
    },

    async formule() {
      const page = P();
      // 140,5-157 : « Éditeur », clic sur la colonne : la formule
      await ouvrirEditeur(141.4);
      if (M.DEBUG) await M.dump();
      const col = visible(page.getByTestId('notebook-cell-item').filter({ hasText: 'Type de client' })
        .or(page.getByText('Type de client', { exact: true })));
      await hoverAt(143.6, col, { dur: 0.8 });
      await clickAt(144.2, col, { dur: 0.1 });
      await visible(page.locator('.cm-content')).waitFor({ timeout: 15000 });
      await sleep(300); await peint(); anchor(144.5); await shot('formule');
      if (M.DEBUG) await M.dump();
      await hoverAt(146.5, visible(page.locator('.cm-content')), { dur: 1.0, ox: 0.3 });
      await hoverAt(150.0, visible(page.locator('.cm-content')), { dur: 1.2, ox: 0.6 });
      await at(155.6); await page.keyboard.press('Escape');
      await sleep(300); anchor(155.8);
      await moveTo(700, 640, M.DEBUG ? 0.05 : 0.6);
    },

    async q6Barres() {
      const page = P();
      // 157-174 : une courbe par type de client (« barres empilées » : Metabot ne règle pas l'empilement, il renvoie au réglage)
      await clickAt(159.0, champ(), { dur: 0.8 });
      await taper(159.8, 'Montre l\'évolution des commandes par mois, avec une courbe par type de client.');
      await envoyer(165.0, 167.0, true);
      await shot('q6');
      await hoverAt(169.5, null, { xy: { x: 640, y: 420 }, dur: 1.0 });
      // 174-183 : « Metabot n'est pas parfait. Vérifiez toujours ses résultats, par exemple dans l'éditeur »
      const bandeau = visible(page.getByText(/n.est pas parfait/));
      await hoverAt(176.4, bandeau, { dur: 1.0, oy: 1.0, dy: 14 });
      await shot('bandeau');
      await hoverAt(180.4, editeurBtn(), { dur: 1.0 });
      await at(183.3); anchor(183.3); await shot('fin');
    },
  };
};
