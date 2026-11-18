/**
 * « How to explore data in Metabase » — PARTIE B : 142,6 → 254,0 s de l'original (phrases 20 à 40 du storyboard).
 * Palette de commandes (Ctrl+K « order ») → table Orders → base Sample Database → « En savoir plus sur cette table »
 * (page Détails : sélection du titre, Modifier / Sauvegarder) → « Champs de cette table » (Modifier, liste « Type de champ »,
 * Sauvegarder) → « Questions sur cette table ».
 * Chaque t = instant de l'action dans la vidéo d'origine (storyboard.actions, relevés à 4 i/s ; voir NOTES_B.md).
 * clickAt(t, …) : le curseur ARRIVE sur la cible à t (le mouvement commence à t - dur).
 * b_amorce : mise en place sans tempo (SUPPRIMÉE à la fusion) = état de fin de la partie A.
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log, moveTo } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const DEBUG = M.DEBUG;
  // ids.json relu à CHAQUE utilisation (perso_modele change à chaque compte neuf) ; repli sur l'instance B
  const REPLI = '/home/user/Metabase-Formation/travail/how-to-explore-data-in-metabase/scen_B/ids.json';
  const ids = () => {
    for (const f of [path.join(__dirname, 'ids.json'), REPLI]) {
      try { const j = JSON.parse(fs.readFileSync(f)); if (j.perso_modele) return j; } catch (e) { /* suivant */ }
    }
    return {};
  };
  const journalActivite = () => ids().modeles_ua?.["Journal d'activité"] ?? 41;

  // ---- « éléments récents » de la palette (149,7) ----
  // Ce sont des CONSULTATIONS (context=views) : un 2e navigateur headless, avec le cookie de session du compte neuf,
  // visite en arrière-plan (rien ne change à l'écran) les 5 éléments, du plus ancien au plus récent.
  /** modèle « Personnes » de la collection personnelle du compte neuf : lu par l'API (repli : ids.json -> perso_modele) */
  async function persoModele() {
    try {
      const moi = await (await P().request.get(`${BASE}/api/user/current`)).json();
      const it = await (await P().request.get(`${BASE}/api/collection/${moi.personal_collection_id}/items?models=dataset`)).json();
      const m = (it.data || []).find((x) => x.name === 'Personnes');
      if (m) return m.id;
    } catch (e) { /* repli */ }
    return ids().perso_modele;
  }
  let PERSO = null;
  const urlsRecents = () => ['/model/1', `/model/${journalActivite()}`, `/model/${PERSO}`, '/table/1', '/model/32'];
  const attendus = () => ['dataset:32', 'table:1', `dataset:${PERSO}`, `dataset:${journalActivite()}`, 'dataset:1'].join(',');
  async function visitesRecentes() {
    PERSO = await persoModele();
    const { chromium } = require.main.require('playwright');
    const b2 = await chromium.launch();
    try {
      const c2 = await b2.newContext({ viewport: { width: 1280, height: 800 }, locale: 'fr-FR' });
      await c2.addCookies(await P().context().cookies());
      const p2 = await c2.newPage();
      for (const u of urlsRecents()) {
        await p2.goto(BASE + u, { timeout: 30000 });
        await p2.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
        await sleep(300);
      }
    } finally { await b2.close().catch(() => {}); }
  }
  const recents = async () => {
    const j = await (await P().request.get(`${BASE}/api/activity/recents?context=views`)).json().catch(() => ({}));
    return (j.recents || []).map((x) => `${x.model}:${x.id}`);
  };
  /** Metabase écrit les consultations par lots (≈ 1 à 20 s après la visite) : on attend qu'elles soient en tête */
  async function attendreRecents(ms) {
    const fin = Date.now() + ms;
    let r = [];
    while (Date.now() < fin) {
      r = await recents();
      if (r.slice(0, 5).join(',') === attendus()) return true;
      await sleep(250);
    }
    log('récents NON conformes : ' + r.join(','));
    return false;
  }

  /** position exacte (px CSS) d'un texte affiché (rectangle de son nœud texte, pas du bloc qui le contient) */
  const rectTexte = (txt) => P().evaluate((t) => {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (n.textContent.trim() === t && n.parentElement.offsetParent) {
        const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect();
        return { x: b.x, y: b.y, w: b.width, h: b.height };
      }
    }
    return null;
  }, txt);

  // ---- éléments ----
  const lienNav = (re) => P().getByRole('main').getByRole('link', { name: re }).first();
  const modifier = () => P().getByRole('button', { name: /Modifier$/ }).first();
  const sauvegarder = () => P().getByRole('button', { name: 'Sauvegarder', exact: true }).first();

  return {
    // mise en place (supprimée à la fusion) : récents de fin de partie A, page Modèles, curseur à sa place de 142,6
    async b_amorce() {
      const page = P();
      page.on('dialog', (d) => d.accept().catch(() => {}));
      for (const u of ['/table/5', '/table/8', '/question/37', '/model/32', '/question/17']) {
        await page.goto(BASE + u);
        await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
      }
      await page.goto(BASE + '/browse/models');
      await page.getByRole('heading', { name: 'Modèles' }).first().waitFor({ timeout: 20000 });
      await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
      await moveTo(1552, 229, 0.05);   // original à 142,6 : à droite du tableau, au niveau du bandeau (0,97 ; 0,25 de la fenêtre)
      await shot('amorce_modeles');
    },

    // 142,6 → 154,9 : palette de commandes, « order », Entrée → table Orders (phrases 20-21)
    async b_palette() {
      const page = P();
      await at(142.6); anchor(142.6);
      // consultations en arrière-plan (invisibles) pendant la transition parlée 142,6-148 ; écran fixe, curseur immobile
      const bg = visitesRecentes().then(() => true, (e) => { log('visites récentes : ' + e.message.split('\n')[0]); return false; });
      await at(149.7);
      await bg;
      await attendreRecents(DEBUG ? 40000 : 60000);   // temps d'attente compressé au montage (écran immobile)
      M.recaler(149.7);   // l'attente (jusqu'à 25 s) a consommé l'horloge du tempo : sans recalage, « order » part en rafale (QA prise 2)
      anchor(149.7);
      await page.keyboard.press('Control+k');
      const champ = page.getByRole('combobox', { name: /Rechercher n.importe quoi/ });
      await champ.waitFor({ timeout: 15000 });
      await page.getByRole('option', { name: 'Personnes avec âge' }).first().waitFor({ timeout: 15000 }).catch(() => {});
      await shot('palette_recents');
      // saisie « order » : 151,55 → 152,7 (5 lettres)
      const mot = 'order';
      for (let i = 0; i < mot.length; i++) {
        const t = 151.55 + i * (1.15 / (mot.length - 1));
        await at(t); if (i === 0) anchor(t);
        await page.keyboard.insertText(mot[i]);
      }
      anchor(152.7);
      const orders = page.getByRole('option', { name: 'Orders', exact: true });
      await orders.waitFor({ timeout: 20000 });
      await page.waitForFunction(() => {
        const o = [...document.querySelectorAll('[role=option][aria-selected=true]')];
        return o.length === 1 && /^Orders\b/.test((o[0].innerText || '').trim()) && /Sample Database/.test(o[0].innerText);
      }, null, { timeout: 20000 });
      await at(153.0); anchor(153.0);   // résultats affichés (original 152,75-153,0) : une réponse lente est compressée au montage
      await shot('palette_order');
      await at(154.1); anchor(154.1);
      await page.keyboard.press('Enter');
      await page.getByTestId('header-cell').first().waitFor({ timeout: 30000 });
      await page.getByText('Sample Database', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(154.25);
      await shot('table_orders');
    },

    // 154,9 → 179,25 : table Orders fixe (phrases 22-28), fil d'Ariane « Sample Database » (phrases 29-30)
    async b_table() {
      const page = P();
      // l'original cache son curseur de 144 à 176,7 sans le déplacer : ici il reste immobile au même endroit
      const ariane = page.getByText('Sample Database', { exact: true }).first();
      await hoverAt(178.0, ariane, { dur: 1.3, ox: 0.4 });
      await clickAt(179.05, ariane, { dur: 0.3, ox: 0.45 });
      await page.getByRole('link', { name: 'Orders', exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(179.25);
      await shot('base_sample');
    },

    // 179,25 → 184,75 : tuile Orders, icône livre « En savoir plus sur cette table » (phrase 31 ; zoom ×2 181,6-186,0)
    async b_base() {
      const page = P();
      const tuile = page.getByRole('link', { name: 'Orders', exact: true }).first();
      await hoverAt(181.7, tuile, { dur: 0.55 });
      const livre = page.getByRole('link', { name: 'En savoir plus sur cette table' }).first();
      await hoverAt(182.25, livre, { dur: 0.5 });
      await clickAt(184.55, livre, { dur: 0.15 });
      await page.getByText('Points à connaître à propos de cette table', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(184.75);
      await shot('details');
    },

    // 184,75 → 211,0 : page Détails ; sélection du titre « Points à connaître… » ; Modifier → Sauvegarder (phrases 32-34)
    async b_details() {
      const page = P();
      const r = await rectTexte('Points à connaître à propos de cette table');
      const fin = { x: r.x + r.w + 3, y: r.y + r.h / 2 }, debut = { x: r.x + 1, y: r.y + r.h / 2 };
      // 194,0 → 194,9 : le curseur rejoint la fin du titre ; 194,9 → 195,5 : sélection à la souris de la fin vers le début
      await hoverAt(194.9, null, { xy: fin, dur: 0.9 });
      await page.mouse.down();
      await moveTo(debut.x, debut.y, DEBUG ? 0.3 : 0.6);
      await page.mouse.up();
      anchor(195.5);
      await moveTo(r.x - 10, r.y + r.h + 12, DEBUG ? 0.05 : 0.25);   // l'original finit à gauche, devant la ligne suivante
      await shot('selection_titre');
      // 196,9 : clic sur place (marge de la carte) -> désélection (relevé image par image : sélection visible jusqu'à 196,8)
      await clickAt(196.9, null, { xy: { x: r.x - 10, y: r.y + r.h + 12 }, dur: 0.1 });
      await shot('deselection');
      // 205,3 → 206,0 : vers « Modifier » ; clic 206,75 -> mode édition (207,0)
      await hoverAt(206.0, modifier(), { dur: 0.7, ox: 0.25 });
      await clickAt(206.75, modifier(), { dur: 0.25, ox: 0.5 });
      await sauvegarder().waitFor({ timeout: 15000 }); await sleep(200); anchor(207.0);
      // « Sauvegarder » apparaît sous le curseur : l'original reste à côté (207-209,5) puis va sur « Save » à 209,9
      await hoverAt(207.5, null, { xy: { x: 1430, y: 178 }, dur: 0.4 });
      await shot('details_edition');
      await hoverAt(209.9, sauvegarder(), { dur: 0.5, ox: 0.35 });
      await clickAt(210.7, sauvegarder(), { dur: 0.2, ox: 0.5 });
      await modifier().waitFor({ timeout: 15000 }); await sleep(200); anchor(211.0);
      await shot('details_sauve');
    },

    // 211,0 → 230,0 : survol de « Nombre de Orders » (phrase 35) ; « Champs de cette table » (phrase 36)
    async b_survol_champs() {
      const page = P();
      const nombre = page.getByRole('link', { name: /Nombre de Orders/ }).first();
      // lien très long (/question#eyJ…) : la bulle d'état de Chrome l'afficherait en entier pendant 15 s (PIEGES)
      await nombre.evaluate((a) => a.setAttribute('href', '/question')).catch(() => {});
      await hoverAt(212.2, nombre, { dur: 1.0, ox: 0.9 });
      await hoverAt(213.9, nombre, { dur: 0.8, ox: 0.45 });
      await shot('survol_nombre');
      const champs = lienNav(/Champs de cette table/);
      await hoverAt(227.9, champs, { dur: 0.6, ox: 0.4 });
      await clickAt(229.6, champs, { dur: 0.2, ox: 0.5 });
      await page.getByText('Champs dans Orders', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(300); anchor(230.0);
      await shot('champs');
    },

    // 230,0 → 251,0 : Modifier ; liste « Type de champ » de ID ouverte puis refermée ; Sauvegarder (phrases 37-39)
    async b_champs_edition() {
      const page = P();
      await hoverAt(236.6, modifier(), { dur: 0.8, ox: 0.3 });
      await clickAt(237.65, modifier(), { dur: 0.25, ox: 0.5 });
      await sauvegarder().waitFor({ timeout: 15000 }); await sleep(200); anchor(237.75);
      await shot('champs_edition');
      const typeId = page.getByRole('textbox', { name: 'Sélectionnez un type sémantique' }).first();
      await hoverAt(242.6, typeId, { dur: 1.4, ox: 0.97, oy: 1.25 });
      await clickAt(242.9, typeId, { dur: 0.25, ox: 0.88 });
      const liste = page.getByRole('listbox').first();
      await liste.waitFor({ timeout: 10000 }); await sleep(100); anchor(243.0);
      await shot('type_de_champ');
      // 247,85 : clic juste au-dessus de la liste (hors du menu) -> fermeture sans changer le type
      const b = await typeId.boundingBox();
      await clickAt(247.85, null, { xy: { x: b.x + b.width * 0.93, y: b.y - 12 }, dur: 0.35 });
      await liste.waitFor({ state: 'hidden', timeout: 10000 });
      await shot('liste_fermee');
      await hoverAt(250.3, sauvegarder(), { dur: 0.9, ox: 0.4 });
      await clickAt(250.75, sauvegarder(), { dur: 0.2, ox: 0.5 });
      await modifier().waitFor({ timeout: 15000 }); await sleep(200); anchor(251.0);
      await shot('champs_sauve');
    },

    // 251,0 → 254,0 : « Questions sur cette table » (phrase 40) ; état final pour la partie C
    async b_questions() {
      const page = P();
      const questions = lienNav(/Questions sur cette table/);
      await hoverAt(253.45, questions, { dur: 0.65, ox: 0.45 });
      await clickAt(253.7, questions, { dur: 0.15, ox: 0.5 });
      await page.waitForURL(/\/reference\/databases\/1\/tables\/2\/questions/, { timeout: 20000 });
      await page.getByText(/Questions sur Orders/).first().waitFor({ timeout: 20000 }).catch(() => log('titre « Questions sur Orders » non trouvé'));
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await sleep(300); anchor(254.0);
      await shot('questions');
    },
  };
};
