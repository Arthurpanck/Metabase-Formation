/**
 * « Tableaux de bord interactifs » (création originale, refonte R2), Metabase 0.65.8 en français, plein cadre 1600×900 CSS.
 * Pas de vidéo d'origine : chaque instant vient du storyboard (projets/<slug>/storyboard.json, phrases numérotées 1-63).
 *   T(n, d)        = début de la phrase n + d secondes ;
 *   W(n, re, d)    = instant du premier mot de la phrase n qui correspond à re (mots.json = horodatage Whisper de la voix
 *                    finale, écrit après la voix) ; à défaut T(n, d).
 * Ainsi la prise suit la voix sans réécrire le scénario : temps.json (début réel de chaque réplique) + mots.json.
 *
 * Les diapositives (montage.cartes) couvrent 0-41,5, 96,5-111,5, 186,5-201,5, 248,5-263,5, 337,5-351,5, 376,5-391,5
 * et la fin : pendant ces plans, Metabase prépare l'écran suivant hors champ (défilement remis en haut, onglet…).
 *
 * Parties : explorer (drill-through), croise (filtrage croisé), lies (filtres liés), destination (tableau de bord +
 * onglet + valeurs transmises), lien (carte de lien), appliquer (application automatique des filtres).
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log, moveTo } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const SB = JSON.parse(fs.readFileSync(path.join(__dirname, 'storyboard.json')));
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const TEMPS = lire('temps.json');     // { "12": 81.9, ... } début réel des répliques (voix assemblée)
  const MOTS = lire('mots.json');       // [ [mot, debut, fin], ... ] (Whisper, voix finale)
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));      // id STABLE -> phrase (ordre = SB.phrases)
  const ORDRE = SB.phrases.map(p => p.id);
  const suivante = (n) => ORDRE[ORDRE.indexOf(n) + 1];
  const debut = (n) => (TEMPS && TEMPS[n] != null) ? TEMPS[n] : PH[n].t;
  const finP = (n) => (suivante(n) != null ? debut(suivante(n)) : M.cfg.montage.duree);
  // décalage dans la phrase, mis à l'échelle de son créneau réel (la voix peut raccourcir ou allonger le créneau)
  const ratio = (n) => {
    if (!TEMPS || suivante(n) == null) return 1;
    return Math.min(1.4, Math.max(0.6, (finP(n) - debut(n)) / (PH[n].fin - PH[n].t + 0.3)));
  };
  const T = (n, d = 0) => +(debut(n) + d * ratio(n)).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function W(n, re, d, apres = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const m = MOTS.find(([w, s]) => s >= a + apres && s <= b && re.test(norm(w)));
      if (m) return +m[1].toFixed(3);
      log(`mot ${re} absent de la phrase ${n} : défaut`);
    }
    return T(n, d);
  }
  const B = M.cfg.base;
  const carte = (t) => P().getByTestId('dashcard').filter({ hasText: t }).first();
  const filtre = (nom) => P().getByTestId('parameter-widget').filter({ hasText: nom }).first();
  const MOIS = "Chiffre d'affaires par mois", CAT = "Chiffre d'affaires par catégorie", ETATS = "Chiffre d'affaires par État",
    PRODUITS = 'Meilleurs produits';
  const REPOS = { x: 1500, y: 860 };   // coin vide (hors liens, hors graphiques)

  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  async function ancrePeinte(t) { await peint(); anchor(t); }
  /** nettoyage permanent : bouton Metabot masqué */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        // « Modifié il y a … par Metabot Demo » sous le titre (compte de préparation) : masqué
        document.querySelectorAll('button').forEach(e => { if (/^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
        // infobulle « Ajouter un titre ou du texte » qui s'ouvre sous le curseur en entrant en édition (QA)
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip, [role=tooltip]').forEach(e => { if (/^Ajouter un titre/.test(e.textContent || '')) e.style.display = 'none'; });
        // adresse d'exemple (« https://example.com ») du champ d'une carte de lien : aucune URL à l'écran (REFONTE §1.4)
        if (!document.getElementById('__sansurl')) { const st = document.createElement('style'); st.id = '__sansurl';
          st.textContent = '[data-testid=dashcard] input::placeholder{color:transparent!important}'; document.head.appendChild(st); }
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  async function cartesPretes(n = 7) {
    await P().waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length >= n
      && document.querySelectorAll('[data-testid=dashcard] svg, [data-testid=dashcard] table, [data-testid=dashcard] [role=grid], [data-testid=scalar-value]').length >= Math.min(4, n)
      && !document.querySelector('[data-testid=loading-indicator], [data-testid=loading-spinner]'), n, { timeout: 30000, polling: 100 })
      .catch(() => log('cartes pas toutes prêtes'));
    await sleep(M.DEBUG ? 300 : 600);
  }
  /** conteneur défilant du tableau de bord (la molette sous le curseur ferait défiler un tableau, PIÈGES v63) */
  async function defiler(y, dur = 0.8) {
    await P().evaluate(async ([y, dur]) => {
      const d = document.querySelector('[data-testid=dashcard]'); let e = d;
      while (e && !(e.scrollHeight > e.clientHeight + 10 && getComputedStyle(e).overflowY !== 'visible')) e = e.parentElement;
      if (!e) return; const y0 = e.scrollTop, t0 = performance.now();
      if (dur <= 0) { e.scrollTop = y; return; }
      await new Promise(r => { const f = (n) => { const p = Math.min(1, (n - t0) / (dur * 1000)); const q = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; e.scrollTop = y0 + (y - y0) * q; p < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
    }, [y, M.DEBUG ? 0 : dur]);
  }
  async function points(titre) {
    const c = carte(titre);
    await c.locator('svg path').first().waitFor({ timeout: 20000 });
    for (let i = 0; i < 30; i++) {
      const info = await c.evaluate(el => [...el.querySelectorAll('svg path')].map(e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })
        .filter(a => a[2] > 3 && a[2] < 16 && Math.abs(a[2] - a[3]) < 3));
      if (info.length >= 12) return info.map(a => ({ x: a[0] + a[2] / 2, y: a[1] + a[3] / 2 })).sort((a, b) => a.x - b.x);
      await sleep(150);
    }
    throw new Error('points de la courbe introuvables');
  }
  const novembre = async () => (await points(MOIS)).pop();
  async function barre(nom, fy = 0.62) {
    const c = carte(CAT);
    const l = c.locator('text').filter({ hasText: new RegExp(`^\\s*${nom}\\s*$`) }).first();
    await l.waitFor({ timeout: 20000 });
    let lab = await l.boundingBox();
    for (let i = 0; i < 20 && !lab; i++) { await sleep(100); lab = await l.boundingBox(); }
    const cb = await c.boundingBox();
    return { x: lab.x + lab.width / 2, y: cb.y + cb.height * fy };
  }
  // Texas sur la carte des États : chemin repéré une fois par son infobulle, position gardée relative à la carte
  let TX = null;
  async function texas() {
    const c = carte(ETATS); const cb = await c.boundingBox();
    if (TX) return { x: cb.x + cb.width * TX.fx, y: cb.y + cb.height * TX.fy };
    const paths = await c.evaluate(el => [...el.querySelectorAll('svg path')].map(e => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }).filter(a => a[2] > 20));
    paths.sort((a, b) => b[2] * b[3] - a[2] * a[3]);
    for (const b of paths.slice(0, 15)) {
      const p = { x: b[0] + b[2] * 0.55, y: b[1] + b[3] * 0.45 };
      await P().mouse.move(p.x, p.y); await sleep(150);
      const tip = (await P().locator('[role=tooltip], [data-testid*=tooltip]').allInnerTexts().catch(() => [])).join(' ');
      if (/Texas/.test(tip)) { TX = { fx: (p.x - cb.x) / cb.width, fy: (p.y - cb.y) / cb.height }; break; }
    }
    if (!TX) { TX = { fx: 0.53, fy: 0.68 }; log('Texas introuvable : position estimée'); }
    return texas();
  }
  /** pendant une diapositive : le curseur sort pas à pas (pas d'infobulle figée) */
  async function garer(xy = REPOS) { await P().mouse.move(xy.x, xy.y, { steps: 8 }); }
  async function edition(t) {
    await clickAt(t, P().getByLabel('Modifier le tableau de bord'), { dur: 0.6 });
    await P().getByText('Vous êtes en train d’éditer ce tableau de bord.').or(P().getByText("Vous êtes en train d'éditer ce tableau de bord.")).first().waitFor({ timeout: 15000 });
    await ancrePeinte(t + 0.1);
  }
  async function sauver(t) {
    await clickAt(t, P().getByRole('button', { name: 'Sauvegarder', exact: true }).first(), { dur: 0.5 });
    await P().getByLabel('Modifier le tableau de bord').waitFor({ timeout: 20000 });
    await ancrePeinte(t + 0.1);
    await cartesPretes(1);
    await ancrePeinte(t + 0.6);
  }
  const panneau = () => P().getByRole('complementary');
  async function terminer(t) {
    await clickAt(t, panneau().getByRole('button', { name: 'Terminé' }), { dur: 0.45 });
    await ancrePeinte(t + 0.1);
  }
  /** icône « Comportement au clic » d'une carte (mode édition) : survol de la carte, puis clic sur l'icône */
  async function iconeClic(ts, tc, titre) {
    const c = carte(titre);
    await hoverAt(ts, c, { dur: 0.6, ox: 0.6, oy: 0.4 });
    const ic = c.getByLabel('Comportement au clic');
    await ic.waitFor({ timeout: 10000 });
    await clickAt(tc, ic, { dur: 0.45 });
    await panneau().getByText(/Comportement au clic pour/).waitFor({ timeout: 10000 });
    await ancrePeinte(tc + 0.1);
  }

  return {
    async attente() {
      const page = P();
      page.setDefaultTimeout(20000);
      await page.goto(B + `/dashboard/${ids.d1}`);
      await nettoyer();
      await cartesPretes();
      await garer();
      await sleep(500);
      anchor(0);
    },

    // ------------------------------------------------------------------ 1. explorer un graphique
    async explorer() {
      const page = P();
      let p = await novembre();
      await hoverAt(T(6, 3.2), null, { xy: p, dur: 1.0 });
      await clickAt(W(7, /clique/, 1.0), null, { xy: p, dur: 0.3 });
      const menu = page.getByText('Voir ces enregistrements').first();
      await menu.waitFor(); await ancrePeinte(W(7, /clique/, 1.0) + 0.15);
      await hoverAt(W(8, /enregistrements/, 0.4), menu, { dur: 0.5, ox: 0.3 });
      await hoverAt(W(8, /semaine/, 3.0), page.getByText('Voir ce mois par semaine'), { dur: 0.5, ox: 0.3 });
      await hoverAt(W(8, /ventiler/, 5.6), page.getByText('Ventiler par…'), { dur: 0.5, ox: 0.3 });
      await clickAt(W(9, /ventiler/, 0.3), page.getByText('Ventiler par…'), { dur: 0.3, ox: 0.3 });
      // 1er niveau : type de colonne (« Catégorie » au-dessus de « Emplacement »), puis table « Produit », puis la colonne
      const empl = page.getByText('Emplacement', { exact: true }).last();
      await empl.waitFor(); await ancrePeinte(W(9, /ventiler/, 0.3) + 0.1);
      const eb = await empl.boundingBox();
      await clickAt(W(9, /categorie/, 1.3), null, { xy: { x: eb.x + 30, y: eb.y + eb.height / 2 - 40 }, dur: 0.5 });
      const dlg = page.getByRole('dialog');
      await dlg.getByRole('heading', { name: 'Produit' }).waitFor(); await ancrePeinte(W(9, /categorie/, 1.3) + 0.1);
      await clickAt(W(9, /produit/, 2.5), dlg.getByRole('heading', { name: 'Produit' }), { dur: 0.6 });
      await dlg.getByRole('option', { name: 'Catégorie' }).waitFor(); await ancrePeinte(W(9, /produit/, 2.5) + 0.1);
      await clickAt(W(9, /produit/, 2.5) + 1.2, dlg.getByRole('option', { name: 'Catégorie' }), { dur: 0.5 });
      await page.getByLabel('Retour à Pilotage commercial').waitFor();
      await page.locator('main svg text').filter({ hasText: /Widget/ }).first().waitFor({ timeout: 20000 });
      await ancrePeinte(W(9, /produit/, 2.5) + 1.6);
      await hoverAt(T(10, 2.5), null, { xy: { x: 800, y: 500 }, dur: 1.2 });
      await shot('ventiler');
      await clickAt(W(11, /retour/, 1.4), page.getByLabel('Retour à Pilotage commercial'), { dur: 0.8 });
      await page.getByLabel('Modifier le tableau de bord').waitFor();
      await cartesPretes(); await ancrePeinte(W(11, /retour/, 1.4) + 0.3);
      p = await novembre();
      await hoverAt(T(12, 0.6), null, { xy: p, dur: 1.0 });
      await clickAt(T(12, 1.3), null, { xy: p, dur: 0.2 });
      await page.getByText('Voir ces enregistrements').first().waitFor(); await ancrePeinte(T(12, 1.45));
      await clickAt(W(12, /enregistrements/, 3.2), page.getByText('Voir ces enregistrements').first(), { dur: 0.6 });
      await page.getByText(/Affichage de \d+ lignes/).waitFor({ timeout: 20000 });
      await ancrePeinte(W(12, /enregistrements/, 3.2) + 0.3);
      await hoverAt(T(13, 1.0), null, { xy: { x: 1200, y: 600 }, dur: 1.5 });
      await shot('enregistrements');
      await clickAt(W(13, /retour/, 3.8), page.getByLabel('Retour à Pilotage commercial'), { dur: 0.8 });
      await page.getByLabel('Modifier le tableau de bord').waitFor();
      await cartesPretes(); await ancrePeinte(W(13, /retour/, 3.8) + 0.3);
      // 3e option : le zoom « Voir ce mois par semaine »
      p = await novembre();
      await hoverAt(T(64, 0.3), null, { xy: p, dur: 0.8 });
      await clickAt(T(64, 1.0), null, { xy: p, dur: 0.2 });
      const sem = page.getByText('Voir ce mois par semaine');
      await sem.waitFor(); await ancrePeinte(T(64, 1.15));
      await clickAt(W(64, /semaine/, 3.0), sem, { dur: 0.6, ox: 0.3 });
      await page.getByText(/par Date de commande: Semaine/).first().waitFor({ timeout: 20000 });
      await page.locator('main svg path').first().waitFor();
      await ancrePeinte(W(64, /semaine/, 3.0) + 0.4);
      await shot('semaine');
      await hoverAt(W(65, /baisse/, 0.6), null, { xy: { x: 1380, y: 560 }, dur: 1.0 });
      await clickAt(W(65, /retour/, 4.4), page.getByLabel('Retour à Pilotage commercial'), { dur: 0.8 });
      await page.getByLabel('Modifier le tableau de bord').waitFor();
      await cartesPretes(); await ancrePeinte(W(65, /retour/, 4.4) + 0.3);
      await hoverAt(T(65, 5.6), null, { xy: { x: 1300, y: 110 }, dur: 0.6 });
    },

    // ------------------------------------------------------------------ 2. filtrage croisé
    async croise() {
      const page = P();
      await garer({ x: 1300, y: 110 });
      await edition(W(16, /crayon/, 2.6));
      await iconeClic(T(17, 0.6), W(17, /comportement/, 3.0), CAT);
      await shot('panneau');
      await hoverAt(W(18, /defaut/, 4.5), carte(MOIS).getByText("Ouvrir le menu d'exploration détaillée"), { dur: 0.9 });
      await clickAt(W(19, /mettre/, 1.8), panneau().getByText('Mettre à jour un filtre de tableau de bord'), { dur: 0.9 });
      await panneau().getByRole('button', { name: 'Catégorie' }).waitFor(); await ancrePeinte(W(19, /mettre/, 1.8) + 0.1);
      await clickAt(W(20, /categorie/, 2.6), panneau().getByRole('button', { name: 'Catégorie' }), { dur: 0.6 });
      const opt = page.getByRole('option', { name: 'Produit → Catégorie' });
      await opt.waitFor(); await ancrePeinte(W(20, /categorie/, 2.6) + 0.1);
      await clickAt(W(20, /colonne/, 5.0), opt, { dur: 0.5 });
      await panneau().getByText('Autres filtres disponibles').waitFor(); await ancrePeinte(W(20, /colonne/, 5.0) + 0.1);
      await terminer(W(21, /termine/, 0.4));
      await sauver(W(21, /sauvegard/, 2.4));
      await shot('sauve');
      let g = await barre('Gizmo');
      await hoverAt(T(22, 1.2), null, { xy: g, dur: 1.0 });
      await clickAt(W(22, /gizmo/, 3.0), null, { xy: g, dur: 0.3 });
      await filtre('Catégorie').getByText('Gizmo').waitFor();
      await ancrePeinte(W(22, /gizmo/, 3.0) + 0.15);
      await cartesPretes(); await ancrePeinte(W(22, /gizmo/, 3.0) + 0.8);
      await shot('gizmo');
      await hoverAt(T(23, 1.0), filtre('Catégorie'), { dur: 1.0 });
      await hoverAt(T(23, 4.0), carte("Chiffre d'affaires").locator('[data-testid=scalar-value]').first(), { dur: 1.0 });
      await hoverAt(T(24, 1.0), null, { xy: { x: 1480, y: 420 }, dur: 1.2 });
      g = await barre('Gizmo');
      await hoverAt(T(25, 0.5), null, { xy: g, dur: 0.9 });
      await clickAt(W(25, /gizmo/, 2.4), null, { xy: g, dur: 0.2 });
      await filtre('Catégorie').getByText('Gizmo').waitFor({ state: 'detached' }).catch(() => log('Gizmo toujours là'));
      await ancrePeinte(W(25, /gizmo/, 2.4) + 0.15);
      await cartesPretes(); await ancrePeinte(W(25, /gizmo/, 2.4) + 0.8);
      // la carte des États, en bas : défilement
      await at(T(26, 0.4)); anchor(T(26, 0.4));
      await defiler(380, 1.0);
      anchor(T(26, 1.6));
      const tx = await texas();
      await hoverAt(T(26, 3.5), null, { xy: { x: tx.x + 120, y: tx.y - 120 }, dur: 1.2 });
      await shot('carte_etats');
      await at(T(26, 6.0));
      await garer();
    },

    // ------------------------------------------------------------------ 3. filtres liés
    async lies() {
      const page = P();
      await defiler(0, 0);           // sous la diapositive
      await sleep(300);
      await clickAt(T(29, 1.4), filtre('Ville'), { dur: 0.9 });
      const champ = page.getByPlaceholder('Rechercher par Ville');
      await champ.waitFor(); await ancrePeinte(T(29, 1.55));
      await at(W(29, /tape|a$/, 2.8)); anchor(W(29, /tape|a$/, 2.8));
      await page.keyboard.insertText('a');
      await page.getByRole('option').first().waitFor({ timeout: 15000 }).catch(() => log('pas de villes'));
      await ancrePeinte(W(29, /tape|a$/, 2.8) + 0.3);
      await shot('villes_toutes');
      await at(T(30, 0.3)); await page.keyboard.press('Escape'); await ancrePeinte(T(30, 0.4));
      await edition(W(30, /edition/, 2.4));
      await clickAt(W(30, /ville/, 4.6, 1.0), page.getByText('Ville', { exact: true }).first(), { dur: 0.7 });
      await page.getByRole('tab', { name: 'Filtres liés' }).waitFor(); await ancrePeinte(W(30, /ville/, 4.6, 1.0) + 0.1);
      await clickAt(W(31, /lies/, 1.2), page.getByRole('tab', { name: 'Filtres liés' }), { dur: 0.7 });
      await panneau().getByText('Limiter les choix de ce filtre').waitFor(); await ancrePeinte(W(31, /lies/, 1.2) + 0.1);
      await shot('onglet_lies');
      const inter = panneau().getByRole('switch').nth(1);   // 2e interrupteur = « État » (input Mantine invisible : clic forcé)
      await clickAt(W(31, /active/, 3.6), inter, { dur: 0.6, dx: 0.01 });
      await ancrePeinte(W(31, /active/, 3.6) + 0.1);
      await terminer(W(32, /termine/, 0.4));
      await sauver(W(32, /sauvegard/, 2.4));
      // carte : clic sur le Texas
      await at(T(33, 0.1)); anchor(T(33, 0.1));
      await defiler(380, 0.9);
      anchor(T(33, 1.0));
      const tx = await texas();
      await hoverAt(W(33, /texas/, 4.2) - 0.5, null, { xy: tx, dur: 0.7 });
      await clickAt(W(33, /texas/, 4.2), null, { xy: tx, dur: 0.2 });
      await filtre('État').getByText('TX').waitFor();
      await ancrePeinte(W(33, /texas/, 4.2) + 0.15);
      await cartesPretes(); await ancrePeinte(W(33, /texas/, 4.2) + 0.8);
      await hoverAt(W(33, /etat/, 5.6, 0.8), filtre('État'), { dur: 0.8 });
      await clickAt(W(34, /retape/, 0.4), filtre('Ville'), { dur: 0.7 });
      await champ.waitFor(); await ancrePeinte(W(34, /retape/, 0.4) + 0.15);
      const tA = Math.max(W(34, /^a$/, 1.8), W(34, /retape/, 0.4) + 0.5);
      await at(tA); anchor(tA);
      await page.keyboard.insertText('a');
      await page.getByRole('option', { name: 'Abilene' }).waitFor({ timeout: 15000 }).catch(() => log('pas Abilene'));
      await ancrePeinte(tA + 0.3);
      await shot('villes_texas');
      const ama = page.getByRole('option', { name: 'Abilene' });   // Amarillo : aucune commande sur 12 mois
      await hoverAt(T(34, 4.5), ama, { dur: 1.2, ox: 0.2 });
      // choix d'une ville : combinaison État + Ville, puis retrait de la ville
      await clickAt(W(66, /abilene/, 1.2), ama, { dur: 0.3, ox: 0.2 });
      await sleep(250);
      await page.keyboard.press('Backspace');   // efface le « a » : la liste se referme, le bouton redevient visible
      const ajout = page.getByRole('button', { name: /Ajouter un filtre|Mettre à jour le filtre/ });
      await ajout.waitFor(); await ancrePeinte(W(66, /abilene/, 1.2) + 0.1);
      await clickAt(W(66, /abilene/, 1.2) + 0.9, ajout, { dur: 0.5 });
      await filtre('Ville').getByText('Abilene').waitFor();
      await ancrePeinte(W(66, /abilene/, 1.2) + 1.0);
      await cartesPretes(); await ancrePeinte(W(66, /abilene/, 1.2) + 1.6);
      await shot('amarillo');
      await hoverAt(T(66, 4.2), null, { xy: { x: 1150, y: 480 }, dur: 1.0 });
      const croix = filtre('Ville').locator('[aria-label*="close"], [aria-label*="Effacer"], [aria-label*="Réinitialiser"], svg').last();
      await clickAt(W(67, /retire/, 0.8), croix, { dur: 0.8 });
      await filtre('Ville').getByText('Abilene').waitFor({ state: 'detached' }).catch(() => log('Abilene toujours là'));
      await ancrePeinte(W(67, /retire/, 0.8) + 0.15);
      await cartesPretes(); await ancrePeinte(W(67, /retire/, 0.8) + 0.8);
      await hoverAt(T(67, 2.4), filtre('État'), { dur: 0.8 });
      // phrase 35 (« colonnes reliées dans les données ») : le curseur va de « Ville » à « État »
      await hoverAt(T(35, 0.8), filtre('Ville'), { dur: 0.9 });
      await hoverAt(T(35, 2.6), filtre('État'), { dur: 0.9 });
      await at(T(35, 4.2)); await garer();
    },

    // ------------------------------------------------------------------ 4. destination personnalisée
    async destination() {
      const page = P();
      await defiler(0, 0);
      await sleep(300);
      await edition(W(38, /edition/, 3.6));
      await iconeClic(W(38, /meilleur/, 3.0) + 0.2, W(38, /comportement/, 5.4), PRODUITS);
      await clickAt(W(39, /produit/, 4.6), panneau().getByText('Produit → Titre').first(), { dur: 0.7 });
      await panneau().getByText('Aller vers une destination personnalisée').waitFor(); await ancrePeinte(W(39, /produit/, 4.6) + 0.1);
      await clickAt(W(40, /aller/, 0.6), panneau().getByText('Aller vers une destination personnalisée'), { dur: 0.7 });
      await panneau().getByText('Question enregistrée').waitFor(); await ancrePeinte(W(40, /aller/, 0.6) + 0.1);
      await hoverAt(W(40, /tableau/, 3.8, 1.0), panneau().getByText('Tableau de bord', { exact: true }).first(), { dur: 0.6, ox: 0.3 });
      await hoverAt(W(40, /question/, 4.8, 1.0), panneau().getByText('Question enregistrée'), { dur: 0.5, ox: 0.3 });
      await hoverAt(W(40, /url/, 5.8, 1.0), panneau().getByText('URL', { exact: true }), { dur: 0.5, ox: 0.5 });
      await clickAt(W(41, /tableau/, 0.8), panneau().getByText('Tableau de bord', { exact: true }).first(), { dur: 0.6 });
      const dlg = page.getByRole('dialog');
      await dlg.getByText('Équipe commerciale').waitFor(); await ancrePeinte(W(41, /tableau/, 0.8) + 0.1);
      await clickAt(W(41, /equipe/, 2.6), dlg.getByText('Équipe commerciale'), { dur: 0.6 });
      await dlg.getByText('Fiche produit').waitFor(); await ancrePeinte(W(41, /equipe/, 2.6) + 0.1);
      await clickAt(W(41, /fiche/, 4.4), dlg.getByText('Fiche produit'), { dur: 0.6 });
      await panneau().getByText('Sélectionner un onglet de tableau de bord').waitFor(); await ancrePeinte(W(41, /fiche/, 4.4) + 0.15);
      await shot('fiche_choisie');
      await hoverAt(W(42, /onglet/, 2.2), panneau().getByRole('textbox', { name: 'Sélectionner un onglet de tableau de bord' }), { dur: 0.8, ox: 0.2 });
      await clickAt(W(43, /produit/, 4.0), panneau().getByRole('button', { name: 'Produit', exact: true }), { dur: 0.8 });
      const oTitre = page.getByRole('option', { name: 'Produit → Titre' });
      await oTitre.waitFor(); await ancrePeinte(W(43, /produit/, 4.0) + 0.1);
      await clickAt(W(43, /colonne/, 6.0), oTitre, { dur: 0.5 });
      await ancrePeinte(W(43, /colonne/, 6.0) + 0.1);
      await clickAt(W(44, /etat/, 1.6), panneau().getByRole('button', { name: 'État', exact: true }), { dur: 0.8 });
      const oEtat = page.getByRole('option', { name: 'État', exact: true });
      await oEtat.waitFor(); await ancrePeinte(W(44, /etat/, 1.6) + 0.1);
      await clickAt(W(44, /valeur/, 4.4), oEtat, { dur: 0.6 });
      await ancrePeinte(W(44, /valeur/, 4.4) + 0.1);
      await shot('valeurs');
      await terminer(W(45, /termine/, 0.4));
      await sauver(W(45, /sauvegard/, 2.0));
      await hoverAt(T(45, 2.2), null, { xy: { x: 1588, y: 520 }, dur: 0.5 });   // marge droite : pas d'infobulle pendant le défilement
      await at(T(45, 2.8)); anchor(T(45, 2.8));
      await defiler(380, 1.0);
      anchor(T(45, 4.0));
      const lien = carte(PRODUITS).getByText('Aerodynamic Linen Coat');
      await hoverAt(W(46, /clique/, 2.6), lien, { dur: 0.8, ox: 0.3 });
      await clickAt(W(46, /aerodynami/, 4.4), lien, { dur: 0.3, ox: 0.3 });
      await page.getByText('Fiche produit', { exact: true }).first().waitFor({ timeout: 20000 });
      await ancrePeinte(W(46, /aerodynami/, 4.4) + 0.2);
      await nettoyer();
      await cartesPretes(5); await ancrePeinte(W(46, /aerodynami/, 4.4) + 0.9);
      await shot('fiche');
      await hoverAt(W(47, /vente/, 2.4), page.getByRole('tab', { name: 'Ventes' }), { dur: 0.9 });
      await hoverAt(W(47, /texas/, 5.4), filtre('État'), { dur: 0.9 });
      await clickAt(W(48, /avis/, 3.0, 2.5), page.getByRole('tab', { name: 'Avis' }), { dur: 0.8 });
      await carte('Avis des clients').waitFor(); await cartesPretes(1);
      await ancrePeinte(W(48, /avis/, 3.0, 2.5) + 0.4);
      await shot('avis');
      await at(T(48, 4.5)); await garer();
    },

    // ------------------------------------------------------------------ 5. carte de lien
    async lien() {
      const page = P();
      await page.getByRole('tab', { name: 'Ventes' }).click();      // sous la diapositive
      await cartesPretes(5);
      await garer({ x: 1300, y: 110 });
      await edition(W(51, /edition/, 2.0));
      await clickAt(W(51, /lien/, 4.0), page.getByLabel('Ajouter un lien ou une iframe'), { dur: 0.7 });
      await page.getByRole('menuitem', { name: 'Lien' }).or(page.getByText('Lien', { exact: true })).first().waitFor();
      await ancrePeinte(W(51, /lien/, 4.0) + 0.1);
      const tL = Math.max(W(51, /lien/, 5.4, 4.9), W(51, /lien/, 4.0) + 0.6);
      await clickAt(tL, page.getByRole('menuitem', { name: 'Lien' }).or(page.getByText('Lien', { exact: true })).first(), { dur: 0.4 });
      await sleep(600); await ancrePeinte(tL + 0.2);
      await shot('carte_lien_vide');
      const champ = page.locator('[data-testid=dashcard] input').last();
      await champ.waitFor();
      await clickAt(W(52, /tape/, 0.6), champ, { dur: 0.6 });
      await at(W(52, /pilotage/, 1.2)); anchor(W(52, /pilotage/, 1.2));
      for (const ch of 'Pilotage') { await page.keyboard.insertText(ch); if (!M.DEBUG) await sleep(70); }
      const res = page.getByText('Pilotage commercial').last();
      await res.waitFor({ timeout: 15000 });
      await ancrePeinte(W(52, /pilotage/, 1.2) + 0.7);
      await clickAt(W(52, /choisis/, 4.6), res, { dur: 0.6 });
      await ancrePeinte(W(52, /choisis/, 4.6) + 0.1);
      await sauver(W(53, /sauvegarde/, 0.6));
      await shot('lien_place');
      const lc = carte('Pilotage commercial');
      await hoverAt(T(53, 2.6), lc, { dur: 1.0, ox: 0.3 });
      await clickAt(W(54, /clic/, 0.6), lc, { dur: 0.4, ox: 0.3 });
      await page.getByText('Pilotage commercial', { exact: true }).first().waitFor();
      await carte(MOIS).waitFor({ timeout: 20000 });
      await ancrePeinte(W(54, /clic/, 0.6) + 0.2);
      await nettoyer();
      await cartesPretes(); await ancrePeinte(W(54, /clic/, 0.6) + 0.9);
      await shot('retour');
      await at(T(54, 4.0)); await garer();
    },

    // ------------------------------------------------------------------ 6. application automatique des filtres
    async appliquer() {
      const page = P();
      await defiler(0, 0);
      await clickAt(W(57, /menu/, 1.0), page.getByLabel('Déplacer, mettre à la corbeille, et plus…'), { dur: 0.8 });
      await page.getByText('Modifier les paramètres').waitFor(); await ancrePeinte(W(57, /menu/, 1.0) + 0.1);
      await clickAt(W(57, /modifi/, 3.6), page.getByText('Modifier les paramètres'), { dur: 0.6 });
      const sw = page.getByRole('switch').first();
      await page.getByText('Appliquer automatiquement les filtres').waitFor(); await ancrePeinte(W(57, /modifi/, 3.6) + 0.15);
      await clickAt(W(58, /desactive/, 0.8), sw, { dur: 0.8, dx: 0.01 });
      await ancrePeinte(W(58, /desactive/, 0.8) + 0.1);
      await shot('auto_off');
      const fermer = page.getByRole('dialog').getByLabel(/Fermer|close/i).or(page.getByLabel('Fermer')).first();
      await clickAt(T(58, 4.2), fermer, { dur: 0.7 });
      await page.getByText('Appliquer automatiquement les filtres').waitFor({ state: 'hidden' }).catch(() => {});
      await ancrePeinte(T(58, 4.3));
      await clickAt(W(59, /categorie/, 1.2), filtre('Catégorie'), { dur: 0.8 });
      const widget = page.getByRole('checkbox', { name: 'Widget' }).or(page.getByText('Widget', { exact: true })).last();
      await widget.waitFor(); await ancrePeinte(W(59, /categorie/, 1.2) + 0.1);
      await clickAt(W(59, /widget/, 2.6), widget, { dur: 0.6 });
      const ajouter = page.getByRole('button', { name: /Ajouter un filtre|Mettre à jour le filtre/ });
      await clickAt(W(59, /widget/, 2.6) + 1.0, ajouter, { dur: 0.6 });
      await ancrePeinte(W(59, /widget/, 2.6) + 1.1);
      await hoverAt(W(59, /bougent/, 5.0), null, { xy: { x: 800, y: 300 }, dur: 1.0 });
      await shot('en_attente');
      const appl = page.getByRole('button', { name: 'Appliquer', exact: true });
      await appl.waitFor();
      await hoverAt(W(60, /bouton/, 1.0), appl, { dur: 0.9 });
      await clickAt(W(60, /clique/, 3.4), appl, { dur: 0.3 });
      await ancrePeinte(W(60, /clique/, 3.4) + 0.15);
      await cartesPretes(); await ancrePeinte(W(60, /clique/, 3.4) + 0.8);
      await shot('applique');
      await hoverAt(T(60, 5.0), null, { xy: REPOS, dur: 0.8 });
      const FIN = M.cfg.montage.duree; await at(FIN - 0.5); anchor(FIN - 0.5);
    },
  };
};
