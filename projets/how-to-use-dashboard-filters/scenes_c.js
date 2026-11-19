/**
 * « How to use dashboard filters » — PARTIE C (156,8 → 288,9 s de l'original ; phrases 37-63, « Let's also edit date
 * filter. » → « …And a lot more. »), rejouée dans Metabase 0.65.6 en français. Détail, écarts et libellés : NOTES_C.md.
 * Instants = vidéo d'origine, relevés à 4 i/s. clickAt(t, …) / hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Base d'exemple 0.65.6 décalée de +3 ans : « Q2 2024 » de l'original = « T2 2027 » ici (anneau 1 414, nombre 615, mêmes
 * chiffres) ; « shoes » : anneau 70, nombre 39 ; Catégorie requise : Gizmo 19, Gadget 35 (comme l'original).
 * État de départ (fin de la partie B) : « Tableau de bord formidable », mode lecture, UN filtre « Catégorie » (Texte ou
 * catégorie, plusieurs valeurs) = Doohickey + Gadget, connecté au nombre, à la courbe et à la table (colonne Category de la
 * jointure Products), PAS à l'anneau ; nombre 8 915, anneau 18 760 ; aucun panneau ouvert.
 */
const path = require('path');
/**
 * Deux fautes de la traduction française de Metabase 0.65.6.1, visibles dans cette partie :
 *  - le format dayjs des trimestres « [Q]Q » est traduit « [T]T » au lieu de « [T]Q » : le sélecteur affiche « TT TT TT TT »
 *    et la pastille « TT 2027 » ;
 *  - 69 chaînes ont une apostrophe doublée (« Aujourd''hui », « N''est pas »…).
 * La traduction est INCLUSE dans la page HTML (<script id="_metabaseUserLocalization"> / « Site ») : on corrige ces seules
 * chaînes dans les documents HTML servis au navigateur. À installer AVANT un chargement de page (puis goto/reload).
 * TRADUCTION_BRUTE=1 : interface brute (le scénario marche dans les deux cas). Voir NOTES_C.md.
 */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  const corrige = (x) => x.replace('[T]T', '[T]Q').replace(/''/g, "'");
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
const scenes = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log, moveTo } = M;
  const P = () => M.page;
  const ids = require(path.join(__dirname, 'ids.json'));
  const DASH = ids.dash;
  const main = () => P().getByRole('main');
  const crayon = () => P().getByRole('button', { name: 'Modifier le tableau de bord', exact: true });
  const entonnoir = () => P().getByRole('button', { name: 'Ajouter un filtre ou un paramètre', exact: true });
  const typeFiltre = (nom) => P().getByRole('menu').filter({ visible: true }).getByText(nom, { exact: true });
  const sauver = () => P().getByRole('button', { name: 'Sauvegarder', exact: true });
  // panneau des réglages du filtre (édition) : le « complementary » qui a « Terminé »
  const side = () => P().getByRole('complementary').filter({ has: P().getByRole('button', { name: 'Terminé', exact: true }) });
  const termine = () => side().getByRole('button', { name: 'Terminé', exact: true });
  const libelle = () => side().getByRole('textbox', { name: 'Libellé', exact: true });
  const operateur = () => side().getByText('Opérateur de filtre', { exact: true }).locator('xpath=following::input[1]');
  const listeOptions = () => P().getByRole('listbox').filter({ visible: true }).last();
  const optionListe = (nom) => listeOptions().getByRole('option', { name: nom, exact: true });
  // pastilles de filtre en édition (liste au-dessus des cartes) / widgets en lecture
  const pastilleEdition = (nom) => main().getByRole('listitem').filter({ hasText: new RegExp('^' + nom + '$') }).first();
  const widget = (nom) => main().getByRole('button', { name: nom, exact: true }).first();
  const selecteurs = () => main().getByRole('button', { name: /^Sélectionner/ });
  const pop = () => P().getByRole('dialog').filter({ visible: true }).last();

  /** fin des calculs : texte attendu (titre du nombre) puis plus d'indicateur de chargement */
  async function resultats(nombre) {
    const page = P();
    if (nombre) await page.getByRole('heading', { name: nombre, exact: true }).first().waitFor({ timeout: 30000 });
    await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
    await sleep(150);
  }
  /** frappe régulière de t0 à t1 (champ de formulaire : pas d'Échap) */
  async function taper(t0, t1, texte) {
    await at(t0); anchor(t0);
    const pas = Math.max(40, ((t1 - t0) * 1000) / Math.max(1, texte.length - 1));
    for (const ch of texte) { await P().keyboard.type(ch); if (!M.DEBUG) await sleep(pas - 15); }
    anchor(t1);
  }
  /** défilement à la molette, en petits pas (curseur immobile) */
  async function defiler(t, dy, dur = 0.5) {
    await at(t); anchor(t);
    const n = 10;
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); await sleep((dur * 1000) / n); }
    await sleep(200);
    anchor(t + dur + 0.2);
  }
  /** curseur factice visible ou masqué (l'original le masque quand il est immobile) */
  async function curseur(visible) {
    await P().evaluate((v) => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, visible);
  }
  async function enEdition() { await sauver().waitFor({ timeout: 15000 }); await sleep(250); }
  async function enLecture() { await crayon().waitFor({ timeout: 15000 }); await sleep(250); }

  return {
    // ---------------------------------------------------------------- amorce SANS tempo (supprimée à la fusion)
    async c_amorce() {
      const page = P(), base = M.cfg.base;
      if (process.env.TRADUCTION_BRUTE !== '1') await corrigerTraduction(page, base);
      const PCAT = 'c47e9d1a', SLUG = 'cat%C3%A9gorie';   // slug généré par Metabase pour « Catégorie »
      const CAT_IMPL = ['dimension', ['field', 18, { 'base-type': 'type/Text', 'source-field': 14 }], { 'stage-number': 0 }];
      const CAT_JOIN = ['dimension', ['field', 18, { 'base-type': 'type/Text', 'join-alias': 'Products' }], { 'stage-number': 0 }];
      const d = await (await page.request.get(`${base}/api/dashboard/${DASH}`)).json();
      const cible = { [ids.cartes[1]]: CAT_IMPL, [ids.cartes[2]]: CAT_IMPL, [ids.cartes[3]]: CAT_JOIN };
      const dashcards = d.dashcards.map(c => ({ id: c.id, card_id: c.card_id, row: c.row, col: c.col, size_x: c.size_x, size_y: c.size_y,
        series: c.series || [], visualization_settings: c.visualization_settings || {},
        parameter_mappings: cible[c.card_id] ? [{ parameter_id: PCAT, card_id: c.card_id, target: cible[c.card_id] }] : [] }));
      const r = await page.request.put(`${base}/api/dashboard/${DASH}`, { data: {
        parameters: [{ id: PCAT, name: 'Catégorie', slug: SLUG, type: 'string/=', sectionId: 'string' }], dashcards } });
      if (!r.ok()) throw new Error('amorce : PUT dashboard ' + r.status());
      const k = encodeURIComponent(SLUG);
      await page.goto(`${base}/dashboard/${DASH}?${k}=Doohickey&${k}=Gadget`);
      await resultats('8,915');
      await page.getByText('18,760').first().waitFor({ timeout: 30000 });
      await sleep(800);
      await moveTo(512, 456, 0.05);                       // fin de B : sur l'anneau, sous « Mettre à jour le filtre »
      await shot('depart');
      M.recaler(156.8); anchor(156.8);
    },

    // ---------------------------------------------------------------- 156,8 → 169,3 : nouveau filtre de date « Créé le »
    // « Let's also edit date filter. I edit the dashboard, add a filter, pick time, name the filter, and pick fields to connect
    // to. Save… »
    async c_filtre_date() {
      const page = P();
      await at(156.8); anchor(156.8); await shot('depart_partie_c');
      // 157,0-160,0 : le curseur part au bord droit de la fenêtre et y attend
      await hoverAt(157.4, null, { xy: { x: 1400, y: 480 }, dur: 0.6 });
      await hoverAt(160.6, crayon(), { dur: 0.6 });                                        // infobulle « Modifier le tableau de bord »
      await clickAt(161.1, crayon(), { dur: 0.1 });
      await enEdition(); anchor(161.3); await shot('edition');
      await hoverAt(162.4, entonnoir(), { dur: 1.0 });                                     // infobulle « Ajouter un filtre ou un paramètre »
      await clickAt(162.9, entonnoir(), { dur: 0.1 });
      await typeFiltre('Sélecteur de date').waitFor({ timeout: 10000 });
      anchor(163.05); await shot('menu_types');
      await hoverAt(163.5, typeFiltre('Sélecteur de date'), { dur: 0.35 });
      await clickAt(163.85, typeFiltre('Sélecteur de date'), { dur: 0.1 });
      await libelle().waitFor({ timeout: 10000 });
      anchor(164.0); await shot('panneau_date');
      await clickAt(164.6, libelle(), { dur: 0.45 });
      await page.keyboard.press('Control+a');                                              // « Date » surligné (164,75)
      await taper(165.3, 166.3, 'Créé le');
      await shot('libelle_cree_le');
      await hoverAt(166.4, selecteurs().first(), { dur: 0.1 });
      await clickAt(166.6, selecteurs().first(), { dur: 0.1 });                            // carte anneau
      const col = page.getByRole('option', { name: 'Created At', exact: true }).first();   // section ORDERS
      await col.waitFor({ timeout: 10000 });
      anchor(166.75); await shot('colonnes_dates');
      await clickAt(167.0, col, { dur: 0.2 });
      // 0.65 : la connexion automatique est PROPOSÉE (notification) au lieu d'être faite : clic en plus, rapide
      const auto = page.getByRole('button', { name: 'Connexion automatique', exact: true });
      await auto.waitFor({ timeout: 10000 });
      await clickAt(167.45, auto, { dur: 0.3 });
      await page.waitForFunction(() => [...document.querySelectorAll('main *')].filter(e => e.childElementCount === 0 && e.textContent.trim() === 'Orders.Created At').length >= 4, null, { timeout: 15000 });
      anchor(167.6); await shot('auto_connecte');
      await clickAt(168.1, termine(), { dur: 0.45 });
      await side().waitFor({ state: 'hidden', timeout: 10000 });
      anchor(168.25);
      await hoverAt(168.75, sauver(), { dur: 0.45 });
      await clickAt(169.0, sauver(), { dur: 0.1 });
      await enLecture(); anchor(169.25); await shot('sauve_date');
    },

    // ---------------------------------------------------------------- 169,3 → 182,4 : essai « 12 derniers mois »
    // « …and try it out. This filter widget shows a bunch of options for time periods like last 7 days… »
    async c_essai_12_mois() {
      const page = P();
      await hoverAt(169.4, widget('Créé le'), { dur: 0.35 });                              // quitte vite « Sauvegarder » (Metabot)
      await clickAt(169.9, widget('Créé le'), { dur: 0.1 });
      const douze = pop().getByText('12 derniers mois', { exact: true });
      await douze.waitFor({ timeout: 10000 });
      anchor(170.05); await shot('raccourcis_dates');
      await hoverAt(170.25, pop().getByText('7 derniers jours', { exact: true }), { ox: 0.95, dur: 0.2 });
      await hoverAt(170.75, douze, { ox: 0.6, dur: 0.4 });
      await clickAt(181.6, douze, { ox: 0.6, dur: 0.05 });
      await resultats('1,532');
      anchor(181.95); await shot('douze_mois');
    },

    // ---------------------------------------------------------------- 182,4 → 189,9 : opérateur « Trimestre et année »
    // « You can change how a filter widget looks, go to edit, filter settings, and let me choose quarter and year. »
    async c_trimestre() {
      const page = P();
      await hoverAt(182.4, crayon(), { dur: 0.6 });
      await clickAt(182.9, crayon(), { dur: 0.1 });
      await enEdition(); anchor(183.25); await shot('edition_2');
      await clickAt(183.85, pastilleEdition('Créé le'), { ox: 0.35, dur: 0.5 });           // « engrenage » : 0.65 = clic sur le libellé de la pastille (à droite : poignée)
      await operateur().waitFor({ timeout: 10000 });
      anchor(184.0); await shot('reglages_cree_le');
      const p = await box(pastilleEdition('Créé le'));
      await hoverAt(184.3, null, { xy: { x: p.x + 150, y: p.y + 20 }, dur: 0.3 });
      await hoverAt(184.9, operateur(), { ox: 0.35, dur: 0.5 });
      await clickAt(185.2, operateur(), { ox: 0.35, dur: 0.1 });
      await optionListe('Trimestre et année').waitFor({ timeout: 10000 });
      anchor(185.35); await shot('operateurs_dates');
      await hoverAt(186.0, optionListe('Mois et année'), { ox: 0.3, dur: 0.4 });
      await clickAt(186.25, optionListe('Trimestre et année'), { ox: 0.3, dur: 0.15 });
      anchor(186.4);
      await hoverAt(187.0, side().getByRole('button', { name: /^Aucune valeur par défaut/ }), { ox: 0.25, dur: 0.5 });
      await shot('trimestre_choisi');
      await clickAt(187.6, termine(), { dur: 0.45 });
      await side().waitFor({ state: 'hidden', timeout: 10000 });
      anchor(187.75);
      await hoverAt(188.6, sauver(), { dur: 0.6 });
      await clickAt(188.8, sauver(), { dur: 0.1 });
      await enLecture(); anchor(189.0); await shot('sauve_trimestre');
    },

    // ---------------------------------------------------------------- 189,9 → 212,7 : T2 2027 puis survols
    // « The filter looks different, so in your work, think about what kind of filter is most useful… If it's a quarterly
    // report… I can also configure the logic of how the filter is applied. Let's say I wanted to filter for orders of shoes. »
    async c_t2() {
      const page = P();
      await clickAt(190.0, widget('Créé le'), { ox: 0.3, dur: 1.1 });                     // quitte vite « Sauvegarder » (Metabot)
      const annee = pop().getByRole('button', { name: '2026', exact: true });
      await annee.waitFor({ timeout: 10000 });
      anchor(190.25); await shot('selecteur_trimestre');
      // original : menu déroulant des années (2024 … 2019) ; 0.65 : clic sur l'année → grille 2020-2029
      await clickAt(190.75, annee, { dur: 0.4 });
      const a2027 = pop().getByRole('button', { name: '2027', exact: true });
      await a2027.waitFor({ timeout: 10000 });
      anchor(190.9); await shot('annees');
      await clickAt(191.25, a2027, { dur: 0.3 });
      const t2 = pop().getByRole('button').nth(4);                                         // ‹ 2027 › T1 T2 T3 T4
      await t2.waitFor({ timeout: 10000 });
      anchor(191.4); await shot('annee_2027');
      await clickAt(192.3, t2, { dur: 0.6 });
      await resultats('615');
      anchor(192.5); await shot('t2_2027');
      // 192,6 : le curseur descend sur l'anneau ; 194 : sous la barre d'outils, au-dessus du titre de la courbe
      const anneau = await box(main().getByText('1,414', { exact: true }).first());
      await hoverAt(192.75, null, { xy: { x: anneau.x + 95, y: anneau.y - 5 }, dur: 0.35 });
      const cr = await box(crayon());
      await hoverAt(194.0, null, { xy: { x: cr.x - 140, y: cr.y + 82 }, dur: 1.0 });
      await at(196.0); await curseur(false); anchor(196.0);                                // l'original masque le curseur immobile
      await at(204.0); await curseur(true); anchor(204.0);
      await hoverAt(205.0, null, { xy: { x: cr.x + 20, y: cr.y + 36 }, dur: 0.7 });        // monte vers le crayon (sans cliquer)
      await hoverAt(207.9, null, { xy: { x: cr.x - 245, y: cr.y + 183 }, dur: 0.6 });      // titre de la courbe
      await defiler(208.4, 240, 0.5);                                                     // descend sur la table
      await shot('defile_table');
      await hoverAt(209.4, null, { xy: { x: cr.x - 115, y: cr.y + 230 }, dur: 0.3 });
      await hoverAt(210.4, null, { xy: { x: cr.x - 180, y: cr.y + 265 }, dur: 0.6 });
      await hoverAt(211.3, null, { xy: { x: cr.x - 100, y: cr.y + 260 }, dur: 0.5 });
      await defiler(211.5, -240, 0.4);
      await shot('remonte');
    },

    // ---------------------------------------------------------------- 212,7 → 223,6 : filtre « Titre »
    // « Let me quickly add a product filter. … I could use this filter and select all these shoes one by one, but that's a
    // lot of work. »
    async c_titre() {
      const page = P();
      await hoverAt(212.7, crayon(), { dur: 0.4 });
      await clickAt(213.0, crayon(), { dur: 0.05 });
      await enEdition(); anchor(213.1);
      await hoverAt(213.3, entonnoir(), { dur: 0.15 });
      await clickAt(213.5, entonnoir(), { dur: 0.05 });
      await typeFiltre('Texte ou catégorie').waitFor({ timeout: 10000 });
      anchor(213.65); await shot('menu_types_2');
      await hoverAt(214.0, typeFiltre('Texte ou catégorie'), { dur: 0.3 });
      await clickAt(214.15, typeFiltre('Texte ou catégorie'), { dur: 0.05 });
      await libelle().waitFor({ timeout: 10000 });
      anchor(214.25);
      await clickAt(214.5, libelle(), { dur: 0.25 });                                     // 0.65 : le libellé n'a pas le focus
      await page.keyboard.press('Control+a');
      await taper(214.6, 215.4, 'Titre');
      await shot('libelle_titre');
      await hoverAt(215.8, selecteurs().first(), { dur: 0.35 });
      await clickAt(216.0, selecteurs().first(), { dur: 0.05 });                          // carte anneau
      const titre = page.getByRole('option', { name: 'Title', exact: true }).filter({ visible: true }).first();
      await titre.waitFor({ timeout: 10000 });
      anchor(216.15); await shot('colonnes_texte');
      await hoverAt(216.4, page.getByRole('option', { name: 'Ean', exact: true }).filter({ visible: true }).first(), { ox: 0.3, dur: 0.2 });
      await clickAt(216.65, titre, { ox: 0.3, dur: 0.2 });
      // 0.65 : connexion automatique proposée (clic), puis la table (jointure explicite) à relier à la main ; la notification
      // la recouvre : on la ferme. Étapes en plus, rapides.
      const auto = page.getByRole('button', { name: 'Connexion automatique', exact: true });
      await auto.waitFor({ timeout: 10000 });
      await clickAt(216.95, auto, { dur: 0.25 });
      const fermer = page.getByRole('status').filter({ hasText: 'connecté automatiquement' }).getByRole('img', { name: 'close icon' });
      await fermer.waitFor({ timeout: 10000 });
      await clickAt(217.25, fermer, { dur: 0.25 });
      await fermer.waitFor({ state: 'hidden', timeout: 10000 });
      await clickAt(217.55, selecteurs().last(), { dur: 0.25 });                          // table « Commandes + Produits »
      const titreJ = page.getByRole('option', { name: 'Title', exact: true }).filter({ visible: true }).first();
      await titreJ.waitFor({ timeout: 10000 });
      await clickAt(217.85, titreJ, { ox: 0.3, dur: 0.2 });
      await main().getByText('Products.Title', { exact: true }).waitFor({ timeout: 10000 });
      anchor(218.0); await shot('table_connectee');
      await clickAt(218.35, sauver(), { dur: 0.35 });                                     // original 217,4 (pas de « Terminé »)
      await enLecture(); anchor(218.55); await shot('sauve_titre');
      await clickAt(218.85, widget('Titre'), { ox: 0.3, dur: 0.3 });                       // original 218,1
      const cherche = pop().getByRole('textbox').first();
      await cherche.waitFor({ timeout: 10000 });
      anchor(219.0); await shot('liste_titres');
      await taper(219.4, 220.0, 'shoes');                                                 // la recherche a le focus
      await pop().getByText('Incredible Silk Shoes', { exact: true }).waitFor({ timeout: 10000 });
      anchor(220.25); await shot('shoes_liste');
      const ch = await box(cherche);
      await hoverAt(221.5, null, { xy: { x: ch.x - 60, y: ch.y }, dur: 0.6 });
      await hoverAt(221.75, null, { xy: { x: ch.x - 85, y: ch.y }, dur: 0.25 });
      await hoverAt(222.0, null, { xy: { x: ch.x + 40, y: ch.y - 8 }, dur: 0.25 });
      await hoverAt(222.25, null, { xy: { x: ch.x + 120, y: ch.y - 48 }, dur: 0.25 });
    },

    // ---------------------------------------------------------------- 223,6 → 232,0 : opérateur « Contient »
    // « So instead, I'll change the logic. In the filter settings, I can change the filter operation to contains. »
    async c_contient() {
      const page = P();
      await hoverAt(223.5, crayon(), { dur: 1.0 });
      await clickAt(223.65, crayon(), { dur: 0.05 });                                     // ferme la liste et passe en édition
      await enEdition(); anchor(223.8); await shot('edition_3');
      await clickAt(224.8, pastilleEdition('Titre'), { ox: 0.35, dur: 0.7 });
      await operateur().waitFor({ timeout: 10000 });
      anchor(224.95); await shot('reglages_titre');
      const p = await box(pastilleEdition('Titre'), 1, 0.5);
      await hoverAt(225.5, null, { xy: { x: p.x + 184, y: p.y + 20 }, dur: 0.45 });
      await hoverAt(226.9, operateur(), { ox: 0.35, dur: 0.8 });
      await clickAt(227.2, operateur(), { ox: 0.35, dur: 0.1 });
      await listeOptions().waitFor({ timeout: 10000 });
      anchor(227.35); await shot('operateurs_texte');
      await hoverAt(229.0, listeOptions().getByRole('option').nth(1), { ox: 0.3, dur: 0.6 });   // « N'est pas »
      await clickAt(229.3, optionListe('Contient'), { ox: 0.3, dur: 0.15 });
      await side().getByRole('radio', { name: 'Champ de saisie', checked: true }).waitFor({ timeout: 10000 }).catch(() => log('« Champ de saisie » non coché'));
      anchor(229.45); await shot('contient');
      await hoverAt(230.7, sauver(), { dur: 0.9 });
      await clickAt(231.0, sauver(), { dur: 0.1 });                                       // pas de « Terminé » (comme l'original)
      await enLecture(); anchor(231.2); await shot('sauve_contient');
    },

    // ---------------------------------------------------------------- 231,2 → 258,0 : « shoes » puis survols
    // « And now I have an input box, and I can just filter for titles that contain shoes. Take a look at the results in this
    // table. And finally, I can require the dashboard to always be filtered. For example, … customer filter. I can tell
    // Metabase to make a filter required. »
    async c_shoes() {
      const page = P();
      await clickAt(232.4, widget('Titre'), { ox: 0.3, dur: 1.3 });
      const champ = pop().getByRole('combobox', { name: 'Saisir du texte' });
      await champ.waitFor({ timeout: 10000 });
      anchor(232.6); await shot('contient_popover');
      if (!(await champ.evaluate(e => e === document.activeElement || e.contains(document.activeElement)))) {
        log('champ « Saisir du texte » sans focus : clic'); await champ.click();
      }
      await taper(232.95, 233.7, 'shoes');
      const ajouter = pop().getByRole('button', { name: 'Ajouter un filtre', exact: true });
      await hoverAt(234.5, ajouter, { dur: 0.6 });
      await clickAt(234.85, ajouter, { dur: 0.1 });
      await resultats('39');
      await page.getByText('70', { exact: true }).first().waitFor({ timeout: 15000 });
      anchor(235.0); await shot('shoes_39');
      // 235,6 : bas de la courbe (« avril ») ; 237,25-239 : en-tête « Products → Category » de la table (zoom ×2 au montage)
      const avril = await box(main().getByText('avril 2027', { exact: true }).first());
      await hoverAt(235.6, null, { xy: { x: avril.x - 20, y: avril.y - 20 }, dur: 0.6 });
      const entete = main().getByText('Products → Category', { exact: true }).first();
      await hoverAt(237.25, entete, { ox: 0.72, oy: 0.75, dur: 0.9 });
      await shot('entete_category');
      const courbe = await box(main().getByText('mai 2027', { exact: true }).first());
      await hoverAt(240.0, null, { xy: { x: courbe.x - 60, y: courbe.y - 150 }, dur: 0.8 });
      const ti = await box(widget('Titre'), 1, 0.5);
      await hoverAt(241.0, null, { xy: { x: ti.x + 172, y: ti.y + 2 }, dur: 0.7 });
      await at(243.5); await curseur(false); anchor(243.5);
      await at(256.5); await curseur(true); anchor(256.5);
    },

    // ---------------------------------------------------------------- 258,0 → 273,6 : Catégorie à valeur unique, obligatoire
    // « For example, let's edit this category filter. In filter settings, I'll say that people can only pick a single category,
    // and I'll set it to require a value. And because it's required, I'll also need to specify a default value. »
    async c_requis() {
      const page = P();
      await hoverAt(258.0, crayon(), { dur: 1.0 });                                       // infobulle 258,25-260
      await clickAt(260.15, crayon(), { dur: 0.05 });
      await enEdition(); anchor(260.3); await shot('edition_4');
      await hoverAt(261.0, pastilleEdition('Catégorie'), { ox: 0.35, dur: 0.6 });
      await clickAt(261.35, pastilleEdition('Catégorie'), { ox: 0.35, dur: 0.05 });
      const unique = side().getByRole('radio', { name: 'Une seule valeur', exact: true });
      await unique.waitFor({ timeout: 10000 });
      anchor(261.5); await shot('reglages_categorie');
      await hoverAt(262.0, pastilleEdition('Créé le'), { ox: 0.45, dur: 0.5 });
      await hoverAt(264.4, unique, { dur: 0.9 });
      await clickAt(264.6, unique, { dur: 0.05 });
      anchor(264.75); await shot('une_seule_valeur');
      const u = await box(unique);
      await hoverAt(266.2, null, { xy: { x: u.x + 18, y: u.y + 14 }, dur: 0.4 });
      await defiler(266.5, 300, 0.5);                                                     // le panneau défile (comme l'original)
      await shot('panneau_defile');
      // interrupteur Mantine : l'input est recouvert par sa piste -> on vise la piste
      const requis = side().getByRole('switch', { name: 'Toujours exiger une valeur' });
      const piste = side().locator('.mb-mantine-Switch-track').first();
      await hoverAt(267.5, piste, { dur: 0.5 });
      await clickAt(267.9, piste, { dur: 0.05 });
      await page.waitForFunction(() => { const e = document.querySelector('[role=switch][aria-checked], input[role=switch]'); return e && (e.checked || e.getAttribute('aria-checked') === 'true'); }, null, { timeout: 5000 }).catch(() => log('interrupteur : état non lu'));
      log('requis :', await requis.isChecked().catch(() => '?'));
      anchor(268.05); await shot('requis');
      const defaut = side().getByRole('button', { name: /^Aucune valeur par défaut/ });
      await hoverAt(269.9, defaut, { ox: 0.3, dur: 1.2 });
      await clickAt(270.25, defaut, { ox: 0.3, dur: 0.05 });
      const gizmo = pop().getByRole('listitem').filter({ hasText: /^Gizmo$/ });
      await gizmo.waitFor({ timeout: 10000 });
      anchor(270.4); await shot('liste_defaut');
      await hoverAt(271.25, gizmo, { ox: 0.1, dur: 0.6 });                                 // 2e entrée, comme l'original
      await clickAt(271.4, gizmo, { ox: 0.1, dur: 0.05 });
      const definir = pop().getByRole('button', { name: 'Mettre à jour le filtre', exact: true });   // était « Définir par défaut »
      await hoverAt(271.55, definir, { dur: 0.12 });
      await clickAt(271.65, definir, { dur: 0.05 });
      await side().getByText('Gizmo', { exact: true }).waitFor({ timeout: 10000 }).catch(() => log('valeur par défaut Gizmo non lue'));
      anchor(271.8); await shot('defaut_gizmo');
      await clickAt(272.4, termine(), { dur: 0.5 });
      await side().waitFor({ state: 'hidden', timeout: 10000 });
      anchor(272.5);
      await hoverAt(273.2, sauver(), { dur: 0.6 });
      await clickAt(273.4, sauver(), { dur: 0.05 });
      await enLecture(); anchor(273.5); await shot('sauve_requis');
    },

    // ---------------------------------------------------------------- 273,5 → 288,9 : le filtre obligatoire à l'usage
    // « My category filter now looks different. I can only select a single value, and there is no option for me to remove a
    // filter. I can use this dashboard as a summary report on a product category. There is a lot more you can do… »
    async c_valeur() {
      const page = P();
      // 0.65 : à l'enregistrement, la valeur par défaut Gizmo est appliquée tout de suite (19) ; l'original gardait
      // « 2 selections » et cliquait « Reset filter to default state » (274,6). Ici : survol de la fin de la pastille, où il
      // n'y a plus de croix (filtre obligatoire), puis la liste.
      await resultats('19');
      const cat = widget('Catégorie');
      await hoverAt(274.0, cat, { ox: 0.9, dur: 0.45 });
      anchor(274.6); await shot('categorie_gizmo');
      await hoverAt(275.0, cat, { ox: 0.45, dur: 0.3 });
      await clickAt(275.25, cat, { ox: 0.45, dur: 0.1 });
      const item = (nom) => pop().getByRole('listitem').filter({ hasText: new RegExp('^' + nom + '$') });
      await item('Gadget').waitFor({ timeout: 10000 });
      anchor(275.5); await shot('liste_valeur_unique');
      const rech = pop().getByRole('textbox').first();
      await hoverAt(276.0, rech, { ox: 0.08, dur: 0.4 });
      await hoverAt(276.25, item('Doohickey'), { ox: 0.15, dur: 0.2 });
      await hoverAt(276.5, item('Gadget'), { ox: 0.15, dur: 0.2 });
      await hoverAt(276.75, item('Widget'), { ox: 0.2, dur: 0.2 });
      await hoverAt(277.0, item('Gizmo'), { ox: 0.2, dur: 0.2 });
      await hoverAt(277.25, item('Gadget'), { ox: 0.15, dur: 0.2 });
      await clickAt(277.5, item('Gadget'), { ox: 0.15, dur: 0.1 });
      const maj = pop().getByRole('button', { name: 'Mettre à jour le filtre', exact: true });
      await maj.waitFor({ timeout: 10000 });
      anchor(277.6); await shot('gadget_choisi');
      await hoverAt(277.75, item('Doohickey'), { ox: 0.15, dur: 0.15 });
      await clickAt(278.0, maj, { dur: 0.2 });
      await resultats('35');
      anchor(278.6); await shot('gadget_35');
      await hoverAt(278.75, cat, { ox: 0.85, dur: 0.6 });
      await clickAt(279.2, cat, { ox: 0.8, dur: 0.1 });
      await item('Widget').waitFor({ timeout: 10000 });
      anchor(279.35); await shot('liste_rouverte');
      await hoverAt(280.5, pop().getByRole('textbox').first(), { ox: 0.08, dur: 0.4 });
      await hoverAt(280.75, item('Gizmo'), { ox: 0.25, dur: 0.25 });
      await hoverAt(281.0, item('Widget'), { ox: 0.25, dur: 0.2 });
      await hoverAt(281.25, item('Widget'), { ox: 0.3, dur: 0.15 });
      // 281,6 : clic dans le vide à gauche du tableau de bord -> la liste se ferme (pas de bouton pour retirer le filtre)
      await clickAt(281.6, null, { xy: { x: 98, y: 321 }, dur: 0.3 });
      await item('Widget').waitFor({ state: 'hidden', timeout: 10000 });
      anchor(281.75); await shot('liste_fermee');
      await at(284.3); await curseur(false); anchor(284.3);
      if (M.DEBUG) {                                                                       // état de fin (NOTES_C.md)
        const d = await (await page.request.get(`${M.cfg.base}/api/dashboard/${DASH}`)).json();
        log('fin : parameters', JSON.stringify(d.parameters));
        log('fin : mappings', JSON.stringify(d.dashcards.map(c => [c.card_id, c.parameter_mappings.map(m => [m.parameter_id, JSON.stringify(m.target)])])));
        log('fin : URL', page.url());
      }
      await at(288.9); anchor(288.9); await shot('fin_partie_c');
    },
  };
};
module.exports = scenes;
module.exports.corrigerTraduction = corrigerTraduction;
