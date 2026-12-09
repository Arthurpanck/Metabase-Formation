/**
 * « Filtrer un tableau de bord, une section ou une question » (refonte de Débutant 17), Metabase 0.65.9 FR,
 * plein cadre 1600×900 CSS. Création sans vidéo d'origine : la VOIX donne le tempo.
 *   T(n, d)       = début de la réplique n (temps.json) + d secondes
 *   W(n, re, d)   = début du premier mot de la réplique n qui correspond à re (mots.json, Whisper de la voix finale) ;
 *                   à défaut T(n, d). Chaque geste tombe sur le mot qui le décrit.
 * Les diapositives animées (montage.plans_originaux, motion.py) couvrent les répliques 1-5, 11-13, 23-24 et 32-36 :
 * pendant ces plans, Metabase attend hors champ.
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const SB = lire('storyboard.json'), TEMPS = lire('temps.json'), MOTS = lire('mots.json');
  const ORDRE = SB.phrases.map(p => p.id);
  const debut = (n) => (TEMPS && TEMPS[n] != null) ? TEMPS[n] : SB.phrases.find(p => p.id === n).t;
  const finP = (n) => { const s = ORDRE[ORDRE.indexOf(n) + 1]; return s != null ? debut(s) : M.cfg.montage.duree; };
  const T = (n, d = 0) => +(debut(n) + d).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function W(n, re, d = 0, apres = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const m = MOTS.find(([w, s]) => s >= a + apres && s <= b && re.test(norm(w)));
      if (m) return +m[1].toFixed(3);
      log(`mot ${re} absent de la réplique ${n} : défaut`);
    }
    return T(n, d);
  }
  const B = M.cfg.base;
  const carte = (t, i = 0) => P().getByTestId('dashcard').filter({ hasText: t }).nth(i);
  const filtre = (nom) => P().getByTestId('parameter-widget').filter({ hasText: nom }).first();
  const MOIS = "Chiffre d'affaires par mois";
  const REPOS = { x: 1500, y: 860 };

  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  async function ancrePeinte(t) { await peint(); anchor(t); }
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        document.querySelectorAll('button').forEach(e => { if (/^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
        // infobulle « Ajouter un titre ou du texte » qui s'ouvre sous le curseur en entrant en édition
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip, [role=tooltip]').forEach(e => { if (/^Ajouter un titre/.test(e.textContent || '')) e.style.display = 'none'; });
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  async function cartesPretes(n = 8) {
    await P().waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length >= n
      && document.querySelectorAll('[data-testid=dashcard] svg, [data-testid=dashcard] canvas').length >= 4
      && !document.querySelector('[data-testid=loading-indicator], [data-testid=loading-spinner]'), n, { timeout: 30000, polling: 100 })
      .catch(() => log('cartes pas toutes prêtes'));
    await sleep(M.DEBUG ? 300 : 700);
  }
  /** défilement doux du conteneur du tableau de bord ; y = 'bas' pour aller tout en bas */
  async function defiler(y, dur = 1.0) {
    await P().evaluate(async ([y, dur]) => {
      const d = document.querySelector('[data-testid=dashcard]'); let e = d;
      while (e && !(e.scrollHeight > e.clientHeight + 10 && getComputedStyle(e).overflowY !== 'visible')) e = e.parentElement;
      if (!e) e = document.scrollingElement;
      let cible = y === 'bas' ? e.scrollHeight - e.clientHeight : y;
      if (typeof y === 'string' && y.startsWith('titre:')) {   // amène le titre de section donné à 400 px du haut
        const h = [...document.querySelectorAll('[data-testid=dashcard]')].find(c => c.textContent.trim() === y.slice(6));
        cible = e.scrollTop + h.getBoundingClientRect().top - 400;
      }
      const y0 = e.scrollTop, t0 = performance.now();
      if (dur <= 0) { e.scrollTop = cible; return; }
      await new Promise(r => { const f = (n) => { const p = Math.min(1, (n - t0) / (dur * 1000)); const q = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; e.scrollTop = y0 + (cible - y0) * q; p < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
    }, [y, M.DEBUG ? 0 : dur]);
  }
  async function defilerA(t, y, dur = 1.0) { await at(t); anchor(t); await defiler(y, dur); await ancrePeinte(t + dur); }
  async function garer(xy = REPOS) { await P().mouse.move(xy.x, xy.y, { steps: 8 }); }
  async function edition(t) {
    await clickAt(t, P().getByLabel('Modifier le tableau de bord'), { dur: 0.7, pause: 400 });
    await P().getByText(/Vous êtes en train d.éditer ce tableau de bord/).first().waitFor({ timeout: 15000 });
    await ancrePeinte(t + 0.15);
  }
  async function sauver(t) {
    await clickAt(t, P().getByRole('button', { name: 'Sauvegarder', exact: true }).first(), { dur: 0.7, pause: 400 });
    await P().getByLabel('Modifier le tableau de bord').waitFor({ timeout: 20000 });
    await ancrePeinte(t + 0.15);
    await cartesPretes();
    await ancrePeinte(t + 0.8);
  }
  const panneau = () => P().getByRole('complementary');
  async function terminer(t) {
    await clickAt(t, P().getByRole('button', { name: 'Terminé' }), { dur: 0.7, pause: 400 });
    await ancrePeinte(t + 0.15);
  }
  /** icône « Ajouter un filtre » d'un titre ou d'une question (mode édition) : survol, puis clic ; menu des types */
  async function iconeFiltre(ts, tc, loc) {
    await hoverAt(ts, loc, { dur: 0.8, ox: 0.5, oy: 0.3 });
    const ic = loc.getByLabel('Ajouter un filtre');
    await ic.waitFor({ timeout: 10000 });
    await clickAt(tc, ic, { dur: 0.7, pause: 400 });
    await P().getByText('Texte ou catégorie', { exact: true }).waitFor({ timeout: 10000 });
    await ancrePeinte(tc + 0.15);
  }
  async function typeFiltre(t) {
    await clickAt(t, P().getByText('Texte ou catégorie', { exact: true }), { dur: 0.7, pause: 400 });
    await P().getByLabel('Libellé').waitFor({ timeout: 10000 });
    await ancrePeinte(t + 0.15);
  }
  async function libelle(t, texte) {
    const champ = P().getByLabel('Libellé');
    await clickAt(t, champ, { dur: 0.7, pause: 300 });
    await P().keyboard.press('ControlOrMeta+a');
    anchor(t + 0.45);
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(70); }
    await P().evaluate(() => document.activeElement && document.activeElement.blur());
    await ancrePeinte(t + 0.45 + texte.length * 0.075 + 0.1);
  }
  /** « Sélectionner… » d'une question (mode connexion), puis colonne « Catégorie » du produit */
  async function relier(to, tc, loc) {
    const sel = loc.getByRole('button', { name: /Sélectionner/ });
    await clickAt(to, sel, { dur: 0.8, pause: 400 });
    const opt = P().getByRole('dialog').getByRole('option', { name: 'Catégorie' }).first();
    await opt.waitFor({ timeout: 10000 }); await ancrePeinte(to + 0.15);
    await clickAt(tc, opt, { dur: 0.7, pause: 400 });
    await loc.getByText('Produit.Catégorie').waitFor({ timeout: 10000 }).catch(() => log('colonne non reliée ?'));
    await ancrePeinte(tc + 0.15);
  }

  return {
    async attente() {
      const page = P();
      page.setDefaultTimeout(20000);
      await page.goto(B + `/dashboard/${ids.dash}`);
      await nettoyer();
      await cartesPretes();
      await defiler(0, 0);
      await garer({ x: 800, y: 120 });
      await sleep(500);
      anchor(0);
    },

    // ------------------------------------------------------------------ 1. filtre de tableau de bord
    async tableau() {
      const page = P();
      await hoverAt(W(6, /vente/, 3.5), carte('Ventes'), { dur: 1.0, ox: 0.04, oy: 0.5 });
      await hoverAt(W(6, /clients/, 4.8), carte('Clients').first(), { dur: 0.9, ox: 0.04, oy: 0.5 });
      await defilerA(W(6, /comparaison/, 5.5) - 0.5, 'bas', 1.1);
      await hoverAt(W(6, /comparaison/, 5.5) + 0.8, carte('Comparer deux catégories'), { dur: 0.7, ox: 0.08, oy: 0.5 });
      await defilerA(T(7, -0.1), 0, 1.0);
      await hoverAt(W(7, /periode/, 0.8), filtre('Période'), { dur: 0.8, ox: 0.3 });
      await shot('periode');
      await clickAt(W(8, /ouvre/, 0.4), filtre('Période'), { dur: 0.5, pause: 300, ox: 0.6 });
      const iv = page.getByLabel('Intervalle');
      await iv.waitFor(); await ancrePeinte(W(8, /ouvre/, 0.4) + 0.15);
      await clickAt(W(8, /passe/, 1.2), iv, { dur: 0.7, pause: 300 });
      await iv.selectText();
      await at(W(8, /^6|six/, 2.4)); anchor(W(8, /^6|six/, 2.4));
      await page.keyboard.insertText('6');
      await ancrePeinte(W(8, /^6|six/, 2.4) + 0.1);
      await shot('six');
      const maj = page.getByRole('button', { name: 'Mettre à jour le filtre' });
      await clickAt(W(9, /mettre/, 0.3), maj, { dur: 0.9, pause: 400 });
      await ancrePeinte(W(9, /mettre/, 0.3) + 0.15);
      await cartesPretes(); await ancrePeinte(W(9, /mettre/, 0.3) + 1.0);
      await hoverAt(W(9, /questions/, 2.0), null, { xy: { x: 1000, y: 560 }, dur: 0.9 });
      await defilerA(W(9, /section/, 4.0) - 0.6, 'bas', 1.3);
      await shot('six_mois_bas');
      await defilerA(T(10, 0.6), 0, 1.2);
      await hoverAt(T(10, 2.2), filtre('Période'), { dur: 0.9, ox: 0.3 });
      await at(T(11, -0.6)); await garer({ x: 800, y: 120 });
    },

    // ------------------------------------------------------------------ 2. filtre de section (titre « Ventes »)
    async section() {
      const page = P();
      await edition(W(14, /crayon/, 1.4));
      await garer({ x: 1200, y: 240 });
      await iconeFiltre(W(15, /survole/, 0.4) + 0.2, W(15, /ajouter/, 3.4), carte('Ventes'));
      await shot('menu_types');
      await typeFiltre(W(16, /texte/, 1.2));
      await libelle(W(16, /nomme/, 3.4), 'Catégorie');
      await shot('libelle');
      const c1 = carte(MOIS), c2 = carte('Meilleures ventes');
      await relier(W(17, /deux/, 1.0), W(17, /section/, 2.0) + 0.1, c1);
      await relier(W(17, /chacune/, 3.0) + 0.2, W(17, /categorie/, 4.8) + 0.2, c2);
      await shot('relie');
      await hoverAt(W(18, /clients/, 1.0), carte('Nouveaux clients par mois').getByRole('button', { name: /Sélectionner/ }), { dur: 0.9, oy: 1.6 });
      await hoverAt(W(18, /lien/, 2.6), carte('Clients par source').getByRole('button', { name: /Sélectionner/ }), { dur: 0.9, oy: 1.6 });
      await terminer(W(19, /termine/, 0.2));
      await sauver(W(19, /sauvegard/, 1.2));
      await shot('sauve');
      const fc = filtre('Catégorie');
      await hoverAt(W(20, /titre/, 1.4), fc, { dur: 0.9, ox: 0.5 });
      await clickAt(W(20, /titre/, 1.4) + 0.7, fc, { dur: 0.3, pause: 300 });
      const giz = page.getByRole('dialog').getByText('Gizmo', { exact: true });
      await giz.waitFor(); await ancrePeinte(W(20, /titre/, 1.4) + 0.85);
      await clickAt(W(20, /gizmo|guizmo/, 3.0), giz, { dur: 0.8, pause: 400 });
      await ancrePeinte(W(20, /gizmo|guizmo/, 3.0) + 0.1);
      await clickAt(W(21, /ajouter/, 0.6), page.getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.8, pause: 400 });
      await ancrePeinte(W(21, /ajouter/, 0.6) + 0.15);
      await cartesPretes(); await ancrePeinte(W(21, /ajouter/, 0.6) + 0.9);
      await shot('gizmo');
      await hoverAt(W(21, /ventes/, 2.6), null, { xy: { x: 800, y: 390 }, dur: 0.9 });
      await hoverAt(W(22, /client/, 0.6), null, { xy: { x: 800, y: 700 }, dur: 0.9 });
      await hoverAt(W(22, /periode/, 2.5), filtre('Période'), { dur: 0.9, ox: 0.3 });
      await hoverAt(W(22, /cumulent/, 5.0) - 0.4, fc, { dur: 0.9, ox: 0.3 });
      await at(T(23, -0.6)); await garer({ x: 800, y: 120 });
    },

    // ------------------------------------------------------------------ 3. filtre de question (comparaison)
    async question() {
      const page = P();
      await defilerA(T(25, 0.3), 'bas', 1.2);
      const gauche = carte(MOIS, 1), droite = carte(MOIS, 2);
      await hoverAt(W(25, /gauche/, 3.2), gauche, { dur: 1.0, ox: 0.3, oy: 0.5 });
      await hoverAt(W(25, /propre/, 4.5), filtre('Catégorie 1'), { dur: 0.9, ox: 0.4 });
      await shot('gauche');
      await hoverAt(W(26, /droite/, 1.0), droite, { dur: 1.0, ox: 0.4, oy: 0.5 });
      await defilerA(W(26, /modifie/, 1.8) - 0.6, 0, 0.9);
      await edition(W(26, /modifie/, 1.8) + 0.9);
      await garer({ x: 1200, y: 400 });
      await defilerA(W(26, /survole/, 4.0) - 0.4, 'titre:Comparer deux catégories', 1.0);
      const dEd = page.getByTestId('dashcard').nth(8);
      await iconeFiltre(W(26, /question/, 4.6) + 0.5, W(26, /ajouter/, 6.0) + 0.2, dEd);
      await typeFiltre(W(27, /texte/, 0.2) + 0.1);
      await libelle(W(27, /nomme/, 2.0), 'Catégorie 2');
      await hoverAt(W(28, /propre/, 1.6), page.getByText(/ne peut se connecter qu.à sa propre carte/).first(), { dur: 1.0, ox: 0.6 });
      await relier(W(28, /choisis/, 3.3), W(28, /categorie/, 4.6) + 0.2, dEd);
      await shot('q_relie');
      await terminer(W(29, /termine/, 0.2));
      await sauver(W(29, /sauvegard/, 1.2));
      await defilerA(W(29, /sauvegard/, 1.2) + 1.3, 'bas', 1.0);
      const f2 = filtre('Catégorie 2');
      await clickAt(W(30, /droite/, 1.0), f2, { dur: 0.9, pause: 400, ox: 0.5 });
      const wid = page.getByRole('dialog').getByText('Widget', { exact: true });
      await wid.waitFor(); await ancrePeinte(W(30, /droite/, 1.0) + 0.15);
      await clickAt(W(30, /widget/, 2.2), wid, { dur: 0.8, pause: 400 });
      await ancrePeinte(W(30, /widget/, 2.2) + 0.1);
      await clickAt(W(30, /widget/, 2.2) + 1.3, page.getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.8, pause: 400 });
      await ancrePeinte(W(30, /widget/, 2.2) + 1.45);
      await cartesPretes(); await ancrePeinte(W(30, /widget/, 2.2) + 2.2);
      await shot('widget');
      await hoverAt(W(31, /cote/, 1.5), null, { xy: { x: 800, y: 300 }, dur: 1.0 });
      await at(T(32, -0.6)); await garer({ x: 800, y: 120 });
      const FIN = M.cfg.montage.duree; await at(FIN - 0.5); anchor(FIN - 0.5);
    },
  };
};
