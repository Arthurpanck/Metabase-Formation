/**
 * Prise « quatre types de filtres en action » (Emplacement, Nombre, Booléen, ID), insérée JUSTE APRÈS la section
 * « Types de filtres et regroupement temporel » de la vidéo Débutant « Filtres de tableau de bord Metabase ».
 * Metabase 0.65.9.3 en français. Création (pas d'original anglais) ; libellés relevés à l'écran : PLAN.md.
 *
 * Départ = dernière image de la section : « Ventes au fil du temps », filtre « Regroupement temporel: Année », curseur
 * (1400, 430), haut de page (preparer_donnees.py --reset + compte neuf). Puis, pour chaque type, dans l'ordre du menu :
 *   crayon → entonnoir → type → (opérateur) → « Sélectionner... » → colonne → « Connexion automatique » → « Sauvegarder »
 *   → pastille → valeur → « Ajouter un filtre » → effet sur les cartes.
 *   1. Emplacement : « User » > « State », valeur « TX » (tapée dans « Recherche dans la liste », case cochée) ;
 *   2. Nombre : opérateur « Supérieur ou égal à », « Orders » > « Total », valeur 100 ;
 *   3. Booléen : les cartes de commandes affichent « Aucun champ valide » ; défilement jusqu'à « Comptes par offre »,
 *      « Active Subscription » (pas de connexion automatique : aucune autre carte), « Sauvegarder », défilement, « Vrai »
 *      (coché par défaut) → « Ajouter un filtre », puis retour en haut ;
 *   4. ID : « Orders » > « User ID », valeur 2298 (la pastille affiche « ID: Antoinette Mertz - 2298 »).
 *   La valeur du filtre précédent est retirée (× « Effacer » de la pastille) avant les démos Nombre et Booléen ; pas
 *   avant ID : « Booléen: Vrai » n'agit que sur « Comptes par offre », hors champ (PLAN.md).
 * Instants (T) = secondes depuis le début de la prise = instant du CLIC (ancré : anchor(t) juste avant le clic natif) ;
 * le curseur arrive 0,4 s avant (PAUSE), trajet ≥ 0,6 s à ≈ 700 px/s. Chargements comprimés entre deux ancres
 * (t + 0,07 / t + 0,14). T est surchargé par timing.json (caler_T.py, calé sur les mots des clips) s'il existe.
 */
const fs = require('fs'), path = require('path');
// valeurs par défaut : caler_T.py --estimer (voix estimée à 14 car./s), à remplacer par timing.json une fois les clips faits
const T = {
  // 1. Emplacement
  crayon1: 1.6, entonnoir1: 3.1, type1: 4.25, select1: 5.5, col1: 6.65, auto1: 7.8, sauver1: 9.85, pastille1: 11.8, saisie1: 12.1, coche1: 13.3, ajout1: 14.3,
  // 2. Nombre
  efface1: 17.54, crayon2: 18.69, entonnoir2: 20.19, type2: 21.34, operateur2: 22.54, sup2: 23.69, select2: 25.49, col2: 26.64, auto2: 27.79, sauver2: 29.84, pastille2: 31.59, saisie2: 31.89, ajout2: 33.19,
  // 3. Booléen
  efface2: 35.57, crayon3: 36.72, entonnoir3: 38.22, type3: 39.37, defil3: 39.98, select3: 42.58, col3: 43.73, sauver3: 45.98, defil3b: 46.48, pastille3: 48.68, ajout3: 49.83, remonte3: 52.69,
  // 4. ID, fin
  crayon4: 55.49, entonnoir4: 56.99, type4: 58.24, select4: 59.39, col4: 60.54, auto4: 61.69, sauver4: 63.74, pastille4: 65.14, saisie4: 65.44, ajout4: 66.89, repos: 67.04, fin: 72.03,
};
const fT = path.join(__dirname, 'timing.json');
if (fs.existsSync(fT)) Object.assign(T, JSON.parse(fs.readFileSync(fT)));

module.exports = (M) => {
  const { at, anchor, hoverAt, moveTo, sleep, shot, log } = M;
  const P = () => M.page;
  const PAUSE = 0.4;          // arrêt sur la cible avant le clic (ancré à l'instant du clic, PIÈGES v71)
  const V = 700;              // vitesse moyenne des trajets (px/s), durée minimale 0,6 s
  const REPOS = { x: 1400, y: 430 };        // marge droite (départ et fin)
  // crayon (987-1019 × 78-110) cliqué en bas à gauche (991, 107) : en édition, ce point tombe entre « Ajouter des
  // questions » (955-987) et « Ajouter un titre ou une zone de texte » (995-1043, y ≤ 106), donc aucune infobulle ;
  // puis le curseur descend sous la barre et remonte droit sur l'entonnoir (1147-1179) sans survoler d'autre bouton
  const CRAYON = { ax: 991, ay: 107 };
  const SOUS_BARRE = { x: 1165, y: 150 };
  // « Sauvegarder » (1303-1408 × 8-40) cliqué à x 1348 : en lecture, entre « Nouveau » (≤ 1344) et Metabot (≥ 1352)
  const APRES_SAUVER = { x: 1345, y: 118 }; // hors du bouton Metabot qui apparaît sous « Sauvegarder »
  let pos = { ...REPOS };
  // dernière ancre posée (suivie ici : moteur.js ne l'expose pas) -> instant le plus tôt possible de chaque geste,
  // écrit en --debug dans ecarts.debug.json (sert à caler_T.py : écarts minimaux entre gestes)
  let derniere = 0; const ecarts = {};
  const ancre = (t) => { anchor(t); derniere = Math.max(derniere, t); };
  const noter = (k, plusTot) => { ecarts[k] = { t: T[k], plus_tot: +plusTot.toFixed(2) };
    if (T[k] < plusTot - 0.02) log(`TROP TÔT ${k} : T=${T[k]} < ${plusTot.toFixed(2)} (dernière ancre ${derniere.toFixed(2)})`); };
  const trajet = (xy, min = 0.6) => Math.max(min, Math.hypot(xy.x - pos.x, xy.y - pos.y) / V);
  const D = (s) => (M.DEBUG ? 0.05 : s);

  // ---------------------------------------------------------------- gestes
  /** point visé : centre (ou ox/oy) de la boîte ; o.ax / o.ay = coordonnée absolue imposée (reste dans la boîte) */
  async function viser(loc, o = {}) {
    let p = await M.box(loc, o.ox ?? 0.5, o.oy ?? 0.5);
    // o.texte : milieu du TEXTE de l'élément (et non de sa boîte, souvent plus large) -> le curseur montre le mot
    if (o.texte) p = await loc.evaluate(e => { const r = document.createRange(); r.selectNodeContents(e);
      const b = r.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
    return { x: o.ax ?? p.x, y: o.ay ?? p.y };
  }
  /** 0.65 rouvre l'édition au défilement de l'édition précédente (PIÈGES v15) : remis en haut à chaque image pendant 3 s */
  async function garderEnHaut() {
    await P().evaluate(() => { window.__garder = Date.now() + 3000; const f = () => {
      let e = document.querySelector('[data-testid="dashcard"]');
      for (; e; e = e.parentElement) if (e.scrollTop > 0) e.scrollTo({ top: 0, behavior: 'instant' });
      if (Date.now() < window.__garder) requestAnimationFrame(f); }; f(); });
  }
  /** arrivée sur la cible à t - PAUSE (trajet ≥ 0,6 s), arrêt de 0,4 s, clic natif à t (anchor(t) juste avant) */
  async function cliquer(k, loc, o = {}) {
    const t = T[k];
    const xy = await viser(loc, o);
    // o.via : point de passage (contourner un élément à infobulle), trajet en deux temps à la même vitesse
    const d1 = o.via ? trajet(o.via) : 0;
    const dur = o.dur ?? (o.via ? Math.max(0.6, Math.hypot(xy.x - o.via.x, xy.y - o.via.y) / V) : trajet(xy));
    noter(k, derniere + d1 + dur + PAUSE);
    if (o.via) {
      await at(t - PAUSE - dur - d1); ancre(t - PAUSE - dur - d1);
      await moveTo(o.via.x, o.via.y, D(d1)); pos = { ...o.via };
    }
    await hoverAt(t - PAUSE, loc, { xy, dur });
    const arrivee = Date.now();
    derniere = t - PAUSE; pos = xy;
    await at(t);
    // en retard sur le tempo, at() rend la main tout de suite : l'arrêt de 0,4 s est quand même tenu en temps réel
    // (sinon le montage l'étire à partir d'une seule image, sans l'état de survol de la cible)
    if (!M.DEBUG) { const reste = PAUSE * 1000 - (Date.now() - arrivee); if (reste > 0) await sleep(reste); }
    ancre(t);
    const b = await loc.boundingBox();
    const rel = { x: Math.min(b.width - 1, Math.max(1, xy.x - b.x)), y: Math.min(b.height - 1, Math.max(1, xy.y - b.y)) };
    await loc.click({ position: rel, delay: 70, timeout: 15000 });
  }
  /** après un clic à t : l'attente (chargement, panneau, menu) est comprimée entre t + 0,07 et t + 0,14 */
  async function apres(k, attendre) {
    const t = T[k];
    ancre(t + 0.07);
    await attendre();
    await sleep(120);
    ancre(t + 0.14);
  }
  /** déplacement libre (sans clic) qui part à t et dure dur */
  async function aller(k, xy, dur) {
    const t = T[k]; noter(k, derniere);
    await at(t); ancre(t);
    await moveTo(xy.x, xy.y, D(dur)); pos = { ...xy };
    ancre(t + dur);
  }
  /** frappe au clavier (champ déjà actif) : un caractère toutes les 0,12 s à partir de t */
  async function taper(k, texte) {
    const t = T[k]; noter(k, derniere + 0.15);
    await at(t); ancre(t);
    const debut = Date.now();   // cadence en temps réel à partir du début effectif (même en retard sur le tempo)
    for (let i = 0; i < texte.length; i++) {
      const w = debut + i * 120 - Date.now(); if (w > 0 && !M.DEBUG) await sleep(w);
      await P().keyboard.type(texte[i]);
    }
    if (!M.DEBUG) await sleep(Math.max(0, debut + (texte.length - 1) * 120 + 50 - Date.now()));
    ancre(t + (texte.length - 1) * 0.12 + 0.05);
  }
  /** défilement à la molette sous le curseur, de t à t + dur ; vers = 'bas' (jusqu'en bas) ou 'haut' (jusqu'en haut) */
  async function defiler(k, vers, dur) {
    const t = T[k]; noter(k, derniere + 0.1);
    const dy = await P().evaluate(([x, y, vers]) => {
      let e = document.elementFromPoint(x, y);
      while (e && !(e.scrollHeight > e.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
      e = e || document.scrollingElement;
      return vers === 'haut' ? -e.scrollTop : e.scrollHeight - e.clientHeight - e.scrollTop;
    }, [pos.x, pos.y, vers]);
    await P().evaluate(() => { window.__garder = 0; });   // fin de garderEnHaut : le défilement est voulu
    await at(t); ancre(t);
    const n = Math.max(6, Math.round(dur * 30)), debut = Date.now();
    for (let i = 0; i < n; i++) {
      // pas décroissants (freinage en fin de course), total = dy ; cadence en temps réel depuis le début effectif
      const k = (j) => 1 - Math.pow(1 - j / n, 2);
      await P().mouse.wheel(0, dy * (k(i + 1) - k(i)));
      if (M.DEBUG) await sleep(5); else { const w = debut + (i + 1) * dur * 1000 / n - Date.now(); if (w > 0) await sleep(w); }
    }
    await sleep(150);
    ancre(t + dur);
    log('défilement', k, Math.round(dy), 'px');
    if (Math.abs(dy) < 50) log(`ATTENTION défilement ${k} : ${Math.round(dy)} px (curseur hors du conteneur qui défile ?)`);
    return dy;
  }

  // ---------------------------------------------------------------- éléments
  const crayon = () => P().getByLabel('Modifier le tableau de bord').first();
  const entonnoir = () => P().getByLabel('Ajouter un filtre ou un paramètre').first();
  const typeFiltre = (nom) => P().getByRole('menuitem', { name: nom, exact: true });
  const libelleType = (nom) => typeFiltre(nom).getByText(nom, { exact: true }).first();
  const carte = (titre) => P().getByTestId('dashcard').filter({ hasText: titre }).first();
  const selectionner = (titre) => carte(titre).getByText(/^Sélectionner(…|\.\.\.)$/).first();
  const colonne = (nom) => P().getByRole('dialog').getByRole('option', { name: nom, exact: true }).first();
  const connexionAuto = () => P().getByRole('button', { name: 'Connexion automatique' }).first();
  const sauver = () => P().getByRole('button', { name: 'Sauvegarder', exact: true });
  const pastille = (nom) => P().getByRole('button', { name: new RegExp('^' + nom) }).first();
  const effacer = (nom) => pastille(nom).getByLabel('Effacer');
  const ajouter = () => P().getByRole('dialog').getByRole('button', { name: 'Ajouter un filtre' });
  const PREMIERE = "Chiffre d'affaires et commandes dans le temps";

  // ---------------------------------------------------------------- attentes
  async function cartesPretes(n = 9) {
    const p = P();
    await p.waitForFunction((n) => {
      const c = [...document.querySelectorAll('[data-testid="dashcard"]')];
      return c.length >= n && !document.querySelector('[data-testid="loading-indicator"]');
    }, n, { timeout: 30000 }).catch(() => log('attente cartes : délai'));
    await p.waitForFunction(() => !document.querySelector('[class*="Skeleton"]') &&
      [...document.querySelectorAll('[data-testid="dashcard"]')].every(c => c.querySelector('svg text, table, [role="grid"], [data-testid*="scalar"], h1, h2')),
      null, { timeout: 20000 }).catch(() => log('rendu complet : délai'));
  }
  const enEdition = () => P().getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ timeout: 15000 });
  async function enLecture() {
    await P().getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => log('bandeau édition encore là'));
    await crayon().waitFor({ timeout: 15000 });
    await cartesPretes();
  }
  /** valeur affichée par une carte (texte), pour vérifier l'effet dans le journal */
  const texteCarte = (titre) => carte(titre).innerText().then(s => s.replace(/\s+/g, ' ').slice(0, 160)).catch(() => '?');

  /** réglages de page sans effet visible : ligne de révision masquée, graphiques sans survol (infobulles ECharts),
   *  relevé des infobulles et attributs title survolés (contrôle « aucune infobulle traversée ») */
  async function installer() {
    await P().evaluate(() => {
      if (window.__types) return; window.__types = true; window.__t0 = Date.now(); window.__infobulles = [];
      const f = () => {
        document.querySelectorAll('div,span,button').forEach(e => {
          if (e.children.length === 0 && /^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
        // style en ligne : un <style> injecté est bloqué par la CSP de Metabase (PIÈGES v94)
        document.querySelectorAll('[_echarts_instance_], [aria-label="Légende"]').forEach(e => {
          if (e.style.pointerEvents !== 'none') e.style.setProperty('pointer-events', 'none', 'important'); });
        document.querySelectorAll('[role="tooltip"]').forEach(e => {
          // l'infobulle de l'entonnoir réapparaît 1 à 3 images quand le curseur quitte le bouton, menu ouvert : masquée
          // tant que le menu du même nom est ouvert (comme la ligne de révision)
          const txt = (e.innerText || '').trim();
          if (txt && [...document.querySelectorAll('[role="menu"]')].some(m => (m.innerText || '').trim().startsWith(txt)))
            e.style.setProperty('visibility', 'hidden', 'important');
          if (e.__vu) return; e.__vu = true;
          window.__infobulles.push(((Date.now() - window.__t0) / 1000).toFixed(1) + ' s infobulle « ' + (e.innerText || '').trim().slice(0, 60) + ' »'); });
      };
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
      document.addEventListener('mouseover', (ev) => {
        const e = ev.target.closest && ev.target.closest('[title]');
        if (e && e.getAttribute('title')) window.__infobulles.push(((Date.now() - window.__t0) / 1000).toFixed(1) + ' s title « ' + e.getAttribute('title').slice(0, 60) + ' »');
      }, true);
    });
  }
  /** contrôle facultatif (prise de répétition en temps réel, sans --debug) : SURVEILLER_INFOBULLES=<dossier> photographie
   *  l'écran dès qu'une infobulle apparaît (fichiers <instant>_<texte>.png) */
  if (process.env.SURVEILLER_INFOBULLES) {
    const dir = process.env.SURVEILLER_INFOBULLES; fs.mkdirSync(dir, { recursive: true }); let avant = '', occupe = false;
    setInterval(async () => {
      if (occupe || !M.page) return; occupe = true;
      try {   // infobulles réellement visibles (opacité > 0,5, taille non nulle)
        const v = await M.page.evaluate(() => [...document.querySelectorAll('[role="tooltip"]')].filter(e => {
          const b = e.getBoundingClientRect(), st = getComputedStyle(e);
          return b.width > 2 && b.height > 2 && +st.opacity > 0.5 && st.visibility !== 'hidden'; })
          .map(e => (e.innerText || '').trim().slice(0, 50)).join(' + '));
        if (v !== avant && !v) log('infobulle disparue');
        if (v && v !== avant) {
          const t = ((Date.now() - (await M.page.evaluate(() => window.__t0))) / 1000).toFixed(1);
          log('INFOBULLE VISIBLE', v);
          await M.page.screenshot({ path: path.join(dir, t + '_' + v.replace(/[^\w.]+/g, '_').slice(0, 50) + '.png') });
        }
        avant = v;
      } catch (e) {} occupe = false;
    }, 60).unref();
  }
  async function bilanInfobulles(scene) {
    const l = await P().evaluate(() => { const l = (window.__infobulles || []).slice(window.__lus || 0); window.__lus = (window.__infobulles || []).length; return l; }).catch(() => []);
    log(`[${scene}] infobulles : ${l.length ? l.join(' | ') : 'aucune'}`);
  }

  // ---------------------------------------------------------------- étapes communes
  /** crayon → (hors du « T ») → entonnoir → type de filtre dans le menu → panneau « Paramètres du filtre » */
  async function nouveauFiltre(k, nom, o = {}) {
    await cliquer('crayon' + k, crayon(), { ...CRAYON, via: o.viaCrayon });
    await apres('crayon' + k, async () => { await enEdition(); await garderEnHaut(); await entonnoir().waitFor(); });
    await moveTo(SOUS_BARRE.x, SOUS_BARRE.y, D(0.35)); pos = { ...SOUS_BARRE };   // le bouton « T » apparaît sous le curseur
    ancre(T['crayon' + k] + 0.49);
    await shot('edition' + k);
    await cliquer('entonnoir' + k, entonnoir());
    await apres('entonnoir' + k, () => typeFiltre(nom).waitFor());
    await shot('menu' + k);
    await cliquer('type' + k, o.ax ? typeFiltre(nom) : libelleType(nom), o.ax ? { ax: o.ax } : { texte: true });
    await apres('type' + k, async () => { await P().getByText('Type de filtre ou de paramètre').waitFor(); await garderEnHaut(); await sleep(250); });
    await shot('reglages' + k);
  }
  /** « Sélectionner... » d'une carte → colonne → (« Connexion automatique ») */
  async function relier(k, titre, nomColonne, auto = true) {
    await cliquer('select' + k, selectionner(titre));
    await apres('select' + k, () => colonne(nomColonne).waitFor());
    await shot('colonnes' + k);
    await cliquer('col' + k, colonne(nomColonne).getByText(nomColonne, { exact: true }), { texte: true });
    if (!auto) { await apres('col' + k, () => colonne(nomColonne).waitFor({ state: 'hidden' })); await shot('relie' + k); return; }
    await apres('col' + k, () => connexionAuto().waitFor({ timeout: 15000 }));
    await shot('proposition' + k);
    await cliquer('auto' + k, connexionAuto());
    await apres('auto' + k, () => P().getByText(/a été connecté automatiquement/).waitFor({ timeout: 15000 }).catch(() => log('confirmation absente')));
    await shot('connecte' + k);
  }
  /** « Sauvegarder » ; le curseur s'écarte aussitôt (bouton Metabot sous le curseur en lecture) */
  async function sauvegarder(k) {
    const t = T['sauver' + k];
    await cliquer('sauver' + k, sauver(), { ax: 1348 });
    ancre(t + 0.07);
    await moveTo(APRES_SAUVER.x, APRES_SAUVER.y, D(0.25)); pos = { ...APRES_SAUVER };
    ancre(t + 0.32);
    await enLecture(); await sleep(150);
    ancre(t + 0.39);
    await shot('sauve' + k);
  }
  /** « Ajouter un filtre », puis (o.degager) le curseur quitte aussitôt la carte qu'il survole (titre en lien, « … »)
   *  pour un point neutre : l'effet se lit sans curseur dessus */
  async function appliquer(k, titreTemoin, degager = null) {
    const t = T['ajout' + k];
    await cliquer('ajout' + k, ajouter());
    await apres('ajout' + k, async () => { await ajouter().waitFor({ state: 'hidden' }).catch(() => {}); await cartesPretes(); });
    if (degager) {
      const dur = trajet(degager);
      await moveTo(degager.x, degager.y, D(dur)); pos = { ...degager };
      ancre(t + 0.14 + dur);
    }
    log('effet', k, titreTemoin, '->', await texteCarte(titreTemoin));
    await shot('effet' + k);
  }

  return {
    async debut() {
      await P().locator('[data-testid="dashcard"]').first().waitFor({ timeout: 30000 });
      await installer();
      await sleep(3000); await moveTo(1400, 430, 0.05); await shot('depart'); M.recaler(0); anchor(0);
    },

    // ------------------------------------------------ 1. Emplacement : State = TX
    async emplacement() {
      log('avant', 'Chiffre d\'affaires ->', await texteCarte("Chiffre d'affaires"));
      // vers le crayon par la marge droite (1320, 128) : la diagonale directe depuis le repos frôle le texte « 2027, N/A
      // vs. année précédente (Auc… » de la carte « Chiffre d'affaires », qui a une infobulle
      await nouveauFiltre(1, 'Emplacement', { viaCrayon: { x: 1320, y: 128 } });
      await relier(1, PREMIERE, 'State');
      await sauvegarder(1);
      await cliquer('pastille1', pastille('Emplacement'));
      await apres('pastille1', () => P().getByPlaceholder('Recherche dans la liste').waitFor());
      await shot('liste1');
      await taper('saisie1', 'TX');
      // liste filtrée (« Sélectionner ceux-ci » remplace « Tout sélectionner ») : avant, « TX » est loin en bas de la liste
      await P().getByRole('dialog').getByText('Sélectionner ceux-ci').waitFor();
      const tx = P().getByRole('dialog').getByText('TX', { exact: true });   // libellé de la case (la case native est masquée)
      await tx.waitFor();
      await cliquer('coche1', tx, { texte: true });
      await sleep(150); await shot('coche1');
      await appliquer(1, "Chiffre d'affaires", { x: 700, y: 122 });   // bande blanche sous le titre, au-dessus des pastilles
      await bilanInfobulles('emplacement');
    },

    // ------------------------------------------------ 2. Nombre : Total ≥ 100
    async nombre() {
      await cliquer('efface1', effacer('Emplacement'));
      await apres('efface1', () => cartesPretes());
      await shot('efface1');
      await nouveauFiltre(2, 'Nombre');
      const op = P().getByText('Opérateur de filtre', { exact: true }).locator('xpath=following::input[1]');
      await cliquer('operateur2', op);
      const sup = P().getByRole('option', { name: 'Supérieur ou égal à', exact: true });
      await apres('operateur2', () => sup.waitFor());
      await shot('operateurs2');
      await cliquer('sup2', sup);
      await apres('sup2', () => sup.waitFor({ state: 'hidden' }));
      await relier(2, PREMIERE, 'Total');
      await sauvegarder(2);
      await cliquer('pastille2', pastille('Nombre'));
      await apres('pastille2', () => P().getByRole('dialog').getByText(/Supérieur ou égal à/).waitFor());
      await taper('saisie2', '100');
      await shot('saisie2');
      await appliquer(2, "Chiffre d'affaires", { x: 850, y: 122 });
      await bilanInfobulles('nombre');
    },

    // ------------------------------------------------ 3. Booléen : Active Subscription = Vrai (carte du bas)
    async booleen() {
      await cliquer('efface2', effacer('Nombre'));
      await apres('efface2', () => cartesPretes());
      await shot('efface2');
      // clic sur la ligne « Booléen » à droite (x 1045) : une fois le panneau ouvert, le curseur est entre les cartes et
      // le panneau, hors des boutons « Aucun champ valide » (infobulle) qui défilent ensuite
      await nouveauFiltre(3, 'Booléen', { ax: 1045 });
      await defiler('defil3', 'bas', 1.0);
      await shot('bas3');
      await relier(3, 'Comptes par offre', 'Active Subscription', false);
      await sauvegarder(3);
      await defiler('defil3b', 'bas', 1.0);
      await shot('bas3b');
      log('avant', 'Comptes par offre ->', await texteCarte('Comptes par offre'));
      await cliquer('pastille3', pastille('Booléen'));
      await apres('pastille3', () => P().getByRole('dialog').getByRole('radio', { name: 'Vrai' }).waitFor());
      await shot('valeurs3');
      await appliquer(3, 'Comptes par offre', { x: 1320, y: 420 });   // marge droite, hors des cartes
      await defiler('remonte3', 'haut', 1.0);
      await shot('haut3');
      await bilanInfobulles('booleen');
    },

    // ------------------------------------------------ 4. ID : User ID = 2298
    async id() {
      // depuis la marge droite (après le Booléen) : on remonte la marge puis on longe le bas de l'en-tête, sans
      // traverser la carte « Chiffre d'affaires » (infobulle « N/A vs. année précédente (Aucune donnée) », vue en répétition)
      await nouveauFiltre(4, 'ID', { viaCrayon: { x: 1320, y: 128 } });
      await relier(4, PREMIERE, 'User ID');
      await sauvegarder(4);
      await cliquer('pastille4', pastille('ID'));
      await apres('pastille4', () => P().getByRole('dialog').getByRole('button', { name: 'Ajouter un filtre' }).waitFor());
      await taper('saisie4', '2298');
      await shot('saisie4');
      await appliquer(4, "Chiffre d'affaires");
      await bilanInfobulles('id');
    },

    // ------------------------------------------------ fin : haut du tableau de bord, curseur au repos, image fixe
    async fin() {
      await aller('repos', REPOS, trajet(REPOS));
      await at(T.fin); ancre(T.fin);
      await shot('fin');
      if (M.DEBUG) fs.writeFileSync(path.join(__dirname, 'ecarts.debug.json'), JSON.stringify(ecarts, null, 1));
      await bilanInfobulles('fin');
    },
  };
};
module.exports.T = T;
