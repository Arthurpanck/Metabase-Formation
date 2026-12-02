/**
 * « Regroupement temporel » (034), version refaite pour la playlist Débutant (2026-12) : Metabase 0.65.8 en français.
 * La vidéo d'origine commençait sans dire de quoi elle parlait ; le début est donc une CRÉATION calée sur la nouvelle voix
 * (instants = début des mots de script_fr.json), la suite reprend la démonstration de l'original, gestes ralentis
 * (≥ 0,6 s par trajet, pause ≈ 0,4 s avant chaque clic) :
 *   avant   tableau de bord B (« Aperçu e-commerce » sans filtre) : tout est par mois ; collection « Ventes » : la même
 *           question copiée pour chaque période ;
 *   après   tableau de bord A (même tableau de bord avec le filtre « Regroupement temporel ») : menu des regroupements,
 *           Trimestre, Année, Semaine, défilement ;
 *   comment B : crayon → « Ajouter un filtre ou un paramètre » → « Regroupement temporel » → « Sélectionner… » →
 *           « Created At: Mois » → « Connexion automatique » → « Sauvegarder » → Trimestre, Année.
 * Tous les instants sont dans le tableau T (secondes de la vidéo finale).
 */
const fs = require('fs'), path = require('path');
const T = {
  // avant (réplique 1 à 0,1 s, 2 à 6,8 s, 3 à 12,3 s)
  survol_titre: 2.0, survol_barre: 9.6, coupe_ventes: 12.0,
  copie1: 13.9, copie2: 14.9, copie3: 15.8, copie4: 16.7,
  // après (4 à 19,5 s, 5 à 25,6 s : « jour » 27,3, « semaine » 28,1, « mois » 28,9, « trimestre » 29,5, « année » 30,5)
  coupe_a: 19.1, survol_puce: 20.4, clic_puce: 24.9,
  jour: 27.3, semaine: 28.1, mois: 28.9, trimestre_vu: 29.55, annee_vue: 30.45,
  // 6 à 31,3 s (« trimestre » 31,9) ; 7a « Puis Année » 34,9 ; 7b « ou Semaine » 37,4 ; 7c 38,9
  clic_trimestre: 31.9, puce2: 34.4, annee: 35.5, puce3: 36.9, semaine2: 38.0, defil: 39.6, defil_retour: 41.4,
  // comment (8 à 43,3 s : « modifiez » 44,3, « ajoutez » 46,2, « regroupement » 47,4 ; 9a 49,3 ; 9b 51,8 ; 10 à 54,6 ; 11 à 57,0)
  coupe_b: 43.0, crayon: 44.4, entonnoir: 46.3, rt: 47.7,
  selectionner: 49.8, created: 51.0, auto: 52.2,
  sauvegarder: 54.9, puce4: 56.9, trimestre4: 57.9, puce5: 59.1, annee5: 60.1, fin: 61.4,
};
module.exports = (M) => {
  const { at, anchor, clickAt: clickAt0, hoverAt, moveTo, sleep, shot, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const base = M.cfg.base || 'http://localhost:3000';
  // lisibilité : le curseur s'arrête ≈ 0,4 s sur la cible avant de cliquer, trajets d'au moins 0,6 s
  const clickAt = (t, loc, o = {}) => clickAt0(t, loc, { pause: 400, ...o, dur: Math.max(0.6, o.dur ?? 0.8) });

  async function cartesPretes(n = 8) {
    const p = P();
    await p.locator('[data-testid="dashcard"]').first().waitFor({ timeout: 30000 });
    await p.waitForFunction((n) => {
      const c = [...document.querySelectorAll('[data-testid="dashcard"]')];
      return c.length >= n && !document.querySelector('[data-testid="loading-indicator"]');
    }, n, { timeout: 30000 }).catch(() => log('attente cartes : délai'));
    await sleep(300);
  }
  /** masque la ligne « Modifié il y a … par … » : CSSOM dans un MutationObserver (CSP, PIÈGES v17 / v25) */
  async function masquerRevision() {
    await P().evaluate(() => {
      const f = () => document.querySelectorAll('div,span,button').forEach(e => {
        if (e.children.length === 0 && /^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
      f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
  }
  /** coupe franche vers une autre page : chargement comprimé entre deux ancres (PIÈGES v66) */
  async function coupe(t, url, pret) {
    await at(t - 0.052); anchor(t - 0.052);   // écart > 0,05 s : composer.py ignore deux ancres plus proches (ecart_ancres_min)
    await P().goto(base + url);
    await masquerRevision();
    await pret();
    await sleep(600);   // x11grab a ≈ 0,2 s de retard : sans cette pause, la 1re image après la coupe montre encore le chargement
    M.recaler(t); anchor(t);
  }
  async function defiler(t, dy, dur) {
    await at(t); anchor(t);
    const n = Math.max(4, Math.round(dur * 20));
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); await sleep(M.DEBUG ? 5 : dur * 1000 / n); }
    anchor(t + dur);
  }
  const puce = () => P().getByRole('button', { name: /Regroupement temporel/ }).first();
  const option = (nom) => P().getByRole('option', { name: nom, exact: true }).or(P().getByRole('menuitem', { name: nom, exact: true })).or(P().getByText(nom, { exact: true })).first();
  const choisir = async (tp, to, nom) => {
    await clickAt(tp, puce(), { dur: 0.7 });
    await clickAt(to, option(nom), { dur: 0.6 });
    await cartesPretes(); anchor(to + 0.6);
  };

  return {
    // ---------- AVANT : tableau de bord sans filtre ----------
    async avant_debut() {
      if (!P().url().includes('/dashboard/' + ids.dash_b)) await P().goto(base + '/dashboard/' + ids.dash_b);
      await masquerRevision(); await cartesPretes();
      await moveTo(1450, 420, 0.05);
      await shot('depart_b');
      M.recaler(0); anchor(0);
    },
    async avant_mois() {
      await hoverAt(T.survol_titre, P().getByText('Aperçu e-commerce', { exact: true }).first(), { dur: 1.0, ox: 0.9 });
      // une barre du premier graphique : l'infobulle montre un mois
      await hoverAt(T.survol_barre, P().locator('[data-testid="dashcard"]').first(), { dur: 1.0, ox: 0.82, oy: 0.62 });
      await shot('infobulle_mois');
    },
    async avant_copies() {
      await coupe(T.coupe_ventes, '/collection/' + ids.ventes, async () => {
        await P().getByText("Chiffre d'affaires par année", { exact: true }).first().waitFor({ timeout: 20000 });
        await sleep(400);
      });
      await shot('ventes');
      for (const [k, nom] of [['copie1', 'année'], ['copie2', 'mois'], ['copie3', 'semaine'], ['copie4', 'trimestre']])   // ordre de la liste (alphabétique)
        await hoverAt(T[k], P().getByText(`Chiffre d'affaires par ${nom}`, { exact: true }).first(), { dur: 0.7 });
      await shot('copies');
    },
    // ---------- APRÈS : le même tableau de bord avec le filtre ----------
    async apres_filtre() {
      await coupe(T.coupe_a, '/dashboard/' + ids.dash_a, () => cartesPretes());
      await shot('dash_a');
      await hoverAt(T.survol_puce, puce(), { dur: 1.2 });
      await clickAt(T.clic_puce, puce(), { dur: 0.7 });
      await shot('menu');
      for (const [k, nom] of [['jour', 'Jour'], ['semaine', 'Semaine'], ['mois', 'Mois'], ['trimestre_vu', 'Trimestre'], ['annee_vue', 'Année']])
        await hoverAt(T[k], option(nom), { dur: 0.6 });
    },
    async apres_trimestre() {
      await clickAt(T.clic_trimestre, option('Trimestre'), { dur: 0.8 });
      await cartesPretes(); anchor(T.clic_trimestre + 0.6); await shot('trimestre');
    },
    async apres_annee_semaine() {
      await choisir(T.puce2, T.annee, 'Année'); await shot('annee');
      await choisir(T.puce3, T.semaine2, 'Semaine'); await shot('semaine');
      await moveTo(1450, 520, M.DEBUG ? 0.05 : 0.6);
      await defiler(T.defil, 560, 0.9);
      await shot('bas');
      await defiler(T.defil_retour, -560, 0.8);
    },
    // ---------- COMMENT : ajouter le filtre au tableau de bord B ----------
    async comment_edition() {
      await coupe(T.coupe_b, '/dashboard/' + ids.dash_b, () => cartesPretes());
      await shot('coupe_b');
      const crayon = P().getByLabel('Modifier le tableau de bord');
      await clickAt(T.crayon, crayon, { dur: 0.8 });
      await moveTo(M.cur?.x ?? 1150, 135, M.DEBUG ? 0.05 : 0.3);   // hors du bouton « T » apparu sous le curseur
      await shot('edition');
      const entonnoir = P().getByLabel('Ajouter un filtre ou un paramètre');
      await clickAt(T.entonnoir, entonnoir, { dur: 0.8 });
      await shot('menu_filtre');
      const rt = P().getByText('Regroupement temporel', { exact: true }).last();
      await clickAt(T.rt, rt, { dur: 0.7 });
      await shot('reglages');
    },
    async comment_connexion() {
      const sel = P().getByText(/^Sélectionner(…|\.\.\.)$/).first();
      await clickAt(T.selectionner, sel, { dur: 0.8 });
      await shot('colonnes');
      const ca = P().getByText(/^Created At: Mois$/).last();
      await clickAt(T.created, ca, { dur: 0.6 });
      await shot('toast');
      const auto = P().getByRole('button', { name: /Connexion automatique/ }).or(P().getByText('Connexion automatique', { exact: true })).first();
      await clickAt(T.auto, auto, { dur: 0.9 });
      await P().getByText(/a été connecté automatiquement/).waitFor({ timeout: 10000 }).catch(() => log('confirmation absente'));
      anchor(T.auto + 0.5);
      await shot('connecte');
    },
    async comment_sauvegarde() {
      const sv = P().getByRole('button', { name: 'Sauvegarder', exact: true });
      await clickAt(T.sauvegarder, sv, { dur: 1.0 });
      await moveTo(1380, 150, M.DEBUG ? 0.05 : 0.4);   // hors du bouton Metabot qui apparaît sous le curseur
      await P().getByText(/éditer ce tableau de bord/).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => log('bandeau édition encore là'));
      await cartesPretes(); anchor(T.sauvegarder + 0.5);
      await shot('sauve');
    },
    async comment_essai() {
      await choisir(T.puce4, T.trimestre4, 'Trimestre'); await shot('trimestre_b');
      await choisir(T.puce5, T.annee5, 'Année'); await shot('annee_b');
      await moveTo(255, 430, M.DEBUG ? 0.05 : 0.6);   // repos hors des cartes
      await at(T.fin); anchor(T.fin);
    },
  };
};
module.exports.T = T;
