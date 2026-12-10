/**
 * « La carte arborescente dans Metabase » (création originale, prototype sous-titré), Metabase 0.65.9.2 FR,
 * plein cadre 1600×900 CSS. Pas de vidéo d'origine ni de voix : le tempo vient des créneaux ESTIMÉS de storyboard.json
 * (outils_projet/ecrire_script.py, 14,5 car./s). Quand la voix existera, il suffira de remplacer ces créneaux par les
 * instants réels (temps.json / mots.json, méthode « voix d'abord » de projets/filtres-tableau-section-question).
 *   T(n, d)     = début de la réplique n + d secondes
 *   W(n, re, d) = instant ESTIMÉ du mot de la réplique n qui correspond à re (au prorata des caractères dans le créneau)
 * Question : base d'exemple, table Invoices, Somme de Payment par Plan puis Account → Country (209 lignes, 134 pays).
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { at, anchor, shot, sleep, log } = M;
  const P = () => M.page;
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const SB = lire('storyboard.json');
  // voix réelle (outils_projet/temps.py) : temps.json = {id: début de la réplique, …, "_duree": …}, mots.json = [[mot, début, fin]]
  const TEMPS = lire('temps.json'), MOTS = lire('mots.json');
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));
  const ORDRE = SB.phrases.map(p => p.id);
  const debut = (n) => (TEMPS && TEMPS[n] != null) ? TEMPS[n] : PH[n].t;
  const finP = (n) => { const s = ORDRE[ORDRE.indexOf(n) + 1]; return s != null ? debut(s) : DUREE; };
  const DUREE = (TEMPS && TEMPS._duree) || SB.duree;
  const T = (n, d = 0) => +(debut(n) + d).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  /** instant du mot de la réplique n qui correspond à re : avec la voix, début du mot Whisper (les mots de la fenêtre
   *  de la réplique sont joints en une phrase, re peut couvrir plusieurs mots) ; sans voix, estimation au prorata. */
  function W(n, re, d = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const ms = MOTS.filter(([w, s]) => s >= a && s <= b);
      let txt = '', pos = [];
      for (const [w, s] of ms) { const x = norm(w).replace(/[.,!?;:…«»]/g, ''); if (txt && !/^[-']/.test(x)) txt += ' '; pos.push([txt.length, s]); txt += x; }
      const m = txt.match(re);
      if (m) { let t = pos[0][1]; for (const [i, s] of pos) if (i <= m.index) t = s; return +t.toFixed(3); }
      log(`mot ${re} absent de la réplique ${n} (voix) : estimation`);
    }
    const p = PH[n], txt = norm(p.texte.replace(/[«»]/g, ''));
    const m = txt.match(re);
    if (!m) { log(`mot ${re} absent de la réplique ${n} : défaut`); return T(n, d); }
    const fin = MOTS ? finP(n) - 0.4 : p.fin_parole;
    return +(debut(n) + (fin - debut(n)) * m.index / txt.length).toFixed(3);
  }
  const FIN_REPLIQUE = (n) => finP(n);

  // ------------------------------------------------------------------ gestes lisibles (règle 7, RETEX §79 et §89)
  let dernier = 0;
  const ANC = (t) => { anchor(t); if (t > dernier) dernier = t; };
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  async function ancrePeinte(t) { await peint(); ANC(t); }
  const PAUSE = 0.4, TRAJET = 0.6;
  let pos = { x: 900, y: 500 };
  async function duree(loc, o) {
    let p = o.xy;
    if (!p && loc) { try { p = await M.box(loc, o.ox ?? 0.5, o.oy ?? 0.5); } catch (e) { p = null; } }
    const d = p ? Math.hypot(p.x - pos.x, p.y - pos.y) : 0;
    if (p) pos = p;
    return Math.max(o.dur ?? 0.7, TRAJET, 0.4 + d / 1800);
  }
  /** appui à t (arrivée t − 0,4) ; décalé plus tard s'il ne reste pas la place d'un trajet complet. Rend l'instant de l'appui. */
  async function clic(t, loc, o = {}) {
    const dur = await duree(loc, o);
    const pause = o.arret ?? PAUSE;
    const ta = Math.max(t - pause, dernier + dur + 0.05);
    if (ta > t - pause + 0.05) log(`clic décalé de ${(ta - t + pause).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await M.clickAt(ta, o.xy ? null : loc, { ...o, dur, pause: pause * 1000 });
    dernier = ta;
    return +(ta + pause).toFixed(3);
  }
  async function survol(t, loc, o = {}) {
    const dur = await duree(loc, o);
    const ta = Math.max(t, dernier + dur + 0.05);
    if (ta > t + 0.05) log(`survol décalé de ${(ta - t).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await M.hoverAt(ta, o.xy ? null : loc, { ...o, dur });
    dernier = ta; return ta;
  }
  /** clic suivi d'un nouvel écran : ancre quand il est prêt (le chargement est comprimé au montage) */
  async function clicPuis(t, loc, pret, o = {}) {
    const c = await clic(t, loc, o);
    await pret(); await ancrePeinte(c + (o.apres ?? 0.25));
    return c;
  }

  // ------------------------------------------------------------------ sélecteurs
  const pop = () => P().locator('[data-element-id="mantine-popover"], [role=dialog]').filter({ visible: true }).last();
  const tuileTexte = async (texte, k = 0, bloc = null) => {
    // centre d'un libellé SVG de la carte arborescente (k-ième de gauche à droite ; bloc = libellé de la zone parente)
    const r = await P().evaluate(([texte, k]) => {
      const el = [...document.querySelectorAll('main svg text, [data-testid="query-visualization-root"] svg text, svg text')]
        .filter(e => e.textContent.trim() === texte && e.getBoundingClientRect().width > 0)
        .map(e => e.getBoundingClientRect()).sort((a, b) => a.x - b.x || a.y - b.y);
      const b = el[k]; return b ? { x: b.x, y: b.y, w: b.width, h: b.height } : null;
    }, [texte, k]);
    if (!r) throw new Error(`libellé « ${texte} » introuvable dans la carte`);
    return r;
  };
  /** point « dans la tuile » dont le libellé est texte : sous le libellé, décalé de (dx, dy) */
  const tuile = async (texte, k = 0, dx = 60, dy = 70) => { const b = await tuileTexte(texte, k); return { x: b.x + dx, y: b.y + dy }; };
  const carteRendue = (re) => P().waitForFunction((src) => {
    const re = new RegExp(src);
    return [...document.querySelectorAll('svg text')].some(e => re.test(e.textContent.trim()));
  }, re.source, { timeout: 20000, polling: 100 });

  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        // infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » de la pastille de table, sous le curseur après un choix
        document.querySelectorAll('[role=tooltip], .mb-mantine-Tooltip-tooltip').forEach(e => { if (/^Ctrl\+clic/.test((e.textContent || '').trim())) e.style.display = 'none'; });
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }

  return {
    async attente() {
      const page = P();
      page.setDefaultTimeout(20000);
      await page.goto(M.cfg.base + '/');
      await page.getByRole('button', { name: 'Nouveau' }).waitFor();
      await nettoyer();
      await page.getByText(/^Un aperçu de/).first().waitFor({ timeout: 15000 }).catch(() => log('accueil : aperçu absent'));
      await M.moveTo(900, 500, 0.05);
      await sleep(800);
      M.recaler(0); anchor(0);
    },

    // ------------------------------------------------------------------ 1-2 accroche, 3-8 construction
    async construction() {
      const page = P();
      await survol(T(1, 1.0), null, { xy: { x: 820, y: 430 }, dur: 1.2 });
      await shot('accueil');
      await survol(W(2, /construisons/), page.getByRole('button', { name: 'Nouveau' }), { dur: 1.2, ox: 0.4 });
      // 3 : Nouveau › Question › Sample Database › Invoices
      await clicPuis(W(3, /nouveau/) + 0.1, page.getByRole('button', { name: 'Nouveau' }),
        () => page.getByRole('menuitem', { name: /Question/ }).first().waitFor(), { ox: 0.4, arret: 0.25, apres: 0.1 });
      await clicPuis(W(3, /question/) + 0.1, page.getByRole('menuitem', { name: /Question/ }).first(),
        () => page.getByRole('menuitem', { name: /Sample Database/ }).waitFor(), { ox: 0.3, arret: 0.25, apres: 0.1 });
      await clicPuis(W(3, /table/), page.getByRole('menuitem', { name: /Sample Database/ }),
        () => page.getByRole('menuitem', { name: /Invoices/ }).waitFor(), { ox: 0.3, arret: 0.25, apres: 0.1 });
      await clicPuis(W(3, /invoices/), page.getByRole('menuitem', { name: /Invoices/ }),
        () => page.getByText('Choisissez une fonction ou une métrique').waitFor(), { ox: 0.3, arret: 0.25 });
      await survol(dernier + 0.9, null, { xy: { x: 420, y: 430 }, dur: 0.7 });   // hors de la pastille « Invoices » (infobulle)
      await shot('notebook');
      // 4 : Résumer › Somme de ... › Payment
      await clicPuis(W(4, /resum/) + 0.5, page.getByText('Choisissez une fonction ou une métrique'),
        () => page.getByText('Somme de ...', { exact: true }).waitFor());
      await clicPuis(W(4, /somme/), page.getByText('Somme de ...', { exact: true }),
        () => pop().getByText('Payment', { exact: true }).waitFor());
      await clicPuis(W(4, /payment/), pop().getByText('Payment', { exact: true }),
        () => page.getByText('Somme de Payment').first().waitFor());
      // 5 : Plan
      const regrouper = page.getByText('Choisissez une colonne pour regrouper par');
      await clicPuis(W(5, /regroupe/), regrouper, () => pop().getByText('Plan', { exact: true }).waitFor());
      await clicPuis(W(5, /plan/) + 0.2, pop().getByText('Plan', { exact: true }),
        () => page.getByTestId('breakout-step').getByText('Plan', { exact: true }).waitFor());
      // 6 : + › Account › Country
      const plus = page.getByTestId('breakout-step').getByLabel('add icon');
      await clicPuis(W(6, /par pays/), plus, () => pop().getByText('Account', { exact: true }).waitFor());
      await clicPuis(W(6, /account/), pop().getByText('Account', { exact: true }),
        () => pop().getByText('Country', { exact: true }).waitFor());
      await clicPuis(W(6, /country/) + 0.2, pop().getByText('Country', { exact: true }),
        () => page.getByTestId('breakout-step').getByText(/Country/).first().waitFor());
      await shot('regroupements');
      // 7 : l'ordre compte (survol des deux pastilles)
      await survol(W(7, /premier/), page.getByTestId('breakout-step').getByText('Plan', { exact: true }), { dur: 0.8 });
      await survol(W(7, /second/), page.getByTestId('breakout-step').getByText(/Country/).first(), { dur: 0.8 });
      // 8 : Visualiser
      await clicPuis(W(8, /visualiser/), page.getByRole('button', { name: 'Visualiser' }),
        () => page.getByText('Affichage de 209 lignes').waitFor(), { apres: 0.4 });
      await nettoyer();
      await shot('barres');
    },

    // ------------------------------------------------------------------ 9-12 le problème : barres, camembert
    async probleme() {
      const page = P();
      await survol(W(9, /bar/), null, { xy: { x: 760, y: 560 }, dur: 0.9 });
      await survol(W(9, /pays/), null, { xy: { x: 1200, y: 770 }, dur: 1.0 });
      await survol(W(9, /illisible/), null, { xy: { x: 1420, y: 330 }, dur: 0.9 });
      const vis = page.getByText('Visualisation', { exact: true }).last();
      await clicPuis(W(10, /visualisation/), vis, () => page.getByRole('button', { name: 'pie icon' }).waitFor());
      await clicPuis(W(10, /visualisation/) + 1.3, page.getByRole('button', { name: 'pie icon' }),
        () => carteRendue(/^Autre$/), { apres: 0.4 });
      await shot('camembert');
      // légende « Autre » (la part elle-même ouvre une infobulle de tous les pays regroupés, qui couvre le graphique)
      const legAutre = page.getByText('Autre', { exact: true }).filter({ visible: true }).first();
      await survol(W(11, /petits pays/), legAutre, { dur: 0.9, ox: 0.5 });
      await survol(W(11, /grise/), legAutre, { dur: 0.6, ox: 0.5, dx: 60 });
      await clicPuis(W(12, /carte arborescente/), page.getByRole('button', { name: 'treemap icon' }),
        () => carteRendue(/^Premium$/), { apres: 0.4 });
      await clicPuis(W(12, /termine/), page.getByRole('button', { name: 'Terminé' }),
        () => page.getByRole('button', { name: 'treemap icon' }).waitFor({ state: 'hidden' }), { apres: 0.3 });
      await sleep(600);
      await shot('carte');
    },

    // ------------------------------------------------------------------ 13-17 lecture
    async lecture() {
      const page = P();
      await survol(W(13, /rectangle/), null, { xy: await tuile('US', 0, 110, 120), dur: 1.0 });
      await survol(W(13, /total/), page.getByText('Total', { exact: true }).first(), { dur: 1.0, ox: 1.5 });
      const ban = async (n) => { const b = await tuileTexte(n); return { x: b.x + b.w + 30, y: b.y + b.h / 2 }; };
      await survol(W(14, /basic/), null, { xy: await ban('Basic'), dur: 0.9 });
      await survol(W(14, /business/), null, { xy: await ban('Business'), dur: 0.9 });
      await survol(W(14, /premium/), null, { xy: await ban('Premium'), dur: 0.9 });
      await survol(W(15, /etats-unis/), null, { xy: await tuile('US', 0, 110, 150), dur: 1.0 });
      await survol(W(15, /roumanie/), null, { xy: await tuile('RO', 0, 110, 70), dur: 0.7 });
      await survol(W(15, /italie/), null, { xy: await tuile('IT', 0, 110, 70), dur: 0.7 });
      await survol(W(15, /mexique/), null, { xy: await tuile('MX', 0, 110, 70), dur: 0.7 });
      await survol(W(16, /montant/), null, { xy: await tuile('US', 0, 150, 40), dur: 0.8 });
      await survol(W(16, /part/), null, { xy: await tuile('US', 0, 100, 62), dur: 0.6 });
      await shot('lecture');
      await survol(W(17, /plus gros/), null, { xy: await tuile('US', 0, 110, 150), dur: 0.9 });
      await survol(W(18, /petits pays/), null, { xy: { x: 900, y: 760 }, dur: 1.0 });
      await shot('infobulle_groupe');
      await survol(W(18, /groupe/) + 0.8, null, { xy: { x: 900, y: 836 }, dur: 0.7 });   // sous la carte : plus d'infobulle
    },

    // ------------------------------------------------------------------ 18-21 exploration : zoom sur Premium, menu, retour
    async exploration() {
      const page = P();
      const prem = await tuileTexte('Premium');
      // par-dessous la carte : traverser les petits rectangles de Basic ouvrirait l'infobulle du groupe sur le bandeau
      await survol(W(19, /bandeau/) - 0.6, null, { xy: { x: prem.x + 160, y: 836 }, dur: 0.8 });
      await survol(W(19, /bandeau/) + 0.4, null, { xy: { x: prem.x + 160, y: prem.y + prem.h / 2 }, dur: 0.6 });
      await clicPuis(W(19, /clique/) - 0.1, null, () => page.getByRole('button', { name: 'Premium' }).waitFor(),
        { xy: { x: prem.x + 160, y: prem.y + prem.h / 2 }, apres: 0.35 });
      await sleep(500);
      await shot('zoom_premium');
      await survol(W(20, /pourcentages/) + 0.6, null, { xy: await tuile('GT', 0, 60, 62), dur: 0.9 });
      await survol(W(20, /premium +seul/), page.getByRole('button', { name: 'Premium' }), { dur: 0.9, ox: 0.6 });
      await survol(W(20, /guatemala/), null, { xy: await tuile('GT', 0, 120, 120), dur: 0.9 });
      await survol(W(20, /etats-unis/), null, { xy: await tuile('US', 0, 120, 90), dur: 0.8 });
      const gt = await tuile('GT', 0, 200, 150);
      await clicPuis(W(21, /clic/), null, () => page.getByText('Voir ces enregistrements').waitFor(), { xy: gt, apres: 0.3 });
      await shot('menu_feuille');
      await survol(W(21, /voir les enregistrements/), page.getByText('Voir ces enregistrements'), { dur: 0.7, ox: 0.3 });
      await survol(W(21, /filtr/), page.getByText('Filtrer par cette valeur'), { dur: 0.7, ox: 0.3 });
      await at(FIN_REPLIQUE(21) - 0.25);
      await page.keyboard.press('Escape');
      await page.getByText('Voir ces enregistrements').waitFor({ state: 'hidden' }).catch(() => log('menu toujours ouvert'));
      await ancrePeinte(Math.max(dernier + 0.05, FIN_REPLIQUE(21) - 0.15));
      await clicPuis(W(22, /fleche/) + 0.3, page.getByRole('button', { name: 'Premium' }),
        () => carteRendue(/^Business$/), { ox: 0.02, apres: 0.35 });
      await sleep(400);
    },

    // ------------------------------------------------------------------ 22-27 réglages
    async reglages() {
      const page = P();
      await clicPuis(W(23, /engrenage/) + 0.3, page.getByTestId('viz-settings-button'),
        () => page.getByRole('tab', { name: 'Données' }).waitFor(), { apres: 0.35 });
      await shot('reglages');
      const champ = () => page.getByRole('textbox', { name: 'Sélectionnez un champ' });
      await survol(W(24, /regroupement/), page.getByText('Regroupement', { exact: true }), { dur: 0.8, ox: 0.3 });
      await survol(W(24, /sous-regroupement/), page.getByText('Sous-regroupement', { exact: true }), { dur: 0.7, ox: 0.3 });
      await survol(W(24, /valeur/), page.getByText('Valeur', { exact: true }), { dur: 0.7, ox: 0.3 });
      await survol(W(24, /couleur/), page.getByRole('listitem', { name: 'Premium' }).getByRole('button', { name: /^#[0-9A-F]{6}$/i }), { dur: 0.8 });
      // 24-25 : l'ordre des regroupements
      await clicPuis(W(25, /ordre/) + 0.4, champ().first(), () => page.getByRole('option', { name: 'Account → Country' }).waitFor(), { ox: 0.3 });
      await clicPuis(W(25, /premier/), page.getByRole('option', { name: 'Account → Country' }),
        () => page.getByRole('listitem', { name: 'US' }).first().waitFor(), { ox: 0.3, apres: 0.4 });
      await sleep(500);
      await shot('pays_en_premier');
      // bandeau du bloc « IT » (un bandeau n'ouvre pas d'infobulle ; un petit bloc ouvrirait la liste de tout son groupe)
      { const it = await tuileTexte('IT'); await survol(W(26, /blocs/), null, { xy: { x: it.x + 60, y: it.y + it.h / 2 }, dur: 1.0 }); }
      await survol(W(26, /comparer/), page.getByRole('listitem', { name: 'FR' }).first(), { dur: 0.8, ox: 0.3 });
      await clicPuis(W(26, /reviens/), champ().first(), () => page.getByRole('option', { name: 'Plan' }).waitFor(), { ox: 0.3 });
      await clicPuis(W(26, /plan/) + 0.3, page.getByRole('option', { name: 'Plan' }),
        () => page.getByRole('listitem', { name: 'Premium' }).waitFor(), { ox: 0.3, apres: 0.4 });
      await sleep(400);
      // 26-27 : onglet Affichage
      await clicPuis(W(27, /affichage/), page.getByRole('tab', { name: 'Affichage' }),
        () => page.getByRole('switch', { name: 'Afficher les valeurs des feuilles' }).waitFor());
      await survol(W(27, /libelle/), page.getByText('Afficher les libellés des parents', { exact: true }), { dur: 0.8, ox: 0.4 });
      await survol(W(27, /valeur/), page.getByText('Afficher les valeurs des parents', { exact: true }), { dur: 0.6, ox: 0.4 });
      await survol(W(27, /feuilles/), page.getByText('Afficher les libellés des feuilles', { exact: true }), { dur: 0.7, ox: 0.4 });
      const sw = await M.box(page.getByRole('switch', { name: 'Afficher les valeurs des feuilles' }));
      await clicPuis(W(28, /masque/) + 0.3, null, () => page.getByRole('switch', { name: 'Afficher les valeurs des feuilles' })
        .evaluate(e => e.checked === false || e.getAttribute('aria-checked') === 'false').catch(() => {}), { xy: sw, apres: 0.3 });
      await sleep(500);
      await shot('sans_valeurs_feuilles');
      await survol(W(28, /nom des pays/), null, { xy: { x: sw.x - 40, y: sw.y + 40 }, dur: 0.7 });   // reste dans le panneau (pas d'infobulle)
      const sw2 = await M.box(page.getByRole('switch', { name: 'Afficher les valeurs des feuilles' }));
      await clicPuis(W(28, /reaffiche/), null, () => carteRendue(/^517 519,1$/), { xy: sw2, apres: 0.3 });
      await clicPuis(W(28, /termine/), page.getByRole('button', { name: 'Terminé' }),
        () => page.getByRole('tab', { name: 'Affichage' }).waitFor({ state: 'hidden' }), { apres: 0.3 });
      await sleep(400);
    },

    // ------------------------------------------------------------------ 28-32 limites et conclusion
    async fin() {
      const page = P();
      const ban = async (n) => { const b = await tuileTexte(n); return { x: b.x + b.w + 60, y: b.y + b.h / 2 }; };
      await survol(W(29, /deux niveaux/), null, { xy: await ban('Basic'), dur: 1.0 });
      await survol(W(29, /sous-regroupement/), null, { xy: await ban('Business'), dur: 0.9 });
      await survol(T(30, 1.0), null, { xy: { x: 1560, y: 150 }, dur: 1.2 });
      // les bandeaux du haut et le total seulement : traverser les petits rectangles ouvrirait l'infobulle de leur groupe
      await survol(W(31, /barres/), null, { xy: await ban('Business'), dur: 1.0 });
      { const b = await ban('Business'); await survol(W(32, /deux niveaux/), null, { xy: { x: b.x + 120, y: b.y }, dur: 0.8 }); }
      await shot('fin');
      await at(DUREE); ANC(DUREE);
    },
  };
};
