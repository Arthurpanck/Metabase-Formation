/**
 * Section « Regroupement temporel » ajoutée à « Relier un filtre de tableau de bord à une question SQL » (Avancé 07).
 * Metabase actuel (0.65.9.x) en français, création sans original : la voix fait le tempo (timing.json, écrit par caler_T.py).
 *   1. tableau de bord « Suivi des commandes » : la question SQL « Commandes par période » est regroupée par mois
 *      (variable {{periode}} de type « Regroupement temporel », syntaxe vue dans la vidéo des filtres de champ) ;
 *   2. crayon, entonnoir, « Regroupement temporel » ;
 *   3. « Connecter à » → « Sélectionner... » → « Période » ; « Valeur par défaut » → « Mois » (un filtre relié mais vide
 *      envoie une valeur nulle : la variable rend alors la colonne brute, une ligne par commande) ; « Sauvegarder » ;
 *   4. menu du filtre : « Trimestre », puis « Année ».
 * Instants = secondes de la section (T), recalés sur la voix si timing.json existe.
 * Gestes lisibles : trajet ≥ 0,6 s (0,4 + d/1800), pause de 0,4 s sur la cible avant chaque clic (RETEX §89-§90).
 */
const fs = require('fs'), path = require('path');
const T = {
  crayon: 13.0, entonnoir: 15.0, rt: 17.0,
  selectionner: 20.0, periode: 22.0,
  defaut: 25.0, mois: 27.0,
  sauvegarder: 30.0,
  puce1: 32.0, trimestre: 34.0, puce2: 37.0, annee: 39.0, fin: 43.0,
};
const fT = path.join(__dirname, 'timing.json');
if (fs.existsSync(fT)) Object.assign(T, JSON.parse(fs.readFileSync(fT)));

module.exports = (M) => {
  const { at, anchor, clickAt: clickAt0, hoverAt, moveTo, sleep, shot, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const base = M.cfg.base || 'http://localhost:3000';
  /** durée du trajet selon la distance à l'écran (RETEX §89 point 10) */
  const duree = async (loc, o) => {
    const b = await loc.boundingBox().catch(() => null);
    if (!b || !M.cur) return 0.8;
    const d = Math.hypot(b.x + b.width * (o.ox ?? 0.5) - M.cur.x, b.y + b.height * (o.oy ?? 0.5) - M.cur.y);
    return Math.max(0.6, 0.4 + d / 1800);
  };
  const clickAt = async (t, loc, o = {}) => clickAt0(t, loc, { pause: 400, ...o, dur: o.dur ?? await duree(loc, o) });
  const survol = async (t, loc, o = {}) => hoverAt(t, loc, { ...o, dur: o.dur ?? await duree(loc, o) });

  async function cartesPretes() {
    const p = P();
    await p.locator('[data-testid="dashcard"]').first().waitFor({ timeout: 30000 });
    await p.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"]') && !document.querySelector('[class*="Skeleton"]') &&
      [...document.querySelectorAll('[data-testid="dashcard"]')].every(c => c.querySelectorAll('svg path').length > 3),
      null, { timeout: 30000 }).catch(() => log('rendu complet : délai'));
    await sleep(300);
  }
  /** clic qui recharge la carte : pause avant le clic gardée, chargement comprimé entre deux ancres (RETEX §90) */
  async function clicCharge(t, loc, o) {
    await clickAt(t, loc, o);
    anchor(t + 0.47);
    await cartesPretes();
    anchor(t + 0.54);
  }
  /** masque la ligne « Modifié il y a … par … » (CSSOM dans un MutationObserver, PIÈGES v17 / v25) */
  async function masquerRevision() {
    await P().evaluate(() => {
      const f = () => document.querySelectorAll('div,span,button').forEach(e => {
        if (e.children.length === 0 && /^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  const menu = () => P().locator('[role="dialog"], [role="menu"], [data-position]').filter({ hasText: 'Ajouter un filtre ou un paramètre' }).last();
  const puce = () => P().getByRole('button', { name: /Regroupement temporel/ }).first();
  const option = (nom) => P().getByRole('option', { name: nom, exact: true }).or(P().getByRole('menuitem', { name: nom, exact: true })).or(P().getByText(nom, { exact: true })).last();

  return {
    async debut() {
      if (!P().url().includes('/dashboard/' + ids.dash)) await P().goto(base + '/dashboard/' + ids.dash);
      await masquerRevision(); await cartesPretes();
      await moveTo(1560, 900, 0.05);
      await shot('depart');
      M.recaler(0); anchor(0);
    },
    async ajout() {
      await clickAt(T.crayon, P().getByLabel('Modifier le tableau de bord'));
      await moveTo(M.cur?.x ?? 1000, 150, M.DEBUG ? 0.05 : 0.3);   // hors du bouton apparu sous le curseur
      await shot('edition');
      await clickAt(T.entonnoir, P().getByLabel('Ajouter un filtre ou un paramètre'));
      await shot('menu_types');
      await clickAt(T.rt, menu().getByText('Regroupement temporel', { exact: true }).first(), { ox: 0.3 });
      await shot('reglages');
      await clickAt(T.selectionner, P().getByText(/^Sélectionner(…|\.\.\.)$/).first());
      await shot('variables');
      await clickAt(T.periode, P().getByText('Période', { exact: true }).last());
      await shot('connecte');
      // valeur par défaut « Mois » : un filtre relié mais vide envoie une valeur nulle et la carte n'est plus regroupée
      await clickAt(T.defaut, P().getByText('Aucune valeur par défaut', { exact: true }).first());   // .first() : pas l'infobulle du même texte (portail en fin de page)
      await shot('defaut');
      await clickAt(T.mois, option('Mois'));
      await shot('defaut_mois');
      await moveTo(900, 720, M.DEBUG ? 0.05 : 0.8);   // hors de « Déplacer le filtre » (survol bleu sous le curseur)
      const sv = P().getByRole('button', { name: 'Sauvegarder', exact: true });
      await clickAt(T.sauvegarder, sv);
      anchor(T.sauvegarder + 0.47);
      await P().getByText(/éditer ce tableau de bord/).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => log('bandeau édition encore là'));
      await cartesPretes(); anchor(T.sauvegarder + 0.54);
      await moveTo(800, 260, M.DEBUG ? 0.05 : 0.6);   // hors du bouton Metabot qui apparaît sous le curseur
      anchor(T.sauvegarder + 1.14);
      await shot('sauve');
    },
    async essai() {
      await clickAt(T.puce1, puce());
      await shot('menu_unites');
      await clicCharge(T.trimestre, option('Trimestre')); await shot('trimestre');
      await moveTo(M.cur.x + 40, M.cur.y + 260, M.DEBUG ? 0.05 : 0.6);
      await clickAt(T.puce2, puce());
      await clicCharge(T.annee, option('Année')); await shot('annee');
      await moveTo(1560, 900, M.DEBUG ? 0.05 : 0.9);   // repos sous la carte (pas d'infobulle)
      await at(T.fin); anchor(T.fin);
      await shot('fin');
    },
  };
};
module.exports.T = T;
