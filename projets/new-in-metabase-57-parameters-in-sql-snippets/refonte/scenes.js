/**
 * Refonte « Extraits SQL » (Avancé, rang final 08) : démo réelle, Metabase 0.65.9.4 en français, plein cadre 1333×750 CSS
 * (dpr 1,8 : même échelle que la démo des paramètres reprise de la vidéo livrée).
 * Pas de vidéo d'origine : chaque instant vient de la VOIX de la démo (temps local de la démo, 0 = début de d1).
 *   T(id, d)     = début de la réplique id (temps.json) + d ;
 *   W(id, re, d) = début du premier mot de la réplique id qui correspond à re (mots.json, Whisper de la voix), sinon T(id, d).
 * Scènes : mise en place (sans tempo) → creer (d1-d6) → requete2 (d7-d9) → modifier (d10-d12) → suivi (d13-d14).
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { at, shot, sleep, log, vis } = M;
  const P = () => M.page;
  const lire = (f) => { const p = path.join(__dirname, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
  const ids = lire('ids.json');
  const SB = lire('storyboard.json');
  const TEMPS = lire('temps.json') || {};
  const MOTS = lire('mots.json');
  const DEMO = SB.phrases.filter(p => p.partie === 'demo');
  const ORDRE = DEMO.map(p => p.id);
  const debut = (n) => TEMPS[n] != null ? TEMPS[n] : (DEMO.find(p => p.id === n).t - DEMO[0].t);
  const finP = (n) => { const k = ORDRE.indexOf(n); return k + 1 < ORDRE.length ? debut(ORDRE[k + 1]) : debut(n) + 6; };
  const T = (n, d = 0) => +(debut(n) + d).toFixed(3);
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function W(n, re, d = 0, k = 0) {
    if (MOTS) {
      const a = debut(n) - 0.3, b = finP(n) + 0.3;
      const m = MOTS.filter(([w, s]) => s >= a && s <= b && re.test(norm(w)));
      if (m[k]) return +(m[k][1] + d).toFixed(3);
      log(`mot ${re} absent de ${n} : défaut`);
    }
    return T(n, d);
  }
  // ---- ancres monotones : un geste part au plus tôt après le précédent ----
  let DERN = 0;
  const RETARDS = [];
  const place = (t, dur, quoi) => { const t2 = Math.max(t, DERN + dur + 0.05); if (t2 > t + 0.05) RETARDS.push({ quoi, voulu: +t.toFixed(2), reel: +t2.toFixed(2) }); DERN = t2; return t2; };
  async function clic(t, loc, o = {}) { const dur = o.dur ?? 0.7; const t2 = place(t, dur, o.quoi || 'clic'); await M.clickAt(t2, loc, { ...o, dur }); }
  async function survol(t, loc, o = {}) { const dur = o.dur ?? 0.7; const t2 = place(t, dur, o.quoi || 'survol'); await M.hoverAt(t2, loc, { ...o, dur }); }
  /** frappe lettre par lettre ; echap = fermer l'autocomplétion de l'éditeur SQL à la fin (JAMAIS dans une fenêtre : Échap la ferme) */
  async function taper(t, texte, ms = 45, echap = false) {
    const t2 = place(t, 0, 'frappe'); await at(t2); M.anchor(t2);
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(ms); }
    if (echap) await P().keyboard.press('Escape');
    DERN = t2 + texte.length * ms / 1000; M.anchor(DERN);
  }
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))).catch(() => {});

  // ---- éléments ----
  const editeur = () => P().locator('.cm-content').first();
  const ligne = (txt) => P().locator('.cm-line').filter({ hasText: txt }).first();
  const panneau = () => P().locator('aside, [data-testid="sidebar-right"]').filter({ hasText: 'Extraits de code' }).filter({ visible: true }).last();
  const itemExtrait = () => panneau().getByText('grosses commandes', { exact: true }).first();
  const fen = () => P().getByRole('dialog').filter({ visible: true }).filter({ has: P().getByRole('button', { name: /^(Sauvegarder|Annuler|Fermer|Terminé)$/ }) }).last();
  const btnExecuter = () => P().getByRole('button', { name: /Obtenir une réponse|Actualiser/ }).filter({ visible: true }).first();
  const btnSauver = () => P().getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();

  /** IA masquée (aucune fonction IA dans cette vidéo) : boutons Metabot, « Explorer les résultats », invite de génération */
  // (CSP de Metabase : pas de balise <style> injectée ; styles posés élément par élément, à chaque mutation)
  const sansIA = () => P().evaluate(() => {
    const f = () => {
      document.querySelectorAll('[aria-label="Demander à Metabot"], [aria-label^="Discuter avec Metabot"], .cm-placeholder')
        .forEach(e => { if (e.style.visibility !== 'hidden') e.style.visibility = 'hidden'; });
      document.querySelectorAll('button').forEach(b => { if (/Explorer les résultats|Metabot/.test(b.textContent) && b.style.visibility !== 'hidden') b.style.visibility = 'hidden'; });
      // entrée « Exploration IA » du menu « Nouveau » : retirée (le menu se resserre)
      document.querySelectorAll('[role=menuitem], [role=menu] a, [role=menu] button').forEach(b => { if (/^\s*Exploration IA\s*$/.test(b.textContent) && b.style.display !== 'none') b.style.display = 'none'; });
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  });
  /** panneau de référence des données (ouvert d'office avec l'éditeur) : fermé */
  async function fermerReference() {
    const ref = P().getByText(/^\d+ tables$/).filter({ visible: true });
    if (await ref.first().isVisible().catch(() => false)) {
      await P().locator('aside, [data-testid="sidebar-right"]').filter({ has: ref }).getByRole('button', { name: 'Fermer' }).first().click({ timeout: 3000 }).catch(async () => { await P().getByLabel('En savoir plus sur vos données').click({ timeout: 3000 }).catch(() => log('panneau de référence non fermé')); });
      await sleep(500);
    }
  }
  async function ouvrirExtraits() {
    if (!(await panneau().isVisible().catch(() => false))) { await P().getByLabel('Extraits SQL').click(); }
    await panneau().waitFor({ timeout: 8000 });
  }
  /** rectangle (px CSS) d'un morceau de texte dans une ligne de l'éditeur */
  const rectTexte = (txt) => P().evaluate((txt) => {
    const l = [...document.querySelectorAll('.cm-line')].find(e => e.textContent.includes(txt));
    const i0 = l.textContent.indexOf(txt), i1 = i0 + txt.length;
    const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); let n, pos = 0, r = document.createRange(), a = false;
    while ((n = w.nextNode())) {
      const L = n.textContent.length;
      if (!a && i0 < pos + L) { r.setStart(n, i0 - pos); a = true; }
      if (a && i1 <= pos + L) { r.setEnd(n, i1 - pos); break; }
      pos += L;
    }
    const b = r.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height };
  }, txt);

  return {
    async miseEnPlace() {
      const page = P();
      await page.goto(M.cfg.base + `/question/${ids.question_b}`);
      await sansIA();
      await page.getByText(/^Affichage de \d+ lignes?$/).waitFor({ timeout: 30000 });
      const ouvrir = page.getByText(/Ouvrir l.éditeur/i).first();
      if (await vis(ouvrir)) await ouvrir.click();
      await editeur().waitFor({ timeout: 20000 });
      await fermerReference();
      await ouvrirExtraits();
      await M.moveTo(860, 560, 0.1);
      await sleep(800); await peint();
      M.recaler(0); M.anchor(0);
      await shot('depart');
    },

    async creer() {
      const page = P();
      // d1 : la condition écrite à la main
      const r = await rectTexte('ORDERS.TOTAL >= 100');
      await survol(W('d1', /main/, -0.2), null, { xy: { x: r.x + r.w / 2, y: r.y + r.h + 6 }, dur: 0.9 });
      // d2 : sélection à la souris, clic droit, « Enregistrer comme extrait de code »
      let t = place(W('d2', /selectionne/, 0.1), 0.6, 'selection');
      await at(t - 0.6); M.anchor(t - 0.6);
      await M.moveTo(r.x + 1, r.y + r.h / 2, M.DEBUG ? 0.05 : 0.6); M.anchor(t);
      await page.mouse.down(); await sleep(60);
      await M.moveTo(r.x + r.w - 1, r.y + r.h / 2, M.DEBUG ? 0.05 : 0.7);
      await page.mouse.up(); DERN = t + 0.8; M.anchor(DERN);
      await shot('selection');
      t = place(W('d2', /cli/, 0.2), 0.35, 'clic droit');
      await at(t - 0.35);
      await M.moveTo(r.x + r.w * 0.55, r.y + r.h / 2, M.DEBUG ? 0.05 : 0.35); M.anchor(t);
      await page.mouse.click(r.x + r.w * 0.55, r.y + r.h / 2, { button: 'right' });
      const item = page.getByText('Enregistrer comme extrait de code', { exact: true }).filter({ visible: true }).first();
      await item.waitFor({ timeout: 5000 });
      await shot('menu');
      await clic(W('d2', /enregistrer/, 0.5), item, { dur: 0.6 });
      await fen().waitFor({ timeout: 8000 });
      await peint(); M.anchor(DERN + 0.2);
      // d3 : nom, description, sauvegarder
      await clic(W('d3', /nom/, 0), fen().getByPlaceholder('Clients actuels'), { dur: 0.6 });
      await taper(DERN + 0.1, 'grosses commandes', 40);
      await clic(W('d3', /description/, 0.1), fen().getByPlaceholder(/optionnel/), { dur: 0.5 });
      await taper(DERN + 0.1, 'Seuil fixé par la finance', 35);
      await shot('fenetre');
      await clic(W('d3', /sauvegarde/, 0.1), fen().getByRole('button', { name: 'Sauvegarder' }), { dur: 0.6 });
      await fen().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
      await itemExtrait().waitFor({ timeout: 8000 });
      await peint(); M.anchor(DERN + 0.3); DERN += 0.3;
      // d4 : la balise dans l'éditeur, puis l'extrait dans le panneau
      const rb = await rectTexte('{{snippet: grosses commandes}}');
      await survol(W('d4', /balise/, 0), null, { xy: { x: rb.x + rb.w / 2, y: rb.y + rb.h + 8 }, dur: 0.6 });
      await survol(W('d4', /panneau/, 0), itemExtrait(), { dur: 0.8, ox: 0.6 });
      await shot('balise');
      // d5 : l'œil (aperçu de la requête complète)
      await clic(W('d5', /œil|oeil/, 0), page.getByLabel('Prévisualiser la requête'), { dur: 0.8 });
      await peint(); await shot('apercu');
      // fermer l'aperçu à la fin de la réplique
      const fermer = fen().getByRole('button', { name: /Fermer|Terminé|Close/ }).first();
      await clic(T('d6', -0.5), fermer, { dur: 0.6, quoi: 'fermer aperçu' });
      await fen().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      // d6 : exécuter, puis remplacer la question d'origine
      await clic(T('d6', 0.2), btnExecuter(), { dur: 0.7 });
      await page.getByText(/^Affichage de \d+ lignes?$/).waitFor({ timeout: 20000 });
      await peint(); M.anchor(DERN + 0.4); DERN += 0.4;
      await clic(W('d6', /remplace/, 0), btnSauver(), { dur: 0.8 });
      await fen().waitFor({ timeout: 8000 });
      await shot('remplacer');
      await clic(DERN + 0.9, fen().getByRole('button', { name: 'Sauvegarder' }), { dur: 0.5 });
      await fen().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
      await peint(); M.anchor(DERN + 0.3);
    },

    async requete2() {
      const page = P();
      // d7 : Nouveau > Requête SQL, panneau des extraits, début de la requête
      await clic(T('d7', 0.1), page.getByRole('button', { name: /Nouveau/ }).first(), { dur: 0.8 });
      const sql = page.getByText('Requête SQL', { exact: true }).filter({ visible: true }).first();
      await clic(DERN + 0.6, sql, { dur: 0.5 });
      await editeur().waitFor({ timeout: 15000 });
      await sleep(600);
      await fermerReference();
      if (await panneau().isVisible().catch(() => false)) await survol(DERN + 0.5, page.getByLabel('Extraits SQL'), { dur: 0.6, quoi: 'panneau extraits (déjà ouvert)' });
      else await clic(DERN + 0.5, page.getByLabel('Extraits SQL'), { dur: 0.6, quoi: 'panneau extraits' });
      await panneau().waitFor({ timeout: 8000 });
      await clic(DERN + 0.4, editeur(), { dur: 0.5, ox: 0.3, oy: 0.1, quoi: 'éditeur' });
      await taper(Math.max(W('d7', /ecris/, 0.2), DERN + 0.2), 'SELECT COUNT(*) FROM ORDERS WHERE ', 45, true);
      await shot('debut');
      // d8 : un clic sur le nom de l'extrait l'insère
      await clic(W('d8', /clic/, 0.15), itemExtrait(), { dur: 0.8, ox: 0.5 });
      await peint(); await shot('insere');
      // d9 : exécuter (résultat visible au début de d9), enregistrer
      await clic(Math.max(T('d8', 0) + 2.2, DERN + 0.5), btnExecuter(), { dur: 0.7, quoi: 'exécuter 2' });
      await page.getByText(/^5\s?755$/).filter({ visible: true }).first().waitFor({ timeout: 20000 }).catch(() => log('5 755 non vu'));
      await peint(); M.anchor(DERN + 0.4); DERN += 0.4;
      await clic(W('d9', /enregistre/, 0), btnSauver(), { dur: 0.8 });
      await fen().waitFor({ timeout: 8000 });
      await clic(DERN + 0.4, fen().getByRole('textbox').first(), { dur: 0.5, quoi: 'nom' });
      await taper(DERN + 0.1, 'Nombre de grosses commandes', 35);
      await clic(DERN + 0.4, fen().getByRole('button', { name: 'Sauvegarder' }), { dur: 0.6, quoi: 'sauver 2' });
      await fen().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
      await peint(); M.anchor(DERN + 0.3);
      await shot('enregistree');
    },

    async modifier() {
      const page = P();
      // d10 : la règle change (survol de l'extrait)
      await survol(T('d10', 0.6), itemExtrait(), { dur: 0.9, ox: 0.5 });
      // d11 : déplier, « Modifier », 100 -> 120, sauvegarder
      const chevron = panneau().locator('[aria-label*="chevron" i], .Icon-chevrondown, svg[class*="chevron"]').filter({ visible: true }).first();
      let cible = chevron;
      if (!(await chevron.isVisible().catch(() => false))) {
        const b = await itemExtrait().boundingBox(); const pb = await panneau().boundingBox();
        cible = null; await clic(W('d11', /deplie/, 0.1), null, { xy: { x: pb.x + pb.width - 22, y: b.y + b.height / 2 }, dur: 0.7, quoi: 'chevron' });
      }
      if (cible) await clic(W('d11', /deplie/, 0.1), cible, { dur: 0.7, quoi: 'chevron' });
      const modif = panneau().getByText('Modifier', { exact: true }).filter({ visible: true }).first();
      await modif.waitFor({ timeout: 5000 });
      await shot('deplie');
      await clic(W('d11', /modifi/, 0.3), modif, { dur: 0.6 });
      await fen().waitFor({ timeout: 8000 });
      const zone = fen().locator('textarea, .cm-content').first();
      await zone.waitFor({ timeout: 5000 });
      // sélectionner « 100 » (double-clic) puis taper 120
      const box = await zone.boundingBox();
      const pos = await zone.evaluate((e) => {
        if (e.tagName === 'TEXTAREA') return null;
        const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const i = n.textContent.indexOf('100'); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 3); const b = r.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; } }
        return null;
      });
      const t100 = W('d11', /devient/, -0.4);
      if (pos) {
        await survol(t100 - 0.15, null, { xy: pos, dur: 0.6, quoi: '100' });
        await page.mouse.dblclick(pos.x, pos.y);
      } else {
        // textarea : placer le curseur à la fin, effacer « 100 »
        await clic(t100, zone, { dur: 0.6, ox: 0.25, oy: 0.2, quoi: 'zone' });
        await page.keyboard.press('Control+End');
        for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowLeft');
      }
      await sleep(250);
      await taper(Math.max(W('d11', /devient/, 0.3), DERN + 0.2), '120', 120);
      await shot('modif');
      await clic(W('d11', /sauvegarde/, 0.1), fen().getByRole('button', { name: 'Sauvegarder' }), { dur: 0.7 });
      await fen().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => {});
      await peint(); M.anchor(DERN + 0.2);
      // d12 : exécuter de nouveau -> 3 326
      await clic(W('d12', /execute/, 0), btnExecuter(), { dur: 0.8 });
      await page.getByText(/^3\s?326$/).filter({ visible: true }).first().waitFor({ timeout: 20000 }).catch(() => log('3 326 non vu'));
      await peint(); M.anchor(DERN + 0.4); DERN += 0.4;
      await shot('nouveau_total');
    },

    async suivi() {
      const page = P();
      // d13 : ouvrir la première question par la recherche (le fil d'Ariane affiche « Démarré depuis … » après la modification)
      await clic(Math.max(T('d12', 3.5), DERN + 0.6), page.getByLabel('Search', { exact: true }).filter({ visible: true }).first(), { dur: 0.8, quoi: 'recherche' });
      await sleep(400);
      // « Récents » de la palette de recherche : la question ouverte au début de la prise (pas de frappe)
      const q = page.getByRole('listbox').getByRole('option', { name: 'Grosses commandes par catégorie' }).filter({ visible: true }).first();
      await q.waitFor({ timeout: 15000 });
      await peint(); await shot('resultats_recherche');
      await clic(DERN + 0.7, q, { dur: 0.6, ox: 0.3, quoi: 'question 1' });
      const quitter = page.getByRole('button', { name: /Quitter|Ignorer|Abandonner/ }).filter({ visible: true }).first();
      if (await quitter.waitFor({ timeout: 1500 }).then(() => true).catch(() => false)) { log('CONFIRMATION de sortie affichée'); await shot('confirmation'); await quitter.click(); }
      await page.getByText(/^Affichage de \d+ lignes?$/).waitFor({ timeout: 20000 });
      await peint(); M.anchor(DERN + 0.5); DERN += 0.5;
      await shot('suivi');
      const c = page.getByText(/^1\s?136$/).filter({ visible: true }).first();
      await survol(Math.max(W('d13', /categorie/, 0), DERN + 0.3), c, { dur: 0.8, dx: 30 });
      // d14 : reste sur le résultat ; fin de la démo
      await at(T('d14', 0) + 6.5); M.anchor(T('d14', 0) + 6.5);
      fs.writeFileSync(path.join(__dirname, M.DEBUG ? 'retards.debug.json' : 'retards.json'), JSON.stringify(RETARDS, null, 1));
    },
  };
};
