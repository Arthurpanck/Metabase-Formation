/**
 * Scénario de « Les cartes d'indicateurs : nombre, tendance, jauge et progression » (création originale,
 * Metabase 0.65.6.3 en français, édition libre). Pas de vidéo d'origine : chaque temps = instant cible du storyboard
 * (projets/kpi-cards/storyboard.json), recalé ensuite sur les mots de la voix.
 *
 * 0-11,6   cartes (titre, schéma « une carte par chiffre ») posées par le montage : Metabase attend sur la question 1.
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
  const barreReglages = () => P().locator('aside, [data-testid="sidebar-left"]').first();

  /** saisie lettre par lettre dans le champ qui a le focus (remplace son contenu) */
  async function saisir(t, texte, msParCar = 70) {
    await at(t); anchor(t);
    await P().keyboard.press('Control+a');
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(msParCar); }
    anchor(t + texte.length * msParCar / 1000);
  }
  /** clic dans un champ, saisie, validation par Tab (le réglage s'applique à la perte du focus) */
  async function champ(t, loc, texte, o = {}) {
    await clickAt(t, loc, { dur: o.dur ?? 0.5 });
    await saisir(t + 0.25, texte, o.ms ?? 70);
    await P().keyboard.press('Tab');
    await peint(); anchor(t + 0.3 + texte.length * (o.ms ?? 70) / 1000);
  }
  /** Sauvegarder → fenêtre « Enregistrer la question » (« Enregistrer les modifications » déjà coché) → Sauvegarder */
  async function sauver(t, t2, repos = { x: 1180, y: 640 }) {
    const page = P();
    await clickAt(t, page.getByRole('button', { name: 'Sauvegarder' }).first(), { dur: 0.6 });
    const dlg = page.getByRole('dialog').filter({ hasText: 'Enregistrer la question' });
    await dlg.getByRole('button', { name: 'Sauvegarder' }).waitFor();
    await peint(); anchor(t + 0.2);
    await clickAt(t2, dlg.getByRole('button', { name: 'Sauvegarder' }), { dur: 0.45 });
    await dlg.waitFor({ state: 'hidden' });
    // le curseur quitte la fenêtre fermée vers une zone vide : sinon il reste sur le nombre (lien d'exploration bleu)
    await moveTo(repos.x, repos.y, M.DEBUG ? 0.05 : 0.3);
    await page.getByText('Modifié il y a').first().waitFor({ timeout: 15000 }).catch(() => {});
    await peint(); anchor(t2 + 0.3);
  }
  /** coupe : ouvre une question (hors tempo), attend son rendu, puis ancre l'instant de la coupe */
  async function ouvrir(t, id, attendu) {
    const page = P();
    await at(t - 0.1);
    anchor(t - 0.02);      // la page précédente reste à l'image jusqu'ici : le chargement (page blanche) est comprimé à 0,02 s
    await page.goto(M.cfg.base + '/question/' + id);
    await nettoyer();
    await attendu().waitFor({ timeout: 30000 });
    await sleep(400); await peint(); anchor(t);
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
      // R3 : « Nombre » = un seul résultat, en grand (survol du nombre)
      // sous le nombre, pas dessus : survolé, il devient un lien d'exploration bleu
      await hoverAt(13.3, page.getByText('1 510 621,68').first(), { dur: 1.0, dy: 70 });
      // R4 : roue → décimales 0 → suffixe « € » → sauvegarder
      await clickAt(15.5, gear(), { dur: 0.9 });
      await page.getByRole('textbox', { name: 'Nombre de décimales' }).waitFor();
      await peint(); anchor(15.8); await shot('reglages_nombre');
      await champ(17.1, page.getByRole('textbox', { name: 'Nombre de décimales' }), '0');
      await champ(19.1, page.getByRole('textbox', { name: 'Ajouter un suffixe' }), ' €', { ms: 110 });
      await page.getByText('1 510 622 €').first().waitFor();
      await shot('suffixe');
      await sauver(21.1, 21.7);
      await shot('nombre_sauve');
    },

    async tendance() {
      const page = P();
      // coupe vers la question par mois (courbe)
      await ouvrir(22.3, ids.tendance, () => page.locator('main svg').getByText(/novembre 2025/).first());
      await shot('courbe');
      await clickAt(24.5, viz(), { dur: 0.8 });
      await page.getByTestId('Tendance-button').waitFor();
      await peint(); anchor(24.75);
      await clickAt(25.45, page.getByTestId('Tendance-button'), { dur: 0.55 });
      await page.getByRole('heading', { name: '20 555,39' }).waitFor();
      await peint(); anchor(25.75); await shot('tendance');
      // R7 : dernier mois et variation (survol de la ligne « +7.4% MdM »)
      await hoverAt(28.4, page.locator('main').getByText(/MdM/).first(), { dur: 0.9 });
      // R8 : comparaison à un objectif
      await clickAt(30.0, gear(), { dur: 0.9 });
      await page.getByText('Ajouter une comparaison', { exact: true }).waitFor();
      await peint(); anchor(30.25);
      await clickAt(31.1, page.getByText('Ajouter une comparaison', { exact: true }), { dur: 0.6 });
      await page.getByText('Valeur personnalisée…', { exact: true }).waitFor();
      await peint(); anchor(31.3);
      await clickAt(32.45, page.getByText('Valeur personnalisée…', { exact: true }), { dur: 0.55 });
      const val = page.getByRole('textbox', { name: 'Valeur', exact: true });
      await val.waitFor(); await peint(); anchor(32.65); await shot('valeur_perso');
      await clickAt(33.0, val, { dur: 0.4 });
      await saisir(33.2, '25000', 75);
      await clickAt(34.0, page.getByRole('textbox', { name: 'Libellé', exact: true }), { dur: 0.4 });
      await saisir(34.2, 'Objectif', 60);
      await clickAt(35.1, page.getByRole('button', { name: 'Terminé' }).last(), { dur: 0.4 });
      await page.locator('main').getByText('vs. Objectif').waitFor();
      await peint(); anchor(35.3); await shot('objectif');
      // R9 : onglet « Affichage » → « Nombre compact »
      await clickAt(36.95, page.getByRole('tab', { name: 'Affichage' }), { dur: 0.7 });
      await page.getByRole('switch', { name: 'Nombre compact' }).waitFor();
      await peint(); anchor(37.15);
      await clickAt(38.0, page.getByText('Nombre compact', { exact: true }), { dur: 0.6 });
      await page.getByRole('heading', { name: /20,6/ }).waitFor();
      await peint(); anchor(38.2); await shot('compact');
      await sauver(40.6, 41.1);
    },

    async jauge() {
      const page = P();
      await ouvrir(41.6, ids.jauge, () => page.getByText('3,47').first());
      await shot('note');
      await clickAt(42.45, viz(), { dur: 0.7 });
      await page.getByTestId('Jauge-button').waitFor();
      await peint(); anchor(42.65);
      await clickAt(43.1, page.getByTestId('Jauge-button'), { dur: 0.6 });
      await page.locator('main svg').first().waitFor();
      await peint(); anchor(43.4); await shot('jauge');
      // l'aiguille monte de 0 à 3,47 en ≈ 1,4 s : animation laissée en temps réel (sinon figée par le recalage, QA)
      await sleep(M.DEBUG ? 0 : 1400); anchor(44.85);
      await clickAt(45.7, gear(), { dur: 0.8 });
      const lignes = page.getByRole('row').filter({ has: page.getByRole('textbox', { name: 'Max' }) });
      await lignes.nth(2).waitFor();
      await peint(); anchor(45.95); await shot('plages');
      const mn = i => lignes.nth(i).getByRole('textbox', { name: 'Min' });
      const mx = i => lignes.nth(i).getByRole('textbox', { name: 'Max' });
      // R11 : rouge sous 2,5 ; orange jusqu'à 4 ; vert jusqu'à 5
      await champ(47.3, mx(0), '2.5', { dur: 0.5 });
      await champ(48.2, mn(1), '2.5', { dur: 0.35 });
      await champ(49.3, mx(1), '4', { dur: 0.35 });
      await champ(49.95, mn(2), '4', { dur: 0.35 });
      await champ(51.2, mx(2), '5', { dur: 0.35 });
      await page.locator('main').getByText(/^5$/).first().waitFor({ timeout: 10000 }).catch(() => {});
      await peint(); anchor(51.65); await shot('plages_ok');
      await sauver(52.3, 52.6);
    },

    async progression() {
      const page = P();
      await ouvrir(53.0, ids.progression, () => page.getByText('354').first());
      await shot('commandes');
      await clickAt(54.2, viz(), { dur: 0.8 });
      await page.getByTestId('Progression-button').waitFor();
      await peint(); anchor(54.45);
      await clickAt(54.95, page.getByTestId('Progression-button'), { dur: 0.6 });
      await page.getByText('Objectif dépassé').first().waitFor();
      await peint(); anchor(55.2);
      await clickAt(55.9, gear(), { dur: 0.6 });
      const obj = page.getByRole('textbox', { name: 'Objectif' }).or(page.getByLabel('Objectif')).first();
      await obj.waitFor(); await peint(); anchor(56.1);
      await champ(57.4, obj, '400', { dur: 0.5 });
      await page.getByText('Objectif 400').first().waitFor();
      await peint(); anchor(58.2); await shot('progression');
      await sauver(58.7, 59.2);
    },

    async tdb() {
      const page = P();
      // fil d'Ariane → tableau de bord
      await clickAt(60.1, page.getByRole('link', { name: 'Pilotage des ventes' }).or(page.getByText('Pilotage des ventes', { exact: true })).first(), { dur: 0.8 });
      anchor(60.38);          // squelettes de chargement du tableau de bord comprimés (QA)
      await page.getByRole('heading', { name: 'Pilotage des ventes' }).or(page.getByText('Pilotage des ventes', { exact: true })).first().waitFor();
      await page.getByText('Objectif 400').first().waitFor({ timeout: 20000 });
      await page.getByText('Ventes par catégorie').first().waitFor({ timeout: 20000 });
      await sleep(800); await peint(); anchor(60.4); await shot('tdb');
      // le curseur longe la ligne des quatre cartes (sous les nombres : pas d'infobulle de jauge ni de barre)
      await hoverAt(61.5, null, { xy: { x: 330, y: 300 }, dur: 0.9 });
      await hoverAt(63.8, null, { xy: { x: 1180, y: 300 }, dur: 2.0 });
      // R14 : la mise en forme conditionnelle du tableau
      await hoverAt(66.5, page.getByText('Somme de Total', { exact: true }).last(), { dur: 1.0 });
      await hoverAt(68.0, null, { xy: { x: 640, y: 720 }, dur: 1.0 });
      await at(69.0); anchor(69.0);
    },
  };
};
