/**
 * Scénario de « New in Metabase 56: Time grouping parameters in SQL » (046), rejoué dans Metabase 0.65.6.2 en français.
 * Chaque temps (s) = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 10 i/s par l'Analyse).
 * Base : copie PostgreSQL de la base d'exemple (« Sample Database ») : date_trunc renvoie un horodatage (courbe
 * temporelle), comme H2 dans l'original ; la base SQLite de la 0.65 renverrait du texte (voir preparer_donnees.py).
 *
 *   0 - 7,1   carte de titre (montage.intro) : capture du widget « Date » ouvert (Minute … Année) d'une question enregistrée ;
 *             coupe vers l'accueil à 6,3 sous la carte, fondu 6,4-7,1
 *   7,9-10,9  Nouveau → Requête SQL, requête collée (panneau « Variables et paramètres » ouvert tout seul)
 *  19 - 34    variable « date » : Texte → Regroupement temporel ; Champ à associer : Products → Created At
 *  34,8-46,6  widget Date → Année, exécution (4 lignes), Visualisation → Ligne
 *  48,9-55    Trimestre, exécution ; Mois, exécution
 */
const fs = require('fs');
const path = require('path');

/** traduction officielle 0.65.6.2 : apostrophes doublées (« C''est ici… ») ; corrigées dans le document HTML
 *  (_metabaseUserLocalization), avant le premier chargement (PIÈGES v15, repris de 042) */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabaseUserLocalization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
            if (Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(s => typeof s === 'string' ? s.replace(/''/g, '’') : s);
          }
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, vis, sleep, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  const SQL = 'SELECT\n  count(*),\n  {{date}}\nFROM\n  products\nGROUP BY\n  {{date}}';

  const ed = () => P().locator('.cm-content').first();
  const sql = () => ed().evaluate(e => [...e.querySelectorAll('.cm-line')].map(l => l.textContent).join('\n'));
  /** bouton d'exécution (« Obtenir une réponse » si la requête a changé, « Actualiser » sinon) */
  const executer = () => P().getByRole('button', { name: /^(Obtenir une réponse|Actualiser|Exécuter la requête)$/ }).filter({ visible: true }).first();
  const widget = () => P().locator('[data-testid="parameter-widget"]').filter({ visible: true }).first();
  const optionWidget = (nom) => P().getByRole('dialog', { name: 'Date' }).getByRole('option', { name: nom, exact: true });
  const panneau = () => P().getByRole('complementary').filter({ hasText: 'Variables et paramètres' }).filter({ visible: true }).last();
  const listeChamps = () => P().getByRole('dialog', { name: /^Sélectionner/ }).filter({ visible: true }).last();

  /** fonctions d'IA de la 0.65 absentes de l'original (« Exploration IA » du menu Nouveau, boutons Metabot) : masquées */
  const sansIA = () => P().evaluate(() => {
    const f = () => {
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA/.test(e.textContent)) e.style.display = 'none'; });
      document.querySelectorAll('button').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '') || /Metabot/.test(b.textContent)) b.style.display = 'none'; });
      // aide de l'éditeur vide « … appuyez sur Ctrl + Shift + i pour faire générer du SQL pour vous » (IA)
      document.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; });
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  });

  /** exécution : clic minuté, attente du résultat, puis curseur écarté (infobulle « Exécuter la requête » : PIÈGES v36) */
  async function lancer(arrivee, t, lignes, dur) {
    const page = P();
    if (arrivee < t - 0.05) await hoverAt(arrivee, executer(), { dur });
    await clickAt(t, executer(), { dur: arrivee < t - 0.05 ? t - arrivee : dur });
    await page.getByText(new RegExp(`^Affichage de ${lignes} lignes$`)).filter({ visible: true }).first().waitFor({ timeout: 20000 });
    await sleep(150); anchor(t + 0.25);
  }
  /** choix dans le widget « Date » (menu Minute … Année) */
  async function choisir(nom, arrivee, t, dur = 0.5) {
    if (arrivee < t - 0.05) { await hoverAt(arrivee, optionWidget(nom), { dur }); await clickAt(t, optionWidget(nom), { dur: 0.1 }); }
    else await clickAt(t, optionWidget(nom), { dur });
    await P().getByRole('dialog', { name: 'Date' }).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    await widget().filter({ hasText: nom }).waitFor({ timeout: 5000 });
    anchor(t + 0.2);
  }
  async function ouvrirWidget(arrivee, t, dur) {
    if (arrivee < t - 0.05) { await hoverAt(arrivee, widget(), { dur }); await clickAt(t, widget(), { dur: 0.1 }); }
    else await clickAt(t, widget(), { dur });
    await optionWidget('Minute').waitFor({ timeout: 5000 });
    anchor(t + 0.2);
  }

  return {
    async titre() {
      const page = P();
      await corrigerTraduction(page, M.cfg.base);
      await page.goto(M.cfg.base + `/question/${ids.q_titre}`);
      await sansIA();
      await widget().waitFor({ timeout: 30000 });
      await page.locator('[data-testid="query-visualization-root"] svg, .echarts-for-react, canvas').first().waitFor({ timeout: 20000 }).catch(() => {});
      if (await vis(page.getByRole('link', { name: /Accueil/ }))) { await page.mouse.click(700, 500); await page.keyboard.press('['); }
      await widget().click();
      await optionWidget('Mois').waitFor({ timeout: 5000 });
      await page.mouse.move(400, 700, { steps: 4 });
      await optionWidget('Mois').hover();
      await sleep(600); await shot('titre');
      log('zone titre', JSON.stringify(await widget().boundingBox()), JSON.stringify(await page.getByRole('dialog', { name: 'Date' }).boundingBox()));
      M.recaler(0); anchor(0);
      // sous la carte de titre (pleine jusqu'à 6,4) : coupe vers l'accueil
      const [a, b] = grille(6.3);
      await at(a); anchor(a);
      await page.keyboard.press('Escape');
      await page.goto(M.cfg.base + '/');
      await page.getByRole('button', { name: 'Nouveau' }).waitFor({ timeout: 20000 });
      await sansIA();
      await sleep(300); anchor(b);
      await shot('accueil');
    },

    async editeur() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Nouveau' });
      await hoverAt(7.9, nouveau, { dur: 0.8 });
      await clickAt(8.05, nouveau, { dur: 0.1 });
      const sqlItem = page.getByRole('menuitem', { name: /Requête SQL/ });
      await sqlItem.waitFor({ timeout: 5000 }); anchor(8.2); await shot('menu_nouveau');
      await hoverAt(8.6, sqlItem, { dur: 0.35 });
      await clickAt(8.8, sqlItem, { dur: 0.1 });
      await ed().waitFor({ timeout: 15000 });
      // QA : attendre la liste des tables du panneau de référence (sinon « Chargement » puis panneau vide à la coupe)
      await page.getByText('accounts', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 10000 }).catch(() => {});
      await sleep(100); anchor(8.97); await shot('editeur_vide');
      // requête collée d'un coup (Ctrl+V dans l'original) : texte inséré tel quel, sans indentation automatique
      await hoverAt(10.3, null, { xy: { x: 228, y: 206 }, dur: 0.8 });
      await clickAt(10.5, null, { xy: { x: 228, y: 206 }, dur: 0.1 });
      await at(10.65);
      await page.keyboard.insertText(SQL);
      anchor(10.65);
      await sleep(200);
      // ligne vide finale (absente de l'original) : retirée
      if ((await sql()).endsWith('\n')) await page.keyboard.press('Delete');   // le saut de ligne est après le curseur
      if (await vis(page.getByRole('listbox').first())) await page.keyboard.press('Escape');
      const s = await sql();
      if (s !== SQL) throw new Error('SQL inattendu : ' + JSON.stringify(s));
      await panneau().getByRole('heading', { name: 'date', exact: true }).waitFor({ timeout: 8000 });
      await sleep(150); anchor(10.9); await shot('requete');
      // le curseur se promène sous la requête pendant « count star from products… »
      await hoverAt(12.0, null, { xy: { x: 417, y: 314 }, dur: 1.2 });
      await hoverAt(13.0, null, { xy: { x: 391, y: 349 }, dur: 0.9 });
      await hoverAt(15.4, null, { xy: { x: 95, y: 225 }, dur: 1.6 });
      await hoverAt(17.0, null, { xy: { x: 125, y: 294 }, dur: 1.2 });
    },

    async variable() {
      const page = P();
      const nomVar = panneau().getByRole('heading', { name: 'date', exact: true });
      await hoverAt(19.0, nomVar, { dur: 1.6 }); await shot('nom_variable');
      const type = page.getByRole('textbox', { name: 'Type de variable' });
      await hoverAt(22.2, type, { dur: 1.2 });
      await clickAt(22.6, type, { dur: 0.1 });
      const tg = page.getByRole('option', { name: 'Regroupement temporel' });
      await tg.waitFor({ timeout: 5000 }); anchor(22.8); await shot('types');
      await hoverAt(24.0, tg, { dur: 0.9 });
      await clickAt(25.3, tg, { dur: 0.1 });
      // la liste « Sample Database » du champ à associer s'ouvre toute seule (comme dans l'original)
      await listeChamps().getByRole('option', { name: 'Products' }).waitFor({ timeout: 5000 });
      await sleep(100); anchor(25.5); await shot('liste_tables');
      await hoverAt(25.9, listeChamps().getByRole('option', { name: 'Analytic Events' }), { dur: 0.4 });
      await hoverAt(27.8, null, { xy: { x: 1285, y: 469 }, dur: 1.0 });
      const products = listeChamps().getByRole('option', { name: 'Products' });
      await hoverAt(29.8, products, { dur: 1.2 });
      await clickAt(30.3, products, { dur: 0.1 });
      const ca = listeChamps().getByRole('option', { name: 'Created At' });
      await ca.waitFor({ timeout: 5000 }); anchor(30.5); await shot('products');
      await hoverAt(31.4, ca, { dur: 0.8 });
      await clickAt(32.4, ca, { dur: 0.1 });
      await widget().waitFor({ timeout: 8000 });
      await listeChamps().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      await sleep(100); anchor(32.6); await shot('champ_associe');
      await hoverAt(33.2, page.getByRole('textbox', { name: 'Libellé du widget de paramètre' }), { dur: 0.6 });
    },

    async annee() {
      const page = P();
      // QA : survol court (infobulle « Date » sinon), clic de l'original à 34,65
      await ouvrirWidget(34.5, 34.65, 1.0); await shot('menu_date');
      await hoverAt(36.2, optionWidget('Année'), { dur: 1.0 });
      await hoverAt(38.0, optionWidget('Trimestre'), { dur: 0.4 });
      await hoverAt(39.0, optionWidget('Année'), { dur: 0.4 });
      await choisir('Année', 39.3, 39.3, 0.1); await shot('annee');
      await lancer(40.8, 40.9, 4, 1.2); await shot('resultat_annee');
      await hoverAt(42.2, null, { xy: { x: 1000, y: 470 }, dur: 0.8 });
      const visu = page.getByRole('button', { name: 'Visualisation', exact: true });
      await hoverAt(43.8, visu, { dur: 1.3 });
      await clickAt(44.15, visu, { dur: 0.1 });   // QA : t_clic du storyboard 0,25-0,35 s trop tard de 44 à 55 s
      const ligne = page.getByRole('button', { name: 'line icon' }).filter({ visible: true }).first();
      await ligne.waitFor({ timeout: 5000 }); anchor(44.35); await shot('types_graphique');
      await hoverAt(45.2, ligne, { dur: 0.6 });
      await clickAt(45.35, ligne, { dur: 0.1 });
      await sleep(400); anchor(45.75); await shot('ligne');
      // l'original referme le sélecteur au même endroit (bas du panneau) : bouton « Terminé » en 0.65
      const termine = page.getByRole('button', { name: 'Terminé', exact: true }).filter({ visible: true }).first();
      await hoverAt(46.4, termine, { dur: 0.5 });
      await clickAt(46.55, termine, { dur: 0.1 });
      await termine.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      await sleep(400); anchor(46.9); await shot('courbe_annee');
    },

    async trimestreMois() {
      const page = P();
      await ouvrirWidget(48.8, 48.9, 1.3);
      await choisir('Trimestre', 49.8, 50.05, 0.6); await shot('trimestre');
      await lancer(51.3, 51.45, '1[0-9]', 0.9); await shot('courbe_trimestre');
      await ouvrirWidget(52.4, 52.55, 0.6);
      await choisir('Mois', 53.3, 53.45, 0.5);
      await lancer(54.4, 54.65, 37, 0.6); await shot('courbe_mois');
      await hoverAt(55.6, null, { xy: { x: 906, y: 379 }, dur: 0.8 });
      await at(57.9); anchor(57.9); await shot('fin');
    },
  };
};
