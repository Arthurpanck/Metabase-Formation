/**
 * « How to use models in Metabase » (056) — PARTIE D : 305,83 → 362,72 s de l'original, rejouée dans Metabase 0.65.6.2 en français.
 * Instants = vidéo d'origine, relevés à 4 puis 10 i/s (NOTES.md). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 *   305,83 coupe : page du nouveau modèle (noms.json > modele, « Nos analyses ») ; 309,2 « Nouveau » ; 310,07 saut : carnet ad hoc
 *          « Moyenne de Payment par Date Received: Mois » (Invoices) ; 313,05 « Visualiser » → courbe ; 317,45 / 320,45 : raccord
 *          de deux prises de l'original (retour au carnet, puis courbe, curseur au milieu) ;
 *   326,15 bouton « Paramètres » (grille, à droite de « Nouveau ») → 327,3 « Admin » → 328,62 « Performances » →
 *          329,62 « Persistance des modèles » → 330,85 interrupteur « Désactivé » → « Activé » (toast) ; 334,62 / 336,22 liste
 *          « Actualiser les modèles toutes les… » ouverte puis refermée (6 heures) ; 345,65 grille → 346,2 « Appli principale »
 *          (0.65 : pas de bouton « Exit admin ») ; 346,25 coupe : page « Modèles » ;
 *   351,5 → 362,72 récapitulatif rejoué : éditeur du modèle (Requête) ; « Choisissez vos données de départ » (Parcourir tout →
 *          Nos analyses) → le modèle ; « Moyenne de … » → « Feedback - Account → Rating » ; Colonnes, « Accounts → Country »,
 *          liste « Type de colonne » ; Admin › Performances › Persistance des modèles (désactivée par l'API dans la mise en place)
 *          → activée ; ancre finale 362,72 (l'écran de fin est fait au montage). La persistance est ensuite désactivée par l'API.
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const K = require('./commun.js')(M);
  const { clickAt, hoverAt, at, anchor, shot, sleep, log, moveTo, box } = M;
  const P = () => M.page;
  const N = K.N;
  const ids = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  let MID = null;   // id du nouveau modèle (trouvé par l'API au début)

  const api = async (m, p, data) => {
    const r = await P().request.fetch(M.cfg.base + '/api' + p, { method: m, data });
    if (!r.ok()) throw new Error(`${m} ${p} -> ${r.status()} ${(await r.text()).slice(0, 200)}`);
    return r.json().catch(() => null);
  };

  /** Traduction 0.65.6.2 corrigée à l'affichage (route sur le document HTML, comme K.corrigerTraduction, qu'elle remplace) :
   *  apostrophes doublées (PIÈGES v15) + texte de la persistance des modèles resté en anglais (« This will create a table for
   *  each of your models… ») : la traduction officielle existe mais sa clé porte « $${ 0 } » au lieu de « ${ 0 } ». */
  async function corrigerTraductionD() {
    if (process.env.TRADUCTION_BRUTE === '1') return;
    const page = P(), origine = new URL(M.cfg.base).origin;
    await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json), tr = j.translations || {};
            for (const msgs of Object.values(tr)) for (const v of Object.values(msgs)) {
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(x => x.replace(/''/g, "'"));
            }
            for (const msgs of Object.values(tr)) for (const [k, v] of Object.entries(msgs)) {
              if (/^This will create a table for each of your models/.test(k) && k.includes('$${ 0 }')) {
                const k2 = k.replace('$${ 0 }', '${ 0 }');
                const v2 = { ...v, msgid: k2, msgstr: (v.msgstr || []).map(x => x.replace('$${ 0 }', '${ 0 }')) };
                msgs[k2] = v2; (tr[''] = tr[''] || {})[k2] = v2;
              }
            }
            return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
          } catch (e) { return m; }
        });
      await route.fulfill({ response: rep, body: html });
    });
  }

  /** compléments de K.nettoyer() propres à cette partie (à rappeler après chaque goto) :
   *  onglet « IA » de l'administration (fonction d'IA de la 0.65) masqué ; toast « Saved » (non traduit en 0.65.6.2, la
   *  traduction officielle de « Saved » est « Enregistré ») ; window.__toastMasque = true : toast masqué (récapitulatif). */
  const nettoyerD = () => P().evaluate(() => {
    const f = () => {
      document.querySelectorAll('a[href="/admin/metabot"], a[data-href="/admin/metabot"]').forEach(a => { (a.closest('li') || a).style.display = 'none'; });
      document.querySelectorAll('[aria-label="undo-list"] *').forEach(e => {
        if (!e.children.length && e.textContent.trim() === 'Saved') e.textContent = 'Enregistré';
      });
      document.querySelectorAll('[aria-label="undo-list"]').forEach(e => { e.style.visibility = window.__toastMasque ? 'hidden' : ''; });
    };
    window.__nettoyeD = true;
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  const nettoyerTout = async () => { await K.nettoyer(); await nettoyerD(); };
  /** après un clic qui a pu recharger le document (lien natif) : réinstalle les observateurs */
  const assurerNettoyage = async () => {
    const ok = await P().evaluate(() => !!window.__nettoyeD).catch(() => false);
    if (!ok) { log('document rechargé : nettoyage réinstallé'); await nettoyerTout(); }
  };
  /** curseur hors du cadre (l'original le cache) ; le prochain mouvement le fait réapparaître */
  const cacherCurseur = () => P().evaluate(() => window.__fcSet && window.__fcSet(-80, -80));
  /** lien dont nettoyer() a retiré le href (bulle d'URL de Chrome) : href remis juste avant le clic (PIÈGES v23) */
  const remettreHref = (loc) => loc.evaluate(e => { const a = e.closest('a') || e; if (a.dataset && a.dataset.href) a.setAttribute('href', a.dataset.href); });
  /** clic minuté sur un lien sans href (nettoyer()) : le routeur de Metabase navigue sans href ; sinon href remis, clic natif,
   *  href retiré aussitôt (sans quoi la bulle d'URL de Chrome reste affichée tant que le curseur est sur le lien) */
  async function clicLien(t, loc, re, o = {}) {
    await clickAt(t, loc, o);
    if (await P().waitForURL(re, { timeout: 1500 }).then(() => true).catch(() => false)) return;
    log('lien sans href inactif : href remis', String(re));
    await remettreHref(loc);
    await loc.click({ timeout: 10000 });
    await loc.evaluate(e => { const a = e.closest('a') || e; if (a.dataset && a.dataset.href) a.removeAttribute('href'); }).catch(() => {});
  }
  const lienAdmin = (href) => P().locator(`a[data-href="${href}"], a[href="${href}"]`).filter({ visible: true }).first();

  // --- sélecteurs ---
  const nouveau = () => P().getByRole('button', { name: /Nouveau/ }).first();
  const visualiser = () => P().getByRole('button', { name: 'Visualiser', exact: true }).filter({ visible: true }).last();
  const grilleApp = () => P().getByRole('banner').getByRole('button', { name: 'Paramètres' });
  const grilleAdmin = () => P().getByRole('navigation', { name: 'Barre de navigation' }).getByRole('button', { name: 'Paramètres' });
  const piste = () => P().locator('[class*=Switch-track]').filter({ visible: true }).first();
  const interrupteur = (nom) => P().getByRole('switch', { name: nom });
  const choixFrequence = () => P().getByText('Actualiser les modèles toutes les…', { exact: true }).locator('xpath=following::input[1]');
  const listeOuverte = () => P().getByRole('option', { name: /6 heures/ }).filter({ visible: true }).first();
  const metrique = () => P().getByText('Choisissez une fonction ou une métrique', { exact: true }).filter({ visible: true }).first();

  /** graphique rendu (PIÈGES v43) */
  async function graphique() {
    await P().waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 10, null, { timeout: 30000 })
      .catch(() => log('graphique non détecté'));
    await sleep(250);
  }
  /** question ad hoc de l'original : Invoices, Moyenne de Payment par Date Received: Mois (courbe) */
  const urlCarnet = () => {
    const I = ids();
    return K.adhoc({ database: 1, type: 'query', query: { 'source-table': I.tables.INVOICES,
      aggregation: [['avg', ['field', I.champs['INVOICES.PAYMENT'], null]]],
      breakout: [['field', I.champs['INVOICES.DATE_RECEIVED'], { 'temporal-unit': 'month' }]] } }, 'line', {}, '/question/notebook');
  };
  /** point de repos du curseur sur la courbe (original : 0,559 × 0,597 de la fenêtre), sous la courbe : pas d'infobulle */
  const XY_COURBE = { x: Math.round(0.559 * 1432), y: Math.round(0.597 * 802) };
  /** carnet prêt, curseur posé sur « Visualiser » (comme l'original) */
  async function carnetPret() {
    await visualiser().waitFor({ timeout: 30000 });
    const p = await box(visualiser(), 0.45, 0.72);
    await moveTo(p.x, p.y, 0.01);
    await sleep(300);
  }
  /** persistance des modèles désactivée (état de départ de l'original, et du plan 359,58) */
  async function persistanceOff() {
    const on = await api('GET', '/setting/persisted-models-enabled').catch(() => null);
    if (on === true || on === 'true') { await api('POST', '/persist/disable'); log('persistance désactivée par l\'API'); }
  }

  /** mise en place hors tempo, idempotente (début de d_modele ; aussi d_recap lancé seul par --scene) : correction de la
   *  traduction, puis le nouveau modèle (créé par les parties B-C dans la prise complète ; pour un essai seul, créé ici avec
   *  la colonne « Accounts → Country » réglée comme à la fin de la partie C) */
  let routeOk = false;
  async function miseEnPlace() {
    if (!routeOk) { await K.corrigerTraduction(); routeOk = true; }   // commun.js (corrections de la partie D intégrées)
    if (MID) return;
    const I = ids();
    let m = (await api('GET', '/card?f=all')).filter(c => c.type === 'model' && c.name === N.modele && c.collection_id == null && !c.archived)
      .sort((x, y) => y.id - x.id)[0];
    if (!m) {
      m = await api('POST', '/card', { name: N.modele, type: 'model', collection_id: null, display: 'table', dataset_query: I.requete_modele, visualization_settings: {} });
      log('modèle absent : créé (essai seul)', m.id);
    }
    MID = m.id;
    const carte = await api('GET', `/card/${MID}`);
    // colonne des métadonnées de la partie C : « Accounts → Country » (description + type Catégorie)
    const estCol = (c) => c.display_name === N.colonne_filtre || c.name === 'COUNTRY';
    const col = (carte.result_metadata || []).find(estCol);
    if (col && (col.description !== N.description_colonne_filtre || col.semantic_type !== 'type/Category')) {
      const rm = carte.result_metadata.map(c => estCol(c) ? { ...c, description: N.description_colonne_filtre, semantic_type: 'type/Category' } : c);
      await api('PUT', `/card/${MID}`, { result_metadata: rm });
      log('colonne Country réglée (essai seul)');
    }
    log('modèle', MID);
  }

  return {
    // -----------------------------------------------------------------------------------------------------------------
    // 305,83 → 310,07 : page du nouveau modèle, « Nouveau », puis saut vers le carnet (phrase 41 « Tables live in your database… »)
    async d_modele() {
      const page = P();
      await miseEnPlace();
      await persistanceOff();
      // essai de cette partie seule en --record (ESSAI_SEUL=1) : le tempo démarre ici au lieu d'attendre 305 s
      if (process.env.ESSAI_SEUL === '1') M.recaler(304.8);

      await K.coupe(305.83, `/model/${MID}`, async () => {
        await nettoyerD();
        await page.getByText(/^Affichage de \d+ lignes$/).filter({ visible: true }).first().waitFor({ timeout: 30000 });
        await page.getByText(N.forte, { exact: true }).first().waitFor({ timeout: 10000 }).catch(() => {});
        await moveTo(1080, 1, 0.01); await cacherCurseur();   // curseur hors du cadre (l'original : invisible jusqu'à 308,5)
        await sleep(300);
      });
      await shot('modele');
      // 308,45 : la main entre par le haut (au-dessus de « Rechercher »), 309,05 sur « Nouveau », clic 309,2 (menu à 309,3)
      await hoverAt(309.05, nouveau(), { dur: 0.6 });
      await clickAt(309.2, nouveau(), { dur: 0.1 });
      const q = page.getByRole('menuitem', { name: /Question/ }).first();
      await q.waitFor({ timeout: 10000 }); anchor(309.3); await shot('menu_nouveau');
      // 309,7 → 309,9 : descend sur « Question » (sans clic : l'original saute au carnet déjà construit)
      await hoverAt(309.92, q, { dur: 0.2 });
    },

    // -----------------------------------------------------------------------------------------------------------------
    // 310,07 → 326 : carnet, « Visualiser », courbe ; raccord de deux prises (317,45 carnet, 320,45 courbe) (phrases 42-43)
    async d_visualiser() {
      const page = P();
      await K.coupe(310.07, urlCarnet(), async () => { await nettoyerD(); await carnetPret(); });
      await shot('carnet');
      await clickAt(313.05, visualiser(), { dur: 0.1 });
      await graphique(); anchor(313.75); await shot('courbe');
      // la main reste en bas à gauche, puis glisse au milieu du graphique (315,4 → 316,0)
      await hoverAt(316.0, null, { xy: XY_COURBE, dur: 0.6 });
      await shot('courbe_milieu');
      // 317,45 : retour au carnet (coupe de l'original), curseur sur « Visualiser »
      await K.coupe(317.45, urlCarnet(), async () => { await nettoyerD(); await carnetPret(); });
      await shot('carnet_2');
      // 320,45 : la courbe revient d'un coup (2e prise de l'original), curseur au milieu : clic réel entre deux ancres
      const [a, b] = K.grille(320.45);
      await at(a); anchor(a);
      await visualiser().click();
      await graphique();
      await moveTo(XY_COURBE.x, XY_COURBE.y, 0.01); await sleep(200);
      anchor(b); M.recaler(b);
      await shot('courbe_2');
    },

    // -----------------------------------------------------------------------------------------------------------------
    // 325 → 346,25 : Paramètres → Admin → Performances → Persistance des modèles → Activé ; liste des fréquences ; sortie
    // (phrases 44-47 « With models, admins can enable model persistence… »)
    async d_persistance() {
      const page = P();
      // 325,0 → 325,9 : la main monte vers le bouton des paramètres (infobulle à 325,9), clic 326,15 (menu à 326,2)
      await hoverAt(325.9, grilleApp(), { dur: 0.9 });
      await clickAt(326.15, grilleApp(), { dur: 0.1 });
      const admin = page.getByRole('menuitem', { name: /Admin$/ }).first();
      await admin.waitFor({ timeout: 10000 }); anchor(326.25); await shot('menu_parametres');
      // 326,7 → 327,0 : descend sur « Admin » (en passant sur « Appli principale »), clic 327,3 → administration à 327,4
      await hoverAt(327.0, admin, { dur: 0.3, ox: 0.3 });
      await clickAt(327.3, admin, { dur: 0.1, ox: 0.3 });
      const perf = lienAdmin('/admin/performance');
      await perf.waitFor({ timeout: 30000 }); await assurerNettoyage();
      await sleep(200); anchor(327.45); await shot('admin');
      // 327,9 → 328,5 : vers l'onglet « Performances », clic 328,62 (page à 328,7)
      await hoverAt(328.5, perf, { dur: 0.6 });
      await clicLien(328.62, perf, /\/admin\/performance/, { dur: 0.1 });
      const mp = lienAdmin('/admin/performance/models');
      await mp.waitFor({ timeout: 30000 }); await assurerNettoyage();
      await sleep(150); anchor(328.72); await shot('performances');
      // 328,9 → 329,5 : vers « Persistance des modèles » (barre latérale en 0.65), clic 329,62 (page à 329,7)
      await hoverAt(329.5, mp, { dur: 0.6 });
      await clicLien(329.62, mp, /\/admin\/performance\/models/, { dur: 0.1 });
      await interrupteur('Désactivé').waitFor({ state: 'attached', timeout: 30000 }); await assurerNettoyage();
      await piste().waitFor({ timeout: 10000 });
      await sleep(150); anchor(329.72); await shot('persistance');
      // 329,9 → 330,6 : descend sur l'interrupteur, clic 330,85 → « Activé » + « Actualiser les modèles toutes les… » à 330,9
      await hoverAt(330.6, piste(), { dur: 0.7 });
      await clickAt(330.85, piste(), { dur: 0.1 });
      await interrupteur('Activé').waitFor({ state: 'attached', timeout: 20000 });
      await choixFrequence().waitFor({ timeout: 20000 });
      anchor(330.95); await shot('active');
      // 334,0 → 334,4 : vers la liste, clic 334,62 (ouverte à 334,7 : 6 heures sélectionné) ; refermée par un clic à 336,22
      await hoverAt(334.4, choixFrequence(), { dur: 0.4, ox: 0.35 });
      await clickAt(334.62, choixFrequence(), { dur: 0.1, ox: 0.35 });
      await listeOuverte().waitFor({ timeout: 10000 }); anchor(334.72); await shot('liste_frequences');
      await clickAt(336.22, choixFrequence(), { dur: 0.05, ox: 0.35 });
      if (!(await listeOuverte().waitFor({ state: 'hidden', timeout: 2000 }).then(() => true).catch(() => false))) {
        await page.keyboard.press('Escape'); log('liste refermée par Échap');
      }
      anchor(336.3); await shot('liste_fermee');
      // 336,3 → 344,9 : l'original ne montre plus le curseur (immobile) ; ici il s'écarte de la liste puis dérive à peine
      const s = await box(choixFrequence());
      await hoverAt(337.4, null, { xy: { x: s.x + 140, y: s.y + 34 }, dur: 0.9 });
      await hoverAt(341.5, null, { xy: { x: s.x + 165, y: s.y + 26 }, dur: 1.6 });
      // 344,95 → 345,55 : la main monte vers le bouton de l'application (0.65 : pas de « Exit admin »), menu, « Appli principale »
      await hoverAt(345.55, grilleAdmin(), { dur: 0.6 });
      await clickAt(345.65, grilleAdmin(), { dur: 0.1 });
      const appli = page.getByRole('menuitem', { name: /Appli principale/ }).first();
      await appli.waitFor({ timeout: 10000 }); anchor(345.75); await shot('menu_appli');
      await hoverAt(346.15, appli, { dur: 0.4, ox: 0.3 });
      // 346,25 coupe : page « Modèles » (l'original passe directement de l'administration à cette page). L'ancre de la coupe
      // est posée AVANT le clic réel sur « Appli principale » : l'accueil, chargé entre les deux ancres, n'est jamais filmé
      const [a, b] = K.grille(346.25);
      await at(a); anchor(a);
      await appli.click({ timeout: 10000 });
      await page.goto(M.cfg.base + '/browse/models'); await nettoyerTout();
      await page.getByText(N.modele, { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 30000 });
      await moveTo(1300, 400, 0.01); await cacherCurseur();   // l'original : pas de curseur sur cette page
      await sleep(400); anchor(b); M.recaler(b);
      await shot('modeles');
    },

    // -----------------------------------------------------------------------------------------------------------------
    // 351,5 → 362,72 : récapitulatif (phrases 49-50), coupes rapides vers des écrans déjà vus, rejoués en français
    async d_recap() {
      const page = P();
      await miseEnPlace();
      // 351,5 : éditeur du modèle (Requête), « Résumer » en haut, curseur sur « Moyenne de Payment »
      const pastille = () => page.getByRole('button', { name: /Moyenne de Payment/ }).filter({ visible: true }).first();
      await K.coupe(351.5, `/model/${MID}/query`, async () => {
        await nettoyerD();
        await pastille().waitFor({ timeout: 30000 });
        await page.getByText(N.forte, { exact: true }).first().waitFor({ timeout: 30000 }).catch(() => log('aperçu du modèle non vu'));
        // défilement du carnet : l'étape « Résumer » en haut, comme l'original
        await page.getByText('Résumer', { exact: true }).filter({ visible: true }).first().evaluate(e => {
          let p = e.parentElement;
          while (p && !(p.scrollHeight > p.clientHeight + 5 && /(auto|scroll)/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
          if (p) { p.style.scrollBehavior = 'auto'; p.scrollTop += e.getBoundingClientRect().top - p.getBoundingClientRect().top - 12; }
        });
        await sleep(300);
        const p = await box(pastille(), 0.62, 0.7);
        await moveTo(p.x, p.y, 0.01);
        await sleep(300);
      });
      await shot('recap_editeur');

      // 353,83 : « Choisissez vos données de départ » (0.65 : Parcourir tout → Nos analyses), curseur en haut à droite ;
      // 353,95 → 354,6 vers le modèle, clic 354,92 → carnet de la nouvelle question à 355,0
      const ligne = () => K.dlg().getByText(N.modele, { exact: true }).first();
      await K.coupe(353.83, '/question/notebook', async () => {
        await nettoyerD();
        await page.getByRole('menuitem', { name: /Parcourir tout/ }).first().click({ timeout: 30000 });
        await K.dlg().getByText('Nos analyses', { exact: true }).first().click({ timeout: 30000 });
        await ligne().waitFor({ timeout: 30000 });
        await moveTo(1317, 56, 0.01);
        await sleep(300);
      });
      await shot('recap_selecteur');
      await hoverAt(354.6, ligne(), { dur: 0.65, ox: 0.3 });
      await clickAt(354.92, ligne(), { dur: 0.1, ox: 0.3 });
      await metrique().waitFor({ timeout: 30000 }); anchor(355.0); await shot('recap_carnet');
      // 355,2 → 355,5 vers « Choisissez une fonction ou une métrique », clic 355,62 ; « Moyenne de … » 356,2, clic 356,42 ;
      // colonnes : « Moyenne de Payment » 356,7 puis « Feedback - Account → Rating » 356,9 (surligné, sans clic)
      await hoverAt(355.5, metrique(), { dur: 0.3, ox: 0.4 });
      await clickAt(355.62, metrique(), { dur: 0.1, ox: 0.4 });
      const moyenne = K.dlg().getByText(/^Moyenne de/).first();
      await moyenne.waitFor({ timeout: 10000 }); anchor(355.72); await shot('recap_fonctions');
      await hoverAt(356.2, moyenne, { dur: 0.35, ox: 0.3 });
      await clickAt(356.42, moyenne, { dur: 0.1, ox: 0.3 });
      const rating = K.dlg().getByText('Feedback - Account → Rating', { exact: true }).first();
      await rating.waitFor({ timeout: 10000 }); anchor(356.5); await shot('recap_colonnes');
      await hoverAt(356.7, K.dlg().getByText('Moyenne de Payment', { exact: true }).first(), { dur: 0.15, ox: 0.3 });
      await hoverAt(356.9, rating, { dur: 0.18, ox: 0.3 });

      // 357,17 : éditeur de métadonnées du modèle (Colonnes), colonne « Accounts → Country » (celle de la partie C ; l'original :
      // « Mentions smell ») ; 357,3 → 357,6 vers « Type de colonne », clic 357,92 (liste à 358,0) ; 358,5 → 359,5 parcours de la
      // liste (molette vers le bas puis le haut), « Catégorie » survolée à la fin
      const typeCol = () => page.getByRole('textbox', { name: 'Type de colonne' });
      const echap = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      await K.coupe(357.17, `/model/${MID}/columns`, async () => {
        await nettoyerD();
        const entete = page.getByRole('button', { name: new RegExp(echap(N.colonne_filtre) + '$') }).first();
        await page.getByRole('columnheader').first().waitFor({ timeout: 30000 });
        // tableau virtualisé : l'en-tête de Country (avant-dernières colonnes) n'existe qu'après un défilement horizontal
        for (let i = 0; i < 60 && !(await entete.count()); i++) {
          await page.evaluate(() => {
            const g = [...document.querySelectorAll('main *')].filter(e => e.scrollWidth > e.clientWidth + 50 && /(auto|scroll)/.test(getComputedStyle(e).overflowX))
              .sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
            if (g) { g.style.scrollBehavior = 'auto'; g.scrollLeft += 400; }
          });
          await sleep(80);
        }
        await entete.waitFor({ timeout: 15000 });
        await entete.scrollIntoViewIfNeeded().catch(() => {});
        await entete.click();
        await page.waitForFunction((d) => [...document.querySelectorAll('textarea,input')].some(e => e.value === d), N.description_colonne_filtre, { timeout: 15000 })
          .catch(() => log('description de la colonne Country non vue'));
        await sleep(400);
        const d = await box(page.getByRole('textbox', { name: 'Description' }), 0.75, 1.0);
        await moveTo(d.x, d.y + 28, 0.01);
        await sleep(200);
      });
      await shot('recap_metadonnees');
      await hoverAt(357.6, typeCol(), { dur: 0.35, ox: 0.6 });
      await clickAt(357.92, typeCol(), { dur: 0.1, ox: 0.6 });
      const liste = page.getByRole('listbox', { name: 'Type de colonne' });
      await liste.waitFor({ timeout: 10000 }); anchor(358.0); await shot('recap_types');
      const options = liste.getByRole('option');
      const cat = liste.getByRole('option', { name: /Catégorie$/ }).first();
      const noms = await options.evaluateAll(os => os.map(o => o.textContent.trim()));
      const iCat = Math.max(0, noms.findIndex(n => /Catégorie$/.test(n)));
      await hoverAt(358.65, options.nth(1), { dur: 0.2, ox: 0.4 });
      await at(358.75); anchor(358.75);
      for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, 120); await sleep(35); }
      await at(358.88); anchor(358.88);
      for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, -120); await sleep(35); }
      await sleep(100); anchor(359.0);
      await hoverAt(359.3, null, { xy: await box(options.nth(Math.min(iCat + 2, noms.length - 1)), 0.55, 0.5), dur: 0.25 });
      await hoverAt(359.5, cat, { dur: 0.18, ox: 0.35 });
      await shot('recap_categorie');

      // 359,58 : Admin › Performances (mise en cache), curseur sur l'onglet ; 359,75 → 360,15 vers « Persistance des modèles »,
      // clic 360,22 (page à 360,3) ; 360,65 → 361,2 vers l'interrupteur, clic 361,5 → « Activé » à 361,6 ; fin 362,72
      await persistanceOff();   // AVANT le goto : les réglages sont lus au chargement du document
      await K.coupe(359.58, '/admin/performance/databases', async () => {
        await page.evaluate(() => { window.__toastMasque = true; });   // l'original ne montre pas le toast dans le récapitulatif
        await nettoyerD();
        await page.getByRole('heading', { name: 'Mise en cache de la base de données' }).waitFor({ timeout: 30000 });
        const p = await box(lienAdmin('/admin/performance'), 0.55, 0.62);
        await moveTo(p.x, p.y, 0.01);
        await sleep(300);
      });
      await shot('recap_admin');
      const mp = lienAdmin('/admin/performance/models');
      await hoverAt(360.15, mp, { dur: 0.4, ox: 0.4 });
      await clicLien(360.22, mp, /\/admin\/performance\/models/, { dur: 0.05, ox: 0.4 });
      await interrupteur('Désactivé').waitFor({ state: 'attached', timeout: 30000 }); await assurerNettoyage();
      await page.evaluate(() => { window.__toastMasque = true; });
      await piste().waitFor({ timeout: 10000 });
      await sleep(100); anchor(360.3); await shot('recap_persistance');
      await hoverAt(361.2, piste(), { dur: 0.55 });
      await clickAt(361.5, piste(), { dur: 0.1 });
      await interrupteur('Activé').waitFor({ state: 'attached', timeout: 20000 });
      await choixFrequence().waitFor({ timeout: 20000 });
      anchor(361.6); await shot('recap_active');
      await at(362.72); anchor(362.72);
      // rien ne reste activé après la prise (le --reset de preparer_donnees.py le fait aussi)
      await api('POST', '/persist/disable').catch(e => log('désactivation de la persistance :', e.message));
    },
  };
};
