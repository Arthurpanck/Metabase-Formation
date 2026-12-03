/**
 * « Metabot et SQL » : création originale (Avancé), fusion et refonte des vidéos 09 (Metabot) et 10 (génération SQL).
 * Metabase 0.65.8 FR, thème clair, VRAI Metabot (fournisseur Anthropic, Haiku 5.5, réglé hors caméra) ; aucune page
 * d'administration n'est filmée. Les instants t sont ceux de script_fr.json ; composer.py recale l'image sur les ancres.
 *
 *   0 - 27     carte de titre animée (montage.cartes) ; accueil figé derrière
 *  27 - 73     « Nouveau » → « Requête SQL » ; Ctrl + Shift + I ; « @Comm » → Commandes ; invite ; envoi ;
 *              proposition en vert (jointure Produits) ; ✓ accepter ; ▶ exécuter
 *  73 - 94     modifier : curseur en fin de requête, Ctrl + Shift + I, « ajoute le panier moyen » ; différences ; ✓ ; ▶
 *  94 - 111    chat (bouton Metabot) : « Explique cette requête… »
 * 111 - 133    chat : « Remplace l'année par une variable SQL… » → proposition dans l'éditeur → ✓ → champ de variable → 2027 → ▶
 * 133 - 159    requête fautive (CATEGORY sans jointure) → erreur → « Laissez Metabot le corriger » → ✓ → ▶
 * 159 - fin    carte de récapitulatif (montage.cartes), puis ajouter_fin.py
 * SANS_IA=1 : s'arrête avant le premier envoi à l'IA (crédits).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, recaler } = M;
  const P = () => M.page;
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80))))).catch(() => {});
  const visible = (loc) => loc.filter({ visible: true }).first();
  const editeur = () => P().locator('.cm-content').first();
  const boite = () => P().getByTestId('metabot-inline-sql-generate');
  const accepter = () => visible(P().getByTestId('accept-proposed-changes-button').or(P().getByRole('button', { name: 'check icon' })));
  const executer = () => visible(P().getByTestId('run-button'));
  const chat = () => P().locator('.ProseMirror').filter({ visible: true }).last();
  const pouces = () => P().getByRole('button', { name: 'thumbs_up icon' }).count();
  const sansIA = async () => { if (process.env.SANS_IA) { await shot('sans_ia'); throw new Error('SANS_IA : arrêt avant l\'envoi'); } };

  async function taper(t, texte) {
    await at(t); anchor(t);
    await P().keyboard.type(texte, { delay: M.DEBUG ? 0 : 22 });
    await peint(); anchor(t + texte.length / 32);
  }
  /** attend la proposition de Metabot dans l'éditeur (✓) ; ancre t_rep à son apparition */
  async function attendreProposition(t_rep) {
    await accepter().waitFor({ timeout: 180000 });
    await sleep(600); await peint(); anchor(t_rep);
  }
  async function accepterEtExecuter(tAcc, tRun) {
    const page = P();
    await hoverAt(tAcc - 0.6, accepter(), { dur: 0.6 });
    await clickAt(tAcc, accepter(), { dur: 0.1 });
    await page.getByTestId('accept-proposed-changes-button').filter({ visible: true }).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
    await sleep(200); anchor(tAcc + 0.2);
    await hoverAt(tRun - 0.6, executer(), { dur: 0.6 });
    await clickAt(tRun, executer(), { dur: 0.1 });
    await resultatsOK();
    await sleep(300); await peint(); anchor(tRun + 0.4);
  }
  /** résultats visibles et aucune erreur (sinon la prise est à refaire : réponse de l'IA inutilisable) */
  async function resultatsOK() {
    const page = P();
    await page.locator('[data-testid="cell-data"]').filter({ visible: true }).first().waitFor({ timeout: 30000 });
    await sleep(400);
    if (await page.getByText(/Une erreur s.est produite dans votre requête/).filter({ visible: true }).count())
      throw new Error('erreur SQL après exécution : prise à refaire');
  }
  async function ouvrirBoite(t) {
    const page = P();
    await at(t); await page.keyboard.press('Control+Shift+KeyI');
    await boite().waitFor({ timeout: 15000 }); await sleep(500); await peint(); anchor(t + 0.2);
  }

  /** traduction 0.65.x : chaînes abîmées (« C''est ici… », caractères de contrôle), comme 072/081 */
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
  // texte indicatif du chat non traduit en 0.65.8 -> CSS ; « Data source used » -> nœud texte (PIÈGES v65)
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

  return {
    async depart() {
      const page = P();
      await corrigerTraduction(page);
      await page.goto(M.cfg.base + '/');
      await visible(page.getByRole('button', { name: 'Nouveau' })).waitFor({ timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await traduire();
      await moveTo(900, 560, 0.05); await sleep(M.DEBUG ? 300 : 2500);
      recaler(0); anchor(0); await shot('accueil');
    },

    async nouvelleRequete() {
      const page = P();
      // 27,5-32,5 : « Nouveau », puis « Requête SQL »
      const nouveau = visible(page.getByRole('button', { name: 'Nouveau' }));
      await hoverAt(28.4, nouveau, { dur: 0.9 });
      await clickAt(28.8, nouveau, { dur: 0.1 });
      const sql = visible(page.getByRole('menuitem', { name: /Requête SQL/ }));
      await sql.waitFor(); await peint(); anchor(29.0);
      await hoverAt(30.0, sql, { dur: 0.6 });
      await clickAt(30.4, sql, { dur: 0.1 });
      await editeur().waitFor({ timeout: 20000 });
      await visible(page.getByText(/^8 tables$/)).waitFor({ timeout: 20000 }).catch(() => {});
      await sleep(300); await peint(); anchor(30.8); await shot('editeur');
      if (M.DEBUG) await M.dump();
      // panneau « référence des données » ouvert d'office : refermé par son bouton de la barre de l'éditeur (la croix du
      // panneau n'est pas un bouton), place pour le chat plus tard
      // (élément <a> sans href, donc sans rôle : par son aria-label ; l'en-tête du panneau porte le même nom)
      const refs = page.locator('a[aria-label="En savoir plus sur vos données"]');
      let ref = refs.first();
      for (let i = 0; i < await refs.count(); i++) { const b = await refs.nth(i).boundingBox(); if (b && b.x < 1200) { ref = refs.nth(i); break; } }
      await clickAt(31.7, ref, { dur: 0.6 });
      await page.getByText(/^8 tables$/).filter({ visible: true }).first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      await sleep(300); anchor(31.9);
    },

    async generer() {
      const page = P();
      // 32,5-38 : Ctrl + Shift + I
      await clickAt(33.6, editeur(), { dur: 0.7, ox: 0.3, oy: 0.2 });
      await ouvrirBoite(35.2);
      await shot('boite');
      // 38-45,5 : « @ » + « Comm » -> Commandes
      await taper(39.0, '@Comm');
      const opt = visible(page.getByRole('menuitem', { name: /Commandes/ }));
      await opt.waitFor({ timeout: 10000 }); await peint(); anchor(39.4); await shot('mention');
      await hoverAt(41.0, opt, { dur: 0.6 });
      await clickAt(41.6, opt, { dur: 0.1 });
      await sleep(200); anchor(41.8);
      await moveTo(700, 420, M.DEBUG ? 0.05 : 0.8);
      // 45,5-54,3 : l'invite
      await taper(46.6, " le chiffre d'affaires et le nombre de commandes par catégorie de produit, en 2026");
      await shot('invite');
      await sansIA();
      await hoverAt(54.0, boite(), { dur: 0.8 });
      await clickAt(54.6, boite(), { dur: 0.1 });
      anchor(54.7);
      await moveTo(520, 330, M.DEBUG ? 0.05 : 0.6);
      await attendreProposition(56.4);
      await shot('proposition');
      // 56,5-63,5 : la jointure
      await hoverAt(58.8, visible(page.locator('.cm-line').filter({ hasText: /JOIN/ })), { dur: 1.0, ox: 0.15 });
      await hoverAt(61.5, visible(page.locator('.cm-line').filter({ hasText: /GROUP BY/ })), { dur: 1.0, ox: 0.15 });
      // 63,5-73 : accepter, exécuter
      await accepterEtExecuter(64.6, 66.3);
      await shot('resultats1');
      await hoverAt(68.6, null, { xy: { x: 760, y: 600 }, dur: 1.0 });   // à droite du tableau (v1 : survol de l'en-tête « Catégorie » = fiche)
      await hoverAt(71.0, null, { xy: { x: 620, y: 700 }, dur: 1.0 });
    },

    async modifier() {
      const page = P();
      // 73-82,5 : curseur en fin de requête, Ctrl + Shift + I, « ajoute le panier moyen »
      const derniere = page.locator('.cm-line').last();
      await clickAt(74.8, derniere, { dur: 0.8, ox: 0.95 });
      await page.keyboard.press('Control+End');
      await ouvrirBoite(76.0);
      await clickAt(76.9, visible(page.locator('.ProseMirror')), { dur: 0.4 });
      await taper(77.4, 'ajoute le panier moyen');
      await hoverAt(79.6, boite(), { dur: 0.7 });
      await clickAt(80.2, boite(), { dur: 0.1 });
      anchor(80.3);
      await moveTo(560, 300, M.DEBUG ? 0.05 : 0.6);
      await attendreProposition(82.4);
      await shot('differences');
      await hoverAt(84.6, visible(page.locator('.cm-line').filter({ hasText: /anier/ })), { dur: 1.0, ox: 0.2 });
      await hoverAt(87.4, null, { xy: { x: 600, y: 330 }, dur: 1.0 });
      // 89,5-94,5 : accepter, exécuter
      await accepterEtExecuter(90.4, 91.8);
      await shot('resultats2');
      await hoverAt(93.4, visible(page.getByText(/anier/).filter({ visible: true })), { dur: 0.8 });
    },

    async expliquer() {
      const page = P();
      // 94,5-102,5 : chat (bouton Metabot) : « Explique cette requête »
      const btn = visible(page.getByRole('button', { name: /Discuter avec Metabot/ }));
      await hoverAt(97.0, btn, { dur: 1.0 });
      await clickAt(97.6, btn, { dur: 0.1 });
      await chat().waitFor({ timeout: 15000 }); await sleep(300); await peint(); anchor(98.0); await shot('chat');
      await traduire();
      await clickAt(98.7, chat(), { dur: 0.5 });
      await taper(99.2, 'Explique cette requête simplement, étape par étape.');
      const n = await pouces();
      await at(101.4); anchor(101.4); await page.keyboard.press('Enter');
      await sleep(300); anchor(101.6);
      const t0 = Date.now();
      while (Date.now() - t0 < 150000 && (await pouces()) <= n) await sleep(250);
      await sleep(500); await peint(); anchor(102.6); await shot('explication');
      await hoverAt(104.8, null, { xy: { x: 1340, y: 300 }, dur: 1.0 });
      await hoverAt(108.0, null, { xy: { x: 1340, y: 480 }, dur: 1.5 });
    },

    async variable() {
      const page = P();
      // 111,5-127 : « remplace l'année par une variable SQL » -> proposition dans l'éditeur -> ✓ -> champ
      await clickAt(112.8, chat(), { dur: 0.6 });
      await taper(113.5, "Remplace le filtre sur 2026 par une variable SQL nommée annee, comparée à l'année de CREATED_AT.");
      const n = await pouces();
      await at(117.6); anchor(117.6); await page.keyboard.press('Enter');
      await sleep(300); anchor(117.8);
      await moveTo(560, 330, M.DEBUG ? 0.05 : 0.6);
      await attendreProposition(119.4);
      const t0 = Date.now();
      while (Date.now() - t0 < 150000 && (await pouces()) <= n) await sleep(250);
      await sleep(400); await peint(); anchor(121.0); await shot('variable_proposee');
      if (M.DEBUG) await M.dump();
      await hoverAt(121.5, accepter(), { dur: 0.5 });
      await clickAt(122.3, accepter(), { dur: 0.1 });   // « J'accepte » (QA : clic trop tard, pendant le dézoom)
      const champ = visible(page.getByPlaceholder(/annee|Annee|Année/i).or(page.locator('[data-testid="parameter-value-widget-target"], fieldset input')));
      await champ.waitFor({ timeout: 15000 }); await sleep(300); await peint(); anchor(122.6); await shot('champ_variable');
      // type « Nombre », comme le conseille la réponse de Metabot (QA : le chat disait Nombre, le panneau restait sur Texte)
      const type = visible(page.getByRole('textbox', { name: 'Type de variable' }));
      await hoverAt(124.4, type, { dur: 0.8 });
      await clickAt(124.8, type, { dur: 0.1 });
      const nombre = visible(page.getByRole('option', { name: 'Nombre' }));
      await nombre.waitFor({ timeout: 10000 }); await peint(); anchor(125.0);
      await hoverAt(125.6, nombre, { dur: 0.5 });
      await clickAt(125.9, nombre, { dur: 0.1 });
      await sleep(300); anchor(126.1);
      // 127-133,5 : 2027, exécuter
      await clickAt(127.9, champ, { dur: 0.7 });
      await taper(128.5, '2027');
      await page.keyboard.press('Tab').catch(() => {});
      await hoverAt(129.9, executer(), { dur: 0.6 });
      await clickAt(130.4, executer(), { dur: 0.1 });
      await resultatsOK();
      await sleep(400); await peint(); anchor(130.8); await shot('resultats2027');
      await hoverAt(132.2, null, { xy: { x: 520, y: 700 }, dur: 0.8 });
    },

    async corriger() {
      const page = P();
      // 133,5-145,5 : autre requête, fautive (CATEGORY n'est pas dans ORDERS)
      await clickAt(136.0, editeur(), { dur: 0.7, ox: 0.4, oy: 0.3 });   // « je remplace la requête »
      await page.keyboard.press('Control+A');
      await at(136.4); anchor(136.4);
      await page.keyboard.insertText('SELECT\n  CATEGORY,\n  COUNT(*) AS NOMBRE\nFROM\n  ORDERS\nGROUP BY\n  CATEGORY');
      await sleep(150); await page.keyboard.press('Escape');   // liste d'autocomplétion ouverte par le collage
      await sleep(200); await peint(); anchor(136.6); await shot('requete_fautive');
      await hoverAt(141.6, executer(), { dur: 0.8 });
      await clickAt(142.2, executer(), { dur: 0.1 });
      const corr = visible(page.getByRole('button', { name: /Laissez Metabot le corriger/ }));
      await corr.waitFor({ timeout: 30000 }); await sleep(300); await peint(); anchor(142.7); await shot('erreur');
      if (M.DEBUG) await M.dump();
      // 145,5-151,5 : « Laissez Metabot le corriger »
      await hoverAt(147.8, corr, { dur: 0.8 });
      await sansIA();
      await clickAt(148.6, corr, { dur: 0.1 });
      anchor(148.7);
      await moveTo(560, 300, M.DEBUG ? 0.05 : 0.6);
      await attendreProposition(151.3);
      await shot('correction');
      await hoverAt(152.8, visible(page.locator('.cm-line').filter({ hasText: /JOIN/ })), { dur: 0.9, ox: 0.2 });
      await accepterEtExecuter(154.6, 155.6);   // résultats avant « ça fonctionne » (QA)
      await shot('resultats_corriges');
      await hoverAt(158.2, null, { xy: { x: 600, y: 700 }, dur: 0.6 });
      await at(159.2); anchor(159.2); await shot('fin');
    },
  };
};
