/**
 * Scénario de « New in Metabase 59: Boxplot charts » (052), rejoué dans Metabase 0.65 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4-20 i/s).
 * Départ : question ad hoc « Somme de Price par Category et Price » (Products) en boîte à moustaches (config.json > start),
 * panneau de réglages ouvert sur « Données », comme l'original.
 * Démonstration : survol de la boîte Gizmo (infobulle) → « Éditeur » (métrique + 2 dimensions, Price sans regroupement)
 * → « Visualiser » → « Visualisation » (vignette « Boîte à moustaches » déjà choisie) → roue de la vignette → onglet
 * « Affichage » → « Afficher les valeurs sur les points de données ». 70,35 s : carte de fin (carte_fin.py).
 * La barre de navigation de Metabase (absente de la fenêtre de l'original, recadrée) est masquée.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  /** masque la barre de navigation du haut (l'original ne la montre pas) ; CSSOM permis par la CSP (PIÈGES v17) */
  async function masquer() {
    await P().evaluate(() => {
      const f = () => {
        const b = document.querySelector('[data-testid="app-bar"]'); if (b && b.style.display !== 'none') b.style.display = 'none';
        // invite de l'IA de la 0.65 (absente de l'original)
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
      };
      f(); if (!window.__masque) { window.__masque = new MutationObserver(f); window.__masque.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  /** point d'une boîte : x = libellé de catégorie, y = graduation donnée de l'axe */
  async function pointBoite(cat, graduation) {
    return P().evaluate(({ cat, graduation }) => {
      const txt = [...document.querySelectorAll('svg text')];
      const c = txt.find(t => t.textContent.trim() === cat), g = txt.find(t => t.textContent.trim() === graduation);
      const rc = c.getBoundingClientRect(), rg = g.getBoundingClientRect();
      return { x: rc.left + rc.width / 2, y: rg.top + rg.height / 2 };
    }, { cat, graduation });
  }
  const tip = () => P().getByText(/^Médiane$/).filter({ visible: true }).first();

  return {
    async boxplot() {
      const page = P();
      await masquer();
      await page.getByText('Gizmo', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 30000 });
      // panneau de réglages ouvert sur « Données » (état de départ de l'original)
      await page.getByRole('button', { name: 'gear icon' }).last().click();
      await page.getByRole('tab', { name: 'Données' }).waitFor();
      await sleep(600);
      // curseur hors champ, au-dessus de la fenêtre (l'original le laisse sur le fond bleu, au-dessus)
      await moveTo(876, -40, 0.05);
      await sleep(800);
      M.recaler(0); anchor(0); await shot('depart');

      // 16,4 → 17,6 : le curseur descend tout près de la boîte Gizmo ; infobulle de l'original à 18,55.
      // La 0.65 affiche l'infobulle dès que le curseur touche la boîte ou sa moustache (QA : 1,25 s trop tôt) :
      // approche à gauche de la boîte, hors de la moustache, puis entrée à 18,45.
      const g = await pointBoite('Gizmo', '$60.00');
      await hoverAt(17.6, null, { xy: { x: g.x - 62, y: g.y - 55 }, dur: 1.2 });
      await hoverAt(17.95, null, { xy: { x: g.x - 52, y: g.y - 30 }, dur: 0.35 });
      await hoverAt(18.45, null, { xy: { x: g.x, y: g.y - 20 }, dur: 0.3 });
      await page.mouse.move(g.x + 2, g.y - 19, { steps: 2 });
      await tip().waitFor({ timeout: 5000 }).catch(() => log('infobulle absente'));
      anchor(18.55); await shot('infobulle');

      // 25,6 → 25,75 : le curseur sort de la boîte par la gauche (l'infobulle s'éteint à 25,7 comme l'original),
      // puis file vers « Éditeur » (26,15), clic 26,55
      await hoverAt(25.75, null, { xy: { x: g.x - 48, y: g.y - 40 }, dur: 0.15 });
      const editeur = page.getByRole('button', { name: /Éditeur$/ });
      await hoverAt(26.15, editeur, { dur: 0.4 });
      await clickAt(26.55, editeur, { dur: 0.1 });
      const plus = page.getByRole('button', { name: 'Somme de Price close icon' }).locator('xpath=following::*[@aria-label="add icon"][1]');
      await page.getByRole('button', { name: 'Visualiser' }).waitFor({ timeout: 15000 });
      anchor(26.65); await shot('editeur');
      // 26,8 → 27,5 : sur le « + » à droite de « Somme de Price », immobile jusqu'à 34,0
      await hoverAt(27.5, plus, { dur: 0.6 });
      // 34,0 → 35,3 : vers la pastille « Price » du regroupement, clic 35,6
      const price = page.getByRole('button', { name: 'Price close icon', exact: true });
      await hoverAt(35.3, price, { dur: 1.2, ox: 0.35 });
      await clickAt(35.6, price, { dur: 0.1, ox: 0.35 });
      const dlg = page.getByRole('dialog').filter({ visible: true }).last();
      const ligne = dlg.getByText('Price', { exact: true }).last();
      await ligne.waitFor({ timeout: 8000 }); anchor(35.7); await shot('colonnes');
      // 36,25 → 36,5 : survol de la ligne « Price » (le regroupement « sans regroupement » apparaît à droite)
      await hoverAt(36.5, ligne, { dur: 0.35 });
      await sleep(250); await shot('price_ligne');
      // 37,1 → 37,45 : clic hors du sélecteur (zone vide sous les boutons), qui se ferme
      const vis = page.getByRole('button', { name: 'Visualiser' });
      const bv = await box(vis);
      await clickAt(37.45, null, { xy: { x: bv.x + 90, y: bv.y + 110 }, dur: 0.35 });
      await ligne.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => page.keyboard.press('Escape'));
      anchor(37.55);
      // 37,8 : sur « Visualiser », clic 38,5
      await hoverAt(37.8, vis, { dur: 0.3 });
      await clickAt(38.5, vis, { dur: 0.1 });
      await page.getByText('Gizmo', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 20000 });
      await masquer();
      anchor(38.7); await shot('graphique');
      // 38,7 → 39,4 : le curseur traverse le graphique vers le bas à gauche ; « Visualisation » 39,5, clic 39,72
      const bVis = page.getByRole('button', { name: 'Visualisation', exact: true });
      await hoverAt(39.5, bVis, { dur: 0.8 });
      await clickAt(39.72, bVis, { dur: 0.1 });
      const vignette = page.getByRole('option', { name: /Boîte à moustaches/ });
      await vignette.waitFor({ timeout: 8000 }); anchor(39.8); await shot('choix');
      // 40,3 → 50,7 : sur la vignette « Boîte à moustaches » (déjà choisie)
      await hoverAt(40.3, vignette.getByRole('button', { name: 'boxplot icon' }), { dur: 0.5 });
      // 51,0 : roue de la vignette, clic 51,3
      const roue = vignette.getByRole('button', { name: 'gear icon' });
      await hoverAt(51.0, roue, { dur: 0.3 });
      await clickAt(51.3, roue, { dur: 0.1 });
      const ongletAff = page.getByRole('tab', { name: 'Affichage' });
      await ongletAff.waitFor(); anchor(51.4); await shot('options');
      // 52,1 : sur l'onglet « Affichage », clic 53,6
      await hoverAt(52.1, ongletAff, { dur: 0.6 });
      await clickAt(53.6, ongletAff, { dur: 0.1 });
      const valeurs = page.getByRole('switch', { name: 'Afficher les valeurs sur les points de données' });
      await valeurs.waitFor(); anchor(53.7); await shot('affichage');
      // 58,8 → 60,25 : le curseur descend sur les réglages (moustaches, points) sans rien changer
      await hoverAt(59.1, page.getByText('Les moustaches s’étendent jusqu’à'), { dur: 0.3, ox: 0.3 });
      await hoverAt(59.35, page.getByText('Afficher les points', { exact: true }), { dur: 0.25, ox: 0.4 });
      await hoverAt(59.8, page.getByText('Valeurs aberrantes uniquement', { exact: true }), { dur: 0.4, ox: 0.3 });
      await hoverAt(60.25, page.getByText('Tous les points', { exact: true }), { dur: 0.4, ox: 0.4 });
      // 60,85 : interrupteur « Afficher les valeurs sur les points de données », clic 61,35
      const piste = valeurs.locator('xpath=..');
      await hoverAt(60.85, piste, { dur: 0.6 });
      await clickAt(61.35, piste, { dur: 0.1 });
      await page.getByText('Médiane uniquement', { exact: true }).waitFor();
      await page.getByText('$60.27', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 8000 }).catch(() => log('étiquette absente'));
      anchor(61.45); await shot('valeurs');
      // 61,4 → 70,3 : image fixe, curseur sur l'interrupteur
      await at(70.3); anchor(70.3);
      await sleep(M.DEBUG ? 0 : 1200);
      anchor(71.5);
    },
  };
};
