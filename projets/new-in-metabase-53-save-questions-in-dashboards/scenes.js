/**
 * « New in Metabase 53: Save questions in dashboards » (036) — rejouée dans Metabase 0.65.6.1 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * L'original est un montage de clips (coupes franches à 3,4 / 10,9 / 18,75 / 23,52 / 32,6 / 44,15 / 61,1 / 73,6) : chaque
 * plan part d'une page ouverte par URL entre deux ancres calées sur la grille 30 i/s (grille(), PIÈGES v22).
 * Objets : preparer_donnees.py (ids.json). Fenêtre de l'original x 209-1711, y 118-962 → CSS = (px − 209, py − 118) × 1698 / 1502.
 * Écarts 0.65 : bouton « Ajouter un graphique » au lieu du lien « Add a saved question » ; le sélecteur d'emplacement s'ouvre sur
 * « Nos analyses » (clic en plus sur « Éléments récents ») ; « Ajouter à un tableau de bord » s'ouvre sur la collection de la
 * question (clic en plus sur « Ventes ») ; titre « Déplacer ces ${ 0 } questions… » (traduction 0.65) corrigé dans la page.
 */
const ids = require('./ids.json');
/** traduction officielle 0.65.6.1 : le pluriel « Déplacer ces ${ 0 } questions… » n'est jamais rempli (le nombre reste
 *  « ${ 0 } ») ; corrigé dans le document HTML avec le nombre réel de questions à déplacer (lu par l'API avant la prise) */
async function corrigerTraduction(page, base, n) {
  const origine = new URL(base).origin;
  const FIX = { 'Move this question into its dashboard?': ['Déplacer cette question dans son tableau de bord ?',
                                                          `Déplacer ces ${n} questions dans leurs tableaux de bord ?`] };
  await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabaseUserLocalization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const [k, v] of Object.entries(msgs)) if (FIX[k]) v.msgstr = FIX[k];
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}
/** ancres d'une coupe calées sur la grille 30 i/s (PIÈGES v22, ecart_ancres_min 0,02) */
const grille = (t) => { const k = Math.ceil(30 * t); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
/** question non enregistrée « Nombre par Created At: Mois » (Orders, nombre par mois), comme l'original */
const ADHOC = '/question#' + Buffer.from(JSON.stringify({
  dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } },
  display: 'line', visualization_settings: {}, displayIsLocked: true })).toString('base64');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  const K = 1698 / 1502;
  const css = (px, py) => ({ x: Math.round((px - 209) * K), y: Math.round((py - 118) * K) });
  const dialogue = () => P().getByRole('dialog').filter({ visible: true }).last();
  const api = (m, p, b) => P().evaluate(async ([m, p, b]) => {
    const r = await fetch('/api' + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    const t = await r.text(); try { return JSON.parse(t); } catch (e) { return t; }
  }, [m, p, b]);
  /** coupe franche : page ouverte entre deux ancres de la grille, curseur posé à (x, y) */
  async function coupe(t, url, attente, xy) {
    const [a, b] = grille(t);
    await at(t - 0.05); anchor(a);
    await P().goto(M.cfg.base + url);
    await attente();
    if (xy) await moveTo(xy.x, xy.y, 0.01);
    await sleep(400); anchor(b);
    M.recaler(b);   // la mise en place hors tempo ne doit pas retarder la suite du plan (sinon les pauses de l'original disparaissent)
  }
  /** défilement progressif de la page (molette) entre t0 et t1 */
  async function defiler(t0, t1, dy, xy) {
    await at(t0); anchor(t0);
    // QA : pas fins, une ancre par pas (le défilement suit l'original de t0 à t1, sans bonds ni avance)
    const n = 16;
    for (let i = 0; i < n; i++) {
      await P().mouse.wheel(0, dy / n); await sleep(M.DEBUG ? 20 : Math.max(40, (t1 - t0) * 1000 / n - 10));
      anchor(t0 + (i + 1) * (t1 - t0) / n);
    }
    await sleep(150);
    log('défilement', t0, '→', t1, 'scrollTop', await P().evaluate(() => Math.max(...[...document.querySelectorAll('*')].map(e => e.scrollTop))));
  }
  /** champ « Où souhaitez-vous enregistrer ceci ? » (sa valeur par défaut varie : dernier emplacement utilisé ou consulté) */
  const champEmplacement = () => dialogue().getByRole('button', { name: 'Où souhaitez-vous enregistrer ceci ?' });
  /** clic minuté sur le champ d'emplacement, puis attente du sélecteur (second clic si la fenêtre s'animait encore) */
  async function ouvrirSelecteur(t, dur, attendu) {
    await clickAt(t, champEmplacement(), { dur });
    try { await attendu.waitFor({ timeout: 3000 }); }
    catch (e) { log('sélecteur non ouvert : second clic'); await champEmplacement().click(); await attendu.waitFor(); }
  }
  const boutonSauvegarder = () => P().getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
  const attendreQuestion = async () => {
    await boutonSauvegarder().waitFor({ timeout: 30000 });
    await P().locator('main svg path').first().waitFor({ timeout: 15000 }).catch(() => {});
    await sleep(800);
  };
  /** enregistrement d'une question dans le tableau de bord du T3 (plans 2 et 6), à partir du clic sur « Sauvegarder » */
  async function enregistrerDansT3(t) {
    const page = P();
    await clickAt(t.save, boutonSauvegarder(), { dur: t.dSave ?? 0.5 });
    const champ = champEmplacement();
    await champ.waitFor(); anchor(t.save + 0.2);
    await shot('enregistrer');
    await sleep(300);
    await hoverAt(t.champA, champ, { dur: 0.6 });
    const recents = dialogue().getByText('Éléments récents', { exact: true }).first();
    await ouvrirSelecteur(t.champ, 0.1, recents); anchor(t.champ + 0.15);
    await shot('selecteur');
    // 0.65 : le sélecteur s'ouvre sur « Nos analyses » → « Éléments récents » (l'original s'ouvre sur ses récents)
    await clickAt(t.recents, recents, { dur: 0.35 });
    const t3 = dialogue().getByText('Tableau de bord des ventes du T3', { exact: true }).first();
    await t3.waitFor(); anchor(t.recents + 0.1);
    await hoverAt(t.t3 - 0.35, t3, { dur: 0.35, ox: 0.3 });
    await clickAt(t.t3, t3, { dur: 0.1, ox: 0.3 });
    await shot('t3_choisi');
    const sel = dialogue().getByRole('button', { name: /Sélectionner ce tableau de bord/ });
    await clickAt(t.select, sel, { dur: 0.55 });
    const ok = dialogue().getByRole('button', { name: 'Sauvegarder', exact: true });
    await dialogue().getByText('Tableau de bord des ventes du T3').first().waitFor(); anchor(t.select + 0.1);
    await shot('modale_t3');
    await hoverAt(t.okA, ok, { dur: 0.5 });
    await clickAt(t.ok, ok, { dur: 0.1 });
    await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ timeout: 20000 });
    await page.getByTestId('dashcard').first().waitFor();
    anchor(t.ok + t.okFin);   // QA : l'original garde la fenêtre pendant le dézoom ; le tableau de bord n'arrive qu'à t.ok + okFin
    await sleep(500); anchor(t.ok + t.okFin + 0.4);
    await shot('dans_t3');
  }

  return {
    // ------------------------------------------------------------------ 0 → 3,4 : « Aperçu e-commerce » (plan fixe)
    async depart() {
      const page = P();
      // mise en place (sans tempo) : éléments récents du compte neuf (sélecteur d'emplacement), du plus ancien au plus récent
      for (const u of [`/dashboard/${ids.dash.revenus}`, `/dashboard/${ids.dash.entreprise}`, `/collection/${ids.coll.campagnes}`,
                       `/dashboard/${ids.dash.chatons}`, `/collection/${ids.coll.t3}`, `/collection/${ids.coll.fonctionnalites}`,
                       `/dashboard/${ids.dash.ventes_t3}`]) {
        await page.goto(M.cfg.base + u); await sleep(1200);
      }
      const n = (await api('GET', `/collection/${ids.examples}/dashboard-question-candidates`)).data.length;
      log('questions à déplacer :', n);
      if (process.env.TRADUCTION_BRUTE !== '1') await corrigerTraduction(page, M.cfg.base, n);
      await page.goto(M.cfg.base + '/dashboard/1');
      await page.getByText('Santé globale de l\'activité').first().waitFor({ timeout: 30000 });
      await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"]'), null, { timeout: 30000 }).catch(() => {});
      await moveTo(...Object.values(css(1500, 300)), 0.01);
      await sleep(2500);
      M.recaler(0); anchor(0); await shot('depart');
    },

    // ------------------------------------------------------------------ 3,4 → 10,9 : T3 vide en édition, ajout de la question
    async t3() {
      const page = P();
      const [a, b] = grille(3.4);
      await at(3.35); anchor(a);
      await page.goto(M.cfg.base + `/dashboard/${ids.dash.ventes_t3}`);
      const crayon = page.getByLabel(/Modifier le tableau de bord/).first();
      await crayon.click();
      const ajouter = page.getByRole('button', { name: 'Ajouter un graphique' }).first();
      await ajouter.waitFor({ timeout: 20000 });
      await moveTo(...Object.values(css(948, 452)), 0.01);
      await sleep(400); anchor(b); M.recaler(b); await shot('t3_vide');
      // 4,0 → 4,4 : « Ajouter un graphique » (0.65) à la place du lien « Add a saved question »
      await hoverAt(4.0, ajouter, { dur: 0.5 });
      await clickAt(4.4, ajouter, { dur: 0.1 });
      const q = page.getByText(/^Orders, Nombre, Regroupé par Created At: Mois$/).filter({ visible: true }).first();
      await q.waitFor(); anchor(4.6); await shot('panneau');
      await hoverAt(5.5, q, { dur: 0.8, ox: 0.3 });
      await clickAt(6.1, q, { dur: 0.1, ox: 0.3 });
      await page.getByTestId('dashcard').first().waitFor();
      await page.getByTestId('dashcard').first().locator('svg path').first().waitFor({ timeout: 15000 }).catch(() => {});
      await sleep(300); anchor(6.5); await shot('carte_ajoutee');
      await hoverAt(9.5, null, { xy: css(1500, 420), dur: 0.4 });
      await hoverAt(10.75, null, { xy: css(400, 950), dur: 1.0 });
    },

    // ------------------------------------------------------------------ 10,9 → 18,75 : enregistrer la question dans le T3
    async enregistrer1() {
      await coupe(10.9, ADHOC, attendreQuestion, css(1500, 600));
      await shot('question');
      await hoverAt(11.6, boutonSauvegarder(), { dur: 0.6 });
      await enregistrerDansT3({ depuis: 'Nos analyses', save: 12.1, dSave: 0.1, champA: 13.25, champ: 13.6, recents: 14.2, t3: 15.2, select: 16.1, okA: 16.75, ok: 17.15, okFin: 0.75 });
    },

    // ------------------------------------------------------------------ 18,75 → 23,52 : collection « Expérience chatons »
    async chatons() {
      const page = P();
      await coupe(18.75, `/collection/${ids.coll.chatons}`, async () => {
        await page.getByText('Un aperçu des chatons').first().waitFor({ timeout: 20000 });
        // arborescence dépliée comme l'original (Ingénierie, Marketing, Ventes ; Produit l'est par la collection ouverte)
        for (const nom of ['Ingénierie', 'Marketing', 'Ventes']) {
          const item = page.getByRole('treeitem', { name: new RegExp(`chevronright icon folder icon ${nom}$`) });
          if (await item.count()) { await item.getByRole('button', { name: 'chevronright icon' }).click(); await sleep(200); }
        }
        await page.getByRole('link', { name: 'folder icon DevOps' }).waitFor();
        await page.getByRole('link', { name: 'folder icon 2025-T1' }).waitFor();
      }, css(1200, 300));
      await shot('chatons');
      const lien = (n) => page.getByRole('link', { name: `folder icon ${n}`, exact: true }).first();
      await hoverAt(20.5, null, { xy: css(560, 200), dur: 0.8 });
      await hoverAt(21.2, lien('DevOps'), { dur: 0.6, ox: 0.3 });
      await hoverAt(21.75, lien('Qualité'), { dur: 0.4, ox: 0.3 });
      await hoverAt(22.25, lien('Exemples'), { dur: 0.4, ox: 0.3 });
      await shot('survol_exemples');
    },

    // ------------------------------------------------------------------ 23,52 → 32,6 : enregistrer dans Exemples puis ajouter à un tableau de bord
    async exemples() {
      const page = P();
      await coupe(23.52, ADHOC, async () => {
        // emplacement proposé = dernière collection consultée : Exemples (comme l'original)
        await page.goto(M.cfg.base + `/collection/${ids.examples}`);
        await page.getByText('Quelques exemples pour démarrer').first().waitFor();
        await sleep(500);
        await page.goto(M.cfg.base + ADHOC);
        await attendreQuestion();
      }, css(1080, 512));
      await hoverAt(24.0, null, { xy: css(1600, 300), dur: 0.45 });
      await hoverAt(25.0, boutonSauvegarder(), { dur: 0.6 });
      await clickAt(25.15, boutonSauvegarder(), { dur: 0.1 });
      const ok = dialogue().getByRole('button', { name: 'Sauvegarder', exact: true });
      await ok.waitFor(); anchor(25.3);
      await shot('modale_exemples');
      // 0.65 propose le dernier emplacement utilisé (le T3) : on choisit Exemples (l'original l'avait d'office)
      await sleep(300);
      const racine = dialogue().getByText('Nos analyses', { exact: true }).first();
      await ouvrirSelecteur(25.65, 0.4, racine); anchor(25.75);
      await clickAt(25.95, racine, { dur: 0.2 });
      const ex = dialogue().getByText('Exemples', { exact: true }).first();
      await ex.waitFor();
      await clickAt(26.2, ex, { dur: 0.2 });
      const selc = dialogue().getByRole('button', { name: /Sélectionner cette collection/ });
      await clickAt(26.6, selc, { dur: 0.35 });
      // vérifier que le champ affiche bien Exemples (prise 4 : clic perdu, question partie dans le T3) ; sinon refaire le choix
      const champOk = champEmplacement().filter({ hasText: 'Exemples' });
      try { await champOk.waitFor({ timeout: 3000 }); }
      catch (e) {
        log('emplacement non pris en compte : nouveau choix');
        if (!(await page.getByRole('button', { name: /Sélectionner cette collection/ }).count())) await champEmplacement().click();
        await page.getByRole('dialog').filter({ visible: true }).last().getByText('Nos analyses', { exact: true }).first().click(); await sleep(400);
        await page.getByRole('dialog').filter({ visible: true }).last().getByText('Exemples', { exact: true }).first().click(); await sleep(400);
        await page.getByRole('button', { name: /Sélectionner cette collection/ }).click();
        await champOk.waitFor();
      }
      anchor(26.7);
      await hoverAt(27.2, ok, { dur: 0.45 });
      await clickAt(27.4, ok, { dur: 0.1 });
      const plus = page.getByLabel(/Déplacer, mettre à la corbeille/).first();
      await plus.waitFor({ timeout: 20000 }); anchor(27.55);
      await shot('enregistree');
      await hoverAt(27.75, plus, { dur: 0.3 });
      await clickAt(28.15, plus, { dur: 0.1 });
      const item = page.getByRole('menuitem', { name: /Ajouter au tableau de bord/ }).first();
      await item.waitFor(); anchor(28.3); await shot('menu');
      await hoverAt(29.25, item, { dur: 0.6, ox: 0.3 });
      await clickAt(29.4, item, { dur: 0.1, ox: 0.3 });
      const ventes = dialogue().getByText('Ventes', { exact: true }).first();
      await ventes.waitFor(); anchor(29.6); await shot('ajout');
      // 0.65 : le sélecteur s'ouvre sur la collection de la question → « Ventes » puis « Indicateurs de l'entreprise »
      await clickAt(30.1, ventes, { dur: 0.45 });
      const ind = dialogue().getByText("Indicateurs de l'entreprise", { exact: true }).first();
      await ind.waitFor(); anchor(30.2);
      await clickAt(30.75, ind, { dur: 0.4 });
      const sel = dialogue().getByRole('button', { name: 'Sélectionner', exact: true });
      await clickAt(31.3, sel, { dur: 0.45 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ timeout: 20000 });
      await page.getByTestId('dashcard').first().waitFor();
      await sleep(500); anchor(31.6); await shot('entreprise');
      await moveTo(...Object.values(css(1500, 700)), 0.5);
    },

    // ------------------------------------------------------------------ 32,6 → 44,15 : « Tableau de bord du chiffre d'affaires », puis Exemples
    async revenus() {
      const page = P();
      await coupe(32.6, `/dashboard/${ids.dash.revenus}`, async () => {
        await page.getByTestId('dashcard').first().locator('svg path').first().waitFor({ timeout: 20000 });
        await sleep(500);
      }, css(990, 750));
      await shot('revenus');
      const menu = page.getByLabel('Afficher/masquer la barre latérale').first();
      await hoverAt(34.25, menu, { dur: 1.0 });
      await clickAt(34.55, menu, { dur: 0.1 });
      const ex = page.getByRole('link', { name: 'folder icon Exemples', exact: true }).first();
      await ex.waitFor(); anchor(34.75);
      await hoverAt(35.25, ex, { dur: 0.5, ox: 0.3 });
      await clickAt(35.65, ex, { dur: 0.1, ox: 0.3 });
      await page.getByText('Quelques exemples pour démarrer').first().waitFor();
      await page.getByText('Abonnement le plus récent', { exact: true }).first().waitFor({ timeout: 10000 }).catch(() => {});
      await sleep(300); anchor(35.95); await shot('exemples');
      await hoverAt(36.5, null, { xy: css(652, 460), dur: 0.6 });
      await defiler(36.85, 38.25, 1000);
      await shot('bas');
      await defiler(39.5, 40.0, -1000);
      await hoverAt(40.6, null, { xy: css(655, 470), dur: 0.5 });
      await hoverAt(44.0, null, { xy: css(332, 950), dur: 1.2 });
    },

    // ------------------------------------------------------------------ 44,15 → 61,1 : enregistrer une autre question dans le T3
    async enregistrer2() {
      const page = P();
      await coupe(44.15, ADHOC, async () => {
        // le T3 redevient vide (comme dans le clip de l'original) : questions enregistrées dedans au plan 2 supprimées
        for (const c of await api('GET', '/card')) if (c.dashboard_id === ids.dash.ventes_t3) await api('DELETE', `/card/${c.id}`);
        await api('PUT', `/dashboard/${ids.dash.ventes_t3}`, { dashcards: [] });
        await page.goto(M.cfg.base + ADHOC);
        await attendreQuestion();
      }, css(1704, 228));
      await hoverAt(45.0, boutonSauvegarder(), { dur: 0.5 });
      await enregistrerDansT3({ depuis: 'Exemples', save: 45.65, dSave: 0.1, champA: 47.0, champ: 47.65, recents: 48.4, t3: 49.65, select: 50.85, okA: 52.25, ok: 52.4, okFin: 1.1 });
      await hoverAt(54.0, null, { xy: css(1300, 800), dur: 0.8 });
    },

    // ------------------------------------------------------------------ 61,1 → 73,6 : ranger la collection Exemples
    async ranger() {
      const page = P();
      await coupe(61.1, `/collection/${ids.examples}`, async () => {
        await page.getByText('Quelques exemples pour démarrer').first().waitFor();
        await page.getByText('Abonnement le plus récent', { exact: true }).first().waitFor({ timeout: 10000 }).catch(() => {});
        await sleep(300);
      }, css(1348, 440));
      await shot('exemples');
      await defiler(62.1, 62.5, 1000);
      await defiler(63.1, 63.6, -1000);
      const plus = page.getByRole('button', { name: 'ellipsis icon', exact: true }).first();
      await hoverAt(65.0, plus, { dur: 0.6 });
      await clickAt(65.2, plus, { dur: 0.1 });
      const dep = page.getByRole('menuitem', { name: /Déplacer les questions dans leurs tableaux de bord/ }).first();
      await dep.waitFor(); anchor(65.35); await shot('menu');
      await hoverAt(66.0, page.getByRole('menuitem', { name: /^.*Déplacer$/ }).first(), { dur: 0.5, ox: 0.3 });
      await hoverAt(66.25, dep, { dur: 0.25, ox: 0.3 });
      await clickAt(67.2, dep, { dur: 0.1, ox: 0.3 });
      const apercu = dialogue().getByRole('button', { name: 'Prévisualiser les modifications' });
      await apercu.waitFor(); anchor(67.4); await shot('modale');
      await hoverAt(67.75, null, { xy: css(1576, 348), dur: 0.4 });
      await hoverAt(69.25, apercu, { dur: 1.0 });
      await clickAt(69.9, apercu, { dur: 0.1 });
      const dep2 = dialogue().getByRole('button', { name: 'Déplacer ces questions' });
      await dep2.waitFor(); await dialogue().getByText('Aperçu e-commerce').first().waitFor();
      await sleep(200); anchor(70.1); await shot('apercu');
      await hoverAt(70.6, null, { xy: css(960, 600), dur: 0.5 });
      // l'original garde la fenêtre (traitement en cours) jusqu'à la coupe de 73,6 : réponse du déplacement retardée
      await page.route(/move-dashboard-question-candidates/, async (r) => { await sleep(M.DEBUG ? 0 : 2200); await r.continue(); });
      await hoverAt(71.75, dep2, { dur: 1.0 });
      await clickAt(72.1, dep2, { dur: 0.1 });
      await shot('deplacees');
    },

    // ------------------------------------------------------------------ 73,6 → 79,5 : « Aperçu e-commerce », fondu vers la carte de fin
    async fin() {
      const page = P();
      await coupe(73.6, '/dashboard/1', async () => {
        await page.getByText('Santé globale de l\'activité').first().waitFor({ timeout: 30000 });
        await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"]'), null, { timeout: 30000 }).catch(() => {});
        await sleep(800);
      }, css(1750, 900));
      await shot('fin');
      await at(75.2); anchor(75.2);
    },
  };
};
