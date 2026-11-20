/**
 * « New in Metabase 51: Multiple time breakouts » (072) rejoué dans Metabase 0.65.6.2 en français.
 *   0 → 6,5   face cam de l'original : remplacée au montage par une carte titre animée (fenêtre absente) ;
 *   6,5 → 15  question enregistrée « Graphique annuel » (somme de Total par Created At: Année et Mois de l'année) :
 *             survol de la légende puis des barres ;
 *   15 → 31   Nouveau → Question → Orders → Nombre de lignes, Created At: Année + Created At: Mois de l'année → Visualiser → Barres ;
 *   31 → 58,9 Nouveau → Question → Analytic Events → Nombre de lignes, Timestamp: Jour de la semaine + Heure de la journée →
 *             Visualiser → Tableau croisé dynamique → options → Mise en forme conditionnelle → Plage de couleurs violette → Terminé.
 * Écarts de version : choix de la table en deux temps (Sample Database puis la table : la 0.65 n'ouvre pas sur les récents) ;
 * le sous-menu temporel s'ouvre par le bouton « par mois » de la colonne (survol seul dans la 0.51).
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevé à 4 images/s).
 */
module.exports = (M) => {
  const { at, anchor, clickAt, hoverAt, moveTo, sleep, shot, log, box } = M;
  const P = () => M.page;
  const base = M.cfg.base || 'http://localhost:3000';
  // px de l'original (fenêtre x 210, y 118, largeur 1500) -> px CSS du viewport (1600)
  const K = 1600 / 1500, css = (x, y) => ({ x: (x - 210) * K, y: (y - 118) * K });
  const vers = (t, x, y, dur = 0.5) => hoverAt(t, null, { xy: css(x, y), dur });
  const pop = () => P().locator('[data-element-id="mantine-popover"]').filter({ visible: true }).last();

  /** traduction 0.65.6.2 : caractères nuls à la place d'espaces insécables / accents (« concernées▯? ») */
  async function corrigerTraduction(page) {
    const origine = new URL(base).origin;
    const corrige = (x) => x.replace(/\u0000([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/([A-Za-zé])\u0000([A-Za-zé])/g, '$1’$2').replace(/\u0000([?!:;»])/g, ' $1').replace(/\u0000/g, ' ')
      .replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f]/g, '\u00a0');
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
  /** masque le bouton « Modifié il y a … par … » sous le titre (absent de l'original) : CSSOM dans un MutationObserver */
  async function masquerRevision() {
    await P().evaluate(() => {
      const f = () => document.querySelectorAll('button').forEach(e => {
        if (/^Modifié il y a/.test((e.textContent || '').trim())) e.style.visibility = 'hidden'; });
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  /** lien à URL très longue : bulle d'état de Chrome au survol -> href court (navigation par le routeur) */
  const hrefCourt = (loc, h) => loc.evaluate((e, h) => { const a = e.closest('a') || e.querySelector('a'); if (a && a.getAttribute('href')) a.setAttribute('href', h); }, h).catch(() => {});

  const nouveau = () => P().getByRole('button', { name: 'Nouveau' }).first();
  const fonction = () => P().getByText('Choisissez une fonction ou une métrique');
  const regrouper = () => P().getByText('Choisissez une colonne pour regrouper par');
  const plus = () => P().getByTestId('breakout-step').getByLabel('add icon');
  const colonne = (nom) => pop().getByRole('option', { name: nom }).first();
  const compartiment = () => pop().getByRole('button', { name: 'Compartiment temporel' }).first();
  const unite = (nom) => P().getByRole('menuitem', { name: nom, exact: true });
  const plusUnites = () => P().getByRole('button', { name: /^Plus…/ }).first();
  const visualiser = () => P().getByRole('button', { name: 'Visualiser' });
  const visualisation = () => P().getByText('Visualisation', { exact: true }).last();

  /** Nouveau → Question → Sample Database → table */
  async function nouvelleQuestion(tNouveau, tQuestion, tTable, table) {
    const page = P();
    await hoverAt(tNouveau - 0.1, nouveau(), { dur: 0.6 });
    await clickAt(tNouveau, nouveau(), { dur: 0.1 });
    const q = page.getByRole('menuitem', { name: 'Question' });
    await q.waitFor(); await hrefCourt(q, '/question/notebook');
    await hoverAt(tQuestion - 0.1, q, { dur: 0.5 });
    await clickAt(tQuestion, q, { dur: 0.1 });
    const sd = page.getByRole('menuitem', { name: /Sample Database/ }).first();
    await sd.waitFor({ timeout: 20000 }); anchor(tQuestion + 0.25);
    await shot('donnees');
    // étape en plus de la 0.65 (base puis table), faite vite
    await clickAt(tTable - 0.45, sd, { dur: 0.25 });
    const tb = page.getByRole('menuitem', { name: new RegExp(table) }).first();
    await tb.waitFor({ timeout: 15000 }); await shot('tables');
    await clickAt(tTable, tb, { dur: 0.2 });
    await fonction().waitFor({ timeout: 20000 });
    await sleep(100); anchor(tTable + 0.3); await shot('editeur');
  }
  /** colonne → bouton du compartiment → (Plus…) → unité */
  async function regroupement(tCol, tBucket, tPlus, tUnite, col, nom) {
    await hoverAt(tCol, colonne(col), { ox: 0.3, dur: 0.4 });
    await clickAt(tBucket, compartiment(), { dur: 0.25 });
    await unite('Année').waitFor({ timeout: 5000 });
    if (tPlus) { await clickAt(tPlus, plusUnites(), { dur: 0.3 }); await unite(nom).waitFor({ timeout: 5000 }); }
    await shot('unites');
    await clickAt(tUnite, unite(nom), { dur: 0.3 });
  }

  return {
    async debut() {
      const page = P();
      await corrigerTraduction(page);
      await page.reload();
      await page.getByText('Graphique annuel').first().waitFor({ timeout: 30000 });
      await page.getByText('Affichage de 49 lignes').first().waitFor({ timeout: 30000 }).catch(() => {});
      await masquerRevision();
      // la 0.65 ouvre la barre de navigation (absente de l'original) : raccourci « [ »
      if (await page.getByRole('link', { name: /Accueil$/ }).first().isVisible().catch(() => false)) { await page.mouse.click(css(900, 192).x, css(900, 192).y); await page.keyboard.press('['); await sleep(600); }
      await moveTo(css(1650, 220).x, css(1650, 220).y, 0.05);   // curseur hors des barres (pas d'infobulle)
      await sleep(1500);
      M.recaler(0); anchor(0); await shot('depart');
    },
    // 9 → 15 : légende des années puis balayage des barres
    async legende() {
      const page = P();
      const ann = (a) => page.getByText(a, { exact: true }).first();
      await vers(9.4, 300, 300, 0.8);
      await hoverAt(9.9, ann('2025'), { dur: 0.45 }); await shot('l2025');
      await hoverAt(10.25, ann('2026'), { dur: 0.3 });
      await hoverAt(10.5, ann('2027'), { dur: 0.22 });
      await hoverAt(10.75, ann('2028'), { dur: 0.22 });
      await hoverAt(11.0, ann('2029'), { dur: 0.22 }); await shot('l2029');
      await vers(11.75, 420, 700, 0.6);
      await vers(12.4, 900, 680, 0.6); await shot('barres');
      await vers(13.3, 1520, 640, 0.85);
      await vers(14.4, 1600, 400, 0.9);
    },
    // 15 → 25,5 : nouvelle question sur Orders, Année + Mois de l'année
    async orders() {
      await nouvelleQuestion(15.6, 16.4, 17.35, 'Orders');
      await hoverAt(18.25, fonction(), { dur: 0.7 });
      await clickAt(18.3, fonction(), { dur: 0.05 });
      const nb = pop().getByRole('option', { name: 'Nombre de lignes' }).first();
      await nb.waitFor(); await shot('fonctions');
      await hoverAt(18.95, nb, { dur: 0.45 });
      await clickAt(19.1, nb, { dur: 0.1 });
      await P().getByTestId('aggregate-step').getByText('Nombre', { exact: true }).first().waitFor().catch(() => {});
      await hoverAt(19.8, regrouper(), { dur: 0.5 });
      await clickAt(19.95, regrouper(), { dur: 0.1 });
      await colonne('Created At').waitFor(); await shot('colonnes');
      await regroupement(20.7, 21.15, null, 21.55, 'Created At', 'Année');
      await P().getByText('Created At: Année', { exact: true }).first().waitFor(); await shot('annee');
      await hoverAt(22.2, plus(), { dur: 0.5 });
      await clickAt(22.3, plus(), { dur: 0.1 });
      await colonne('Created At').waitFor();
      await regroupement(22.75, 23.3, 23.8, 24.3, 'Created At', 'Mois de l’année');
      await P().getByText('Created At: Mois de l’année', { exact: true }).first().waitFor(); await shot('deux_regroupements');
      await hoverAt(25.4, visualiser(), { dur: 0.7 });
      await clickAt(25.5, visualiser(), { dur: 0.1 });
      await P().getByText('Affichage de 49 lignes').first().waitFor({ timeout: 30000 });
      await sleep(250); anchor(26.0); await shot('courbes');
    },
    // 26 → 31 : Visualisation → Barres
    async barres() {
      await vers(26.5, 270, 640, 0.5);
      await hoverAt(27.0, visualisation(), { dur: 0.5 });
      await clickAt(27.15, visualisation(), { dur: 0.1 });
      const barres = P().getByRole('button', { name: 'bar icon' }).first();
      await barres.waitFor(); anchor(27.4); await shot('types');
      await hoverAt(28.1, barres, { dur: 0.6 });
      await clickAt(28.2, barres, { dur: 0.1 });
      await sleep(400); anchor(28.5); await shot('barres');
      await vers(30.0, 330, 330, 1.0);
    },
    // 31 → 45,5 : nouvelle question sur Analytic Events, Jour de la semaine + Heure de la journée
    async evenements() {
      await vers(31.75, 1200, 250, 1.0);
      await nouvelleQuestion(32.9, 34.2, 35.85, 'Analytic Events');
      await hoverAt(36.7, fonction(), { dur: 0.7 });
      await clickAt(37.3, fonction(), { dur: 0.1 });
      const nb = pop().getByRole('option', { name: 'Nombre de lignes' }).first();
      await nb.waitFor();
      await hoverAt(38.0, nb, { dur: 0.45 });
      await clickAt(38.1, nb, { dur: 0.1 });
      await hoverAt(38.75, regrouper(), { dur: 0.5 });
      await clickAt(38.85, regrouper(), { dur: 0.1 });
      await colonne('Timestamp').waitFor();
      await regroupement(39.5, 40.1, 40.7, 41.15, 'Timestamp', 'Jour de la semaine');
      await P().getByText('Timestamp: Jour de la semaine', { exact: true }).first().waitFor(); await shot('jour');
      await hoverAt(41.75, plus(), { dur: 0.45 });
      await clickAt(41.85, plus(), { dur: 0.1 });
      await colonne('Timestamp').waitFor();
      await regroupement(42.4, 42.85, 43.3, 44.1, 'Timestamp', 'Heure de la journée');
      await P().getByText('Timestamp: Heure de la journée', { exact: true }).first().waitFor(); await shot('heure');
      await hoverAt(45.25, visualiser(), { dur: 0.8 });
      await clickAt(45.4, visualiser(), { dur: 0.1 });
      await P().getByText('Affichage de 168 lignes').first().waitFor({ timeout: 30000 });
      await sleep(250); anchor(46.0); await shot('courbes2');
    },
    // 46 → 58,9 : tableau croisé, mise en forme conditionnelle violette
    async tableau() {
      const page = P();
      await vers(46.6, 300, 800, 0.5);
      await hoverAt(47.0, visualisation(), { dur: 0.4 });
      await clickAt(47.15, visualisation(), { dur: 0.1 });
      const ico = page.getByRole('button', { name: 'pivot_table icon' });
      await ico.waitFor(); anchor(47.4);
      await hoverAt(48.0, ico, { dur: 0.6 });
      await clickAt(48.15, ico, { dur: 0.1 });
      await page.getByText('Totaux des lignes', { exact: false }).first().waitFor({ timeout: 30000 });
      anchor(48.4); await shot('pivot');
      const roue = page.getByRole('option', { name: /Tableau croisé dynamique/ }).getByRole('button', { name: 'gear icon' });
      await hoverAt(49.0, roue, { dur: 0.35 });
      await clickAt(49.15, roue, { dur: 0.1 });
      const onglet = page.getByText(/^Mise en forme conditionnelle$/).first();
      await onglet.waitFor(); anchor(49.3);
      await hoverAt(49.45, onglet, { dur: 0.2 });
      await clickAt(49.55, onglet, { dur: 0.1 });
      const ajouter = page.getByRole('button', { name: /Ajouter une règle/ }).first();
      await ajouter.waitFor();
      await hoverAt(49.8, ajouter, { dur: 0.2 });
      await clickAt(49.9, ajouter, { dur: 0.1 });
      const plage = page.getByText('Plage de couleurs', { exact: true }).first();
      await plage.waitFor(); await shot('regle');
      await hoverAt(50.3, plage, { dur: 0.35 });
      await clickAt(50.4, plage, { dur: 0.1 });
      await sleep(300); await shot('plage');
      const barre = page.getByText('Couleurs', { exact: true }).first().locator('xpath=following::*[@role="button" or self::button][1]');
      await hoverAt(50.8, barre, { dur: 0.35 });
      await clickAt(50.9, barre, { dur: 0.1 });
      const violet = page.getByRole('button', { name: '#A989C5', exact: true }).first();
      await violet.waitFor(); anchor(51.05); await shot('palette');
      await hoverAt(51.3, violet, { dur: 0.3 });
      await clickAt(51.4, violet, { dur: 0.1 });
      await sleep(300); await shot('violet');
      const termine = page.getByRole('button', { name: 'Terminé', exact: true }).last();
      await vers(52.4, 330, 760, 0.7);
      await hoverAt(53.15, termine, { dur: 0.5 });
      await clickAt(53.25, termine, { dur: 0.1 });
      await page.getByRole('button', { name: 'Ajouter la règle' }).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('panneau encore ouvert'));
      if (await page.getByText('Options Tableau croisé dynamique').isVisible().catch(() => false)) {
        log('Terminé absorbé : second clic'); await termine.click();
      }
      await page.getByText('Options Tableau croisé dynamique').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('options encore visibles'));
      await sleep(200); anchor(53.5); await shot('final');
      await vers(54.2, 455, 900, 0.6);
      await at(58.86); anchor(58.86); await shot('fin');
    },
  };
};
