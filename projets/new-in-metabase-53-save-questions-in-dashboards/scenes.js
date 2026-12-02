/**
 * « Enregistrer une question dans un tableau de bord » — refonte 2026-12 (playlist Débutant, S6), Metabase 0.65.8 FR.
 * Création calée sur la voix : les instants de T sont ceux de la NOUVELLE vidéo (mots de la voix, Whisper medium sur
 * travail/enregistrer/voix_fr.wav). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t ; clic() attend ensuite
 * 0,4 s avant de cliquer (règle 7 : gestes lisibles, trajets ≥ 0,6 s).
 * Plan : problème (collection « Exemples » encombrée) → solution → démonstration (question « Commandes par mois »
 * enregistrée dans « Suivi des ventes ») → preuve (collection « Ventes » inchangée) → rangement automatique de
 * « Exemples » → conclusion. Une seule coupe (vers la question non enregistrée) ; tout le reste s'enchaîne par clics.
 * Objets : preparer_donnees.py (ids.json). Traduction 0.65.8 « Déplacer ces ${ 0 } questions… » corrigée dans la page.
 */
const ids = require('./ids.json');

/** instants (s) dans la nouvelle vidéo : posés sur les mots de la voix */
const T = {
  // 1. problème : collection « Exemples » (« … finissent encombrées, comme celle-ci » : 7,9 → 10,6)
  survolListe: 5.6, defil0: 8.0, defil1: 10.8,
  // 2. démonstration
  coupe: 16.6, survolCourbe: 18.2, survolSauver: 20.6, sauver: 21.2,      // « je clique sur Sauvegarder » 21,6
  nom: 23.2, frappe: 24.1,                                                // « Je la nomme » 23,7
  survolChamp: 26.8, champ: 30.6,                                         // « pas une collection » 30,7
  ventes: 32.2, suivi: 33.4, selectionner: 35.2,                          // « Ventes » 32,6 ; « Suivi » 33,8 ; « sélectionner » 35,4
  sauver2: 38.0,                                                          // « et sauvegarder » 38,4
  survolCarte: 42.3, survolSauverTdb: 43.6, sauverTdb: 44.0,              // « la carte » 42,3 ; « Je sauvegarde » 44,0
  // 3. preuve : collection « Ventes »
  filVentes: 46.8, survolLignes: 49.8,                                    // « collection Ventes » 47,2 ; « rangée » 50,0
  // 4. rangement automatique
  barre: 52.6, exemples: 54.0, survolExemples: 56.0,                      // « comme Exemples » 54,2
  menu: 58.1, survolItem: 59.7, item: 61.8,                               // « trois points » 58,3 ; « Déplacer les questions… » 59,8-62
  survolTexte: 63.9, apercu: 67.6,                                        // « Prévisualiser » 67,7
  survolListeApercu: 72.5, deplacer: 75.5,                                // « Aperçu e-commerce » 72,9 ; « Déplacer ces questions » 75,8
  survolApres: 78.4, defilApres0: 79.2, defilApres1: 80.8,
  fin: 89.5,
};

/** traduction officielle 0.65.8 : le pluriel « Déplacer ces ${ 0 } questions… » n'est jamais rempli ; corrigé dans le
 *  document HTML avec le nombre réel de questions à déplacer (lu par l'API avant la prise, PIÈGES v33) */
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
/** question non enregistrée « Nombre par Created At: Mois » (Orders, nombre de commandes par mois, en courbe) */
const ADHOC = '/question#' + Buffer.from(JSON.stringify({
  dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } },
  display: 'line', visualization_settings: {} })).toString('base64');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  const dialogue = () => P().getByRole('dialog').filter({ visible: true }).last();
  const api = (m, p, b) => P().evaluate(async ([m, p, b]) => {
    const r = await fetch('/api' + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    const t = await r.text(); try { return JSON.parse(t); } catch (e) { return t; }
  }, [m, p, b]);
  /** clic lisible : trajet calme (0,7 s par défaut), arrêt de 0,4 s sur la cible, puis clic */
  const clic = (t, loc, o = {}) => clickAt(t, loc, { dur: 0.7, pause: 400, ...o });
  const survol = (t, loc, o = {}) => hoverAt(t, loc, { dur: 0.8, ...o });
  /** défilement progressif (molette) entre t0 et t1, une ancre par pas */
  async function defiler(t0, t1, dy) {
    await at(t0); anchor(t0);
    const n = 16;
    for (let i = 0; i < n; i++) {
      await P().mouse.wheel(0, dy / n); await sleep(M.DEBUG ? 20 : Math.max(40, (t1 - t0) * 1000 / n - 10));
      anchor(t0 + (i + 1) * (t1 - t0) / n);
    }
    await sleep(150);
  }
  /** chargement filmé comprimé : ancre juste avant l'action qui charge, ancre après le rendu (PIÈGES v66) */
  async function charge(t, attente, marge = 300) {
    anchor(t - 0.02);
    await attente();
    await sleep(marge); anchor(t);
  }
  const attendreCollection = async (texte) => {
    await P().getByRole('heading', { name: texte }).first().waitFor({ timeout: 20000 }).catch(() => {});
    await P().getByTestId('collection-table').or(P().getByRole('table')).first().waitFor({ timeout: 20000 }).catch(() => {});
    await sleep(500);
  };
  const sauvegarderQ = () => P().getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
  const champEmplacement = () => dialogue().getByRole('button', { name: 'Où souhaitez-vous enregistrer ceci ?' });
  /** zone vide sous le titre de la collection (pas de lien : pas de bulle d'URL) */
  const vide = { x: 900, y: 140 };
  /** marge à droite de la liste d'une collection : on peut y faire défiler la page sans rien survoler */
  const gouttiere = { x: 1497, y: 600 };

  return {
    // ------------------------------------------------------------------ 0 → 19,6 : le problème, la solution
    async probleme() {
      const page = P();
      // mise en place (sans tempo) : nombre de questions à déplacer (titre corrigé), éléments récents du compte neuf
      const n = (await api('GET', `/collection/${ids.examples}/dashboard-question-candidates`)).data.length;
      log('questions à déplacer :', n);
      if (process.env.TRADUCTION_BRUTE !== '1') await corrigerTraduction(page, M.cfg.base, n);
      await page.goto(M.cfg.base + `/dashboard/${ids.dash}`); await sleep(1500);
      await page.goto(M.cfg.base + `/collection/${ids.examples}`);
      await attendreCollection('Exemples');
      await page.getByText('Abonnement le plus récent', { exact: true }).first().waitFor({ timeout: 15000 });
      await moveTo(vide.x, vide.y, 0.01);
      await sleep(1500);
      M.recaler(0); anchor(0); await shot('exemples');
      // « … comme celle-ci » : la liste défile lentement, puis remonte
      await survol(T.survolListe, null, { xy: gouttiere, dur: 1.0 });   // marge droite : ni lien ni infobulle (date) survolés
      await defiler(T.defil0, T.defil1, 1400);
      await shot('exemples_bas');
    },

    // ------------------------------------------------------------------ 19,6 → 51 : enregistrer la question dans « Suivi des ventes »
    async demonstration() {
      const page = P();
      await at(T.coupe - 0.05); anchor(T.coupe - 0.02);
      await page.goto(M.cfg.base + ADHOC);
      await sauvegarderQ().waitFor({ timeout: 30000 });
      await page.locator('main svg path').first().waitFor({ timeout: 15000 }).catch(() => {});
      await moveTo(1100, 420, 0.01);
      await sleep(1200); anchor(T.coupe); M.recaler(T.coupe);
      await shot('question');
      await survol(T.survolCourbe, null, { xy: { x: 760, y: 700 }, dur: 1.0 });   // sous l'axe : pas d'infobulle
      await survol(T.survolSauver, sauvegarderQ(), { dur: 1.0 });
      await clic(T.sauver, sauvegarderQ(), { dur: 0.2, pause: 400 });
      const nom = dialogue().getByRole('textbox', { name: 'Nom' });
      await charge(T.sauver + 0.75, () => nom.waitFor());
      await shot('modale');
      // « Je la nomme « Commandes par mois » »
      await clic(T.nom, nom, { dur: 0.8, ox: 0.6 });
      await page.keyboard.press('Control+A');
      // frappe lettre par lettre (pas typeLines : son Échap fermerait la fenêtre)
      await at(T.frappe); anchor(T.frappe);
      for (const ch of 'Commandes par mois') { await page.keyboard.insertText(ch); if (!M.DEBUG) await sleep(60); }
      anchor(T.frappe + 18 * 0.06);
      await shot('nom');
      // « Sous « Où souhaitez-vous enregistrer ceci ? », je choisis un tableau de bord… »
      await survol(T.survolChamp, champEmplacement(), { dur: 1.0, ox: 0.3 });
      await clic(T.champ, champEmplacement(), { dur: 0.3, ox: 0.3 });
      const ventes = dialogue().getByText('Ventes', { exact: true }).first();
      try { await ventes.waitFor({ timeout: 3000 }); }
      catch (e) { log('sélecteur non ouvert : second clic'); await champEmplacement().click(); await ventes.waitFor(); }
      await charge(T.champ + 0.7, async () => {});
      await shot('selecteur');
      await clic(T.ventes, ventes, { dur: 0.8, ox: 0.3 });
      const suivi = dialogue().getByText('Suivi des ventes', { exact: true }).first();
      await charge(T.ventes + 0.6, () => suivi.waitFor());
      await clic(T.suivi, suivi, { dur: 0.8, ox: 0.3 });
      const sel = dialogue().getByRole('button', { name: /Sélectionner ce tableau de bord/ });
      await clic(T.selectionner, sel, { dur: 1.0 });
      const ok = dialogue().getByRole('button', { name: 'Sauvegarder', exact: true });
      await charge(T.selectionner + 0.6, () => dialogue().getByText('Suivi des ventes').first().waitFor());
      await shot('modale_suivi');
      await clic(T.sauver2, ok, { dur: 0.9 });
      // le tableau de bord s'ouvre en édition, la nouvelle carte placée à côté de « Chiffre d'affaires »
      await charge(T.sauver2 + 1.0, async () => {
        await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ timeout: 20000 });
        await page.getByTestId('dashcard').nth(1).waitFor();
        await page.getByTestId('dashcard').nth(1).locator('svg path').first().waitFor({ timeout: 15000 }).catch(() => {});
      }, 1800);   // prise 2 : l'image filmée avait ~1 s de retard sur le DOM ici (grille vide 0,3 s)
      await shot('tdb_edition');
      const carte = page.getByTestId('dashcard').nth(1);
      await survol(T.survolCarte, carte, { dur: 1.0, oy: 0.12 });
      const sauverTdb = page.getByRole('button', { name: 'Sauvegarder', exact: true }).first();
      await survol(T.survolSauverTdb, sauverTdb, { dur: 1.0 });
      await clic(T.sauverTdb, sauverTdb, { dur: 0.2 });
      // le bouton disparaît sous le curseur : on s'écarte tout de suite (sinon infobulle de l'icône Metabot)
      await moveTo(1100, 560, 0.6);
      await charge(T.sauverTdb + 0.9, async () => {
        await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ state: 'hidden', timeout: 20000 });
        await sleep(400);
      });
      await shot('tdb_enregistre');
    },

    // ------------------------------------------------------------------ 51 → 59 : la collection « Ventes » n'a pas changé
    async preuve() {
      const page = P();
      const fil = page.getByRole('link', { name: /Ventes/ }).first();
      await clic(T.filVentes, fil, { dur: 1.0 });
      await charge(T.filVentes + 1.0, async () => {
        await attendreCollection('Ventes');
        // la liste arrive après le titre : attendre ses deux lignes (sinon tableau vide filmé)
        await page.getByRole('row').filter({ hasText: 'Suivi des ventes' }).first().waitFor({ timeout: 20000 });
        await page.getByRole('row').filter({ hasText: "Chiffre d'affaires" }).first().waitFor({ timeout: 20000 });
        await sleep(300);
      });
      await shot('ventes');
      // survol de la ligne hors du texte du nom (le nom ouvre une infobulle)
      await survol(T.survolLignes, page.getByRole('row').filter({ hasText: 'Suivi des ventes' }).first(), { dur: 1.0, ox: 0.5 });
    },

    // ------------------------------------------------------------------ 59 → 103,7 : ranger « Exemples » automatiquement
    async ranger() {
      const page = P();
      // la barre latérale est restée fermée depuis le tableau de bord : on l'ouvre, puis « Exemples »
      const barre = page.getByLabel('Afficher/masquer la barre latérale').first();
      await clic(T.barre, barre, { dur: 1.0 });
      const lien = page.getByRole('link', { name: /Exemples/ }).first();
      await charge(T.barre + 0.6, () => lien.waitFor());
      await clic(T.exemples, lien, { dur: 0.9, ox: 0.3 });
      await charge(T.exemples + 1.0, async () => {
        await attendreCollection('Exemples');
        await page.getByText('Abonnement le plus récent', { exact: true }).first().waitFor({ timeout: 15000 });
      });
      await shot('exemples2');
      await survol(T.survolExemples, null, { xy: gouttiere, dur: 1.0 });
      const plus = page.getByRole('button', { name: 'ellipsis icon', exact: true }).first();
      await clic(T.menu, plus, { dur: 1.0 });
      const item = page.getByRole('menuitem', { name: /Déplacer les questions dans leurs tableaux de bord/ }).first();
      await charge(T.menu + 0.6, () => item.waitFor());
      await shot('menu');
      await survol(T.survolItem, item, { dur: 0.8, ox: 0.15 });
      await clic(T.item, item, { dur: 0.5, ox: 0.4 });
      const apercu = dialogue().getByRole('button', { name: 'Prévisualiser les modifications' });
      await charge(T.item + 0.8, () => apercu.waitFor());
      await shot('modale_rangement');
      await survol(T.survolTexte, dialogue().getByText(/n.apparaît que dans un seul tableau de bord/).first(), { dur: 1.0, ox: 0.9, oy: 1.4 });
      await clic(T.apercu, apercu, { dur: 1.0 });
      const dep = dialogue().getByRole('button', { name: 'Déplacer ces questions' });
      await charge(T.apercu + 0.9, async () => { await dep.waitFor(); await dialogue().getByText('Aperçu e-commerce').first().waitFor(); });
      await shot('apercu');
      await survol(T.survolListeApercu, dialogue().getByText('Aperçu e-commerce').nth(2), { dur: 1.2 });
      await clic(T.deplacer, dep, { dur: 1.0 });
      await charge(T.deplacer + 1.2, async () => {
        await page.getByText(/déplacées avec succès/).first().waitFor({ timeout: 20000 });
        await sleep(300);
      });
      await shot('apres');
      await survol(T.survolApres, null, { xy: gouttiere, dur: 1.0 });
      await defiler(T.defilApres0, T.defilApres1, 900);
      await shot('apres_bas');
      await moveTo(vide.x + 300, 470, 1.0);
      await at(T.fin); anchor(T.fin);
      // prise 2 : sans marge, les dernières secondes filmées manquaient (fond seul à partir de 87,3 s)
      await sleep(3000); anchor(T.fin + 3);
    },
  };
};
