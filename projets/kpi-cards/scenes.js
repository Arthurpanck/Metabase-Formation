/**
 * Scénario de « Les cartes d'indicateurs : nombre, tendance, jauge et progression » (création originale,
 * Metabase 0.65.6.3 en français, édition libre). Pas de vidéo d'origine : chaque temps = instant de la voix.
 *
 * Version 2 (mise à jour Débutant, S5 « kpi ») : gestes calmes pour qu'un débutant suive chaque action (consigne
 * maj_debutant règle 7) : trajet du curseur ≥ 0,7 s, arrêt ≈ 0,45 s sur la cible avant chaque clic (`clic`), saisie à
 * ≈ 110 ms par caractère, au moins ≈ 1,2 s entre deux clics. La voix (fragments de la v1, voir remonter_voix.py) est
 * posée sur ces gestes. Démo ≈ 103 s au lieu de 75 s.
 *
 * 0-11     cartes (titre, schéma « une carte par chiffre ») posées par le montage : Metabase attend sur la question 1.
 * nombre   « Chiffre d'affaires » (Somme de Total) : roue → « Nombre de décimales » 0 → « Ajouter un suffixe » « € » →
 *          Sauvegarder → Sauvegarder (Enregistrer les modifications).
 * tendance coupe → « Chiffre d'affaires par mois » (courbe) : Visualisation → Tendance → roue → « Ajouter une
 *          comparaison » → « Valeur personnalisée… » 25000 « Objectif » → Terminé → onglet « Affichage » → « Nombre
 *          compact » → Sauvegarder ×2.
 * jauge    coupe → « Note moyenne des produits » : Visualisation → Jauge → roue → plages 0-2,5 / 2,5-4 / 4-5 → Sauvegarder ×2.
 * progression coupe → « Commandes du mois dernier » : Visualisation → Progression → roue → « Objectif » 400 → Sauvegarder ×2.
 * tdb      fil d'Ariane « Pilotage des ventes » → les quatre cartes en haut, le tableau à mise en forme conditionnelle dessous.
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));

  /** nettoyage permanent : bouton Metabot, infobulles Mantine, infobulle « Part » (traduction 0.65.6.3 de Share) */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip').forEach(e => { e.style.display = 'none'; });
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
  const gear = () => P().getByRole('button', { name: 'gear icon' }).last();
  const viz = () => P().getByRole('button', { name: 'Visualisation', exact: true }).last();

  const ARRET = 0.45;   // arrêt sur la cible avant le clic (s)
  /** clic calme : le curseur part à t - ARRET - dur, arrive à t - ARRET, s'arrête, clique à t (ancré) */
  async function clic(t, loc, o = {}) {
    await clickAt(t - ARRET, loc, { ...o, dur: Math.max(0.7, o.dur ?? 0.8), pause: ARRET * 1000 - 70 });
    anchor(t + 0.05);
  }

  /** saisie lettre par lettre dans le champ qui a le focus (remplace son contenu) */
  async function saisir(t, texte, msParCar = 110) {
    await at(t); anchor(t);
    await P().keyboard.press('Control+a');
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(msParCar); }
    anchor(t + texte.length * msParCar / 1000);
  }
  /** clic calme dans un champ, saisie, validation par Tab (le réglage s'applique à la perte du focus) */
  async function champ(t, loc, texte, o = {}) {
    const ms = o.ms ?? 120;
    await clic(t, loc, { dur: o.dur ?? 0.8 });
    await saisir(t + 0.2, texte, ms);
    await P().keyboard.press('Tab');
    await peint(); anchor(t + 0.3 + texte.length * ms / 1000);
  }
  /** Sauvegarder → fenêtre « Enregistrer la question » (« Enregistrer les modifications » déjà coché) → Sauvegarder */
  async function sauver(t, t2, repos = { x: 1180, y: 640 }) {
    const page = P();
    await clic(t, page.getByRole('button', { name: 'Sauvegarder' }).first(), { dur: 0.9 });
    const dlg = page.getByRole('dialog').filter({ hasText: 'Enregistrer la question' });
    await dlg.getByRole('button', { name: 'Sauvegarder' }).waitFor();
    await peint(); anchor(t + 0.3);
    await clic(t2, dlg.getByRole('button', { name: 'Sauvegarder' }), { dur: 0.8 });
    await dlg.waitFor({ state: 'hidden' });
    await peint(); anchor(t2 + 0.3);
    // le curseur quitte la fenêtre fermée vers une zone vide : sinon il reste sur le nombre (lien d'exploration bleu)
    await at(t2 + 0.35); anchor(t2 + 0.35);
    await moveTo(repos.x, repos.y, M.DEBUG ? 0.05 : 0.7);
    anchor(t2 + 1.05);
    await page.getByText('Modifié il y a').first().waitFor({ timeout: 15000 }).catch(() => {});
    await peint(); anchor(t2 + 1.1);
  }
  /** coupe : ouvre une question (hors tempo), attend son rendu, recale l'horloge, puis ancre l'instant de la coupe */
  async function ouvrir(t, id, attendu) {
    const page = P();
    await at(t - 0.1);
    anchor(t - 0.04);      // la page précédente reste à l'image jusqu'ici : chargement comprimé à 0,04 s (écart > ecart_ancres_min, sinon l'ancre t est ignorée)
    await page.goto(M.cfg.base + '/question/' + id);
    await nettoyer();
    await attendu().waitFor({ timeout: 30000 });
    await sleep(400); await peint();
    M.recaler(t); anchor(t);   // PIÈGES v68 : sans recaler, les gestes qui suivent une coupe s'enchaînent sans pause
  }

  return {
    async attente() {
      const page = P();
      await page.goto(M.cfg.base + '/question/' + ids.nombre);
      await nettoyer();
      await page.getByRole('heading', { name: '1 510 621,68' }).or(page.getByText('1 510 621,68')).first().waitFor({ timeout: 30000 });
      await sleep(1000);
      await moveTo(1000, 560, 0.05);
      M.recaler(0); anchor(0); await shot('depart');
    },

    async nombre() {
      const page = P();
      // « Un chiffre clé ? La carte Nombre, en grand. » : survol sous le nombre (survolé, il devient un lien bleu)
      await hoverAt(13.3, page.getByText('1 510 621,68').first(), { dur: 1.0, dy: 70 });
      // « Dans les réglages, » → roue
      await clic(16.0, gear(), { dur: 0.9 });
      await page.getByRole('textbox', { name: 'Nombre de décimales' }).waitFor();
      await peint(); anchor(16.3); await shot('reglages_nombre');
      // « nombre de décimales à 0, »
      await champ(17.9, page.getByRole('textbox', { name: 'Nombre de décimales' }), '0');
      // « ajoutez un suffixe, euro, »
      await champ(20.2, page.getByRole('textbox', { name: 'Ajouter un suffixe' }), ' €', { ms: 150 });
      await page.getByText('1 510 622 €').first().waitFor();
      await shot('suffixe');
      // « puis sauvegardez. »
      await sauver(22.7, 24.3);
      await shot('nombre_sauve');
    },

    async tendance() {
      const page = P();
      // coupe vers la question par mois (courbe) ; « Pour une évolution, le même chiffre par mois, »
      await ouvrir(25.8, ids.tendance, () => page.locator('main svg').getByText(/novembre 2025/).first());
      await shot('courbe');
      await clic(29.0, viz(), { dur: 0.9 });
      await page.getByTestId('Tendance-button').waitFor();
      await peint(); anchor(29.3);
      // « en tendance. »
      await clic(30.6, page.getByTestId('Tendance-button'), { dur: 0.8 });
      await page.getByRole('heading', { name: '20 555,39' }).waitFor();
      await peint(); anchor(30.9); await shot('tendance');
      // « Le dernier mois, et sa hausse en vert. » (survol de la ligne « +7.4% MdM »)
      await hoverAt(32.9, page.locator('main').getByText(/MdM/).first(), { dur: 1.0 });
      // « Comparez-la à un objectif, »
      await clic(35.3, gear(), { dur: 0.9 });
      await page.getByText('Ajouter une comparaison', { exact: true }).waitFor();
      await peint(); anchor(35.6);
      await clic(36.9, page.getByText('Ajouter une comparaison', { exact: true }), { dur: 0.8 });
      await page.getByText('Valeur personnalisée…', { exact: true }).waitFor();
      await peint(); anchor(37.2);
      // « valeur personnalisée »
      await clic(38.6, page.getByText('Valeur personnalisée…', { exact: true }), { dur: 0.8 });
      const val = page.getByRole('textbox', { name: 'Valeur', exact: true });
      await val.waitFor(); await peint(); anchor(38.9); await shot('valeur_perso');
      // « 25 000, »
      await clic(40.1, val, { dur: 0.7 });
      await saisir(40.3, '25000', 110);
      // « Libellé : Objectif, puis Terminé. »
      await clic(42.1, page.getByRole('textbox', { name: 'Libellé', exact: true }), { dur: 0.7 });
      await saisir(42.3, 'Objectif', 100);
      await clic(44.4, page.getByRole('button', { name: 'Terminé' }).last(), { dur: 0.8 });
      await page.locator('main').getByText('vs. Objectif').waitFor();
      await peint(); anchor(44.7); await shot('objectif');
      // « l'écart, en rouge. » puis « Dans affichage, »
      await clic(47.4, page.getByRole('tab', { name: 'Affichage' }), { dur: 0.9 });
      await page.getByRole('switch', { name: 'Nombre compact' }).waitFor();
      await peint(); anchor(47.7);
      // « nombre compact, » … « 20,6 k, »
      await clic(49.0, page.getByText('Nombre compact', { exact: true }), { dur: 0.8 });
      await page.getByRole('heading', { name: /20,6/ }).waitFor();
      await peint(); anchor(49.3); await shot('compact');
      // « sauvegardez. »
      await sauver(51.9, 53.4);
    },

    async jauge() {
      const page = P();
      // « Pour situer un score, »
      await ouvrir(54.8, ids.jauge, () => page.getByText('3,47').first());
      await shot('note');
      await clic(56.5, viz(), { dur: 0.9 });
      await page.getByTestId('Jauge-button').waitFor();
      await peint(); anchor(56.7);
      // « la jauge, »
      await clic(58.0, page.getByTestId('Jauge-button'), { dur: 0.8 });
      await page.locator('main svg').first().waitFor();
      await peint(); anchor(58.3); await shot('jauge');
      // l'aiguille monte de 0 à 3,47 en ≈ 1,4 s : animation laissée en temps réel (sinon figée par le recalage, QA)
      await sleep(M.DEBUG ? 0 : 1400); anchor(59.75);
      // « ici la note moyenne. » « Définissez les plages, »
      await clic(61.4, gear(), { dur: 0.9 });
      const lignes = page.getByRole('row').filter({ has: page.getByRole('textbox', { name: 'Max' }) });
      await lignes.nth(2).waitFor();
      await peint(); anchor(61.7); await shot('plages');
      const mn = i => lignes.nth(i).getByRole('textbox', { name: 'Min' });
      const mx = i => lignes.nth(i).getByRole('textbox', { name: 'Max' });
      // « rouge sous 2,5, jaune jusqu'à 4, vert jusqu'à 5. »
      await champ(63.0, mx(0), '2.5');
      await champ(64.85, mn(1), '2.5', { dur: 0.7 });
      await champ(66.7, mx(1), '4', { dur: 0.7 });
      await champ(68.4, mn(2), '4', { dur: 0.7 });
      await champ(70.1, mx(2), '5', { dur: 0.7 });
      await page.locator('main').getByText(/^5$/).first().waitFor({ timeout: 10000 }).catch(() => {});
      await peint(); anchor(70.7); await shot('plages_ok');
      // « sauvegardez. »
      await sauver(72.1, 73.6);
    },

    async progression() {
      const page = P();
      // « Face à un objectif, »
      await ouvrir(75.2, ids.progression, () => page.getByText('354').first());
      await shot('commandes');
      await clic(76.9, viz(), { dur: 0.9 });
      await page.getByTestId('Progression-button').waitFor();
      await peint(); anchor(77.1);
      // « la progression, »
      await clic(78.5, page.getByTestId('Progression-button'), { dur: 0.8 });
      await page.getByText('Objectif dépassé').first().waitFor();
      await peint(); anchor(78.8);
      // « Dans les réglages, »
      await clic(80.2, gear(), { dur: 0.9 });
      const obj = page.getByRole('textbox', { name: 'Objectif' }).or(page.getByLabel('Objectif')).first();
      await obj.waitFor(); await peint(); anchor(80.45);
      await champ(81.8, obj, '400');
      await page.getByText('Objectif 400').first().waitFor();
      await peint(); anchor(82.6); await shot('progression');
      // « 354 commandes pour 400 visées. » « puis sauvegardez. »
      await sauver(87.1, 88.6);
    },

    async tdb() {
      const page = P();
      // fil d'Ariane → tableau de bord
      await clic(91.1, page.getByRole('link', { name: 'Pilotage des ventes' }).or(page.getByText('Pilotage des ventes', { exact: true })).first(), { dur: 0.9 });
      anchor(91.36);          // squelettes de chargement du tableau de bord comprimés (QA)
      await page.getByRole('heading', { name: 'Pilotage des ventes' }).or(page.getByText('Pilotage des ventes', { exact: true })).first().waitFor();
      await page.getByText('Objectif 400').first().waitFor({ timeout: 20000 });
      await page.getByText('Ventes par catégorie').first().waitFor({ timeout: 20000 });
      await sleep(800); await peint(); M.recaler(91.4); anchor(91.4); await shot('tdb');
      // « Sur le tableau de bord, les quatre cartes, l'essentiel d'un coup d'œil. » : le curseur longe la ligne des cartes
      // (sous les nombres : pas d'infobulle de jauge ni de barre)
      await hoverAt(93.0, null, { xy: { x: 330, y: 300 }, dur: 1.0 });
      await hoverAt(95.8, null, { xy: { x: 1180, y: 300 }, dur: 2.5 });
      // « Dessous, un tableau coloré selon ses valeurs. »
      await hoverAt(98.0, page.getByText('Somme de Total', { exact: true }).last(), { dur: 1.2 });
      await hoverAt(99.6, null, { xy: { x: 640, y: 720 }, dur: 1.2 });
      // « À suivre, notre vidéo Créer un tableau de bord. »
      await at(104.9); anchor(104.9);
    },
  };
};
