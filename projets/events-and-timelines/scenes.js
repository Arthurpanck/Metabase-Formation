/**
 * « Les événements et chronologies » : création originale (refonte R3, Metabase 0.65.8 FR, édition libre).
 * Pas de vidéo d'origine. Les instants viennent des répliques (script_fr.json, sinon storyboard.json) : T(i, 'mot')
 * = début de la réplique i + instant du mot dans son clip (mots/NN.json, horodatage Whisper du clip ElevenLabs) ;
 * avant la voix, estimation proportionnelle à la position du mot dans le texte. composer.py recale l'image (anchors).
 *
 *  probleme   A  tableau de bord « Suivi des ventes » : bond de janvier 2027 (chiffre d'affaires, panier moyen)
 *  (cartes B, C, D : plan, schéma, section 1 ; la fenêtre reste sur le tableau de bord)
 *  graphique  E  titre de la carte -> question ; calendrier ; « Créer un événement » « Nouvelle grille tarifaire » ;
 *                marqueur ; « Sauvegarder » -> « Remplacer la question d'origine »
 *  (carte F : section 2 ; coupe vers la collection « Ventes »)
 *  collection G  calendrier -> chronologie ; « Promotion de printemps » ; modifier « Panne du site de paiement » ;
 *                archiver « Webinaire clients » ; « Afficher les événements archivés »
 *  (carte H : section 3 ; coupe vers le tableau de bord)
 *  tableau    I  marqueurs ; « … » du tableau de bord -> « Événements » -> case ; « … » d'une carte -> « Événements »
 *  (cartes J, K : idées d'utilisation, récapitulatif)
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, anchor, recaler, shot, sleep, at, moveTo, box, log } = M;
  const P = () => M.page;
  const base = M.cfg.base;
  const ids = () => JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json'), 'utf8'));
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));

  // ---------------------------------------------------------------- instants
  const fscript = path.join(__dirname, 'script_fr.json');
  const PH = fs.existsSync(fscript) ? JSON.parse(fs.readFileSync(fscript, 'utf8')).repliques
    : JSON.parse(fs.readFileSync(path.join(__dirname, 'storyboard.json'), 'utf8')).phrases;
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const MOTS = {};
  /** instant du mot `mot` (début) dans la réplique i (0-based), + dt */
  function T(i, mot, dt = 0) {
    const r = PH[i];
    if (!r) throw new Error('réplique ' + i + ' absente');
    const f = path.join(__dirname, 'mots', String(i + 1).padStart(2, '0') + '.json');
    if (mot && fs.existsSync(f)) {
      MOTS[i] = MOTS[i] || JSON.parse(fs.readFileSync(f, 'utf8'));
      const cle = norm(mot.split(/\s+/)[0]);
      const pre = cle.slice(0, 4);   // 4 lettres : Whisper écrit « tirer » pour « tiret », « événement » pour « Événements »
      const w = MOTS[i].find(x => norm(x.mot).startsWith(pre));
      if (w) return +(r.t + w.debut + dt).toFixed(2);
      log('mot introuvable', i + 1, mot);
    }
    const txt = r.texte_oral || r.texte;
    const k = mot ? Math.max(0, txt.indexOf(mot)) : 0;
    const dur = (r.fin ? r.fin - r.t : txt.length / 13.5);
    return +(r.t + dur * k / Math.max(1, txt.length) + dt).toFixed(2);
  }
  const FIN = i => { const r = PH[i]; return r.fin ?? (r.t + (r.texte.length / 13.5)); };

  /** coupe franche à l'instant t (sous une carte plein cadre) : navigation hors tempo, puis ancre une fois la page prête */
  async function coupe(t, fn) {
    await at(t - 0.03); anchor(t - 0.03);
    await fn();
    recaler(t);
    anchor(t);
  }
  /** nettoyage permanent : bouton Metabot masqué, toasts « Événement créé » laissés (ils confirment l'action) */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  /** marqueurs ECharts (cercles des points) d'un graphique, triés par x ; conteneur = locator de la carte ou main */
  async function points(cont) {
    await cont.locator('svg path').filter({ visible: true }).first().waitFor({ timeout: 20000 });
    await sleep(400);
    return cont.evaluate((el) => {
      const out = [];
      for (const svg of el.querySelectorAll('svg')) {
        const r = svg.getBoundingClientRect(); if (r.width < 300) continue;
        for (const p of svg.querySelectorAll('path')) {
          const b = p.getBoundingClientRect();
          if (b.width >= 4 && b.width <= 16 && Math.abs(b.width - b.height) < 2) out.push({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
        }
      }
      out.sort((a, b) => a.x - b.x);
      return out.filter((p, i) => i === 0 || Math.abs(p.x - out[i - 1].x) > 2);
    });
  }
  /** survol d'un point : petits mouvements réels pour qu'ECharts affiche l'infobulle */
  async function survolPoint(t, p, dur = 0.7) {
    await hoverAt(t, null, { xy: { x: p.x, y: p.y + 14 }, dur });
    await moveTo(p.x, p.y, 0.25);
    for (const d of [1.5, -1, 0, 1, 0]) { await P().mouse.move(p.x + d, p.y + d); await sleep(50); }
  }
  /** frappe dans un champ de formulaire (pas d'Échap : il fermerait la fenêtre) */
  async function taper(t, txt, ms = 55) {
    await at(t); anchor(t);
    await P().keyboard.type(txt, { delay: M.DEBUG ? 0 : ms });
  }
  const dashcard = (n) => P().getByTestId('dashcard').nth(n);
  const repos = async (t, x = 1500, y = 860) => hoverAt(t, null, { xy: { x, y }, dur: 0.8 });

  async function ouvrirTableau() {
    const p = P();
    await p.goto(base + '/dashboard/' + ids().tableau);
    await p.getByTestId('dashcard').nth(2).locator('svg path').first().waitFor({ timeout: 30000 });
    await nettoyer();
    await sleep(M.DEBUG ? 300 : 1500);
  }

  return {
    // ================================================================ A. le problème
    probleme: async () => {
      await ouvrirTableau();
      await P().mouse.move(1250, 600);
      recaler(0); anchor(0);
      await shot('tableau');
      const ca = await points(dashcard(0));
      const pm = await points(dashcard(1));
      // bond de janvier 2027 : décembre (5) -> janvier (6)
      // directement sur janvier, abordé par le bas (QA B1 : l'infobulle de décembre restait et masquait janvier)
      await survolPoint(T(1, 'janvier'), ca[6], 1.0);
      await shot('infobulle_janvier');
      await survolPoint(T(1, 'panier'), pm[6], 0.8);
      await shot('panier_janvier');
      await hoverAt(T(2, 'Que'), null, { xy: { x: (ca[5].x + ca[6].x) / 2, y: ca[6].y - 60 }, dur: 0.9 });
      await repos(FIN(3), 1520, 120);
    },
    // ================================================================ E. créer un événement depuis le graphique
    graphique: async () => {
      const p = P();
      const titre = dashcard(0).getByRole('link', { name: "Chiffre d'affaires par mois" });
      await hoverAt(T(11, 'titre', -0.6), titre, { dur: 0.9 });
      await clickAt(T(11, 'titre', 0.2), titre, { dur: 0.15 });
      await p.getByRole('button', { name: 'calendar icon' }).waitFor({ timeout: 30000 });
      await points(p.locator('main').first());
      await nettoyer();
      anchor(T(11, 'titre', 0.2) + 0.3);   // chargement de la question réduit à 0,3 s (QA C2)
      await shot('question');
      await clickAt(T(12, 'calendrier'), p.getByRole('button', { name: 'calendar icon' }), { dur: 1.0 });
      const pan = p.getByRole('complementary').filter({ hasText: 'Événements entre' });
      await pan.getByText('Événements commerciaux').waitFor();
      await shot('panneau');
      await hoverAt(T(13, 'Événements'), pan.getByText('Événements commerciaux'), { dur: 0.8 });
      await hoverAt(T(13, 'décochée'), pan.getByRole('checkbox').first(), { dur: 0.5 });
      await clickAt(T(14, 'Créer'), pan.getByRole('button', { name: 'Créer un événement' }), { dur: 0.8 });
      const dlg = p.getByRole('dialog').filter({ hasText: 'Nouvel événement' });
      const nom = dlg.getByLabel('Nom de l’événement');
      await nom.waitFor();
      await hoverAt(T(15, 'nom', -0.2), nom, { dur: 0.6, ox: 0.2 });
      await taper(T(15, 'Nouvelle'), 'Nouvelle grille tarifaire');
      const date = dlg.getByLabel('Date', { exact: true });
      await clickAt(T(16, 'date'), date, { dur: 0.6, ox: 0.3 });
      await p.keyboard.press('Control+a');
      await taper(T(16, 'janvier', -0.3), 'janvier 1, 2027', 60);
      await shot('calendrier');
      await p.keyboard.press('Tab');
      const desc = dlg.getByLabel('Description');
      await clickAt(T(17, 'description'), desc, { dur: 0.6, ox: 0.3, oy: 0.3 });
      await taper(T(17, 'hausse', -0.2), 'Hausse des prix catalogue d’environ 45 %', 40);
      const icone = dlg.getByLabel('Icône');
      await clickAt(T(18, 'icône'), icone, { dur: 0.6, ox: 0.3 });
      await clickAt(T(18, 'icône', 0.35), p.getByRole('option', { name: /Infos/ }), { dur: 0.35 });
      await shot('formulaire_rempli');
      await clickAt(T(18, 'Créer', -0.1), dlg.getByRole('button', { name: 'Créer', exact: true }), { dur: 0.5 });
      const marq = p.getByRole('button', { name: 'Nouvelle grille tarifaire' });
      await marq.waitFor({ timeout: 15000 });
      await shot('cree');
      await hoverAt(T(19, 'apparaît'), marq, { dur: 0.9 });
      await hoverAt(T(19, 'trois'), p.getByRole('button', { name: 'Panne du site de paiement' }), { dur: 0.9 });
      await hoverAt(T(19, 'coché'), pan.getByRole('checkbox').first(), { dur: 0.9 });
      await hoverAt(T(20, 'survol', -0.3), marq, { dur: 0.9 });
      await shot('survol_marqueur');
      const sauver = p.getByRole('button', { name: 'Sauvegarder' }).first();
      await clickAt(T(21, 'Sauvegarder'), sauver, { dur: 0.9 });
      const dlgS = p.getByRole('dialog', { name: 'Enregistrer la question' });
      await dlgS.waitFor();
      await hoverAt(T(21, 'Remplacer'), dlgS.getByText(/Remplacer la question d.origine/), { dur: 0.7, ox: 0.3 });
      await shot('enregistrer');
      await clickAt(T(21, 'Remplacer', 1.4), dlgS.getByRole('button', { name: 'Sauvegarder' }), { dur: 0.6 });
      await dlgS.waitFor({ state: 'hidden' });
      await shot('enregistre');
      await repos(FIN(21), 1100, 780);
    },
    // ================================================================ G. depuis la collection
    collection: async () => {
      const p = P();
      await coupe(PH[22].t + 0.4, async () => {
        await p.goto(base + '/collection/' + ids().ventes);
        await p.getByRole('link', { name: 'calendar icon' }).waitFor({ timeout: 30000 });
        await nettoyer();
        await p.mouse.move(1100, 500);
        await sleep(M.DEBUG ? 200 : 1200);
      });
      await shot('collection');
      await clickAt(T(23, 'calendrier'), p.getByRole('link', { name: 'calendar icon' }), { dur: 1.0 });
      const dlg = p.getByRole('dialog').filter({ hasText: 'Événements commerciaux' });
      await dlg.getByRole('button', { name: 'Créer un événement' }).waitFor();
      await shot('chronologie');
      await hoverAt(T(23, 'récent'), dlg.getByRole('link', { name: 'Panne du site de paiement' }), { dur: 0.8 });
      await hoverAt(T(23, 'ancien'), dlg.getByRole('link', { name: 'Lancement de la gamme Pro' }), { dur: 0.8 });
      // créer « Promotion de printemps »
      await clickAt(T(24, 'ajoute'), dlg.getByRole('button', { name: 'Créer un événement' }), { dur: 0.8 });
      const f = p.getByRole('dialog').filter({ hasText: 'Nouvel événement' });
      await f.getByLabel('Nom de l’événement').waitFor();
      await taper(T(24, 'Promotion'), 'Promotion de printemps', 40);
      await clickAt(T(24, 'mai'), f.getByLabel('Date', { exact: true }), { dur: 0.4, ox: 0.3 });
      await p.keyboard.press('Control+a');
      await taper(T(24, 'mai', 0.4), 'mai 10, 2027', 45);
      await p.keyboard.press('Tab');
      await shot('promotion');
      await clickAt(T(24, 'explique'), f.getByRole('button', { name: 'Créer', exact: true }), { dur: 0.6 });
      const liste = p.getByRole('dialog').filter({ hasText: 'Événements commerciaux' });
      await liste.getByRole('link', { name: 'Promotion de printemps' }).waitFor({ timeout: 15000 });
      await shot('promotion_creee');
      await hoverAt(T(24, 'pic'), liste.getByRole('link', { name: 'Promotion de printemps' }), { dur: 0.7 });
      // modifier « Panne du site de paiement »
      const ligne = (nom) => liste.locator('div').filter({ has: p.getByRole('link', { name: nom }) }).filter({ has: p.getByRole('button', { name: 'Menu de l’événement' }) }).last();
      await clickAt(T(25, 'menu'), ligne('Panne du site de paiement').getByRole('button', { name: 'Menu de l’événement' }), { dur: 0.8 });
      await clickAt(T(25, 'Modifier'), p.getByRole('menuitem', { name: 'Modifier l’événement' }), { dur: 0.6 });
      const m = p.getByRole('dialog').filter({ hasText: 'Modifier l’événement' });
      await m.getByLabel('Description').waitFor();
      await shot('modifier');
      await clickAt(T(26, 'ajoute', -0.1), m.getByLabel('Description'), { dur: 0.6, ox: 0.3, oy: 0.3 });
      await taper(T(26, 'description', -0.1), 'Paiements impossibles pendant 36 heures.', 15);
      await clickAt(T(26, 'Avertissement', -0.3), m.getByLabel('Icône'), { dur: 0.4, ox: 0.3 });
      await clickAt(T(26, 'Avertissement', 0.35), p.getByRole('option', { name: /Avertissement/ }), { dur: 0.35 });
      await shot('modifier_rempli');
      await clickAt(T(26, 'Mettre', 0.1), m.getByRole('button', { name: 'Mettre à jour' }), { dur: 0.5 });
      await m.waitFor({ state: 'hidden' });
      await liste.getByRole('link', { name: 'Panne du site de paiement' }).waitFor();
      await shot('modifie');
      // archiver « Webinaire clients »
      await clickAt(T(27, 'menu'), ligne('Webinaire clients').getByRole('button', { name: 'Menu de l’événement' }), { dur: 0.8 });
      await clickAt(T(27, 'Archiver'), p.getByRole('menuitem', { name: 'Archiver l’événement' }), { dur: 0.6 });
      await liste.getByRole('link', { name: 'Webinaire clients' }).waitFor({ state: 'hidden', timeout: 10000 });
      await shot('archive');
      await clickAt(T(28, 'Afficher', -1.0), liste.getByRole('button', { name: 'Menu de la timeline' }), { dur: 0.8 });
      await clickAt(T(28, 'Afficher', 0.3), p.getByRole('menuitem', { name: 'Afficher les événements archivés' }), { dur: 0.6 });
      await p.getByRole('dialog').getByText('Webinaire clients').waitFor({ timeout: 10000 });
      await shot('archives');
      await hoverAt(T(28, 'retrouve'), p.getByRole('dialog').getByText('Webinaire clients'), { dur: 0.7 });
    },
    // ================================================================ I. sur le tableau de bord
    tableau: async () => {
      const p = P();
      await coupe(PH[29].t + 0.4, async () => {
        await p.keyboard.press('Escape').catch(() => {});
        await ouvrirTableau();
        await dashcard(0).getByRole('button', { name: 'Nouvelle grille tarifaire' }).waitFor({ timeout: 20000 });
        await p.mouse.move(1500, 120);
      });
      await shot('tableau_evenements');
      const c0 = dashcard(0);
      await hoverAt(T(30, 'janvier'), c0.getByRole('button', { name: 'Nouvelle grille tarifaire' }), { dur: 0.9 });
      await hoverAt(T(30, 'mai'), c0.getByRole('button', { name: 'Promotion de printemps' }), { dur: 0.8 });
      await hoverAt(T(30, 'juin'), c0.getByRole('button', { name: 'Panne du site de paiement' }), { dur: 0.6 });
      await shot('marqueur_juin');
      await hoverAt(T(31, 'deux'), dashcard(1), { dur: 0.9, ox: 0.6, oy: 0.4 });
      await clickAt(T(31, 'Menu'), p.getByRole('button', { name: /Déplacer, mettre à la corbeille/ }), { dur: 1.0 });
      await clickAt(T(31, 'Événements'), p.getByRole('menuitem', { name: /Événements/ }), { dur: 0.6 });
      const pan = p.getByRole('complementary').filter({ hasText: 'Événements' }).last();
      await pan.getByRole('checkbox').first().waitFor();
      await shot('panneau_tdb');
      await hoverAt(T(32, 'tiret'), pan.getByRole('checkbox').first(), { dur: 0.8 });
      await clickAt(T(32, 'coche'), pan.getByRole('checkbox').first(), { dur: 0.3 });
      await dashcard(1).getByRole('button', { name: 'Nouvelle grille tarifaire' }).waitFor({ timeout: 10000 });
      await shot('tout_coche');
      await hoverAt(T(32, 'panier'), dashcard(1).getByRole('button', { name: 'Nouvelle grille tarifaire' }), { dur: 0.9 });
      // menu d'une carte
      await hoverAt(T(33, 'seul', -0.3), dashcard(2), { dur: 0.8, ox: 0.5, oy: 0.04 });   // titre de la carte : pas d'infobulle de barre (QA C10)
      await clickAt(T(33, 'menu'), dashcard(2).getByRole('button', { name: 'Plus d’options' }), { dur: 0.7 });
      await hoverAt(T(33, 'carte'), p.getByRole('menuitem', { name: 'Événements' }), { dur: 0.5 });
      await shot('menu_carte');
      await clickAt(T(33, 'carte', 0.8), p.getByRole('menuitem', { name: 'Événements' }), { dur: 0.15 });   // QA C11
      await shot('panneau_carte');
      await repos(T(34, 'enregistrez'), 1200, 120);
      await at(FIN(34)); anchor(FIN(34));
    },
  };
};
