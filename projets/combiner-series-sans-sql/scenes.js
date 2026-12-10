/**
 * « Répartition et total sur un même graphique, sans SQL » — Metabase 0.65.9 FR, plein cadre 1600×900 CSS.
 * Création sans vidéo d'origine. Tempo : storyboard.json (estimé par ecrire_script.py, recalé plus tard sur la voix).
 *   T(n, d)      = début de la phrase n + d secondes
 *   W(n, re, d)  = instant du premier mot de la phrase n qui correspond à re : mots.json (Whisper de la voix) s'il
 *                  existe, sinon ESTIMÉ par la position du mot dans le texte (débit constant sur la durée parlée).
 * Règle de lisibilité (RETEX §89) : clic(t) = appui à t, arrivée 0,4 s avant, trajet ≥ 0,6 s, décalé plus tard s'il
 * ne reste pas la place d'un trajet complet depuis la dernière ancre. clicCoupe : coupe sèche après un appui qui
 * recharge la page (deux ancres à 0,023 s, montage.ecart_ancres_min = 0,02).
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const SB = lire('storyboard.json'), MOTS = lire('mots.json');
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));
  const DEBIT = 15.0;   // même estimation que ecrire_script.py
  const T = (n, d = 0) => +(PH[n].t + d).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  /** instant du mot `re` dans la phrase n (k-ième occurrence) */
  function W(n, re, d = 0, k = 0) {
    const p = PH[n];
    if (MOTS) {
      // mots de la réplique mis bout à bout : un motif de plusieurs mots (« mode edition ») est cherché sur cette
      // suite, et l'instant est celui du mot où commence la correspondance
      const a = p.t - 0.3, b = p.fin + 0.3;
      const ws = MOTS.filter(([w, s]) => s >= a && s <= b);
      let txt = '', deb = [];
      for (const [w, s] of ws) { deb.push([txt.length, s]); txt += norm(w).replace(/[^a-z0-9' -]/g, '') + ' '; }
      const rg = new RegExp(re.source, 'g'); let m, i = 0;
      while ((m = rg.exec(txt))) {
        if (i++ === k) { const w = deb.filter(([c]) => c <= m.index).pop(); return +(w[1] + d).toFixed(3); }
        if (m.index === rg.lastIndex) rg.lastIndex++;
      }
      log(`mot ${re} absent de la phrase ${n} : estimation`);
    }
    const txt = norm(p.texte_fr), rg = new RegExp(re.source, 'g'); let m, i = 0, pos = -1;
    while ((m = rg.exec(txt))) { if (i++ === k) { pos = m.index; break; } }
    if (pos < 0) { log(`MOT INTROUVABLE ${re} dans la phrase ${n}`); return T(n, d); }
    return +(p.t + pos / DEBIT + d).toFixed(3);
  }
  const REPOS = { x: 1500, y: 870 };

  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});
  let dernier = 0;
  const ANC = (t) => { if (t <= dernier) { log(`ancre ${t} ramenée après ${dernier}`); t = +(dernier + 0.02).toFixed(3); } anchor(t); dernier = t; };
  async function ancrePeinte(t) { await peint(); ANC(t); }
  const PAUSE = 0.4, TRAJET = 0.6;
  let pos = { x: 896, y: 594 };
  async function duree(loc, o) {
    let p = o.xy;
    if (!p && loc) { try { p = await M.box(loc, o.ox ?? 0.5, o.oy ?? 0.5); } catch (e) { p = null; } }
    const d = p ? Math.hypot(p.x - pos.x, p.y - pos.y) : 0;
    if (p) pos = p;
    // o.court : bouton voisin dans le même panneau (QA M3) : trajet ≥ 0,35 s au lieu de 0,6
    return o.court ? Math.max(o.dur ?? 0.35, 0.35, 0.25 + d / 1800) : Math.max(o.dur ?? 0.6, TRAJET, 0.4 + d / 1800);
  }
  async function clic(t, loc, o = {}) {
    const dur = await duree(loc, o), pa = o.court ? 0.25 : PAUSE;
    const ta = Math.max(t - pa, dernier + dur + 0.05);
    if (ta > t - pa + 0.05) log(`clic décalé de ${(ta - t + pa).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await clickAt(ta, loc, { ...o, dur, pause: pa * 1000 });
    dernier = ta;
    return +(ta + pa).toFixed(3);
  }
  async function survol(t, loc, o = {}) {
    const dur = await duree(loc, o);
    const ta = Math.max(t, dernier + dur + 0.05);
    if (ta > t + 0.05) log(`survol décalé de ${(ta - t).toFixed(2)} s (prévu ${t.toFixed(2)})`);
    await hoverAt(ta, loc, { ...o, dur });
    dernier = ta; return ta;
  }
  /** appui qui recharge : survol jusqu'à t − 0,4, ancre juste avant l'appui, attente du rendu, seconde ancre (coupe sèche) */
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
  /** coupe vers une autre page (goto) à l'instant t : chargement filmé entre deux ancres rapprochées */
  async function coupe(t, url, attendre) {
    t = Math.max(t, dernier + 0.05);
    await at(t); const f = Math.ceil(t * 30) / 30;
    ANC(+(f - 0.026).toFixed(3));
    await P().goto(M.cfg.base + url); await attendre(); await nettoyer(); await sleep(M.DEBUG ? 300 : 900);
    await peint(); ANC(+(f - 0.003).toFixed(3));
  }
  async function garer(t, xy) { t = Math.max(t, dernier + 0.05); await at(t); await M.moveTo(xy.x, xy.y, M.DEBUG ? 0.05 : 0.6); pos = xy; }
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        document.querySelectorAll('button').forEach(e => { if (/^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true }); }
    });
  }
  const carte = (t) => P().getByTestId('dashcard').filter({ hasText: t }).first();
  async function cartesPretes(n = 2) {
    await P().waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard]').length >= n
      && document.querySelectorAll('[data-testid=dashcard] svg text').length >= 10
      && !document.querySelector('[data-testid=loading-indicator], [data-testid=loading-spinner]'), n, { timeout: 30000, polling: 100 })
      .catch(() => log('cartes pas toutes prêtes'));
    await sleep(M.DEBUG ? 300 : 700);
  }
  const CA = "Chiffre d'affaires par catégorie", CLI = 'Clients par mois';
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  // éditeur de requête : expressions personnalisées du résumé (repris de expressions-personnalisees/scenes.js)
  const popov = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  const exprPerso = () => popov().getByText('Expression personnalisée', { exact: true });
  const editeurExpr = () => P().locator('.cm-content').filter({ visible: true }).last();
  const nomChamp = () => P().getByPlaceholder(/Donnez un nom/).filter({ visible: true }).last();
  const termine = () => P().getByRole('button', { name: /^(Terminé|Mettre à jour)$/ }).filter({ visible: true }).last();
  /** ta : appui sur « + » (ou la case vide du résumé) ; tb : appui sur « Expression personnalisée » */
  async function ouvrirExpression(ta, tb, resume) {
    const vide = resume.getByText(/Choisissez une fonction ou une métrique/).first();
    const ouvre = (await vide.isVisible().catch(() => false)) ? vide : resume.getByLabel('add icon').first();
    await clic(ta, ouvre);
    await popov().getByText(/Fonctions de base|Nombre de lignes/).first().waitFor({ timeout: 10000 });
    if (!(await exprPerso().isVisible().catch(() => false))) {   // l'entrée est en bas de la liste : molette
      const b = await popov().boundingBox(); await P().mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await P().mouse.wheel(0, 800); await sleep(300);
    }
    await exprPerso().waitFor({ timeout: 10000 }); await ancrePeinte(ta + 0.3); await shot('menu_expression');
    await clic(tb, exprPerso());
    await editeurExpr().waitFor({ timeout: 10000 }); await editeurExpr().click();
    await ancrePeinte(tb + 0.3);
  }
  /** nom de l'expression puis « Terminé » (tn : appui dans le champ du nom ; tf : fin de la frappe) */
  async function nommer(tn, tf, nom, resume) {
    await clic(tn, nomChamp(), { ox: 0.15 });
    await taper(tn + 0.1, Math.max(tf, tn + 0.1 + nom.length * 0.07), nom);
    await clic(dernier + 0.9, termine());
    await resume.getByText(nom, { exact: true }).waitFor({ timeout: 10000 }); await ancrePeinte(dernier + 0.5);
  }
  /** centre (px CSS) du premier élément visible dont le texte propre correspond à re, dans une zone de l'écran */
  async function posTexte(re, z = {}) {
    return P().evaluate(([src, fl, z]) => {
      const re = new RegExp(src, fl);
      for (const e of document.querySelectorAll('body *')) {
        const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
        if (!t || !re.test(t)) continue;
        const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
        if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
        const h = document.elementFromPoint(b.x + Math.min(b.width / 2, 20), b.y + b.height / 2);
        if (!h || !(e === h || e.contains(h) || h.contains(e))) continue;   // texte masqué par un autre élément (carte derrière une fenêtre…)
        const x = b.x + b.width / 2, y = b.y + b.height / 2;
        if ((z.xmin ?? -1) > x || (z.xmax ?? 1e9) < x || (z.ymin ?? -1) > y || (z.ymax ?? 1e9) < y) continue;
        return { x, y };
      }
      return null;
    }, [re.source, re.flags, z]);
  }
  /** frappe régulière de t0 à t1 (insertText : pas de fermeture automatique des crochets) ; mots = jetons entiers */
  async function taper(t0, t1, texte, o = {}) {
    t0 = Math.max(t0, dernier + 0.05); if (t1 < t0 + 0.2) t1 = t0 + 0.2;
    await at(t0); ANC(t0);
    const jetons = o.mots ? texte.match(/[A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ]/g) : [...texte];
    const n = jetons.length, st = Date.now(), d = (t1 - t0) * 1000;
    for (let i = 0; i < n; i++) {
      await P().keyboard.insertText(jetons[i]);
      if (!M.DEBUG) { const w = st + ((i + 1) / n) * d - Date.now(); if (w > 0) await sleep(w); }
    }
    ANC(t1);
  }
  /** défilement doux du premier ancêtre défilant de loc, pour amener loc au milieu de ce conteneur */
  async function defilerVers(t, loc, dur = 0.6) {
    t = Math.max(t, dernier + 0.05); await at(t); ANC(t);
    await loc.evaluate(async (el, dur) => {
      let e = el.parentElement;
      while (e && !(e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
      if (!e) return;
      const be = e.getBoundingClientRect(), bl = el.getBoundingClientRect();
      const cible = Math.max(0, Math.min(e.scrollHeight - e.clientHeight, e.scrollTop + (bl.top + bl.height / 2) - (be.top + be.height / 2)));
      const y0 = e.scrollTop; if (Math.abs(cible - y0) < 2) return;
      if (dur <= 0) { e.scrollTop = cible; return; }
      const t0 = performance.now();
      await new Promise(r => { const f = (n) => { const p = Math.min(1, (n - t0) / (dur * 1000)); const q = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; e.scrollTop = y0 + (cible - y0) * q; p < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
    }, M.DEBUG ? 0 : dur);
    await ancrePeinte(t + dur);
  }
  /** point de décembre de la courbe Clients sur la carte combinée : x par les libellés de mois, y par l'axe de droite */
  async function pointDecembre() {
    const c = carte("Chiffre d'affaires et clients");
    const b = await c.boundingBox(); if (!b) return null;
    const txt = async (re, z) => posTexte(re, { xmin: b.x, xmax: b.x + b.width, ymin: b.y, ymax: b.y + b.height, ...z });
    const jan = await txt(/^janvier 2026$/), oct = await txt(/^octobre 2026$/);
    const droite = { xmin: b.x + b.width * 0.75 };
    const y0 = await txt(/^0$/, droite), y400 = await txt(/^400$/, droite);
    if (!jan || !oct || !y0 || !y400) return null;
    const pas = (oct.x - jan.x) / 9;
    return { x: jan.x + 11 * pas, y: y0.y + (y400.y - y0.y) * 360 / 400 };
  }

  return {
    // ---------- 0. le besoin (tableau de bord) ----------
    async besoin() {
      await cartesPretes(); await nettoyer();
      await P().mouse.move(pos.x, pos.y);
      M.recaler(0); anchor(0); await shot('depart');
      await survol(W(1, /chiffre/), carte(CA).getByText(CA, { exact: true }), { ox: 0.3 });
      await survol(W(2, /nombre/), carte(CLI).getByText(CLI, { exact: true }), { ox: 0.3 }); await shot('deux_cartes');
      await survol(W(3, /barres/), null, { xy: { x: 420, y: 815 } });
      await survol(W(3, /courbe/), null, { xy: { x: 1180, y: 470 } });
      await clicCoupe(W(4, /voyons/), carte(CA).getByText(CA, { exact: true }), { ox: 0.3 },
        () => P().getByRole('button', { name: /Éditeur/ }).first().waitFor({ timeout: 20000 }));
      await sleep(M.DEBUG ? 300 : 1500); await nettoyer(); await shot('question');
    },
    // ---------- 1. pourquoi ça bloque (éditeur de requête) ----------
    async blocage() {
      const page = P();
      await clic(W(5, /editeur/), page.getByRole('button', { name: /Éditeur/ }).first());
      const resume = page.getByTestId('aggregate-step');
      await resume.waitFor({ timeout: 15000 }); await ancrePeinte(W(5, /editeur/, 0.5)); await shot('editeur');
      await survol(W(5, /somme/), resume.getByText('Somme de Total').first());
      await survol(W(5, /par mois/), page.getByTestId('breakout-step').getByText(/Date de commande/).first());
      // 6. + Nombre de valeurs distinctes de Client
      await clic(W(6, /ajoute/), resume.getByLabel('add icon').first());
      const menu = page.getByText(/^Nombre de valeurs distinctes de/).filter({ visible: true }).first();
      await menu.waitFor({ timeout: 10000 }); await shot('menu_agregation');
      await clic(W(6, /nombre de valeurs/), menu);
      const client = page.getByRole('option', { name: /^Client$/ }).or(page.getByText('Client', { exact: true })).filter({ visible: true }).first();
      await client.waitFor({ timeout: 10000 }); await shot('colonnes');
      await clic(W(6, /client/, 0, 1), client);
      await resume.getByText(/Valeurs distinctes de Client/).waitFor({ timeout: 10000 }); await ancrePeinte(W(6, /client/, 0.5, 1)); await shot('deux_metriques');
      // 7-8. le regroupement unique
      await survol(W(7, /regroupement/), page.getByTestId('breakout-step').getByText(/Catégorie/).first());
      await survol(W(7, /clients/), resume.getByText(/Valeurs distinctes de Client/).first());
      await survol(W(7, /deux fois/), page.getByTestId('breakout-step').getByText(/Catégorie/).first());
      // 9. Visualiser : la 2e métrique n'est pas tracée
      await clicCoupe(W(9, /metabase/), page.getByRole('button', { name: 'Visualiser', exact: true }), {},
        () => page.locator('.echarts-for-react, [data-testid=query-visualization-root] svg').first().waitFor({ timeout: 30000 }));
      await sleep(M.DEBUG ? 300 : 800); await shot('une_seule_metrique');
      await survol(W(9, /deuxieme/), page.getByText(/et Valeurs distinctes de Client/).first(), { ox: 0.45 });
      await garer(T(10, 0.5), { x: 900, y: 790 });
    },
    // ---------- 2. méthode 1 : « Visualiser autrement » sur le tableau de bord ----------
    async methode1() {
      const page = P();
      await coupe(T(11, -0.6), `/dashboard/${ids.dash}`, () => cartesPretes());
      await survol(W(11, /deux questions/), carte(CA).getByText(CA, { exact: true }), { ox: 0.3 });
      await survol(W(11, /combine/), carte(CLI).getByText(CLI, { exact: true }), { ox: 0.3 });
      // 12. édition, survol de la carte, « Visualiser autrement »
      await clic(W(12, /mode edition/), page.getByRole('button', { name: 'Modifier le tableau de bord' }));
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).first().waitFor({ timeout: 15000 });
      await nettoyer(); await ancrePeinte(W(12, /mode edition/, 0.5)); await shot('edition');
      const c1 = carte(CA);
      await survol(W(12, /survole/), null, { xy: await M.box(c1, 0.5, 0.55) });
      const icone = c1.getByRole('img', { name: 'lineandbar icon', exact: true });
      await icone.waitFor({ timeout: 10000 });
      // arrêt sur l'icône : l'infobulle « Visualiser autrement » s'affiche avant le clic
      await survol(W(12, /je clique/), icone, { dur: 0.6 });
      await sleep(M.DEBUG ? 900 : 0); await shot('infobulle_visualiser');
      await clic(W(12, /visualiser autrement/, 0.5), icone, { dur: 0.3 });
      await dlg().getByText('Ajouter plus de données').waitFor({ timeout: 15000 });
      await sleep(M.DEBUG ? 300 : 1200); await ancrePeinte(W(12, /visualiser autrement/, 0.6)); await shot('visualiseur');
      // 13. « Ajouter plus de données » → recherche « Clients » → « Clients par mois »
      await clic(W(13, /ajouter plus/), dlg().getByText('Ajouter plus de données'));
      const champ = dlg().getByPlaceholder('Rechercher quelque chose');
      await champ.waitFor({ timeout: 10000 }); await ancrePeinte(W(13, /ajouter plus/, 0.4));
      await clic(W(13, /cherche/), champ, { ox: 0.3 });
      await taper(W(13, /cherche/, 0.15), W(13, /cherche/, 0.9), 'Clients');
      const ligne = dlg().getByRole('button', { name: 'table2 icon Clients par mois' });
      await dlg().getByRole('button', { name: /^table2 icon Aerodynamic/ }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => log('liste non filtrée'));
      await ligne.waitFor({ timeout: 10000 }); await ancrePeinte(W(13, /cherche/, 1.1)); await shot('recherche');
      await clic(W(13, /ajoute/, 0, 1), ligne);
      await dlg().getByRole('textbox').first().waitFor().catch(() => {});
      await page.waitForFunction(() => /Clients p/.test(document.querySelector('[role=dialog]')?.innerText || ''), null, { timeout: 15000 });
      await sleep(M.DEBUG ? 300 : 1000); await ancrePeinte(W(13, /ajoute/, 0.5, 1)); await shot('ajoute');
      // 14. les clients s'empilent : survol de la légende « Clients p… » (Metabase grise les autres séries)
      const bd = await dlg().boundingBox();
      const leg = await posTexte(/^Clients p/, { xmin: bd.x + 300, xmax: bd.x + bd.width, ymin: bd.y + 80, ymax: bd.y + 140 });
      if (leg) await survol(W(14, /empilent/), null, { xy: leg }); else log('légende Clients introuvable');
      await shot('clients_empiles');
      // 15. « Combiné » survolé, puis « Paramètres »
      const combo = dlg().getByRole('img', { name: 'Combiné', exact: true });
      await survol(W(15, /combine/), combo, { dy: 0 });
      await clic(W(15, /parametres/), dlg().getByRole('button', { name: 'Paramètres', exact: true }));
      await dlg().getByRole('tab', { name: 'Affichage' }).waitFor({ timeout: 10000 });
      await sleep(M.DEBUG ? 200 : 700); await ancrePeinte(W(15, /parametres/, 0.5)); await shot('parametres');
      const serie = (nom) => dlg().locator(`input[value="${nom}"]`).first();
      const bloc = (nom) => serie(nom).locator('xpath=ancestor::*[.//*[@aria-label="chevrondown icon" or @aria-label="chevronup icon"]][1]');
      await defilerVers(W(15, /chaque serie/), serie('Clients par mois'), 0.8);
      await shot('series');
      // 16. série Clients : couleur sombre, courbe, pointillés, axe à droite
      const pastille = bloc('Clients par mois').getByRole('button', { name: /^#[0-9A-F]{6}$/i }).first();
      await clic(W(16, /pour les clients/), pastille);
      const pop = P().getByTestId('color-selector-popover');
      await pop.waitFor({ timeout: 10000 }); await ancrePeinte(W(16, /pour les clients/, 0.3)); await shot('palette');
      // bleu foncé : la palette 0.65 n'a pas de gris foncé, et aucune barre n'est bleue dans le visualiseur
      let sombre = await pop.getByRole('button').evaluateAll(bs => bs.findIndex(b => (b.getAttribute('aria-label') || '').toUpperCase() === '#227FD2'));
      log('couleur sombre n°', sombre);
      await clic(W(16, /bleu/, 0.35), pop.getByRole('button').nth(Math.max(0, sombre)), { court: true });
      await pop.waitFor({ state: 'hidden', timeout: 3000 }).catch(async () => { await P().keyboard.press('Escape'); });
      await sleep(M.DEBUG ? 200 : 500); await ancrePeinte(W(16, /bleu/, 0.75));
      await clic(W(16, /type d/), bloc('Clients par mois').getByRole('img', { name: /chevron(down|up) icon/ }), { court: true });
      const zone = serie('Clients par mois').locator('xpath=ancestor::*[.//*[text()="Type d’affichage"]][1]');
      await zone.getByRole('button', { name: 'line icon' }).waitFor({ timeout: 10000 }); await ancrePeinte(W(16, /type d/, 0.4));
      // un seul défilement (QA M3) : le bloc entier, jusqu'au bouton « Droite », reste visible pour les trois clics
      const pointilles = zone.locator('xpath=.//*[text()="Style de ligne"]/following::button[2]');
      const droite = zone.getByRole('button', { name: 'Droite', exact: true });
      await defilerVers(dernier + 0.45, zone.getByText('Taille de la ligne'), 0.4);
      await clic(W(16, /courbe/), zone.getByRole('button', { name: 'line icon' }), { court: true });
      await sleep(M.DEBUG ? 200 : 300); await ancrePeinte(Math.max(W(16, /courbe/, 0.3), dernier + 0.05));
      await clic(W(16, /pointill/), pointilles, { court: true }); await shot('pointilles');
      await clic(W(16, /droite/), droite, { court: true });
      await sleep(M.DEBUG ? 200 : 900); await ancrePeinte(W(16, /droite/, 0.5)); await shot('droite');
      // 17. l'axe de droite
      const ax = await posTexte(/^400$/, { xmin: 1000, xmax: 1200 });
      if (ax) await survol(W(17, /a droite/), null, { xy: { x: ax.x + 4, y: ax.y + 120 } });
      // 18. renommer les séries
      const noms = [['Clients par mois', 'Clients']].concat(['Widget', 'Gizmo', 'Gadget', 'Doohickey']
        .map(c => [`${CA}: ${c}`, c]));
      let tr = Math.max(W(18, /series/), dernier + 0.65);
      for (const [ancien, nouveau] of noms) {
        const f = serie(ancien);
        const vu = await f.evaluate(el => { const b = el.getBoundingClientRect(); return b.top > 80 && b.bottom < innerHeight - 20; });
        if (!vu) { await defilerVers(tr - 0.45, f, 0.35); }
        // champs voisins : trajet court (règle 7 assouplie, la cible est juste au-dessus)
        await clickAt(Math.max(tr, dernier + 0.4), f, { ox: 0.85, dur: 0.35, pause: 150 }); dernier = Math.max(tr, dernier + 0.4);
        pos = await M.box(f, 0.85, 0.5);
        await P().keyboard.press('Control+A');
        await taper(dernier + 0.1, dernier + 0.1 + nouveau.length * 0.05, nouveau);
        await P().keyboard.press('Tab');
        tr = dernier + 0.45;
      }
      await sleep(M.DEBUG ? 200 : 600); await ancrePeinte(tr - 0.6); await shot('renommees');
      // 19. onglet « Axes » : libellés
      await clic(W(19, /axe/), dlg().getByRole('tab', { name: 'Axes' }));
      const g = dlg().getByRole('textbox', { name: 'Libellé de l’axe gauche' });
      await g.waitFor({ timeout: 10000 }); await ancrePeinte(W(19, /axe/, 0.4));
      await clic(W(19, /gauche/), g, { ox: 0.3 });
      await taper(W(19, /gauche/, 0.1), W(19, /chiffre/, 0.9), "Chiffre d'affaires"); await P().keyboard.press('Tab');
      const d = dlg().getByRole('textbox', { name: 'Libellé de l’axe droit' });
      await clic(W(19, /droite/), d, { ox: 0.6 });
      await P().keyboard.press('Control+A');
      await taper(W(19, /droite/, 0.1), W(19, /nombre de clients/, 1.0), 'Nombre de clients'); await P().keyboard.press('Tab');
      await sleep(M.DEBUG ? 200 : 600); await ancrePeinte(W(19, /nombre de clients/, 1.3)); await shot('axes');
      // 20. titre, « Sauvegarder », enregistrer le tableau de bord
      const titre = dlg().getByRole('textbox', { name: 'Ajouter un titre' });
      await clic(W(20, /titre/), titre, { ox: 0.5 });
      await P().keyboard.press('Control+A');
      await taper(W(20, /titre/, 0.1), W(20, /clair/, 0.5), "Chiffre d'affaires et clients par mois"); await P().keyboard.press('Enter');
      await clic(W(20, /sauvegarder/), dlg().getByRole('button', { name: 'Sauvegarder', exact: true }));
      await dlg().waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
      await sleep(M.DEBUG ? 300 : 900); await nettoyer(); await ancrePeinte(W(20, /sauvegarder/, 0.6)); await shot('carte_combinee');
      await clicCoupe(W(20, /enregistre/), page.getByRole('button', { name: 'Sauvegarder', exact: true }).first(), {},
        async () => { await page.getByRole('button', { name: 'Modifier le tableau de bord' }).waitFor({ timeout: 20000 }); await cartesPretes(); await nettoyer(); });
      await survol(W(20, /enregistre/, 0.8), null, { xy: { x: 800, y: 860 } });
      await sleep(M.DEBUG ? 200 : 800); await shot('final');
      // positions relevées AU REPOS : pendant le survol d'une série, Metabase masque les graduations de l'autre axe
      const dec = await pointDecembre(); if (!dec) log('point de décembre introuvable (au repos)');
      // 21-22. lecture : le titre de la carte, puis décembre
      await survol(W(21, /repartition/), carte("Chiffre d'affaires et clients").getByText("Chiffre d'affaires et clients par mois").first(), { ox: 0.5 });
      if (dec) {
        await survol(W(22, /decembre/), null, { xy: { x: dec.x, y: dec.y + 60 }, dur: 0.6 });
        await survol(W(22, /decembre/, 0.5), null, { xy: dec, dur: 0.3 });
        await P().mouse.move(dec.x + 2, dec.y + 1, { steps: 2 }); await shot('decembre');
      } else log('point de décembre introuvable');
      // 23. même période : survol du libellé de l'axe des abscisses ; 24. repos
      const axeX = carte('Chiffre d\'affaires et clients').getByText('Date de commande: Mois').first();
      await survol(W(23, /meme periode/), axeX);
      await garer(T(24, 0.3), { x: 800, y: 870 });
    },
    // ---------- 3. méthode 2 : une seule question (SumIf) ----------
    async methode2() {
      const page = P();
      await coupe(T(25, -0.6), `/question/${ids.cartes.ca_cat}`,
        () => page.getByRole('button', { name: /Éditeur/ }).first().waitFor({ timeout: 20000 }));
      await survol(W(25, /question/), page.getByRole('button', { name: /Éditeur/ }).first());
      await clic(W(26, /editeur/), page.getByRole('button', { name: /Éditeur/ }).first());
      const resume = page.getByTestId('aggregate-step'), groupe = page.getByTestId('breakout-step');
      await resume.waitFor({ timeout: 15000 }); await ancrePeinte(W(26, /editeur/, 0.5)); await shot('editeur_c');
      const croix = (loc, txt) => loc.locator('[data-testid=notebook-cell-item], div').filter({ hasText: txt }).getByLabel('close icon').first();
      await clic(W(26, /categorie/), page.getByRole('button', { name: /Catégorie close icon$/ }).getByRole('img', { name: 'close icon' }));
      await groupe.getByText(/Catégorie/).waitFor({ state: 'hidden', timeout: 10000 }); await ancrePeinte(W(26, /categorie/, 0.4));
      await clic(W(26, /somme/), page.getByRole('button', { name: /^Somme de Total close icon$/ }).getByRole('img', { name: 'close icon' }));
      await resume.getByText('Somme de Total').waitFor({ state: 'hidden', timeout: 10000 }); await ancrePeinte(W(26, /somme/, 0.4));
      await shot('sans_categorie');
      // 27. Expression personnalisée : SumIf
      await ouvrirExpression(W(27, /nouvelle/), W(27, /expression/), resume);
      await taper(W(27, /sumif|sum if|seum/), W(27, /doohickey|do\W*hick/, 0.8), 'SumIf([Total], [Produit → Catégorie] = "Doohickey")', { mots: true });
      await shot('sumif');
      await nommer(W(28, /nomme/), W(28, /doohickey|do\W*hick/, 0.3), 'Doohickey', resume);
      // les trois autres catégories : coupe sèche (gestes réels, hors tempo)
      const tc = Math.max(W(28, /de meme/), dernier + 0.05); await at(tc);
      const f = Math.ceil(tc * 30) / 30; ANC(+(f - 0.026).toFixed(3));
      for (const c of ['Gadget', 'Gizmo', 'Widget']) {
        await resume.getByLabel('add icon').first().click();
        await exprPerso().click();
        await editeurExpr().waitFor({ timeout: 10000 }); await editeurExpr().click();
        await page.keyboard.insertText(`SumIf([Total], [Produit → Catégorie] = "${c}")`);
        await nomChamp().click(); await page.keyboard.insertText(c);
        await termine().click(); await resume.getByText(c, { exact: true }).waitFor({ timeout: 10000 });
      }
      await page.mouse.move(pos.x, pos.y); await peint(); ANC(+(f - 0.003).toFixed(3)); await shot('quatre_sumif');
      // 29. Distinct([Client]) « Clients »
      await ouvrirExpression(W(29, /puis/), W(29, /puis/, 0.9), resume, true);
      await taper(W(29, /distinct/), W(29, /client/, 0.6, 1), 'Distinct([Client])', { mots: true });
      await nommer(W(29, /nomme/), W(29, /client/, 0.3, 2), 'Clients', resume);
      await shot('cinq_metriques');
      // 30. Visualiser
      await clicCoupe(W(30, /visualise/), page.getByRole('button', { name: 'Visualiser', exact: true }), {},
        () => page.locator('.echarts-for-react, [data-testid=query-visualization-root] svg').first().waitFor({ timeout: 30000 }));
      await sleep(M.DEBUG ? 300 : 800); await nettoyer(); await shot('visualise_c');
      await survol(W(30, /colonne/), null, { xy: { x: 400, y: 146 } });
      // 31. l'empilement hérité : les clients en fine tranche au sommet (survol de la légende : Metabase grise le reste)
      const legC = await posTexte(/^Clients$/, { ymax: 170, xmin: 20, xmax: 700 });
      if (legC) await survol(W(31, /clients/), null, { xy: legC }); else log('légende Clients (C) introuvable');
      await shot('empile_herite');
      // 32. réglages, onglet Données, « … » de la série Clients
      await clic(W(32, /reglages/), page.getByTestId('viz-settings-button'));
      await page.getByRole('tab', { name: 'Données' }).waitFor({ timeout: 10000 }); await ancrePeinte(W(32, /reglages/, 0.4));
      await clic(W(32, /donne/), page.getByRole('tab', { name: 'Données' }));
      const item = page.getByRole('button', { name: /^grabber icon #[0-9A-F]{6} Clients( chevrondown icon)? ellipsis icon close icon$/ });
      await item.waitFor({ timeout: 10000 }); await ancrePeinte(W(32, /donne/, 0.4));
      await clic(W(32, /serie +client/), item.getByRole('button', { name: 'ellipsis icon' }));
      const d = page.getByRole('dialog').filter({ visible: true }).last();
      await d.getByRole('button', { name: 'line icon' }).waitFor({ timeout: 10000 }); await ancrePeinte(W(32, /serie +client/, 0.4)); await shot('popover_c');
      // 33. courbe, pointillés, Droite
      await clic(W(33, /courbe/), d.getByRole('button', { name: 'line icon' }), { court: true });
      await sleep(M.DEBUG ? 200 : 600); await ancrePeinte(W(33, /courbe/, 0.4));
      const pt = d.locator('xpath=.//*[text()="Style de ligne"]/following::button[2]');
      await clic(W(33, /pointill/), pt, { court: true });
      const dr = d.getByRole('button', { name: 'Droite', exact: true });
      await defilerVers(W(33, /pointill/, 0.5), dr, 0.5);
      await clic(W(33, /droite/), dr, { court: true });
      await sleep(M.DEBUG ? 300 : 900); await ancrePeinte(W(33, /droite/, 0.5)); await shot('droite_c');
      // 34. fermer le popover ; légende Clients ; la liste des métriques (une par catégorie)
      await at(Math.max(T(34, 0.1), dernier + 0.05)); await page.keyboard.press('Escape'); await ancrePeinte(Math.max(T(34, 0.2), dernier + 0.05));
      const legC2 = await posTexte(/^Clients$/, { ymax: 170, xmin: 400 });
      if (legC2) await survol(W(34, /meme graphique/, 0.4), null, { xy: legC2 });
      await survol(W(34, /une expression/), page.getByRole('button', { name: /^grabber icon #[0-9A-F]{6} Doohickey/ }), { ox: 0.3 });
      await survol(W(34, /a completer/), page.getByRole('button', { name: /^grabber icon #[0-9A-F]{6} Widget/ }), { ox: 0.3 });
      await shot('fin_c');
    },
    // ---------- 4. bonnes pratiques, SQL, conclusion (sur le graphique combiné du tableau de bord) ----------
    async conclusion() {
      await coupe(T(35, -0.6), `/dashboard/${ids.dash}`, () => cartesPretes());
      const c = carte("Chiffre d'affaires et clients");
      await survol(W(35, /deux unites/), null, { xy: await M.box(c, 0.5, 0.06) });
      await survol(W(35, /second axe/), c.getByText('Nombre de clients').first());
      await survol(W(36, /nommez/), c.getByText("Chiffre d'affaires", { exact: true }).first());
      await survol(W(36, /deux axes/), c.getByText('Nombre de clients').first());
      await survol(W(36, /courbe/), c.getByText('Clients', { exact: true }).first());
      await garer(T(38, 0.2), { x: 800, y: 875 });
      await shot('fin');
      await at(M.cfg.montage.duree - 0.5); anchor(M.cfg.montage.duree - 0.5);
    },
  };
};
