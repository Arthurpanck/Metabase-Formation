/**
 * « SQL parameters and filters » (042) — rejouée dans Metabase 0.65.6.2 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Plans :
 *   0 → 48,25      animation plein écran (scenes_anim.js : intro, à la place de la face cam et de ses incrustations)
 *   48,25 → 68,8   question « Nombre hebdomadaire de comptes par offre » (éditeur ouvert), sélections dans le SQL
 *   68,8 → 76,4    animation (substitution val={{placeholder}} → val='filter value')
 *   76,4 → 384,8   question « Comptes par offre » éditée sans être enregistrée (« Démarré depuis Comptes par offre ») :
 *                  variable texte, liste personnalisée, valeur requise, crochets [[ ]], variable date, cast(… as date)
 *                  (la page de documentation de l'original 379,9-383,3 n'est pas montée : on reste sur le panneau)
 *   384,8 → 434,4  animation (résumé + logo de fin)
 * Base : « Sample Database » recopiée en PostgreSQL (preparer_donnees.py) : le SQL de l'original s'exécute tel quel.
 * Fenêtre de l'original x 198-1722, y 119-961 (1524 px pour 1411 CSS) → CSS = (px − 198, py − 119) / 1,08.
 */
const path = require('path');
const ids = require(path.join(__dirname, 'ids.json'));

/** traduction officielle 0.65.6.2 : « Affichage des 2,000 lignes premiers » (Showing first ${0} + « ${0} lignes ») et
 *  apostrophes doublées ; corrigées dans le document HTML (_metabaseUserLocalization), avant le premier chargement */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  const FIX = { 'Showing first ${ 0 }': ['Affichage des premières ${ 0 }'] };
  await page.route((u) => u.origin === origine && !/^\/(api|app|anim-fr)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabaseUserLocalization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const [k, v] of Object.entries(msgs)) {
            if (FIX[k]) v.msgstr = FIX[k];
            else if (Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(s => typeof s === 'string' ? s.replace(/''/g, '’') : s);
          }
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}
/** ancres d'une coupe calées sur la grille 30 i/s (PIÈGES v22, ecart_ancres_min 0,02) */
const grille = (t) => { const k = Math.ceil(30 * t); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  // animation plein écran (sous-agent) ; tant qu'elle n'existe pas : bouchon (ancre 0 seulement)
  const fs = require('fs');
  const A = fs.existsSync(path.join(__dirname, 'scenes_anim.js')) && !process.env.SANS_ANIM ? require('./scenes_anim.js')(M)
    : { preparer: async () => {}, intro: async () => { M.recaler(0); anchor(0); }, interlude: async () => {}, resume: async () => {} };
  const css = (px, py) => ({ x: Math.round((px - 198) / 1.08), y: Math.round((py - 119) / 1.08) });
  const barre = () => P().getByTestId('native-query-top-bar');
  const panneau = () => P().getByRole('complementary').filter({ visible: true }).last();
  const executer = () => P().getByRole('button', { name: /^(Obtenir une réponse|Actualiser)$/ }).filter({ visible: true }).first();
  const ligne = (n) => P().locator('.cm-content .cm-line').nth(n - 1);
  const typeVar = () => panneau().getByRole('textbox', { name: 'Type de variable' }).last();
  const exiger = () => panneau().getByRole('switch', { name: 'Toujours exiger une valeur' }).last();
  const pistePiste = async () => { const s = exiger(); const b = await s.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };

  /** position d'un extrait du texte de la ligne n de l'éditeur (document.createRange, PIÈGES v17) :
   *  { x1, x2, y } en px CSS ; occurrence = rang de l'extrait dans la ligne */
  async function posTexte(n, extrait, occurrence = 0) {
    return ligne(n).evaluate((el, [ex, occ]) => {
      const txt = el.textContent; let i = -1;
      for (let k = 0; k <= occ; k++) i = txt.indexOf(ex, i + 1);
      if (i < 0) return null;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const r = document.createRange();
      let pos = 0, debut = null, fin = null, node;
      while ((node = walker.nextNode())) {
        const L = node.textContent.length;
        if (debut === null && i < pos + L) debut = [node, i - pos];
        if (fin === null && i + ex.length <= pos + L) { fin = [node, i + ex.length - pos]; break; }
        pos += L;
      }
      r.setStart(...debut); r.setEnd(...fin);
      const b = r.getBoundingClientRect(); return { x1: b.left, x2: b.right, y: b.top + b.height / 2 };
    }, [extrait, occurrence]);
  }
  /** clic dans l'éditeur juste avant (bord: 'debut') ou juste après (bord: 'fin') un extrait de la ligne n */
  async function clicTexte(t, n, extrait, bord, o = {}) {
    await at(t - (o.dur ?? 0.6));
    const p = await posTexte(n, extrait, o.occ || 0);
    const x = bord === 'debut' ? p.x1 + 1 : p.x2 + (o.apres ?? 1);
    await clickAt(t, null, { dur: o.dur ?? 0.6, xy: { x, y: p.y } });
  }
  /** frappe de `texte` caractère par caractère, étalée de t0 à t1 (vrais événements clavier : l'éditeur ferme les accolades) */
  async function taper(t0, t1, texte, o = {}) {
    await at(t0); anchor(t0);
    const n = texte.length;
    for (let i = 0; i < n; i++) {
      const ch = texte[i];
      if (ch === '\n') { if (o.echap !== false) await P().keyboard.press('Escape'); await P().keyboard.press('Enter'); }
      else await P().keyboard.type(ch);
      if (!M.DEBUG) await at(t0 + (t1 - t0) * (i + 1) / n);
    }
    if (o.echap !== false) await P().keyboard.press('Escape');   // ferme l'autocomplétion
    anchor(t1);
  }
  /** touches (Backspace, Delete, flèches) étalées de t0 à t1 */
  async function touches(t0, t1, cle, nb) {
    await at(t0); anchor(t0);
    for (let i = 0; i < nb; i++) { await P().keyboard.press(cle); if (!M.DEBUG) await at(t0 + (t1 - t0) * (i + 1) / nb); }
    anchor(t1);
  }
  /** texte de l'éditeur (contrôle) */
  const sql = () => P().locator('.cm-content').first().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => l.textContent).join('\n'));
  async function verifierSql(attendu, etape) {
    const s = await sql();
    if (s.trim() !== attendu.trim()) throw new Error(`SQL inattendu après ${etape} :\n${s}`);
  }
  /** exécution : clic sur le bouton, puis ancre quand le résultat (ou l'erreur) est affiché */
  async function lancer(t, attente, o = {}) {
    const rep = P().waitForResponse(r => /\/api\/dataset/.test(r.url()) && r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
    await clickAt(t, executer(), { dur: o.dur ?? 0.6 });
    await rep; await sleep(250);
    await attente().catch(e => log('attente résultat', e.message.split('\n')[0]));
    anchor(t + (o.apres ?? 0.9));
    // l'infobulle « Exécuter la requête (Ctrl + entrée) » resterait affichée tant que le curseur est sur le bouton (QA)
    const b = await executer().boundingBox().catch(() => null);
    if (b) { await moveTo(b.x - 90, b.y - 40, M.DEBUG ? 0.05 : 0.5); anchor(t + (o.apres ?? 0.9) + 0.5); }
  }
  const resultatPret = (n) => () => n === '' ? P().getByRole('gridcell').first().waitFor({ timeout: 15000 })
    : P().getByText(new RegExp(`^Affichage de ${n} lignes?$`)).first().waitFor({ timeout: 15000 });
  const erreurPrete = () => P().getByText('Une erreur s’est produite dans votre requête').first().waitFor({ timeout: 15000 });
  /** masques permanents (CSSOM, CSP de Metabase) : bouton « Laissez Metabot le corriger » (nouvelle fonction d'IA absente
   *  de l'original) et ligne « Modifié il y a … par … » sous le titre */
  async function masquer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button').forEach(b => { if (/Metabot le corriger/.test(b.textContent)) b.style.visibility = 'hidden'; });
        document.querySelectorAll('span, div, a, button').forEach(e => {
          if (e.children.length <= 1 && /^Modifié il y a /.test((e.textContent || '').trim()) && e.style.visibility !== 'hidden') e.style.visibility = 'hidden';
        });
      };
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
    });
  }
  /** ouvre une question SQL enregistrée, éditeur déployé, panneau « référence des données » fermé (hors tempo) */
  async function ouvrirQuestion(id) {
    await P().goto(M.cfg.base + '/question/' + id);
    const ouvrir = P().getByText('Ouvrir l’éditeur').first();
    await ouvrir.waitFor({ timeout: 30000 });
    await ouvrir.click();
    await P().locator('.cm-content').first().waitFor({ timeout: 15000 });
    // le panneau « Sample Database / 8 tables » s'ouvre avec l'éditeur : croix sans rôle (PIÈGES v22)
    await P().getByText('8 tables').first().waitFor({ timeout: 8000 }).catch(() => {});
    const croix = P().locator('[role=complementary] .Icon-close, aside .Icon-close').filter({ visible: true });
    if (await croix.count()) { await croix.first().click(); await P().getByText('8 tables').first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {}); }
    await masquer();
    await P().getByRole('gridcell').first().waitFor({ timeout: 15000 }).catch(() => {});
    await sleep(300);
  }
  /** coupe franche : page ouverte entre deux ancres de la grille, puis horloge recalée (PIÈGES v33) */
  async function coupe(t, ouvrir, xy) {
    const [a, b] = grille(t);
    await at(t - 0.05); anchor(a);
    await ouvrir();
    if (xy) await moveTo(xy.x, xy.y, 0.01);
    await sleep(300); anchor(b);
    M.recaler(b);
  }

  return {
    async mise_en_place() {
      await corrigerTraduction(P(), M.cfg.base);
      // neutralise les liens de téléchargement (aucun ici) et prépare l'animation (captures, routes)
      await A.preparer();
    },

    async intro() { await A.intro(); },

    // 48,25-68,8 : la requête hebdomadaire ; Metabase ne lit pas le SQL (sélections de accounts, plan, count(*))
    async hebdo() {
      await coupe(48.25, () => ouvrirQuestion(ids.hebdo), css(1100, 720));
      await shot('hebdo');
      await hoverAt(52.5, null, { dur: 1.2, xy: css(300, 372) });
      // 58,6 : double-clic sur « accounts » (ligne 6)
      await at(57.9);
      let p = await posTexte(6, 'accounts');
      await hoverAt(58.4, null, { dur: 0.5, xy: { x: (p.x1 + p.x2) / 2, y: p.y } });
      await P().mouse.dblclick((p.x1 + p.x2) / 2, p.y); anchor(58.6);
      await shot('sel_accounts');
      // 60,6 : sélection de « plan, » (ligne 2), glissé
      await at(59.8);
      p = await posTexte(2, 'plan,');
      await hoverAt(60.3, null, { dur: 0.5, xy: { x: p.x1 + 1, y: p.y } });
      await P().mouse.down(); await moveTo(p.x2, p.y, M.DEBUG ? 0.05 : 0.3); await P().mouse.up(); anchor(60.6);
      // 62,4 : sélection de « count(*) » (ligne 4)
      await at(61.6);
      p = await posTexte(4, 'count(*)');
      await hoverAt(62.1, null, { dur: 0.5, xy: { x: p.x1 + 1, y: p.y } });
      await P().mouse.down(); await moveTo(p.x2, p.y, M.DEBUG ? 0.05 : 0.35); await P().mouse.up(); anchor(62.45);
      await shot('sel_count');
      await hoverAt(65.2, null, { dur: 0.9, xy: css(1700, 640) });
      await hoverAt(67.3, null, { dur: 1.2, xy: css(1640, 900) });
    },

    async interlude() { await A.interlude(); },

    // 76,4-91,4 : « Comptes par offre », ajout de la clause where avec la variable
    async variable() {
      await coupe(76.4, () => ouvrirQuestion(ids.comptes), css(1200, 760));
      await shot('comptes');
      await hoverAt(80.5, null, { dur: 1.2, xy: css(330, 300) });
      await clicTexte(82.1, 5, '', 'debut', { dur: 0.8 }).catch(async () => {
        const b = await ligne(5).boundingBox(); await clickAt(82.1, null, { dur: 0.8, xy: { x: b.x + 4, y: b.y + b.height / 2 } });
      });
      await taper(84.2, 90.4, 'where plan = {{plan_param');
      await P().keyboard.press('End');
      await verifierSql('SELECT\n  *\nFROM\n  accounts\nwhere plan = {{plan_param}}', 'la clause where');
      await panneau().getByText('Nom de variable').first().waitFor({ timeout: 10000 });
      anchor(91.4); await shot('variable');
      // 92-96 : widget « Plan Param » (clic, puis sortie), liste « Type de variable »
      await hoverAt(92.0, null, { dur: 0.6, xy: css(330, 214) });
      await clickAt(93.0, barre().getByPlaceholder('Plan Param').first(), { dur: 0.6 });
      await hoverAt(94.6, null, { dur: 0.6, xy: css(900, 330) });
      await clickAt(96.1, typeVar(), { dur: 0.7 });
      await P().getByRole('option', { name: 'Texte' }).first().waitFor({ timeout: 5000 });
      await shot('types');
      // 96-139 : survol des types pendant l'explication (Filtre de champ ≈ 98, Texte 100-115, Date ≈ 126)
      const opt = (n) => P().getByRole('option', { name: n, exact: true }).first();
      await hoverAt(98.0, opt('Nombre'), { dur: 0.5 });
      await hoverAt(99.0, opt('Filtre de champ'), { dur: 0.5 });
      await hoverAt(100.0, opt('Texte'), { dur: 0.6 });
      await hoverAt(110.5, opt('Filtre de champ'), { dur: 0.6 });
      await hoverAt(124.6, opt('Texte'), { dur: 0.6 });
      await hoverAt(126.5, opt('Date'), { dur: 0.5 });
      await hoverAt(128.0, opt('Nombre'), { dur: 0.5 });
      await hoverAt(137.6, opt('Texte'), { dur: 0.6 });
      await clickAt(139.3, opt('Texte'), { dur: 0.2 });
    },

    // 140-148 : libellé « Plan », valeur saisie « Basic », exécution
    async saisie() {
      const lib = panneau().getByRole('textbox', { name: 'Libellé du widget de filtre' }).last();
      await clickAt(140.3, lib, { dur: 0.6, ox: 0.6 });
      await P().keyboard.press('End');
      await touches(141.3, 143.0, 'Backspace', 6);
      await clickAt(143.3, barre().getByPlaceholder('Plan').first(), { dur: 0.3 });
      await taper(143.6, 144.4, 'Basic', { echap: false });
      await lancer(146.0, resultatPret(''));
      await shot('basic');
      // 150-151 : effacement de la valeur
      await clickAt(149.7, barre().getByPlaceholder('Plan').first(), { dur: 0.5, ox: 0.9 }).catch(() => {});
      await P().keyboard.press('End');
      await touches(150.0, 151.0, 'Backspace', 5);
      await hoverAt(153.5, null, { dur: 1.0, xy: css(1450, 760) });
    },

    // 156-180 : liste déroulante, valeurs personnalisées, Premium, puis widget vide → erreur
    async liste() {
      await clickAt(156.7, panneau().getByText('Liste déroulante', { exact: true }).last(), { dur: 0.7 });
      await clickAt(159.0, panneau().getByText('Modifier', { exact: true }).last(), { dur: 0.6 });
      const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
      // le lien « Modifier » peut ne pas réagir au premier clic (panneau encore en train de se mettre à jour)
      if (!await dlg().getByText('Liste personnalisée').waitFor({ timeout: 6000 }).then(() => true, () => false))
        await panneau().getByText('Modifier', { exact: true }).last().dispatchEvent('click');
      await dlg().getByText('Liste personnalisée').waitFor({ timeout: 8000 });
      anchor(159.5); await shot('valeurs');
      await clickAt(160.9, dlg().getByText('Liste personnalisée', { exact: true }), { dur: 0.7 });
      await clickAt(162.0, dlg().locator('textarea'), { dur: 0.4, ox: 0.3, oy: 0.2 });
      await taper(162.6, 165.3, 'Basic\nPremium\nBusiness', { echap: false });
      await clickAt(166.2, dlg().getByRole('button', { name: 'Terminé' }), { dur: 0.6 });
      await dlg().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      anchor(166.6);
      await clickAt(168.8, barre().getByText('Plan', { exact: true }).first(), { dur: 0.8 });
      const pop = () => P().getByRole('dialog').filter({ visible: true }).last();
      await clickAt(171.4, pop().getByText('Premium', { exact: true }), { dur: 0.6 });
      await clickAt(172.4, pop().getByRole('button', { name: /Ajouter un filtre|Mettre à jour le filtre/ }), { dur: 0.4 });
      await lancer(173.7, resultatPret(86), { dur: 0.7 });
      await shot('premium');
      await clickAt(176.8, barre().getByRole('img', { name: 'close icon' }).first(), { dur: 0.8 });
      await lancer(178.3, erreurPrete, { dur: 0.7, apres: 0.25 });
      await shot('erreur');
      // 199,6-203,7 : « where plan égale… rien » : {{plan_param}} sélectionné, effacé, puis rétabli (Ctrl+Z)
      await demoVide();
      await hoverAt(207.0, executer(), { dur: 1.0, oy: 0.3 });
      await hoverAt(213.2, null, { dur: 0.8, xy: css(1530, 800) });
    },

    // 215-236 : valeur toujours exigée (valeur par défaut Basic), puis retour à une valeur facultative
    async requise() {
      // 215 : défilement du panneau jusqu'à « Toujours exiger une valeur »
      await at(214.6); anchor(214.6);
      for (let i = 0; i < 4; i++) { await P().mouse.wheel(0, 120); await sleep(M.DEBUG ? 30 : 90); }
      await sleep(250); anchor(215.4);
      const s = await pistePiste();
      await clickAt(216.0, null, { dur: 0.5, xy: s });
      await clickAt(217.3, panneau().getByRole('button', { name: /Saisissez une valeur par défaut/ }).last(), { dur: 0.6 });
      const pop = () => P().getByRole('dialog').filter({ visible: true }).last();
      await clickAt(219.4, pop().getByText('Basic', { exact: true }), { dur: 0.6 });
      await clickAt(220.2, pop().getByRole('button', { name: /Mettre à jour le filtre|Ajouter un filtre/ }), { dur: 0.4 });
      await barre().getByText('Basic').first().waitFor({ timeout: 5000 });
      anchor(220.5); await shot('defaut_basic');
      await clickAt(222.0, barre().getByText('Basic').first(), { dur: 0.8 });
      await shot('widget_requis');
      await at(224.9); await P().keyboard.press('Escape'); anchor(224.9);
      await lancer(225.6, resultatPret(''), { dur: 0.6 });
      await hoverAt(228.0, null, { dur: 0.9, xy: css(700, 700) });
      await clickAt(233.8, null, { dur: 0.9, xy: await pistePiste() });
      await hoverAt(237.0, null, { dur: 0.8, xy: (await pistePiste()) });
      await shot('facultative');
    },

    // 246-262 : crochets [[ ]] autour de toute la clause where ; widget vidé ; la requête marche sans valeur
    async crochets() {
      await clicTexte(246.2, 5, 'where', 'debut', { dur: 0.8 });
      await P().keyboard.press('Home');
      await taper(247.2, 247.5, '[[', { echap: false });
      await clicTexte(248.0, 5, '}}', 'fin', { dur: 0.5, apres: 3 });
      await P().keyboard.press('End');
      await taper(249.0, 249.5, ']]');
      await verifierSql('SELECT\n  *\nFROM\n  accounts\n[[where plan = {{plan_param}}]]', 'les crochets');
      await clickAt(250.8, barre().getByRole('img', { name: 'close icon' }).first(), { dur: 0.8 });
      await lancer(253.0, resultatPret(''), { dur: 0.8 });
      await shot('optionnel');
      // 260 : défilement du tableau de résultats
      await hoverAt(259.6, null, { dur: 0.8, xy: css(800, 700) });
      await at(260.2); anchor(260.2);
      for (let i = 0; i < 8; i++) { await P().mouse.wheel(0, 140); await sleep(M.DEBUG ? 20 : 220); }
      anchor(262.0);
    },

    // 271-288 : mauvais exemple, crochets autour de la seule variable → erreur de syntaxe ; retour à la bonne forme
    async mauvais() {
      await clicTexte(271.5, 5, '[[', 'debut', { dur: 0.8 });
      await P().keyboard.press('Home');
      await touches(272.0, 272.6, 'Delete', 2);
      const p = await posTexte(5, '{{plan_param}}');
      await clickAt(273.6, null, { dur: 0.5, xy: { x: p.x1 + 0.5, y: p.y } });
      await taper(274.4, 275.0, '[[', { echap: false });
      await verifierSql('SELECT\n  *\nFROM\n  accounts\nwhere plan = [[{{plan_param}}]]', 'le mauvais exemple');
      await lancer(277.0, erreurPrete, { dur: 0.8 });
      await shot('erreur_syntaxe');
      // 279,8-283,2 : sélection de [[{{plan_param}}]] (de droite à gauche)
      const q = await posTexte(5, '[[{{plan_param}}]]');
      await hoverAt(279.8, null, { dur: 0.8, xy: { x: q.x2 + 1, y: q.y } });
      await P().mouse.down(); await moveTo(q.x1 + 1, q.y, M.DEBUG ? 0.05 : 1.2); await P().mouse.up(); anchor(281.2);
      await at(283.2); anchor(283.2);
      // 284-287 : retour à [[where plan = {{plan_param}}]]
      const r = await posTexte(5, '{{plan_param}}');
      await clickAt(284.0, null, { dur: 0.4, xy: { x: r.x1 + 0.5, y: r.y } });
      await touches(284.5, 285.0, 'Backspace', 2);
      await P().keyboard.press('Home');
      await taper(286.0, 286.5, '[[', { echap: false });
      await verifierSql('SELECT\n  *\nFROM\n  accounts\n[[where plan = {{plan_param}}]]', 'le retour');
      await hoverAt(287.5, null, { dur: 0.5, xy: { x: (await posTexte(5, '[[')).x1 - 4, y: r.y } });
    },

    // 293-307 : deuxième variable « created » (date, 3 novembre 2024 par défaut, obligatoire)
    async date() {
      await clicTexte(293.6, 5, ']]', 'fin', { dur: 0.8, apres: 3 });
      await P().keyboard.press('End');
      await taper(295.2, 296.2, ' and', { echap: true });
      await taper(296.4, 299.0, '\ncreated_at = {{created');
      await P().keyboard.press('End');
      await verifierSql('SELECT\n  *\nFROM\n  accounts\n[[where plan = {{plan_param}}]] and\ncreated_at = {{created}}', 'la variable date');
      await panneau().getByText('created', { exact: true }).first().waitFor({ timeout: 8000 });
      anchor(299.2); await shot('var_created');
      // le panneau montre la nouvelle variable « created » (dernière section)
      const tv = typeVar();
      await tv.scrollIntoViewIfNeeded(); await sleep(300);
      await clickAt(301.3, tv, { dur: 0.6 });
      await clickAt(301.9, P().getByRole('option', { name: 'Date', exact: true }).first(), { dur: 0.3 });
      await clickAt(302.6, null, { dur: 0.5, xy: await pistePiste() });
      await clickAt(303.2, panneau().getByRole('button', { name: /Sélectionnez une valeur par défaut|Saisissez une valeur par défaut/ }).last(), { dur: 0.5 });
      await shot('calendrier');
      await this_date_defaut();
      await shot('created_requis');
    },

    // 310-336 : crochets déplacés : where [[plan = {{plan_param}} and]] ; exécution → aucun résultat
    async deux_filtres() {
      await clicTexte(309.8, 5, '[[', 'debut', { dur: 0.8 });
      await P().keyboard.press('Home');
      await touches(310.1, 310.4, 'Delete', 2);
      const w = await posTexte(5, 'where ');
      await clickAt(311.9, null, { dur: 0.3, xy: { x: w.x2 - 0.5, y: w.y } });
      await taper(312.2, 312.5, '[[', { echap: false });
      const f = await posTexte(5, ']]');
      await clickAt(313.7, null, { dur: 0.3, xy: { x: f.x2 + 0.5, y: f.y } });
      await touches(313.9, 314.7, 'Backspace', 2);
      await P().keyboard.press('End');
      await taper(315.0, 315.5, ']]');
      await verifierSql('SELECT\n  *\nFROM\n  accounts\nwhere [[plan = {{plan_param}} and]]\ncreated_at = {{created}}', 'les crochets à deux filtres');
      await hoverAt(316.5, null, { dur: 0.6, xy: css(900, 300) });
      await lancer(331.3, () => P().getByText(/^Affichage de 0 ligne$/).first().waitFor({ timeout: 15000 }), { dur: 0.9, apres: 1.3 });
      await shot('aucun_resultat');
      // 340,4 : le widget « Created » (calendrier) puis fermeture
      await clickAt(340.4, barre().getByText(/2024/).first(), { dur: 0.8 });
      await shot('widget_date');
      await at(342.0); await P().keyboard.press('Escape'); anchor(342.0);
    },

    // 342-367 : référence des données (accounts → created_at), puis cast(created_at as date) → 3 comptes
    async cast() {
      await clickAt(342.7, P().getByRole('img', { name: 'reference icon' }).filter({ visible: true }).first(), { dur: 0.6 });
      const pan = () => P().getByRole('complementary').filter({ visible: true }).last();
      await clickAt(343.6, pan().getByText('accounts', { exact: true }).first(), { dur: 0.7 });
      await clickAt(344.6, pan().getByText('created_at', { exact: true }).first(), { dur: 0.7 });
      await pan().getByText(/2020/).first().waitFor({ timeout: 8000 }).catch(() => {});
      anchor(345.2); await shot('fiche_created_at');
      await hoverAt(348.0, null, { dur: 0.8, xy: css(1300, 520) });
      await clicTexte(353.3, 6, 'created_at', 'debut', { dur: 0.9 });
      await P().keyboard.press('Home');
      await taper(354.0, 354.5, 'cast(', { echap: true });
      const c = await posTexte(6, 'created_at');
      await clickAt(355.0, null, { dur: 0.4, xy: { x: c.x2 + 0.5, y: c.y } });
      await taper(356.2, 359.0, ' as date)');
      await verifierSql('SELECT\n  *\nFROM\n  accounts\nwhere [[plan = {{plan_param}} and]]\ncast(created_at as date) = {{created}}', 'le cast');
      await lancer(361.0, resultatPret(3), { dur: 0.7, apres: 2.0 });
      await shot('trois_comptes');
      // 367,5 : retour au panneau des variables, valeur par défaut de « created »
      await clickAt(367.5, P().getByRole('img', { name: 'variable icon' }).filter({ visible: true }).first(), { dur: 0.8 });
      await sleep(400);
      const def = panneau().getByText(/3 novembre 2024/).last();
      await at(368.8); await def.scrollIntoViewIfNeeded(); anchor(369.3);
      await clickAt(370.3, def, { dur: 0.8 });
      await shot('defaut_date');
      await hoverAt(371.0, null, { dur: 0.5, xy: css(1530, 560) });
      await hoverAt(379.5, null, { dur: 1.2, xy: css(1450, 400) });
      await at(383.0); await P().keyboard.press('Escape'); anchor(383.0);
    },

    async resume() { await A.resume(); },
  };

  /** 199,6-203,7 : « where plan égale… rien » : {{plan_param}} mis en évidence (sélection), puis désélectionné.
   *  L'original efface la variable puis l'annule ; en 0.65, Ctrl+Z rétablit le texte mais PAS les réglages de la variable
   *  (libellé, liste personnalisée) : on se contente de la sélection. */
  async function demoVide() {
    const p = await posTexte(5, '{{plan_param}}');
    await hoverAt(199.4, null, { dur: 0.9, xy: { x: p.x1 + 0.5, y: p.y } });
    await P().mouse.down(); await moveTo(p.x2, p.y, M.DEBUG ? 0.05 : 0.35); await P().mouse.up(); anchor(199.8);
    await shot('variable_selectionnee');
    await clickAt(203.7, null, { dur: 0.5, xy: { x: p.x2 + 80, y: p.y + 60 } });
  }

  // date par défaut : 3 novembre 2024, dans le sélecteur de date français (champ de saisie JJ/MM/AAAA ou calendrier)
  async function this_date_defaut() {
    const pop = P().getByRole('dialog').filter({ visible: true }).last();
    const champ = pop.locator('input').first();
    await clickAt(304.1, champ, { dur: 0.5, ox: 0.8 });
    await P().keyboard.press('Control+A');
    await taper(304.5, 305.6, 'novembre 3, 2024', { echap: false });
    await P().keyboard.press('Enter');
    await sleep(200);
    const bouton = pop.getByRole('button', { name: /Mettre à jour le filtre|Ajouter un filtre|Valider/ });
    if (await M.vis(bouton)) await clickAt(306.4, bouton, { dur: 0.5 });
    anchor(306.6);
  }
};
