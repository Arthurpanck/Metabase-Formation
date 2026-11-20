/**
 * Scénario de « New in Metabase 57: Parameters in SQL snippets » (047), rejoué dans Metabase 0.65.6.2 en français.
 * Chaque temps (s) = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Original plein cadre (pas de fenêtre sur fond), face cam en bulle (non reprise).
 *
 *   0 - 11,9   « Nouvelle question · Démarré depuis Question test », panneau « Extraits de code » ouvert, extrait déplié
 *  11,9-12,25  sélection à la souris du contenu de l'extrait (les deux {{variables}})
 *  15,9        clic sur le nom de l'extrait : {{snippet: catégories et période}} inséré, panneau « Variables et paramètres »
 *  17,2-19,65  category_name : Texte → Filtre de champ → Products → Category
 *  20,25-21,5  défilement du panneau
 *  21,85-25,4  time_grouping : Texte → Regroupement temporel → Products → Created At
 *  29,45-33,5  widgets : Category Name = Doohickey, Time Grouping = Semaine, exécution (40 lignes)
 *  38,25-48,1  écran de fin animé (scenes_fin.js, motion design FR)
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log, moveTo } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const FIN = fs.existsSync(path.join(__dirname, 'scenes_fin.js')) ? require('./scenes_fin.js')(M) : null;

  /** bouton « Laissez Metabot le corriger » et autres boutons Metabot (fonction IA absente de l'original) : masqués */
  const sansMetabot = () => P().evaluate(() => {
    const f = () => document.querySelectorAll('button').forEach(b => {
      if (/Metabot/.test(b.textContent) && b.closest('main')) b.style.visibility = 'hidden'; });
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  });
  /** panneau des variables (à droite) et bloc d'une variable */
  const panneau = () => P().locator('[data-testid="tag-editor-sidebar"], [role=complementary], aside').filter({ hasText: 'Nom de variable' }).filter({ visible: true }).last();
  const bloc = (nom) => panneau().locator('div').filter({ hasText: nom }).filter({ hasText: 'Type de variable' }).filter({ hasNotText: nom === 'category_name' ? 'time_grouping' : 'category_name' }).last();
  const typeDe = (nom) => bloc(nom).getByRole('textbox', { name: 'Type de variable' }).first();
  const option = (nom) => P().getByRole('option', { name: nom, exact: true }).filter({ visible: true }).first();
  const texteVisible = (t) => P().getByText(t, { exact: true }).filter({ visible: true }).last();
  /** fenêtre « Champ à associer » (liste des tables) */
  const listeTables = () => P().getByRole('dialog').filter({ has: P().getByText('Products', { exact: true }) }).filter({ visible: true });
  /** « Champ à associer » : en 0.65, après le choix du type, une liste s'ouvre seule mais VIDE (« Aucune table trouvée
   *  dans cette base de données ») ; elle est refermée aussitôt (Échap), puis ouverte par un vrai clic sur « Sélectionner… »
   *  (1er clic parfois absorbé : second clic natif, PIÈGES v35) */
  const listeAuto = () => P().getByRole('dialog').filter({ hasText: 'Sample Database' }).filter({ visible: true });
  async function fermerAuto() {
    if (await listeAuto().first().waitFor({ timeout: 700 }).then(() => true).catch(() => false)) {
      await P().keyboard.press('Escape');
      await listeAuto().first().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    }
  }
  async function ouvrirChamp(t, nom, dur) {
    const loc = bloc(nom).getByText(/^Sélectionner(…|\.\.\.)$/).filter({ visible: true }).first();
    await clickAt(t, loc, { dur, ox: 0.3 });
    for (let i = 0; i < 3; i++) {
      if (await listeTables().first().waitFor({ timeout: 600 }).then(() => true).catch(() => false)) break;
      await loc.click();
    }
    await listeTables().first().waitFor({ timeout: 5000 });
    anchor(t + 0.15);
  }
  /** widget de paramètre de la barre au-dessus de l'éditeur */
  const widget = (nom) => P().locator('[data-testid="parameter-widget"], [data-testid="parameter-value-widget-target"]').filter({ hasText: nom }).filter({ visible: true }).first();
  /** défilement doux (rAF) d'un conteneur, de dy px en d secondes */
  const defiler = (loc, dy, d) => loc.evaluate((e, [dy, d]) => new Promise(res => {
    let s = e; while (s && s.scrollHeight <= s.clientHeight + 2) s = s.parentElement;
    if (!s) return res(-1);
    s.style.scrollBehavior = 'auto';
    const y0 = s.scrollTop, t0 = performance.now(), ez = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const f = (n) => { const p = Math.min(1, (n - t0) / (d * 1000)); s.scrollTop = y0 + dy * ez(p); p < 1 ? requestAnimationFrame(f) : res(s.scrollTop); };
    requestAnimationFrame(f);
  }), [dy, d]);

  return {
    async debut() {
      const page = P();
      await page.goto(M.cfg.base + `/question/${ids.question}`);
      await sansMetabot();
      await page.getByText(/^Affichage de \d+ lignes?$/).waitFor({ timeout: 30000 });
      const ouvrir = page.getByText(/Ouvrir l.éditeur/i).first();
      if (await vis(ouvrir)) await ouvrir.click();
      await page.locator('.cm-content').first().waitFor({ timeout: 20000 });
      // panneau de référence des données parfois ouvert avec l'éditeur : refermé par le bouton « livre »
      const ref = page.getByText(/^\d+ tables$/);
      if (await ref.first().waitFor({ timeout: 2500 }).then(() => true).catch(() => false)) {
        await page.getByRole('img', { name: 'reference icon' }).first().click();
        await ref.first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      }
      // ligne 2 vide (comme l'original) : la question devient « Nouvelle question · Démarré depuis Question test »
      await page.locator('.cm-content').first().click();
      await page.keyboard.press('Control+End'); await page.keyboard.press('Enter');
      await page.getByText('Démarré depuis').first().waitFor({ timeout: 10000 });
      // panneau « Extraits de code », extrait déplié (chevron)
      await page.getByRole('img', { name: 'snippet icon' }).first().click();
      const nom = page.getByText('catégories et période', { exact: true }).filter({ visible: true }).first();
      await nom.waitFor({ timeout: 10000 });
      await nom.hover(); await sleep(300);
      await nom.locator('xpath=../..').locator('.Icon-chevrondown').first().click({ force: true });
      await page.getByText(/GROUP BY category/).filter({ visible: true }).first().waitFor({ timeout: 5000 });
      // curseur immobile à droite du contenu de l'extrait (original : 1862,448 px → CSS /1,44)
      await page.mouse.move(1293, 311, { steps: 8 });
      await sleep(800); await shot('depart');
      M.recaler(0); anchor(0);
    },

    async extrait() {
      const page = P();
      // 11,9 → 12,25 : sélection du contenu, de la fin de la 2ᵉ ligne au début de la 1ʳᵉ
      const l2 = page.getByText(/GROUP BY category/).filter({ visible: true }).first();
      const l1 = page.getByText(/WHERE \{\{category_name\}\}/).filter({ visible: true }).first();
      const b2 = await l2.boundingBox(), b1 = await l1.boundingBox();
      const fin2 = await l2.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const rs = [...r.getClientRects()]; const z = rs[rs.length - 1]; return { x: z.right, y: z.top + z.height / 2 }; });
      const deb1 = { x: b1.x - 1, y: b1.y + Math.min(b1.height, 16) / 2 };
      await hoverAt(11.95, null, { xy: { x: fin2.x + 4, y: fin2.y }, dur: 0.4 });
      await page.mouse.down();
      await moveTo(deb1.x, deb1.y, M.DEBUG ? 0.05 : 0.4);
      await page.mouse.up();
      anchor(12.4);
      await shot('selection');
      // 15,5 survol du nom, 15,9 clic : insertion
      const nom = page.getByText('catégories et période', { exact: true }).filter({ visible: true }).first();
      await hoverAt(15.5, nom, { dur: 0.8, ox: 0.3 });
      await clickAt(15.9, nom, { dur: 0.1, ox: 0.3 });
      await panneau().waitFor({ timeout: 10000 });
      anchor(16.0);
      await shot('insere');
    },

    async categorie() {
      const page = P();
      await hoverAt(16.4, page.getByRole('tab', { name: 'Paramètres' }).filter({ visible: true }).first(), { dur: 0.4 });
      await hoverAt(17.0, typeDe('category_name'), { dur: 0.5 });
      await clickAt(17.2, typeDe('category_name'), { dur: 0.15 }); await shot('types');
      await hoverAt(17.5, option('Booléen'), { dur: 0.25 });
      await clickAt(18.05, option('Filtre de champ'), { dur: 0.4 });
      await fermerAuto(); anchor(18.15);
      await ouvrirChamp(18.5, 'category_name', 0.35); await shot('tables');
      await clickAt(19.15, texteVisible('Products'), { dur: 0.5 });
      await clickAt(19.65, texteVisible('Category'), { dur: 0.4 }); await shot('category');
    },

    async defilement() {
      const page = P();
      await hoverAt(20.2, null, { xy: { x: 1104, y: 600 }, dur: 0.5 });
      // panneau défilé jusqu'au bloc time_grouping (type de variable visible vers le haut)
      await at(20.25); anchor(20.25);
      const tg = typeDe('time_grouping');
      const yb = (await tg.boundingBox()).y;
      await defiler(panneau().getByText('Nom de variable').first(), Math.max(0, yb - 260), M.DEBUG ? 0.05 : 1.2);
      anchor(21.5);
      await shot('defile');
    },

    async regroupement() {
      const page = P();
      await hoverAt(21.7, typeDe('time_grouping'), { dur: 0.2 });
      await clickAt(21.85, typeDe('time_grouping'), { dur: 0.1 }); await shot('types2');
      await hoverAt(22.0, option('Date'), { dur: 0.15 });
      await clickAt(22.4, option('Regroupement temporel'), { dur: 0.3 });
      // liste auto refermée ; ouverte par clic à 24,75 seulement : elle s'ouvre VERS LE HAUT (panneau au bout de son
      // défilement) et cacherait « Regroupement temporel » pendant que la voix le cite (QA)
      await fermerAuto(); anchor(22.55);
      await shot('type_visible');
      const sel = bloc('time_grouping').getByText(/^Sélectionner(…|\.\.\.)$/).filter({ visible: true }).first();
      await hoverAt(23.0, sel, { dur: 0.5, ox: 0.3 });
      await ouvrirChamp(24.75, 'time_grouping', 0.1); await shot('tables2');
      await clickAt(25.2, texteVisible('Products'), { dur: 0.25 });
      await clickAt(25.4, texteVisible('Created At'), { dur: 0.2 }); await shot('created_at');
      await hoverAt(26.4, null, { xy: { x: 1030, y: 360 }, dur: 0.9 });
    },

    async filtres() {
      const page = P();
      // approche sous la barre, arrivée sur le widget 0,15 s avant le clic (QA : infobulle « Category Name » sinon)
      const bw = await M.box(widget('Category Name'));
      await hoverAt(29.2, null, { xy: { x: bw.x, y: bw.y + 45 }, dur: 1.0 });
      await clickAt(29.45, widget('Category Name'), { dur: 0.2 }); await shot('liste');
      const caseV = (v) => page.getByRole('checkbox', { name: v }).filter({ visible: true }).last();
      await hoverAt(30.2, caseV('Doohickey'), { dur: 0.6 });
      await clickAt(30.65, caseV('Doohickey'), { dur: 0.2 });
      const ajouter = page.getByRole('button', { name: /^(Ajouter un filtre|Mettre à jour le filtre)$/ }).filter({ visible: true }).last();
      await hoverAt(31.2, ajouter, { dur: 0.35 });
      await clickAt(31.4, ajouter, { dur: 0.1 }); await shot('doohickey');
      await clickAt(31.9, widget('Time Grouping'), { dur: 0.4 }); await shot('unites');
      const unite = (u) => page.getByText(u, { exact: true }).filter({ visible: true }).last();
      await hoverAt(32.3, unite('Minute'), { dur: 0.3 });
      await hoverAt(32.45, unite('Jour'), { dur: 0.12 });
      await clickAt(32.6, unite('Semaine'), { dur: 0.12 }); await shot('semaine');
      const lancer = page.getByRole('button', { name: /^(Obtenir une réponse|Actualiser)$/ }).filter({ visible: true }).first();
      await hoverAt(33.25, lancer, { dur: 0.6 });
      const rep = page.waitForResponse(r => /\/api\/dataset$/.test(r.url()) && r.request().method() === 'POST', { timeout: 20000 }).catch(() => null);
      await clickAt(33.5, lancer, { dur: 0.1 });
      await rep;
      await page.getByText(/^Affichage de 40 lignes$/).waitFor({ timeout: 15000 }).catch(() => log('ATTENTION : pas 40 lignes'));
      await sleep(150); anchor(33.75);
      await shot('resultat');
    },

    async fin() {
      if (FIN) await FIN.fin();
      else { await at(38.25); anchor(38.25); await at(48.1); anchor(48.1); }
    },
  };
};
