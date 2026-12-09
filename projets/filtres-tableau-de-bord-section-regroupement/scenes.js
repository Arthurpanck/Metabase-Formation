/**
 * Section « Types de filtres et regroupement temporel », insérée dans la vidéo Débutant 15 (Filtres de tableau de bord)
 * après la partie « filtre de date » ; elle remplace l'ancienne vidéo 16 (Regroupement temporel). Metabase 0.65.9.1 FR.
 * Création (pas d'original anglais) : la démonstration de la vidéo 16 (projet new-in-metabase-51-add-time-grouping-…),
 * précédée d'un tour des types de filtres dans le menu « Ajouter un filtre ou un paramètre ».
 *   1. tableau de bord « Ventes au fil du temps » (sans filtre) : survol d'une barre, l'infobulle montre un mois ;
 *   2. crayon, entonnoir : survol des 7 types de filtres, au rythme de la voix ;
 *   3. « Regroupement temporel » → « Sélectionner… » → « Created At: Mois » → « Connexion automatique » → « Sauvegarder » ;
 *   4. menu des regroupements, Trimestre, Année, défilement jusqu'au tableau croisé.
 * Instants = vidéo de la section (secondes), dans T, recalés sur la voix (timing.json, écrit par caler_T.py, s'il existe).
 * Gestes lisibles (règle 7 de maj_debutant) : trajets ≥ 0,6 s, pause de 0,4 s sur la cible avant chaque clic.
 */
const fs = require('fs'), path = require('path');
const T = {
  survol_barre: 3.5,
  crayon: 14.0, entonnoir: 16.5,
  t_date: 18.3, t_rt: 20.5, t_empl: 24.6, t_texte: 27.0, t_nombre: 31.1, t_bool: 32.8, t_id: 35.0,
  rt: 38.5, selectionner: 40.8, created: 42.0, auto: 44.5, sauvegarder: 46.3,
  puce1: 48.3, jour: 50.0, semaine: 51.0, mois: 52.0, trimestre_vu: 53.0, annee_vue: 54.0,
  trimestre: 55.6, puce2: 58.3, annee: 59.3, defil: 61.0, defil_retour: 63.0, fin: 68.5,
};
const fT = path.join(__dirname, 'timing.json');
if (fs.existsSync(fT)) Object.assign(T, JSON.parse(fs.readFileSync(fT)));

module.exports = (M) => {
  const { at, anchor, clickAt: clickAt0, hoverAt, moveTo, sleep, shot, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const base = M.cfg.base || 'http://localhost:3000';
  const clickAt = (t, loc, o = {}) => clickAt0(t, loc, { pause: 400, ...o, dur: Math.max(0.6, o.dur ?? 0.8) });

  async function cartesPretes(n = 8) {
    const p = P();
    await p.locator('[data-testid="dashcard"]').first().waitFor({ timeout: 30000 });
    await p.waitForFunction((n) => {
      const c = [...document.querySelectorAll('[data-testid="dashcard"]')];
      return c.length >= n && !document.querySelector('[data-testid="loading-indicator"]');
    }, n, { timeout: 30000 }).catch(() => log('attente cartes : délai'));
    // rendu complet (QA) : plus de squelette gris, chaque carte a son contenu (axes, valeur ou cellules)
    await p.waitForFunction(() => !document.querySelector('[class*="Skeleton"]') &&
      [...document.querySelectorAll('[data-testid="dashcard"]')].every(c => c.querySelector('svg text, table, [role="grid"], [data-testid*="scalar"], h1, h2')),
      null, { timeout: 20000 }).catch(() => log('rendu complet : délai'));
    await sleep(300);
  }
  /** clic qui recharge les cartes : la pause avant le clic est gardée, le chargement est comprimé entre deux ancres
   *  (QA : une ancre posée après l'attente comprimait pause + clic + chargement dans 0,5 s) */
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
  async function defiler(t, dy, dur) {
    await at(t); anchor(t);
    const n = Math.max(4, Math.round(dur * 20));
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); await sleep(M.DEBUG ? 5 : dur * 1000 / n); }
    anchor(t + dur);
  }
  // menu « Ajouter un filtre ou un paramètre » : chaque type est une ligne (libellé + exemples)
  const menu = () => P().locator('[role="dialog"], [role="menu"], [data-position]').filter({ hasText: 'Ajouter un filtre ou un paramètre' }).last();
  const type = (nom) => menu().getByText(nom, { exact: true }).first();
  const puce = () => P().getByRole('button', { name: /Regroupement temporel/ }).first();
  const option = (nom) => P().getByRole('option', { name: nom, exact: true }).or(P().getByRole('menuitem', { name: nom, exact: true })).or(P().getByText(nom, { exact: true })).first();

  return {
    async debut() {
      if (!P().url().includes('/dashboard/' + ids.dash_b)) await P().goto(base + '/dashboard/' + ids.dash_b);
      await masquerRevision(); await cartesPretes();
      await moveTo(1400, 420, 0.05);
      await shot('depart');
      M.recaler(0); anchor(0);
    },
    async par_mois() {
      // une barre du premier graphique : l'infobulle montre un mois
      await hoverAt(T.survol_barre, P().locator('[data-testid="dashcard"]').first(), { dur: 1.0, ox: 0.82, oy: 0.62 });
      await shot('infobulle_mois');
      await at(T.quitter_barre); anchor(T.quitter_barre);   // infobulle visible jusqu'à la fin de « …par mois »
      await moveTo(1400, 300, M.DEBUG ? 0.05 : 0.9);
    },
    async types() {
      await clickAt(T.crayon, P().getByLabel('Modifier le tableau de bord'), { dur: 1.1 });
      await moveTo(M.cur?.x ?? 1000, 135, M.DEBUG ? 0.05 : 0.3);   // hors du bouton « T » apparu sous le curseur
      await shot('edition');
      await clickAt(T.entonnoir, P().getByLabel('Ajouter un filtre ou un paramètre'), { dur: 0.8 });
      await shot('menu_types');
      for (const [k, nom] of [['t_date', 'Sélecteur de date'], ['t_rt', 'Regroupement temporel'], ['t_empl', 'Emplacement'],
                              ['t_texte', 'Texte ou catégorie'], ['t_nombre', 'Nombre'], ['t_bool', 'Booléen'], ['t_id', 'ID']]) {
        await hoverAt(T[k], type(nom), { dur: k === 't_date' ? 0.9 : 0.6, ox: 0.3 });
        await shot('type_' + k);
      }
    },
    async ajout() {
      await clickAt(T.rt, type('Regroupement temporel'), { dur: 0.8, ox: 0.3 });
      await shot('reglages');
      await clickAt(T.selectionner, P().getByText(/^Sélectionner(…|\.\.\.)$/).first(), { dur: 0.9 });
      await shot('colonnes');
      await clickAt(T.created, P().getByText(/^Created At: Mois$/).last(), { dur: 0.6 });
      await shot('toast');
      const auto = P().getByRole('button', { name: /Connexion automatique/ }).or(P().getByText('Connexion automatique', { exact: true })).first();
      await clickAt(T.auto, auto, { dur: 0.9 });
      await P().getByText(/a été connecté automatiquement/).waitFor({ timeout: 10000 }).catch(() => log('confirmation absente'));
      anchor(T.auto + 0.5);
      await shot('connecte');
      const sv = P().getByRole('button', { name: 'Sauvegarder', exact: true });
      await clickAt(T.sauvegarder, sv, { dur: 1.4 });
      anchor(T.sauvegarder + 0.47);
      await P().getByText(/éditer ce tableau de bord/).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => log('bandeau édition encore là'));
      await cartesPretes(); anchor(T.sauvegarder + 0.54);
      await moveTo(1150, 160, M.DEBUG ? 0.05 : 0.6);   // hors du bouton Metabot qui apparaît sous le curseur, sans saut
      anchor(T.sauvegarder + 1.14);
      await shot('sauve');
    },
    async essai() {
      await clickAt(T.puce1, puce(), { dur: 1.2 });
      await shot('menu_unites');
      for (const [k, nom] of [['jour', 'Jour'], ['semaine', 'Semaine'], ['mois', 'Mois'], ['trimestre_vu', 'Trimestre'], ['annee_vue', 'Année']])
        await hoverAt(T[k], option(nom), { dur: 0.6 });
      await clicCharge(T.trimestre, option('Trimestre'), { dur: 0.8 }); await shot('trimestre');
      await clickAt(T.puce2, puce(), { dur: 0.7 });
      await clicCharge(T.annee, option('Année'), { dur: 0.9 }); await shot('annee');
      // repos dans la marge droite, hors des cartes (pas d'infobulle traversée), puis vers le bas
      await moveTo(1400, 140, M.DEBUG ? 0.05 : 0.5);
      await moveTo(1400, 520, M.DEBUG ? 0.05 : 0.7);
      await defiler(T.defil, 560, 0.9);
      await shot('bas');
      await defiler(T.defil_retour, -560, 0.8);
      await moveTo(1400, 430, M.DEBUG ? 0.05 : 0.6);
      await at(T.fin); anchor(T.fin);
      await shot('fin');
    },
  };
};
module.exports.T = T;
