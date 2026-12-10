/**
 * « Ranger et partager son travail dans Metabase » : création originale, point de vue d'un utilisateur NON administrateur.
 * Compte de prise = Camille Durand (groupe Ventes), créé neuf par nouvel_utilisateur.py ("admin": false).
 * Les instants viennent de temps.json (plan.py : les sous-titres donnent le tempo) : T('b4') = début du sous-titre b4.
 * Pendant les séquences de motion design (plein cadre), la page attend ; les mises en place s'y font hors tempo.
 *
 *  vue        accueil -> barre latérale (3 collections, pas Finance) ; « Rapports de direction » (Voir : menu réduit) ;
 *             « Équipe Ventes » (Gérer : cases, Épingler, Déplacer, corbeille)
 *  modifier   « Commandes par canal » en anneau -> « Sauvegarder » : « Remplacer la question d'origine » coché d'office ->
 *             « Enregistrer en tant que nouvelle question », nom, emplacement : Rapports de direction non sélectionnable,
 *             collection personnelle
 *  partager   « Ajouter au tableau de bord » (collection perso seulement) ; « Déplacer » -> Équipe Ventes -> Suivi des ventes
 *             -> le tableau de bord s'ouvre en édition avec la question -> « Sauvegarder »
 *  verrou     Rapports de direction > Point mensuel : carte verrouillée (question rangée dans Finance)
 *  liens      « Part » : « Copier le lien », « Exporter en PDF » (pas de lien public) ; « Abonnements » : avertissement
 */
const fs = require('fs');
const path = require('path');
const TPS = JSON.parse(fs.readFileSync(path.join(__dirname, 'temps.json'), 'utf8')).lignes;
const T = (k, i = 0) => TPS[k][i];

module.exports = (M) => {
  const { clickAt, hoverAt, anchor, recaler, shot, sleep, at, moveTo, log } = M;
  const P = () => M.page;
  const base = M.cfg.base;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json'), 'utf8'));

  async function peint() {
    await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await sleep(80);
  }
  async function ancrePeinte(t) { await peint(); anchor(t); }
  /** mise en place hors tempo pendant un plan de motion design (plein cadre), puis ancre à t */
  async function coupe(t, fn) {
    await at(t - 0.03); anchor(t - 0.03);
    await fn();
    await peint(); anchor(t);
  }
  async function tape(t, texte, ms = 55) {
    await at(t); anchor(t);
    for (const ch of texte) { await P().keyboard.type(ch); if (!M.DEBUG) await sleep(ms); }
  }
  const side = (nom) => P().getByRole('navigation').getByText(nom, { exact: true }).first();
  const ligne = (nom) => P().getByRole('row').filter({ hasText: nom });
  const dlg = () => P().getByRole('dialog').last();

  return {
    vue: async () => {
      const p = P();
      await nettoyage(p);
      await p.goto(base + '/');
      await p.getByText(/Camille/).first().waitFor();
      await side('Équipe Ventes').waitFor();
      await sleep(1500);
      await moveTo(980, 520, 0.05);
      recaler(0); anchor(0);
      // 0-60 : motion design A (plein cadre) ; la page d'accueil apparaît en fondu à b1
      await shot('accueil');
      await hoverAt(T('b2') + 0.9, side('Votre collection personnelle'), { dur: 0.9, ox: 0.4 });
      await hoverAt(T('b2') + 2.4, side('Rapports de direction'), { dur: 0.6, ox: 0.4 });
      await hoverAt(T('b2') + 3.9, side('Équipe Ventes'), { dur: 0.6, ox: 0.4 });
      await hoverAt(T('b3') + 0.6, null, { xy: { x: 170, y: 330 }, dur: 0.6 });   // là où serait « Finance »
      await shot('barre');
      await clickAt(T('b4') + 1.0, side('Rapports de direction'), { dur: 0.8, ox: 0.4 });
      await p.getByRole('heading', { name: 'Rapports de direction' }).or(p.getByText('Point mensuel')).first().waitFor();
      await p.getByText('Point mensuel').waitFor(); await ancrePeinte(T('b4') + 1.3);
      await hoverAt(T('b5') + 0.5, null, { xy: { x: 424, y: 278 }, dur: 0.7 });   // pas de case à cocher ici
      await clickAt(T('b5') + 2.0, ligne('Point mensuel').getByRole('button').last(), { dur: 0.8 });
      await p.getByRole('menuitem', { name: 'Dupliquer' }).waitFor(); await ancrePeinte(T('b5') + 2.2);
      await shot('menu_voir');
      await hoverAt(T('b5') + 3.4, p.getByRole('menuitem', { name: 'Dupliquer' }), { dur: 0.6 });
      await at(T('b6') - 0.1); await p.keyboard.press('Escape'); await ancrePeinte(T('b6'));
      await clickAt(T('b6') + 0.8, side('Équipe Ventes'), { dur: 0.8, ox: 0.4 });
      await p.getByText('Commandes par canal').waitFor(); await p.getByText('Suivi des ventes').waitFor();
      await ancrePeinte(T('b6') + 1.1);
      await hoverAt(T('b6') + 2.2, ligne('Commandes par canal').getByRole('checkbox'), { dur: 0.7 });
      await clickAt(T('b7') + 0.5, ligne('Commandes par canal').getByRole('button').last(), { dur: 0.9 });
      await p.getByRole('menuitem', { name: 'Épingler ceci' }).waitFor(); await ancrePeinte(T('b7') + 0.7);
      await shot('menu_gerer');
      await hoverAt(T('b7') + 1.5, p.getByRole('menuitem', { name: 'Épingler ceci' }), { dur: 0.5 });
      await hoverAt(T('b7') + 2.5, p.getByRole('menuitem', { name: 'Déplacer', exact: true }), { dur: 0.5 });
      await hoverAt(T('b7') + 3.4, p.getByRole('menuitem', { name: 'Déplacer vers la corbeille' }), { dur: 0.5 });
    },

    modifier: async () => {
      const p = P();
      await at(T('c1') - 0.1); await p.keyboard.press('Escape'); await ancrePeinte(T('c1'));
      await clickAt(T('c1') + 1.6, ligne('Commandes par canal').getByText('Commandes par canal', { exact: true }), { dur: 0.9 });
      await p.getByRole('button', { name: /Visualisation/ }).first().waitFor();
      await p.locator('.echarts-for-react, [data-testid="query-visualization-root"] svg').first().waitFor().catch(() => {});
      await sleep(900); await ancrePeinte(T('c1') + 1.9);
      await shot('question');
      await clickAt(T('c2') + 0.5, p.getByRole('button', { name: 'Visualisation' }), { dur: 0.9 });
      const anneau = p.getByRole('button', { name: 'pie icon' });
      await anneau.waitFor(); await ancrePeinte(T('c2') + 0.7);
      await clickAt(T('c2') + 1.7, anneau, { dur: 0.7 });
      await sleep(600); await ancrePeinte(T('c2') + 2.0);
      await clickAt(T('c2') + 3.0, p.getByRole('button', { name: 'Terminé' }), { dur: 0.7 });
      await sleep(500); await ancrePeinte(T('c2') + 3.2);
      await shot('anneau');
      await clickAt(T('c3') + 1.0, p.getByRole('button', { name: 'Sauvegarder' }), { dur: 0.8 });
      await dlg().getByText('Remplacer ou enregistrer en tant que nouveau ?').waitFor(); await ancrePeinte(T('c3') + 1.2);
      await shot('modal');
      await hoverAt(T('c4') + 1.0, dlg().getByText(/Remplacer la question d.origine/), { dur: 0.8, ox: 0.35 });
      await hoverAt(T('c5') + 0.8, dlg().getByText(/Remplacer la question d.origine/), { dur: 0.6, ox: 0.75 });
      await clickAt(T('c6') + 1.2, dlg().getByText('Enregistrer en tant que nouvelle question'), { dur: 0.8, ox: 0.3 });
      const nom = dlg().getByRole('textbox').first();
      await nom.waitFor(); await ancrePeinte(T('c6') + 1.4);
      await clickAt(T('c7') + 0.3, nom, { dur: 0.6, ox: 0.8 });
      await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace');
      await tape(T('c7') + 0.6, 'Commandes par canal (anneau)', 45);
      await shot('nom');
      await clickAt(T('c8') + 0.7, dlg().getByText('Équipe Ventes').last(), { dur: 0.7 });
      await p.getByText('Sélectionner une collection ou un tableau de bord').waitFor(); await ancrePeinte(T('c8') + 0.9);
      const picker = () => p.getByRole('dialog').filter({ hasText: 'Sélectionner une collection ou un tableau de bord' });
      await clickAt(T('c9') + 0.8, picker().getByText('Rapports de direction'), { dur: 0.8 });
      await sleep(300); await ancrePeinte(T('c9') + 1.0);
      await shot('picker_rapports');
      await hoverAt(T('c9') + 2.6, picker().getByRole('button', { name: 'Sélectionner cette collection' }), { dur: 0.9 });
      await clickAt(T('c10') + 0.6, picker().getByText('Collection personnelle de Camille Durand'), { dur: 0.9 });
      await sleep(300); await ancrePeinte(T('c10') + 0.8);
      await clickAt(T('c10') + 1.9, picker().getByRole('button', { name: 'Sélectionner cette collection' }), { dur: 0.8 });
      await picker().waitFor({ state: 'hidden' }); await ancrePeinte(T('c10') + 2.1);
      await shot('emplacement_perso');
      await clickAt(T('c10') + 3.3, dlg().getByRole('button', { name: 'Sauvegarder' }), { dur: 0.8 });
      await p.getByText('Collection personnelle de Camille Durand').first().waitFor(); await ancrePeinte(T('c10') + 3.6);
      await shot('enregistre');
    },

    partager: async () => {
      const p = P();
      // pendant la séquence D : fermer le message « Enregistré », curseur au repos
      await coupe(T('d1') + 1.0, async () => {
        await p.getByRole('button', { name: /close|Fermer/i }).last().click({ timeout: 3000 }).catch(() => {});
        await sleep(500);
        await moveTo(1100, 420, 0.05);
      });
      const plus = p.getByRole('button', { name: /Déplacer, mettre à la corbeille/ });
      await clickAt(T('e1') + 0.6, plus, { dur: 0.8 });
      await p.getByRole('menuitem', { name: /Ajouter au tableau de bord/ }).waitFor(); await ancrePeinte(T('e1') + 0.8);
      await clickAt(T('e1') + 1.8, p.getByRole('menuitem', { name: /Ajouter au tableau de bord/ }), { dur: 0.6 });
      await dlg().getByText('Ajouter cette question à un tableau de bord').waitFor(); await ancrePeinte(T('e1') + 2.0);
      await shot('ajout_tdb');
      await hoverAt(T('e1') + 3.2, dlg().getByText('Collection personnelle de Camille Durand'), { dur: 0.7, ox: 0.4 });
      await clickAt(T('e2') - 0.1, dlg().getByRole('button', { name: 'Annuler' }), { dur: 0.6 });
      await dlg().waitFor({ state: 'hidden' }).catch(() => {}); await ancrePeinte(T('e2') + 0.1);
      await clickAt(T('e2') + 1.0, plus, { dur: 0.7 });
      const dep = p.getByRole('menuitem', { name: 'Déplacer', exact: true }).or(p.getByText('Déplacer', { exact: true })).last();
      await dep.waitFor(); await ancrePeinte(T('e2') + 1.2);
      await clickAt(T('e2') + 2.1, dep, { dur: 0.6 });
      const mv = () => p.getByRole('dialog').last();
      await mv().getByText('Collections', { exact: true }).waitFor(); await ancrePeinte(T('e2') + 2.3);
      await clickAt(T('e3') + 0.5, mv().getByText('Collections', { exact: true }), { dur: 0.6 });
      await mv().getByText('Équipe Ventes').waitFor(); await ancrePeinte(T('e3') + 0.7);
      await clickAt(T('e3') + 1.6, mv().getByText('Équipe Ventes'), { dur: 0.7 });
      await mv().getByText('Suivi des ventes').waitFor(); await ancrePeinte(T('e3') + 1.8);
      await clickAt(T('e3') + 3.0, mv().getByText('Suivi des ventes'), { dur: 0.8 });
      await sleep(200); await ancrePeinte(T('e3') + 3.2);
      await shot('deplacer_tdb');
      await clickAt(T('e4') + 0.6, mv().getByRole('button', { name: 'Déplacer', exact: true }), { dur: 0.7 });
      await p.getByText("Vous êtes en train d'éditer ce tableau de bord.").waitFor({ timeout: 15000 });
      await p.getByText('Commandes par canal (anneau)').first().waitFor();
      await sleep(1200); await ancrePeinte(T('e4') + 0.9);
      await shot('tdb_edition');
      await hoverAt(T('e4') + 2.2, p.getByText('Commandes par canal (anneau)').first(), { dur: 0.8 });
      await clickAt(T('e5') + 0.9, p.getByRole('button', { name: 'Sauvegarder', exact: true }), { dur: 0.9 });
      await p.getByText("Vous êtes en train d'éditer ce tableau de bord.").waitFor({ state: 'hidden' });
      await sleep(400); await ancrePeinte(T('e5') + 1.2);
      await shot('tdb_sauve');
      await hoverAt(T('e5') + 2.4, null, { xy: { x: 1000, y: 600 }, dur: 0.8 });
    },

    verrou: async () => {
      const p = P();
      await coupe(T('f1') + 1.0, async () => {
        await p.goto(base + '/collection/' + ids.rapports);
        await p.getByText('Point mensuel').waitFor();
        await sleep(1200);
        await moveTo(900, 520, 0.05);
      });
      await clickAt(T('g1') + 1.2, ligne('Point mensuel').getByText('Point mensuel', { exact: true }), { dur: 0.9 });
      await p.getByText('Désolé, vous n’avez pas l’autorisation de voir cette carte.').or(p.getByText(/pas l.autorisation de voir cette carte/)).first().waitFor();
      await sleep(1500); await ancrePeinte(T('g1') + 1.5);
      await shot('point_mensuel');
      await hoverAt(T('g2') + 0.8, p.getByText(/pas l.autorisation de voir cette carte/).first(), { dur: 0.9 });
      await hoverAt(T('g3') + 1.0, null, { xy: { x: 820, y: 720 }, dur: 1.0 });
    },

    liens: async () => {
      const p = P();
      await clickAt(T('h1') + 1.4, p.getByRole('button', { name: 'Part' }), { dur: 0.9 });
      await p.getByText('Copier le lien').waitFor(); await ancrePeinte(T('h1') + 1.6);
      await shot('menu_part');
      await hoverAt(T('h2') + 0.9, p.getByText('Copier le lien'), { dur: 0.6 });
      await hoverAt(T('h3') + 0.9, p.getByText('Exporter en PDF'), { dur: 0.6 });
      await at(T('h4') - 0.1); await p.keyboard.press('Escape'); await ancrePeinte(T('h4'));
      await clickAt(T('h4') + 0.9, p.getByRole('button', { name: 'Abonnements' }), { dur: 0.8 });
      await p.getByText(/Les destinataires verront ces données/).waitFor(); await sleep(500); await ancrePeinte(T('h4') + 1.2);
      await shot('abonnement');
      await hoverAt(T('h5') + 0.8, p.getByText(/Les destinataires verront ces données/), { dur: 0.8, ox: 0.3 });
      await hoverAt(T('h6') + 0.8, p.getByText('Joindre un PDF du Tableau de bord'), { dur: 0.8, ox: 0.3 });
      await hoverAt(T('h6') + 2.2, p.getByText('Joindre un CSV/XLSX avec les résultats'), { dur: 0.6, ox: 0.3 });
      await at(T('fin', 1) + 0.5); anchor(T('fin', 1) + 0.5);
    },
  };

  /** pour toutes les pages : Metabot et « Exploration IA » masqués (hors sujet) ; libellés anglais du panneau
   *  d'abonnement (« To », « Subject », non traduits en 0.65.9.1) affichés en français ; infobulles natives retirées */
  async function nettoyage(p) {
    await p.context().addInitScript(() => {
      const TR = { 'To': 'À', 'Subject': 'Objet' };
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        document.querySelectorAll('[role="menuitem"]').forEach(e => { if (e.textContent.trim() === 'Exploration IA') e.style.display = 'none'; });
        document.querySelectorAll('label, div, span').forEach(e => {
          if (e.childNodes.length === 1 && e.firstChild.nodeType === 3) { const v = e.firstChild.nodeValue.trim(); if (TR[v]) e.firstChild.nodeValue = TR[v]; }
        });
        document.querySelectorAll('input[title], textarea[title]').forEach(e => e.removeAttribute('title'));
      };
      let prevu = false;
      const g = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; f(); }); } };
      const go = () => new MutationObserver(g).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
      if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go);
    });
  }
};
