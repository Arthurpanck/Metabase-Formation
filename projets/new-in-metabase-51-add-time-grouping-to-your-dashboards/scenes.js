/**
 * « New in Metabase 51: Add time grouping to your dashboards » (034) rejoué dans Metabase 0.65.6.1 en français.
 * Deux parties, comme l'original (coupe à 22,9 s) :
 *   A  tableau de bord « Aperçu e-commerce » (ids.dash_a) avec le filtre « Intervalle de temps » (Mois) : Trimestre, Année, Semaine ;
 *   B  le même tableau de bord sans filtre (ids.dash_b) : Modifier → filtre « Regroupement temporel » → Created At →
 *      Connexion automatique → Sauvegarder → Trimestre, Année.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevé à 4 images/s).
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { at, anchor, clickAt, hoverAt, moveTo, sleep, shot, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const base = M.cfg.base || 'http://localhost:3000';
  // px de l'original (fenêtre x 209, y 118, largeur 1502) -> px CSS du viewport (1600)
  const K = 1600 / 1502, css = (x, y) => ({ x: (x - 209) * K, y: (y - 118) * K });

  async function cartesPretes() {
    const p = P();
    await p.locator('[data-testid="dashcard"]').first().waitFor({ timeout: 30000 });
    await p.waitForFunction(() => {
      const c = [...document.querySelectorAll('[data-testid="dashcard"]')];
      return c.length >= 8 && !document.querySelector('[data-testid="loading-indicator"]');
    }, null, { timeout: 30000 }).catch(() => log('attente cartes : délai'));
    await sleep(300);
  }
  /** masque la ligne « Modifié il y a … par … » (absente de l'original) : CSSOM dans un MutationObserver (CSP, PIÈGES v17) */
  async function masquerRevision() {
    await P().evaluate(() => {
      const f = () => document.querySelectorAll('div,span,button').forEach(e => {
        if (e.children.length === 0 && /^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  /** ligne « Modifié il y a … par … » sous le titre : affichée quelques secondes au chargement, puis opacité 0 (PIÈGES v15) */
  async function attendreRevision() {
    await P().waitForFunction(() => {
      const el = [...document.querySelectorAll('div,span')].find(e => /^Modifié il y a/.test(e.textContent || '') && e.children.length === 0);
      if (!el) return true;
      let o = 1; for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
      return o < 0.05 || !el.offsetParent;
    }, null, { timeout: 9000, polling: 100 }).catch(() => log('ligne de révision encore visible'));
  }
  /** défilement animé du tableau de bord (molette, comme l'original) */
  async function defiler(t, dy, dur) {
    await at(t); anchor(t);
    const n = Math.max(4, Math.round(dur * 20));
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); await sleep(M.DEBUG ? 5 : dur * 1000 / n); }
    anchor(t + dur);
  }
  const puce = (nom) => P().getByRole('button', { name: new RegExp(nom) }).first();
  const option = (nom) => P().getByRole('option', { name: nom, exact: true }).or(P().getByRole('menuitem', { name: nom, exact: true })).or(P().getByText(nom, { exact: true })).first();

  return {
    async a_debut() {
      await masquerRevision(); await cartesPretes();
      await P().mouse.move(css(1690, 250).x, css(1690, 250).y);
      await shot('depart');
      M.recaler(0); anchor(0);
    },
    async a_defilement() {
      await hoverAt(4.7, null, { xy: css(1580, 390), dur: 0.5 });   // l'original descend le curseur pendant le défilement
      await defiler(4.75, 600, 0.65);
      await shot('bas');
      await defiler(6.3, -600, 0.6);
    },
    async a_trimestre() {
      await hoverAt(9.25, puce('Intervalle de temps'), { dur: 1.0 });
      await clickAt(11.6, puce('Intervalle de temps'), { dur: 0.2 });
      await shot('menu');
      await hoverAt(16.0, option('Trimestre'), { dur: 0.6 });
      await clickAt(16.4, option('Trimestre'), { dur: 0.15 });
      await cartesPretes(); anchor(17.0); await shot('trimestre');
    },
    async a_annee_semaine() {
      await clickAt(17.6, puce('Intervalle de temps'), { dur: 0.5 });
      await clickAt(18.2, option('Année'), { dur: 0.5 });
      await cartesPretes(); anchor(18.7); await shot('annee');
      await clickAt(19.3, puce('Intervalle de temps'), { dur: 0.5 });
      await clickAt(19.7, option('Semaine'), { dur: 0.35 });
      await cartesPretes(); anchor(20.4); await shot('semaine');
    },
    async a_defilement2() {
      await defiler(20.9, 520, 0.8);
      await hoverAt(21.9, P().getByText('Commandes selon la source', { exact: true }), { dur: 0.6, ox: 1, dx: 40 });
      await shot('bas2');
      await defiler(22.0, -520, 0.6);
    },
    async b_coupe() {
      await at(22.86); anchor(22.86);
      await P().goto(base + '/dashboard/' + ids.dash_b);
      await masquerRevision();
      await cartesPretes();
      anchor(22.9);
      await shot('coupe');
    },
    async b_edition() {
      const crayon = P().getByLabel('Modifier le tableau de bord');
      await hoverAt(23.0, crayon, { dur: 0.1 });
      await clickAt(23.6, crayon, { dur: 0.1 });
      await moveTo(M.cur?.x ?? 1150, 135, M.DEBUG ? 0.05 : 0.25);   // hors du bouton « T » apparu sous le curseur
      await shot('edition');
    },
    async b_filtre() {
      const entonnoir = P().getByLabel('Ajouter un filtre ou un paramètre');
      await hoverAt(24.25, entonnoir, { dur: 0.5 });
      await clickAt(24.9, entonnoir, { dur: 0.1 });
      await shot('menu_filtre');
      const rt = P().getByText('Regroupement temporel', { exact: true }).last();
      await hoverAt(25.5, rt, { dur: 0.4 });
      await clickAt(26.0, rt, { dur: 0.2 });
      await shot('reglages');
    },
    async b_connexion() {
      const sel = P().getByText(/^Sélectionner(…|\.\.\.)$/).first();
      await hoverAt(26.75, sel, { dur: 0.5 });
      await clickAt(27.0, sel, { dur: 0.1 });
      await shot('colonnes'); await M.dump();
      const ca = P().getByText(/^Created At: Mois$/).last();
      await clickAt(27.6, ca, { dur: 0.4 });
      await shot('toast'); await M.dump();
      const auto = P().getByRole('button', { name: /Connexion automatique/ }).or(P().getByText('Connexion automatique', { exact: true })).first();
      await hoverAt(28.5, auto, { dur: 0.6 });
      await clickAt(28.7, auto, { dur: 0.1 });
      // la connexion arrive ≈ 0,6 s après le clic en prise (QA) : recalage sur le message de confirmation
      await P().getByText(/a été connecté automatiquement/).waitFor({ timeout: 10000 }).catch(() => log('confirmation absente'));
      anchor(28.77);
      await shot('connecte');
    },
    async b_sauvegarde() {
      const sv = P().getByRole('button', { name: 'Sauvegarder', exact: true });
      await hoverAt(30.5, sv, { dur: 0.9 });
      await clickAt(30.8, sv, { dur: 0.1 });
      await moveTo(1380, 150, M.DEBUG ? 0.05 : 0.35);   // hors du bouton Metabot qui apparaît sous le curseur
      await P().getByText(/éditer ce tableau de bord/).waitFor({ state: 'hidden', timeout: 15000 });
      anchor(30.9);
      await cartesPretes(); anchor(30.96);
      await shot('sauve');
    },
    async b_trimestre_annee() {
      await clickAt(32.3, puce('Regroupement temporel'), { dur: 0.9 });
      await clickAt(33.35, option('Trimestre'), { dur: 0.6 });
      await cartesPretes(); anchor(34.2); await shot('trimestre');
      await clickAt(35.2, puce('Regroupement temporel'), { dur: 0.7 });
      await clickAt(36.3, option('Année'), { dur: 0.7 });
      await cartesPretes(); anchor(37.0); await shot('annee');
      await moveTo(255, 430, M.DEBUG ? 0.05 : 0.35);   // repos hors des cartes : flèche, comme l'original
      await at(37.55); anchor(37.55);
    },
  };
};
