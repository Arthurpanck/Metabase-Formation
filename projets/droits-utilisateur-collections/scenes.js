/**
 * « Ranger et partager son travail dans Metabase » (version doublée, resserrée) : création originale, point de vue d'un
 * utilisateur NON administrateur. Compte de prise = Camille Durand (groupe Ventes), créé neuf par nouvel_utilisateur.py.
 * La VOIX donne le tempo (méthode « voix d'abord », RETEX §89 et §94) :
 *   T(k, d)          = début de la réplique k (temps.json, écrit par plan.py) + d secondes
 *   W(k, re, d, n)   = début du n-ième mot de la réplique k qui correspond à re (mots.json, Whisper de la voix finale) ;
 *                      à défaut (pas encore de voix) T(k, d). Chaque geste tombe sur le mot qui le nomme.
 *   clic / survol    = règle 7 : trajet ≥ 0,6 s, arrêt 0,4 s avant l'appui, décalés plus tard s'il ne reste pas la place.
 * Pendant les séquences de motion design (plein cadre), la page attend.
 *
 *  vue        accueil -> barre latérale (3 collections, pas Finance) ; « Rapports de direction » (Voir : menu réduit) ;
 *             « Équipe Ventes » (Gérer : cases, Épingler, Déplacer, corbeille)
 *  modifier   « Commandes par canal » en anneau -> « Sauvegarder » : « Remplacer la question d'origine » coché d'office ->
 *             « Enregistrer en tant que nouvelle question », nom, emplacement : Rapports de direction refusée,
 *             collection personnelle
 *  partager   « Ajouter au tableau de bord » (collection perso seulement) ; « Déplacer » -> Équipe Ventes -> Suivi des ventes
 *             -> le tableau de bord s'ouvre en édition avec la question -> « Sauvegarder »
 *  liens      « Part » : « Copier le lien » ; « Abonnements » : avertissement sur les droits des destinataires
 */
const fs = require('fs');
const path = require('path');
const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
const TEMPS = lire('temps.json'), MOTS = lire('mots.json');
const L = TEMPS.lignes;
const ORDRE = Object.keys(L);

module.exports = (M) => {
  const { clickAt, hoverAt, anchor, recaler, shot, sleep, at, moveTo, log } = M;
  const P = () => M.page;
  const base = M.cfg.base;

  const T = (k, d = 0) => +(L[k][0] + d).toFixed(3);
  const finK = (k) => { const s = ORDRE[ORDRE.indexOf(k) + 1]; return s ? L[s][0] : TEMPS.duree; };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function W(k, re, d = 0, n = 1) {
    if (MOTS) {
      const a = L[k][0] - 0.3, b = finK(k) + 0.1;
      const m = MOTS.filter(([w, s]) => s >= a && s <= b && re.test(norm(w)))[n - 1];
      if (m) return +m[1].toFixed(3);
      log(`mot ${re} absent de la réplique ${k} : défaut T+${d}`);
    }
    return T(k, d);
  }

  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  let dernier = 0;
  const ANC = (t) => { anchor(t); if (t > dernier) dernier = t; };
  async function ancrePeinte(t) { await peint(); ANC(Math.max(t, dernier + 0.03)); }
  const PAUSE = 0.4, TRAJET = 0.6;
  let pos = { x: 980, y: 520 };
  async function duree(loc, o) {
    let p = o.xy;
    if (!p && loc) { try { p = await M.box(loc, o.ox ?? 0.5, o.oy ?? 0.5); } catch (e) { p = null; } }
    const d = p ? Math.hypot(p.x - pos.x, p.y - pos.y) : 0;
    if (p) pos = p;
    return Math.max(o.dur ?? 0.7, TRAJET, 0.4 + d / 1800);
  }
  /** l'APPUI tombe à t (arrivée à t − 0,4) ; rend l'instant de l'appui */
  async function clic(t, loc, o = {}) {
    const dur = await duree(loc, o);
    const ta = Math.max(t - PAUSE, dernier + dur + 0.05);
    if (ta > t - PAUSE + 0.05) log(`clic décalé de ${(ta - t + PAUSE).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await hoverAt(ta, loc, { ...o, dur }); dernier = ta;
    // ancre à l'APPUI : sans elle, l'arrêt de 0,4 s est comprimé avec le chargement qui suit (QA M1)
    await at(ta + PAUSE); ANC(+(ta + PAUSE).toFixed(3));
    const b = await loc.boundingBox();
    await loc.click({ position: { x: b.width * (o.ox ?? 0.5), y: b.height * (o.oy ?? 0.5) }, delay: 70, timeout: 15000 });
    return +(ta + PAUSE).toFixed(3);
  }
  /** appui qui change de page : coupe sèche (deux ancres à 0,023 s encadrant une image, RETEX §89 piège 8) */
  async function clicCoupe(t, loc, o = {}, attendre = async () => {}) {
    const dur = await duree(loc, o);
    const ta = Math.max(t - PAUSE, dernier + dur + 0.05);
    if (ta > t - PAUSE + 0.05) log(`clic décalé de ${(ta - t + PAUSE).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await hoverAt(ta, loc, { ...o, dur }); dernier = ta;
    const f = Math.ceil((ta + PAUSE + 0.02) * 30) / 30;
    await at(f - 0.03);
    const b = await loc.boundingBox();
    ANC(+(f - 0.026).toFixed(3));
    await loc.click({ position: { x: b.width * (o.ox ?? 0.5), y: b.height * (o.oy ?? 0.5) }, delay: 70, timeout: 15000 });
    await attendre();
    await peint(); ANC(+(f - 0.003).toFixed(3));
    return +(f - 0.026).toFixed(3);
  }
  async function survol(t, loc, o = {}) {
    const dur = await duree(loc, o);
    const ta = Math.max(t, dernier + dur + 0.05);
    if (ta > t + 0.05) log(`survol décalé de ${(ta - t).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await hoverAt(ta, loc, { ...o, dur });
    dernier = ta; return ta;
  }
  async function touche(t, k) { await at(Math.max(t, dernier + 0.05)); await P().keyboard.press(k); await ancrePeinte(Math.max(t, dernier + 0.05) + 0.05); }
  async function tape(t, texte, ms = 45) {
    const t0 = Math.max(t, dernier + 0.05);
    await at(t0); ANC(t0);
    for (const ch of texte) { await P().keyboard.type(ch); if (!M.DEBUG) await sleep(ms); }
    ANC(t0 + texte.length * ms / 1000);
  }
  async function garer(t, xy) { await at(t); await moveTo(xy.x, xy.y, M.DEBUG ? 0.05 : 0.4); pos = xy; }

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
      // 0 -> b1 : motion design A (plein cadre) ; la page d'accueil apparaît en fondu à b1
      await shot('accueil');
      await survol(W('b2', /^personnelle/, 1.2), side('Votre collection personnelle'), { ox: 0.4 });
      await survol(W('b2', /^rapport/, 2.6), side('Rapports de direction'), { ox: 0.4 });
      await survol(W('b2', /^equipe/, 4.0), side('Équipe Ventes'), { ox: 0.4 });
      await survol(W('b2', /^finance/, 5.6), null, { xy: { x: 170, y: 330 } });   // là où serait « Finance »
      await shot('barre');
      // Voir
      const rap = await clic(W('b4', /^rapport/, 0.6), side('Rapports de direction'), { ox: 0.4 });
      await p.getByText('Point mensuel').waitFor(); await ancrePeinte(rap + 0.3);
      await survol(W('b4', /^cas/, 3.0), null, { xy: { x: 424, y: 278 } });   // pas de case à cocher ici
      const mv = await clic(W('b4', /^menu/, 4.6), ligne('Point mensuel').getByRole('button').last());
      await p.getByRole('menuitem', { name: 'Dupliquer' }).waitFor(); await ancrePeinte(mv + 0.2);
      await shot('menu_voir');
      await survol(W('b4', /^dupliquer/, 6.4), p.getByRole('menuitem', { name: 'Dupliquer' }));
      // Gérer
      // pas d'Échap : le clic dans la barre latérale ferme le menu et ouvre la collection (gagne le temps du trajet)
      const eq = await clic(W('b6', /^equipe/, 0.6), side('Équipe Ventes'), { ox: 0.4 });
      await p.getByText('Commandes par canal').waitFor(); await p.getByText('Suivi des ventes').waitFor();
      await ancrePeinte(eq + 0.3);
      await survol(W('b6', /^ger/, 2.0), ligne('Commandes par canal').getByRole('checkbox'));
      const mg = await clic(W('b6', /^peut/, 3.0), ligne('Commandes par canal').getByRole('button').last());
      await p.getByRole('menuitem', { name: 'Épingler ceci' }).waitFor(); await ancrePeinte(mg + 0.2);
      await shot('menu_gerer');   // menu ouvert dans la pause qui suit « accès Gérer » (pauses.py) : « Épingler ceci » en tête
      await survol(W('b6', /^deplacer/, 4.6), p.getByRole('menuitem', { name: 'Déplacer', exact: true }), { dur: 0.5 });
      await survol(W('b6', /^corbeille/, 5.6), p.getByRole('menuitem', { name: 'Déplacer vers la corbeille' }), { dur: 0.5 });
    },

    modifier: async () => {
      const p = P();
      await touche(T('c1', -0.1), 'Escape');
      const q = await clicCoupe(W('c1', /^canal/, 2.0), ligne('Commandes par canal').getByText('Commandes par canal', { exact: true }), {}, async () => {
        await p.getByRole('button', { name: /Visualisation/ }).first().waitFor();
        await p.locator('.echarts-for-react, [data-testid="query-visualization-root"] svg').first().waitFor().catch(() => {});
        await p.waitForFunction(() => !/Chargement|science/.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
        await sleep(500);
      });
      await ancrePeinte(q + 0.4);
      await shot('question');
      const v = await clic(W('c2', /^visualisation/, 0.9), p.getByRole('button', { name: 'Visualisation' }));
      const anneau = p.getByRole('button', { name: 'pie icon' });
      await anneau.waitFor(); await ancrePeinte(v + 0.2);
      const a = await clic(v + 1.2, anneau);
      await sleep(600); await ancrePeinte(a + 0.3);
      const te = await clic(a + 1.2, p.getByRole('button', { name: 'Terminé' }));
      await sleep(500); await ancrePeinte(te + 0.2);
      await shot('anneau');
      const sv = await clic(W('c3', /^sauvegarde/, 0.5), p.getByRole('button', { name: 'Sauvegarder' }));
      await dlg().getByText('Remplacer ou enregistrer en tant que nouveau ?').waitFor(); await ancrePeinte(sv + 0.2);
      await shot('modal');
      // le piège
      await survol(W('c4', /^remplacer/, 2.2), dlg().getByText(/Remplacer la question d.origine/), { ox: 0.35 });
      await survol(W('c4', /^service/, 5.8), dlg().getByText(/Remplacer la question d.origine/), { ox: 0.75 });
      const en = await clic(W('c6', /^enregistrer/, 0.8), dlg().getByText('Enregistrer en tant que nouvelle question'), { ox: 0.3 });
      const nom = dlg().getByRole('textbox').first();
      await nom.waitFor(); await ancrePeinte(en + 0.2);
      const rn = await clic(W('c6', /^renomme/, 3.4), nom, { ox: 0.8 });
      await p.keyboard.press('Control+A'); await p.keyboard.press('Backspace');
      await tape(rn + 0.2, 'Commandes par canal (anneau)', 45);
      await shot('nom');
      // où la ranger
      const rg = await clic(W('c8', /^ranger/, 0.8), dlg().getByText('Équipe Ventes').last());
      const picker = () => p.getByRole('dialog').filter({ hasText: 'Sélectionner une collection ou un tableau de bord' });
      await picker().waitFor(); await ancrePeinte(rg + 0.2);
      const pr = await clic(W('c8', /^rapport/, 1.8), picker().getByText('Rapports de direction'));
      await sleep(300); await ancrePeinte(pr + 0.2);
      await shot('picker_rapports');
      await survol(W('c8', /^refus/, 3.4), picker().getByRole('button', { name: 'Sélectionner cette collection' }));
      const pp = await clic(W('c10', /^personnelle/, 1.2), picker().getByText('Collection personnelle de Camille Durand'));
      await sleep(300); await ancrePeinte(pp + 0.2);
      const sc = await clic(W('c10', /^essai/, 2.6), picker().getByRole('button', { name: 'Sélectionner cette collection' }));
      await picker().waitFor({ state: 'hidden' }); await ancrePeinte(sc + 0.2);
      await shot('emplacement_perso');
      const ss = await clic(W('c10', /^voit/, 4.0), dlg().getByRole('button', { name: 'Sauvegarder' }));
      await p.getByText('Collection personnelle de Camille Durand').first().waitFor(); await ancrePeinte(ss + 0.3);
      await shot('enregistre');
    },

    partager: async () => {
      const p = P();
      const plus = p.getByRole('button', { name: /Déplacer, mettre à la corbeille/ });
      // le message « Enregistré » se ferme seul ; menu « … » sur « privée »
      const o1 = await clic(W('e1', /instant/, 0.6), plus);
      const ajout = p.getByRole('menuitem', { name: /Ajouter au tableau de bord/ });
      await ajout.waitFor(); await ancrePeinte(o1 + 0.2);
      const o2 = await clic(W('e1', /^ajouter/, 2.2), ajout);
      await dlg().getByText('Ajouter cette question à un tableau de bord').waitFor(); await ancrePeinte(o2 + 0.2);
      await shot('ajout_tdb');
      const pe = await survol(W('e1', /^personnelle/, 5.2), dlg().getByText('Collection personnelle de Camille Durand'), { ox: 0.4 });
      const an = await clic(pe + 1.1, dlg().getByRole('button', { name: 'Annuler' }));
      await dlg().waitFor({ state: 'hidden' }).catch(() => {}); await ancrePeinte(an + 0.15);
      const o3 = await clic(W('e2', /^partager/, 0.6) + 0.7, plus);   // dans la pause après « partager » (pauses.py)
      const dep = p.getByRole('menuitem', { name: 'Déplacer', exact: true }).or(p.getByText('Déplacer', { exact: true })).last();
      await dep.waitFor(); await ancrePeinte(o3 + 0.2);
      const o4 = await clic(W('e2', /^deplace/, 2.0), dep);
      const mv = () => p.getByRole('dialog').last();
      await mv().getByText('Collections', { exact: true }).waitFor(); await ancrePeinte(o4 + 0.2);
      const o5 = await clic(o4 + 1.0, mv().getByText('Collections', { exact: true }));
      await mv().getByText('Équipe Ventes').waitFor(); await ancrePeinte(o5 + 0.2);
      const o6 = await clic(W('e2', /^equipe/, 3.4), mv().getByText('Équipe Ventes'));
      await mv().getByText('Suivi des ventes').waitFor(); await ancrePeinte(o6 + 0.2);
      const o7 = await clic(W('e2', /^suivi/, 6.2), mv().getByText('Suivi des ventes'));
      await sleep(200); await ancrePeinte(o7 + 0.2);
      await shot('deplacer_tdb');
      const o8 = await clicCoupe(o7 + 1.1, mv().getByRole('button', { name: 'Déplacer', exact: true }), {}, async () => {
        await p.getByText("Vous êtes en train d'éditer ce tableau de bord.").waitFor({ timeout: 15000 });
        await p.getByText('Commandes par canal (anneau)').first().waitFor();
        await sleep(1200);
      });
      await ancrePeinte(o8 + 0.9);
      await shot('tdb_edition');
      const sv = await clic(W('e4', /^sauvegarde/, 0.5), p.getByRole('button', { name: 'Sauvegarder', exact: true }));
      await p.getByText("Vous êtes en train d'éditer ce tableau de bord.").waitFor({ state: 'hidden' });
      await sleep(400); await ancrePeinte(sv + 0.5);
      await shot('tdb_sauve');
      await survol(W('e4', /^question/, 1.6), p.getByText('Commandes par canal (anneau)').first());
      await survol(W('e4', /^service/, 4.8), null, { xy: { x: 1000, y: 600 } });
    },

    liens: async () => {
      const p = P();
      const pa = await clic(W('h1', /^savoir/, 0.5), p.getByRole('button', { name: 'Part' }));
      await p.getByText('Copier le lien').waitFor(); await ancrePeinte(pa + 0.2);
      await shot('menu_part');
      await survol(W('h1', /^copier/, 1.5), p.getByText('Copier le lien'));
      await touche(T('h4', -0.6), 'Escape');   // menu ouvert (et zoomé) jusqu'à la fin de la phrase sur le lien
      const ab = await clic(W('h4', /^abonnement/, 0.7), p.getByRole('button', { name: 'Abonnements' }));
      await p.getByText(/Les destinataires verront ces données/).waitFor(); await sleep(500); await ancrePeinte(ab + 0.4);
      await shot('abonnement');
      await survol(W('h4', /^voyez/, 3.0), p.getByText(/Les destinataires verront ces données/), { ox: 0.3 });
      await survol(W('h4', /^droits/, 5.0), p.getByText(/Les destinataires verront ces données/), { ox: 0.75 });
      // motion I : la page attend sous le plan plein cadre
      await at(TEMPS.duree); ANC(TEMPS.duree);
    },
  };

  /** pour toutes les pages : Metabot et « Exploration IA » masqués (hors sujet) ; libellés anglais du panneau
   *  d'abonnement (« To », « Subject », non traduits en 0.65.9.1) affichés en français ; infobulles natives retirées ;
   *  survol des graphiques neutralisé (aucun geste ne vise un point de graphique : pas d'infobulle au passage, RETEX §94) */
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
        // infobulles parasites au passage du curseur (QA M2) : « Déplacer, mettre à la corbeille, et plus… », « Part »
        document.querySelectorAll('[role=tooltip], .mb-mantine-Tooltip-tooltip').forEach(e => { if (/^(Déplacer, mettre à la corbeille|Part$)/.test((e.textContent || '').trim())) e.style.display = 'none'; });
        document.querySelectorAll('[_echarts_instance_], [aria-label="Légende"]').forEach(e => { if (e.style.pointerEvents !== 'none') e.style.setProperty('pointer-events', 'none', 'important'); });
      };
      let prevu = false;
      const g = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; f(); }); } };
      const go = () => new MutationObserver(g).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
      if (document.documentElement) go(); else document.addEventListener('DOMContentLoaded', go);
    });
  }
};
