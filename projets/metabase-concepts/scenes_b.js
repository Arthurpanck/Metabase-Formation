/**
 * « Metabase concepts » — PARTIE B (67,0 → 167,2 s de l'original ; phrases 8 à 21), Metabase 0.65 en français.
 * Instants = vidéo d'origine, relevés à 4 i/s (planches dans mesures/m*.png ; voir NOTES.md).
 * clickAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const ids = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));

  // ---- aides ----
  const nouveau = () => P().getByRole('button', { name: 'Nouveau' }).first();
  const menu = (nom) => P().getByRole('menuitem', { name: nom });
  const optionBarres = () => P().getByRole('option', { name: /^bar icon (gear icon )?Barres$/ });
  const boutonVisu = () => P().getByText('Visualisation', { exact: true }).last();
  /** segments d'une série d'un graphique en barres (SVG ECharts), triés de gauche à droite */
  async function segments(couleur) {
    const loc = P().locator(`main svg path[fill="${couleur}"]`);
    await loc.first().waitFor({ timeout: 20000 });
    const n = await loc.count(), out = [];
    for (let i = 0; i < n; i++) { const b = await loc.nth(i).boundingBox(); if (b && b.width > 10 && b.height > 5) out.push(b); }
    return out.sort((a, b) => a.x - b.x);
  }
  const centre = (b, fy = 0.5) => ({ x: b.x + b.width / 2, y: b.y + b.height * fy });
  /** fenêtre d'enregistrement : choix EXPLICITE du « Superbe tableau de bord » de la collection personnelle (PIEGES) */
  async function enregistrerDansTdbPerso(t) {
    const page = P();
    await clickAt(t[0], page.getByRole('button', { name: 'Où souhaitez-vous enregistrer ceci ?' }), { dur: 0.45 });
    const dlg = page.getByRole('dialog', { name: 'Sélectionner une collection ou un tableau de bord' });
    await clickAt(t[1], dlg.getByText('Collection personnelle de Alex Y.', { exact: true }), { dur: 0.35 });
    await clickAt(t[2], dlg.getByText('Superbe tableau de bord', { exact: true }), { dur: 0.3 });
    await clickAt(t[3], dlg.getByRole('button', { name: 'Sélectionner ce tableau de bord' }), { dur: 0.35 });
    await clickAt(t[4], page.getByRole('dialog', { name: 'Enregistrer une nouvelle question' }).getByRole('button', { name: 'Sauvegarder' }), { dur: 0.35 });
    await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ timeout: 30000 });
  }

  return {
    // Amorce SANS tempo (à retirer à la fusion) : fin de la partie A = clic sur le titre de la carte
    // « Chiffre d'affaires par catégorie de produit » du tableau de bord filtré (12 mois précédents, Gadget + Gizmo).
    async b_amorce() {
      const page = P();
      const titre = page.getByRole('link', { name: "Chiffre d'affaires par catégorie de produit", exact: true });
      await titre.waitFor({ timeout: 20000 });
      await page.getByTestId('dashcard').filter({ hasText: "Chiffre d'affaires par catégorie de produit" }).getByText('juillet 2026').waitFor({ timeout: 20000 });
      await sleep(1000);
      await titre.scrollIntoViewIfNeeded(); await sleep(600);
      // un clic Playwright immédiat ne déclenche pas la navigation : survol, pause, puis clic souris
      const b = await titre.boundingBox();
      await M.moveTo(b.x + 30, b.y + b.height / 2, 0.05); await sleep(300);
      await page.mouse.down(); await sleep(80); await page.mouse.up();
      await page.waitForURL(/\/question/, { timeout: 15000 });
      await page.getByText('octobre 2026').first().waitFor({ timeout: 20000 });
    },

    // 67,0 → 91,1 s — phrases 8 à 12 (« In Metabase, those are called questions… », « There are two ways… »,
    // début de « You can build a question using the Graphical Query Builder »). Question empilée, puis Nouveau → Question.
    async b_question() {
      const page = P();
      // invisible : le compte neuf verrait sinon la fenêtre « Vous pouvez tester des questions enregistrées » à 144,4 s
      const me = await (await page.request.get(BASE + '/api/user/current')).json();
      await page.request.put(BASE + `/api/user/${me.id}/modal/qbnewb`);
      await page.getByText('octobre 2026').first().waitFor({ timeout: 20000 });
      anchor(67.0);
      await shot('question_empilee');
      // l'original : curseur immobile sur le graphique puis caché (derrière l'incrustation) de 68,5 à 84 s
      await hoverAt(69.3, null, { xy: { x: 1500, y: 775 }, dur: 0.8 });
      const gizmo = await segments('#C7EAEA'), gadget = await segments('#A989C5');
      await hoverAt(84.0, null, { xy: centre(gizmo[2]), dur: 0.5 });          // « February » = 3e barre (septembre 2026)
      await hoverAt(84.5, null, { xy: centre(gadget[2], 0.35), dur: 0.35 }); await shot('infobulle');
      await hoverAt(84.85, null, { xy: centre(gadget[3], 0.15), dur: 0.3 });
      await hoverAt(85.3, nouveau(), { dur: 0.45 });
      await clickAt(85.8, nouveau(), { dur: 0.2 }); await shot('menu_nouveau');
      // l'élément « Question » est un lien vers /question/notebook#<requête en base64> : Chrome afficherait cette longue URL
      // en bas de la fenêtre pendant tout le survol. On raccourcit l'adresse affichée (la navigation passe par le routeur React).
      await menu(/^insight icon Question$/).evaluate((a) => { const h = a.getAttribute('href'); if (h && h.includes('#')) a.setAttribute('href', h.split('#')[0]); }).catch(() => {});
      await hoverAt(87.5, menu(/^insight icon Question$/), { dur: 0.7 });
      await clickAt(91.1, menu(/^insight icon Question$/), { dur: 0.15 });
    },

    // 91,1 → 112,5 s — phrases 12 et 13 (« …pick the data to start with, add filters, summaries… »,
    // « …orders over the last 12 months… count by month and product category »).
    async b_editeur() {
      const page = P();
      // 0.65 : plus de fenêtre « Pick your starting data » mais une liste déroulante : Sample Database → Orders (étape en plus)
      const sdb = page.getByText('Sample Database', { exact: true }).first();
      await sdb.waitFor({ timeout: 20000 }); anchor(91.4); await shot('donnees_depart');
      await clickAt(92.9, sdb, { dur: 0.7 });
      const orders = page.getByText('Orders', { exact: true }).first();
      await hoverAt(93.5, orders, { dur: 0.5 });
      await clickAt(94.3, orders, { dur: 0.2 });
      const filtre = page.getByText('Ajoutez des filtres pour affiner votre réponse');
      await filtre.waitFor({ timeout: 20000 }); anchor(94.75);
      await hoverAt(96.0, filtre, { dur: 0.6 });
      await clickAt(96.5, filtre, { dur: 0.15 });
      const cols = page.getByRole('dialog').last();
      await hoverAt(97.4, cols.getByText('User ID', { exact: true }).first(), { dur: 0.5 });
      await hoverAt(98.25, cols.getByText('Created At', { exact: true }).first(), { dur: 0.8 });
      await clickAt(99.1, cols.getByText('Created At', { exact: true }).first(), { dur: 0.15 }); await shot('raccourcis_dates');
      const douze = page.getByText('12 derniers mois', { exact: true }).first();
      await hoverAt(100.5, douze, { dur: 0.7 });
      await clickAt(101.1, douze, { dur: 0.15 }); await shot('filtre');
      const fonction = page.getByText('Choisissez une fonction ou une métrique');
      await hoverAt(102.3, page.getByRole('button', { name: 'Visualiser' }), { dur: 0.7 });
      await hoverAt(102.8, fonction, { dur: 0.45, oy: 1.6 });                 // juste sous le bouton, comme l'original
      await hoverAt(105.6, fonction, { dur: 0.4 });
      await clickAt(105.85, fonction, { dur: 0.1 }); await shot('fonctions');
      await hoverAt(106.25, page.getByText(/^Moyenne de/).first(), { dur: 0.3 });
      await clickAt(106.6, page.getByText('Nombre de lignes', { exact: true }).first(), { dur: 0.25 });
      const regrouper = page.getByText('Choisissez une colonne pour regrouper par');
      await clickAt(107.3, regrouper, { dur: 0.5 });
      const ca = page.getByRole('dialog').last().getByText('Created At', { exact: true }).first();
      await hoverAt(108.3, ca, { dur: 0.7 });
      await clickAt(108.6, ca, { dur: 0.1 }); await shot('par_mois');
      await clickAt(109.2, page.getByTestId('breakout-step').getByLabel('add icon'), { dur: 0.45 });
      const pop = page.getByRole('dialog').last();
      await clickAt(109.8, pop.getByText('Product', { exact: true }), { dur: 0.4 });
      await clickAt(110.6, pop.getByText('Category', { exact: true }), { dur: 0.55 }); await shot('categorie');
      await hoverAt(111.4, page.getByRole('button', { name: 'Colonne personnalisée' }).last(), { dur: 0.6 });
      const visualiser = page.getByRole('button', { name: 'Visualiser' });
      await hoverAt(112.05, visualiser, { dur: 0.5 });
      await clickAt(112.5, visualiser, { dur: 0.1 });
    },

    // 112,5 → 121,1 s — phrase 14 (« …visualize the results as a chart… change the chart type and chart settings »).
    async b_visualisation() {
      const page = P();
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 30000 }); anchor(112.75); await shot('courbes');
      await clickAt(113.6, boutonVisu(), { dur: 0.8 });
      await clickAt(114.4, optionBarres(), { dur: 0.55, oy: 0.3 });
      await clickAt(114.8, optionBarres().getByRole('button', { name: 'gear icon' }), { dur: 0.3 }); await shot('options_barres');
      const affichage = page.getByText('Affichage', { exact: true }).first();
      await hoverAt(115.4, page.getByText('Options Barres', { exact: true }).first(), { dur: 0.4 });
      await clickAt(116.1, affichage, { dur: 0.5 });
      await clickAt(117.4, page.getByText('Empiler', { exact: true }).first(), { dur: 1.0 }); await shot('empile');
    },

    // 121,1 → 126,1 s — phrase 15 (« Once you're happy with your chart, you can save it to a dashboard »).
    async b_enregistrer() {
      const page = P();
      const sauver = page.getByRole('button', { name: 'Sauvegarder' }).first();
      await hoverAt(120.4, sauver, { dur: 1.0 });
      await clickAt(121.1, sauver, { dur: 0.1 }); await shot('fenetre_enregistrer');
      // l'original enregistre directement (emplacement par défaut) à 122,6 s ; ici 4 clics courts en plus
      await enregistrerDansTdbPerso([121.75, 122.15, 122.5, 122.9, 123.3]);
      await page.getByTestId('dashcard').first().waitFor({ timeout: 20000 }); anchor(123.6); await shot('tdb_edition');
      await hoverAt(124.2, null, { xy: { x: 1300, y: 520 }, dur: 0.6 });
      // clic sur la partie GAUCHE du bouton : après l'enregistrement l'en-tête change et le curseur se retrouve sur
      // « Nouveau » (au centre, il survolerait « Discuter avec Metabot », fonction IA à ne pas montrer)
      await clickAt(125.2, page.getByRole('button', { name: 'Sauvegarder' }).first(), { dur: 0.8, ox: 0.12 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ state: 'hidden', timeout: 20000 });
      await hoverAt(125.5, nouveau(), { dur: 0.25 });
    },

    // 126,1 → 144,4 s — phrases 16 et 17 (« You could also just write queries in SQL… », « …drill down »).
    async b_sql() {
      const page = P();
      await clickAt(126.1, nouveau(), { dur: 0.15 });
      await clickAt(127.35, menu(/Requête SQL/), { dur: 0.5 });
      const ed = page.locator('.cm-content').first();
      await ed.waitFor({ timeout: 20000 }); anchor(127.6);
      // le panneau « référence des données » reste ouvert, comme dans l'original
      const ligne1 = page.locator('.cm-line').first();
      await hoverAt(128.5, ligne1, { dur: 0.9, ox: 0.02, oy: 0.5 });
      await clickAt(129.3, ligne1, { dur: 0.15, ox: 0.02, oy: 0.5 });
      // l'original COLLE la requête (elle apparaît en une image) : insertion d'un bloc
      await page.keyboard.insertText('SELECT\n  category,\n  count(*)\nFROM\n  PRODUCTS\nGROUP BY\n  category;');
      await page.keyboard.press('Delete');                                    // l'éditeur ajoute une 8e ligne vide
      anchor(129.4); await shot('sql_colle');
      await clickAt(130.6, page.getByRole('button', { name: 'Obtenir une réponse' }).first(), { dur: 0.8 });
      await page.getByText('Doohickey', { exact: true }).first().waitFor({ timeout: 20000 }); anchor(130.8);
      await clickAt(132.1, boutonVisu(), { dur: 1.0 });
      await clickAt(133.85, optionBarres(), { dur: 0.7, oy: 0.3 }); await shot('sql_barres');
      // l'original survole « Done » (Terminé) sans cliquer : le sélecteur de visualisation reste ouvert jusqu'à 144 s
      await hoverAt(136.6, page.getByRole('button', { name: 'Terminé' }), { dur: 0.9 });
      const tb = await box(page.getByRole('button', { name: 'Terminé' }));
      await hoverAt(138.2, null, { xy: { x: tb.x - 40, y: 893 }, dur: 1.2 });
    },

    // 144,4 → 153,5 s — phrases 18 et 19 (« Let me get back to my Query Builder question », « …drill down to individual
    // records »). Coupe (changement d'onglet dans l'original) vers la question enregistrée ; zoom ×1,8 de 146,5 à 152 s.
    async b_exploration() {
      const page = P();
      const d = await (await page.request.get(BASE + `/api/dashboard/${ids().perso_dash}`)).json();
      const carte = d.dashcards.map(c => c.card).find(c => c && /Product → Category/.test(c.name));
      await at(144.4);
      anchor(144.4);                       // juste avant le chargement : il est compressé entre 144,4 et 144,5
      await page.goto(BASE + `/question/${carte.id}`);
      const gadget = await segments('#F9D45C');
      await sleep(400); anchor(144.5);
      // juste sous la légende (la survoler mettrait une série en avant)
      const lg = await box(page.getByText('Doohickey', { exact: true }).first());
      await hoverAt(144.6, null, { xy: { x: lg.x + 45, y: lg.y + 26 }, dur: 0.15 });
      await shot('question_enregistree');
      const b3 = gadget[2];                                                   // 3e barre (« June 2024 » → janvier 2026)
      await hoverAt(146.0, null, { xy: centre(b3, 0.3), dur: 0.6 });
      await hoverAt(146.5, null, { xy: centre(b3, 0.65), dur: 0.4 }); await shot('infobulle_barre');
      await clickAt(147.1, null, { xy: centre(b3, 0.65), dur: 0.2 }); await shot('menu_exploration');
      const voir = page.getByText('Voir ces enregistrements', { exact: true });
      await hoverAt(148.5, voir, { dur: 0.8 });
      await clickAt(149.4, voir, { dur: 0.1 });
      await page.getByText(/Created At: Mois est/).first().waitFor({ timeout: 20000 }); anchor(149.75);
      await shot('commandes');
    },

    // 153,5 → 163,0 s — phrase 20 (« So, to make a chart, you build a question, pick visualization, and optionally save
    // it to a dashboard »). Nouvelle question ; coupe à 157,4 s vers « Nombre par Created At: Mois » déjà résumée.
    async b_nouvelle_question() {
      const page = P();
      await hoverAt(153.4, null, { xy: { x: 280, y: 870 }, dur: 0.5 });
      await clickAt(154.1, nouveau(), { dur: 0.6 });
      await clickAt(155.35, menu(/^insight icon Question$/), { dur: 0.7 });
      const sdb = page.getByText('Sample Database', { exact: true }).first();
      await clickAt(156.0, sdb, { dur: 0.45 });
      await clickAt(156.55, page.getByText('Orders', { exact: true }).first(), { dur: 0.35 });
      const fonction = page.getByText('Choisissez une fonction ou une métrique');
      await hoverAt(157.25, fonction, { dur: 0.5 });
      // coupe de l'original : l'éditeur réapparaît avec « Count by Created At: Month » déjà construit
      const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } }, display: 'table', visualization_settings: {}, type: 'question' };
      await at(157.4);
      await page.goto(BASE + '/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'));
      const visualiser = page.getByRole('button', { name: 'Visualiser' });
      await visualiser.waitFor({ timeout: 20000 }); await sleep(300); anchor(157.45);
      await hoverAt(157.6, visualiser, { dur: 0.1 }); await shot('editeur_compte_par_mois');
      await clickAt(158.1, visualiser, { dur: 0.1 });
      await boutonVisu().waitFor({ timeout: 20000 }); await page.locator('main svg').first().waitFor(); anchor(158.25);
      await clickAt(158.85, boutonVisu(), { dur: 0.6 });
      await clickAt(159.65, optionBarres(), { dur: 0.6, oy: 0.3 }); await shot('barres_par_mois');
      const sauver = page.getByRole('button', { name: 'Sauvegarder' }).first();
      await clickAt(160.9, sauver, { dur: 1.0 });
      await enregistrerDansTdbPerso([161.4, 161.75, 162.05, 162.4, 162.75]);
      await page.waitForFunction(() => document.querySelectorAll('[data-testid=dashcard]').length >= 2, null, { timeout: 20000 });
      await sleep(500); anchor(163.0); await shot('tdb_deux_cartes');
    },

    // 163,0 → 167,2 s — phrase 21 (« Then you can keep making charts to build up your dashboard »).
    async b_tableau_de_bord() {
      const page = P();
      const ajouter = page.getByRole('button', { name: 'Ajouter des questions' });
      await hoverAt(163.9, ajouter, { dur: 0.6 });
      await clickAt(164.45, ajouter, { dur: 0.1 });
      // la barre latérale décale la barre d'outils : le curseur immobile se retrouve sur « Ajouter un filtre ou un paramètre »
      // (infobulle), exactement comme dans l'original
      const side = page.getByRole('complementary').last();
      await side.getByRole('button', { name: 'Nouvelle Question' }).waitFor({ timeout: 15000 });
      await shot('infobulle_filtre');
      // 0.65 : la liste s'ouvre sur la collection du tableau de bord (perso) ; l'original montrait « Our analytics > Examples »
      await clickAt(164.95, side.getByText('Nos analyses', { exact: true }), { dur: 0.4 });
      await clickAt(165.3, side.getByText('Exemples', { exact: true }), { dur: 0.3 });
      const item = (n) => side.getByRole('menuitem', { name: n, exact: true });
      await item('Note moyenne des produits').waitFor({ timeout: 15000 });
      const sb = await side.boundingBox();
      const defiler = async (loc) => {          // petits pas de molette jusqu'à amener l'élément au milieu de la liste
        for (let i = 0; i < 40; i++) {
          const b = await loc.boundingBox();
          const dy = b.y + b.height / 2 - (sb.y + sb.height * 0.55);
          if (Math.abs(dy) < 60) break;
          await page.mouse.wheel(0, Math.sign(dy) * Math.min(110, Math.abs(dy)));
          await sleep(M.DEBUG ? 60 : 25);
        }
      };
      const ajoute = async (t, nom) => {
        const n = await page.getByTestId('dashcard').count();
        await at(t - 0.3); await defiler(item(nom));   // ralenti : défilement après le clic précédent
        await clickAt(t, item(nom), { dur: 0.25 });
        await page.waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length > n, n, { timeout: 15000 });
      };
      await ajoute(165.85, 'Note moyenne des produits');
      await ajoute(166.4, 'Tunnel de commande');
      await ajoute(166.95, 'Satisfaction client par catégorie');
      await sleep(600); await shot('tdb_cartes_ajoutees');
      await at(167.2); anchor(167.2);              // coupe de l'original vers la page « Models » (partie C)
    },
  };
};
