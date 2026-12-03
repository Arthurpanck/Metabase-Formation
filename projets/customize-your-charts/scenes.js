/**
 * Scénario de « Paramétrer et personnaliser un graphique » (création originale, Metabase 0.65.8 en français,
 * édition libre). Pas de vidéo d'origine : la chronologie vient de plan.py -> storyboard.json (créneau de chaque
 * réplique, estimé puis réel après la voix) et chaque geste est accroché à un MOT de sa réplique : W(id, 'mot').
 *   - avant la voix : position du mot dans le texte, proportionnelle au créneau de la réplique ;
 *   - après la voix : instant réel du mot (travail/customize-your-charts/mots.json, Whisper medium, mots horodatés).
 *
 * 0      attente   « Ventes mensuelles » (barres brutes) derrière les cartes d'introduction
 * 1      reglages  roue dentée, onglets Données / Affichage / Axes, menu « … » d'une série
 * 2      format    Mise en forme : Devise, Euro, libellé, décimales ; puis Taux de remise en Pourcentage
 * 3      series    Résumer + Nombre de lignes = 2e série, renommer, courbe sur l'axe de droite, couleur ;
 *                   Ventes mensuelles par catégorie en Empiler - 100%
 * 4      axes      Ligne d'objectif, Courbe de tendance, valeurs, libellé de l'axe X, réglages de l'axe Y
 * 5      tableau   Colonnes (œil), mini diagramme en barres, mise en forme conditionnelle (Note < 3, ligne rouge)
 * 6      autres    camembert (Données / Affichage), Nombre (Couleurs conditionnelles)
 * 7      fin       tableau de bord « Revue mensuelle des ventes », cartes récapitulatives
 */
const fs = require('fs'), path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const SB = JSON.parse(fs.readFileSync(path.join(__dirname, 'storyboard.json')));
  const PH = Object.fromEntries(SB.phrases.map(p => [p.id, p]));
  // texte final (script_fr.json, même ordre que le plan) sinon brouillon du storyboard
  const sp = path.join(__dirname, 'script_fr.json');
  const TXT = Object.fromEntries(SB.phrases.map(p => [p.id, p.texte]));
  if (fs.existsSync(sp)) JSON.parse(fs.readFileSync(sp)).repliques.forEach((r, i) => { if (SB.phrases[i]) TXT[SB.phrases[i].id] = r.texte_oral || r.texte; });
  const mp = path.join(__dirname, '../../travail/customize-your-charts/mots.json');
  const MOTS = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp)) : null;
  const norm = s => [...s].map(c => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()).join('');
  const nmot = s => norm(s).replace(/[^a-z0-9]/g, '');
  /** instant du mot `mot` (début du mot, occurrence `occ`) dans la réplique `id`, + dt */
  function W(id, mot, dt = 0, occ = 0) {
    if (Array.isArray(mot)) {   // plusieurs graphies (chiffres à l'écrit, lettres à l'oral) : la première trouvée
      const txt = norm(TXT[id]);
      const ok = mot.find(m => (MOTS && MOTS[id] ? MOTS[id].some(w => nmot(w.w).startsWith(nmot(m))) : txt.includes(norm(m))));
      return W(id, ok || mot[0], dt, occ);
    }
    const p = PH[id]; if (!p) throw new Error('réplique inconnue ' + id);
    let a = p.t, b = Math.max(p.t + 0.5, p.fin - 0.3);
    if (MOTS && MOTS[id] && MOTS[id].length) {
      // racine du mot (Whisper : « sauvegarder » pour « Sauvegardez », « décimal » pour « décimale »…)
      const m0 = nmot(mot.split(/[\s'’]+/)[0]); const cible = m0.slice(0, Math.max(Math.min(3, m0.length), m0.length - 2)); let k = 0;
      for (const w of MOTS[id]) if (cible && nmot(w.w).startsWith(cible)) { if (k++ === occ) return +(w.s + dt).toFixed(2); }
      M.log(`mot introuvable dans la voix : ${id} « ${mot} »`);
      a = MOTS[id][0].s; b = MOTS[id][MOTS[id].length - 1].e;      // repli : position dans la durée réellement parlée
    }
    const txt = norm(TXT[id]); let i = -1, from = 0;
    for (let k = 0; k <= occ; k++) { i = txt.indexOf(norm(mot), from); if (i < 0) break; from = i + 1; }
    if (i < 0) { M.log(`mot introuvable dans le texte : ${id} « ${mot} »`); i = 0; }
    return +(a + (i / txt.length) * (b - a) + dt).toFixed(2);
  }
  const T = id => PH[id].t, F = id => PH[id].fin;

  /** nettoyage permanent : Metabot, infobulles Mantine (« Part »…), fenêtre d'accueil des questions enregistrées */
  async function nettoyer() {
    await P().evaluate(() => {
      const f = () => {
        document.querySelectorAll('button[aria-label^="Discuter avec Metabot"]').forEach(e => { e.style.visibility = 'hidden'; });
        document.querySelectorAll('.mb-mantine-Tooltip-tooltip').forEach(e => { e.style.display = 'none'; });
        // URL du site (« http://localhost:3000 ») de la page Admin > Général : rendue invisible (aucune URL à l'écran)
        document.querySelectorAll('input').forEach(i => { if (/localhost/.test(i.value)) i.style.color = 'transparent'; });
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) if (/[\u0000-\u0008]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\u0000/g, '\u202f').replace(/[\u0001-\u0008]/g, '');
        // traduction 0.65.8 de « On » dans « Afficher les points sur les lignes » : « Auto / Le / Désactivé »
        const w2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w2.nextNode(); n; n = w2.nextNode()) if (n.nodeValue === 'Le') {
          let e = n.parentElement; for (let k = 0; k < 4 && e; k++, e = e.parentElement)
            if (e.textContent.includes('Désactivé') && e.textContent.includes('Auto') && e.textContent.length < 40) { n.nodeValue = 'Activé'; break; }
        }
      };
      f(); if (!window.__net) { window.__net = new MutationObserver(f); window.__net.observe(document.body, { childList: true, subtree: true, characterData: true }); }
    });
  }
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
  const gear = () => P().getByRole('button', { name: 'gear icon' }).last();
  async function roue(t, o = {}) {
    await clickAt(t, gear(), o);
    await moveTo(230, 175, M.DEBUG ? 0.05 : 0.35);
  }
  const onglet = n => P().getByRole('tab', { name: n, exact: true });
  const serieBtn = n => P().getByRole('button', { name: new RegExp('#\\S+ ' + n + ' ellipsis icon') }).first();
  const serie = n => serieBtn(n).getByRole('button', { name: 'ellipsis icon' });
  const pop = () => P().locator('.mb-mantine-Popover-dropdown, [data-position][role="dialog"]').last();
  const chart = () => P().locator('main .echarts-for-react, main [data-testid="chart-container"]').first();
  async function surGraphe(t, fx, fy, o = {}) {
    const b = await chart().boundingBox();
    await hoverAt(t, null, { xy: { x: b.x + b.width * fx, y: b.y + b.height * fy }, dur: o.dur ?? 0.7 });
  }

  /** élément de légende (le nom figure aussi dans le fil d'Ariane et en titre d'axe : on prend le plus haut sous l'en-tête) */
  async function legende(txt) {
    const l = P().locator('main').getByText(txt, { exact: true });
    const ys = await l.evaluateAll(els => els.map(e => e.getBoundingClientRect().y));
    const k = ys.map((y, i) => [y, i]).filter(([y]) => y > 120).sort((a, b) => a[0] - b[0])[0];   // sous le fil d'Ariane, au-dessus du titre d'axe
    return l.nth(k ? k[1] : 0);
  }
  /** saisie lettre par lettre dans le champ qui a le focus (remplace son contenu) */
  async function saisir(t, texte, ms = 70) {
    await at(t); anchor(t);
    await P().keyboard.press('Control+a');
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(ms); }
    anchor(t + texte.length * ms / 1000);
  }
  /** clic dans un champ, saisie, validation par Tab (le réglage s'applique à la perte du focus) */
  async function champ(t, loc, texte, o = {}) {
    await clickAt(t, loc, { dur: o.dur ?? 0.5 });
    await saisir(t + 0.25, texte, o.ms ?? 70);
    if (o.tab !== false) { await P().keyboard.press('Tab'); await P().evaluate(() => document.activeElement && document.activeElement.blur()); }
    await peint(); anchor(t + 0.3 + texte.length * (o.ms ?? 70) / 1000);
  }
  /** Sauvegarder → fenêtre « Enregistrer la question » (« Enregistrer les modifications » coché) → Sauvegarder */
  async function sauver(t, t2) {
    const page = P();
    await clickAt(t, page.getByRole('button', { name: 'Sauvegarder' }).first(), { dur: 0.6 });
    const dlg = page.getByRole('dialog').filter({ hasText: 'Enregistrer la question' });
    await dlg.getByRole('button', { name: 'Sauvegarder' }).waitFor();
    await peint(); anchor(t + 0.2);
    await clickAt(t2, dlg.getByRole('button', { name: 'Sauvegarder' }), { dur: 0.45 });
    await dlg.waitFor({ state: 'hidden' });
    await moveTo(1180, 690, M.DEBUG ? 0.05 : 0.3);
    await page.getByText('Modifié il y a').first().waitFor({ timeout: 15000 }).catch(() => {});
    await peint(); anchor(t2 + 0.3);
  }
  /** coupe : ouvre une page (hors tempo), attend son rendu, puis recale l'horloge sur t */
  async function ouvrir(t, url, attendu, repos = null) {
    const page = P();
    await at(t - 0.1);
    if (repos) await moveTo(repos.x, repos.y, 0.05);
    anchor(t - 0.02);
    await page.goto(M.cfg.base + url);
    await nettoyer();
    const ce = page.getByRole('button', { name: 'Commencer à explorer' });
    await Promise.race([ce.waitFor({ timeout: 2500 }).then(() => ce.click()).catch(() => {}), sleep(2500)]);
    await attendu().waitFor({ timeout: 30000 });
    await sleep(500); await peint(); anchor(t); M.recaler(t);
  }
  const question = (t, id, attendu, repos) => ouvrir(t, '/question/' + id, attendu || (() => chart()), repos);
  /** choisit une option dans une liste déroulante Mantine ouverte */
  const option = n => P().getByRole('option', { name: n, exact: true }).last();
  const fermer = async t => { await at(t); await P().keyboard.press('Escape'); await peint(); anchor(t); };

  return {
    async attente() {
      const page = P();
      await page.goto(M.cfg.base + '/question/' + ids.ventes);
      await nettoyer();
      const ce = page.getByRole('button', { name: 'Commencer à explorer' });
      await Promise.race([ce.waitFor({ timeout: 4000 }).then(() => ce.click()).catch(() => {}), sleep(4000)]);
      await chart().waitFor({ timeout: 30000 });
      await sleep(1000);
      await moveTo(1180, 690, 0.05);
      M.recaler(0); anchor(0); await shot('depart');
    },

    // 1. où sont les réglages
    async reglages() {
      const page = P();
      await surGraphe(W('ventes', 'chiffre'), 0.55, 0.75, { dur: 1.0 });
      await surGraphe(W('ventes', 'barres'), 0.86, 0.7, { dur: 1.0 });
      await roue(W('roue', 'roue'), { dur: 0.9 });
      await onglet('Données').waitFor(); await peint(); anchor(W('roue', 'roue', 0.25)); await shot('panneau');
      await hoverAt(W('onglets', 'Données'), onglet('Données'), { dur: 0.6 });
      await hoverAt(W('onglets', 'Affichage'), onglet('Affichage'), { dur: 0.5 });
      await hoverAt(W('onglets', 'Axes'), onglet('Axes'), { dur: 0.5 });
      await hoverAt(W('visualisation', 'Visualisation'), page.getByRole('button', { name: 'Visualisation', exact: true }).last(), { dur: 0.8 });
      await hoverAt(W('visualisation', 'onglets'), onglet('Affichage'), { dur: 0.8 });
      await hoverAt(W('serie_menu', 'série'), serieBtn('Somme de Montant'), { dur: 0.7, ox: 0.4 });
      await clickAt(W('serie_menu', 'menu'), serie('Somme de Montant'), { dur: 0.6 });
      await onglet('Mise en forme').waitFor(); await peint(); anchor(W('serie_menu', 'menu', 0.2));
      await hoverAt(W('serie_menu', 'style'), onglet('Style'), { dur: 0.6 });
      await hoverAt(W('serie_menu', 'format'), onglet('Mise en forme'), { dur: 0.5 });
      await shot('menu_serie');
    },

    // 2. format des nombres
    async format() {
      const page = P();
      await clickAt(W('devise', 'Mise en forme'), onglet('Mise en forme'), { dur: 0.5 });
      const style = page.getByRole('textbox', { name: 'Style', exact: true }).first();
      await style.waitFor(); await peint(); anchor(W('devise', 'Mise en forme', 0.2));
      await clickAt(W('devise', 'Normal'), style, { dur: 0.6 });
      await option('Devise').waitFor(); await peint(); anchor(W('devise', 'Normal', 0.2));
      await clickAt(W('devise', 'Devise', 0.1, 0), option('Devise'), { dur: 0.6 });
      const unite = page.getByRole('textbox', { name: 'Unité de devise' }).first();
      await unite.waitFor(); await peint(); anchor(W('devise', 'Devise', 0.4)); await shot('devise');
      await clickAt(W('euro', 'Unité'), unite, { dur: 0.6 });
      await saisir(W('euro', 'Unité', 0.4), 'Euro', 80);
      await option('Euro').waitFor(); await peint();
      await clickAt(W('euro', 'euro'), option('Euro'), { dur: 0.5 });
      await page.getByText('Symbole (€)').first().waitFor(); await peint(); anchor(W('euro', 'euro', 0.3)); await shot('euro');
      await hoverAt(W('libelle_devise', 'symbole'), page.getByText('Symbole (€)').first(), { dur: 0.6 });
      await hoverAt(W('libelle_devise', 'code'), page.getByText('Code (EUR)').first(), { dur: 0.5 });
      await hoverAt(W('libelle_devise', 'nom'), page.getByText(/^Nom \(/).first(), { dur: 0.5 });
      await hoverAt(W('libelle_devise', 'gardons'), page.getByText('Symbole (€)').first(), { dur: 0.6 });
      await champ(W('decimales', 'Nombre'), page.getByRole('textbox', { name: 'Nombre de décimales' }), '0');
      await shot('decimales');
      const sep = page.getByRole('textbox', { name: 'Style de séparateur' }).last();
      await clickAt(W('separateurs', 'Style'), sep, { dur: 0.7 });
      await option('100 000,00').waitFor(); await peint(); anchor(W('separateurs', 'Style', 0.2)); await shot('separateurs');
      await hoverAt(W('separateurs', 'milliers'), P().getByRole('option').nth(0), { dur: 0.6 });
      await hoverAt(W('separateurs', 'décimales'), P().getByRole('option').nth(2), { dur: 0.6 });
      await clickAt(W('separateurs', 'décimales', 0.8), sep, { dur: 0.5 });     // referme la liste sans rien changer
      await peint(); anchor(W('separateurs', 'décimales', 1.0));
      await surGraphe(W('conversion', 'affichage'), 0.62, 0.45, { dur: 1.0 });
      const pr = page.getByRole('textbox', { name: 'Ajouter un préfixe' });
      await at(W('autres', 'Multiplier', -0.5)); await pr.scrollIntoViewIfNeeded(); await peint(); anchor(W('autres', 'Multiplier', -0.4));
      await hoverAt(W('autres', 'Multiplier'), page.getByText('Multiplier par un nombre', { exact: true }).last(), { dur: 0.5 });
      await hoverAt(W('autres', 'préfixe'), pr, { dur: 0.5 });
      await hoverAt(W('autres', 'suffixe'), page.getByRole('textbox', { name: 'Ajouter un suffixe' }), { dur: 0.5 });
      await shot('autres');
      await fermer(W('axe_euros', 'Fermons'));
      await surGraphe(W('axe_euros', 'axe', -0.1), 0.05, 0.3, { dur: 0.8 });
      await surGraphe(W('axe_euros', 'infobulles'), 0.8, 0.8, { dur: 0.8 });
      await shot('infobulle_euros');
      await sauver(W('sauver1', 'Sauvegardez'), W('sauver1', 'remplaçant', 0.3));

      // le taux de remise en pourcentage
      await question(T('taux'), ids.remise);
      await surGraphe(W('taux', 'veut', -0.9), 0.952, 0.205, { dur: 1.0 });   // point de novembre (0,12)
      await shot('taux');
      await roue(W('pourcentage', 'roue'), { dur: 0.7 });
      await onglet('Données').waitFor(); await peint(); anchor(W('pourcentage', 'roue', 0.2));
      await clickAt(W('pourcentage', 'menu'), serie('Taux de remise'), { dur: 0.6 });
      await onglet('Mise en forme').waitFor(); await peint(); anchor(W('pourcentage', 'menu', 0.2));
      await clickAt(W('pourcentage', 'style', -0.3), onglet('Mise en forme'), { dur: 0.45 });
      const st2 = page.getByRole('textbox', { name: 'Style', exact: true }).first();
      await st2.waitFor(); await peint(); anchor(W('pourcentage', 'style', -0.1));
      await clickAt(W('pourcentage', 'style', 0.45), st2, { dur: 0.45 });
      await option('Pourcentage').waitFor(); await peint(); anchor(W('pourcentage', 'style', 0.6));
      await clickAt(W('pourcentage', 'Pourcentage', 0.2), option('Pourcentage'), { dur: 0.5 });
      await peint(); await shot('pourcentage');
      await fermer(W('pct_axe', 'multiplie'));
      await surGraphe(W('pct_axe', 'va', 0.4), 0.04, 0.12, { dur: 0.9 });
      await surGraphe(W('deja_pct', 'suffixe'), 0.6, 0.85, { dur: 1.2 });
      await sauver(W('sauver2', 'Sauvegardons'), W('sauver2', 'Sauvegardons', 0.9));
    },

    // 3. séries et couleurs
    async series() {
      const page = P();
      await question(T('s3') + 0.8, ids.ventes);
      await clickAt(W('ajout', 'nombre'), page.getByRole('button', { name: /Éditeur/ }), { dur: 0.9 });
      const plus = page.locator('main').getByRole('img', { name: 'add icon' }).nth(1);
      await plus.waitFor(); await peint(); anchor(W('ajout', 'nombre', 0.3)); await shot('editeur');
      await clickAt(W('metrique', 'Résumer'), plus, { dur: 0.8 });
      const nl = page.getByText('Nombre de lignes', { exact: true }).first();
      await nl.waitFor(); await peint(); anchor(W('metrique', 'Résumer', 0.2)); await shot('liste_metriques');
      await clickAt(W('metrique', 'Nombre'), nl, { dur: 0.7 });
      await peint();
      await clickAt(W('metrique', 'Visualiser'), page.getByRole('button', { name: 'Visualiser' }), { dur: 0.7 });
      await chart().waitFor(); await page.getByText('Nombre', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(400); await peint(); anchor(W('metrique', 'Visualiser', 0.3)); await shot('deux_series');
      await surGraphe(W('second_axe', 'second'), 1.012, 0.45, { dur: 1.0 });   // juste à droite de l'axe : pas d'infobulle
      await roue(W('renommer', 'réglages'), { dur: 0.8 });
      await onglet('Données').waitFor(); await peint(); anchor(W('renommer', 'réglages', 0.2));
      await clickAt(W('renommer', 'menu'), serie('Nombre'), { dur: 0.6 });
      const nom = pop().getByRole('textbox').first();
      await nom.waitFor(); await peint(); anchor(W('renommer', 'menu', 0.2));
      await champ(W('renommer', 'renommez'), nom, 'Commandes', { ms: 75 });
      await shot('commandes');
      await clickAt(W('combine', 'courbe'), page.getByRole('button', { name: 'line icon', exact: true }).last(), { dur: 0.6 });
      await peint(); anchor(W('combine', 'courbe', 0.2));
      await clickAt(W('combine', 'droite'), page.getByRole('button', { name: 'Droite', exact: true }).last(), { dur: 0.6 });
      await peint(); anchor(W('combine', 'droite', 0.2)); await shot('combine');
      await hoverAt(W('courbe_opts', 'forme'), page.getByText('Forme de la ligne', { exact: true }).last(), { dur: 0.6 });
      await hoverAt(W('courbe_opts', 'style'), page.getByText('Style de ligne', { exact: true }).last(), { dur: 0.5 });
      await hoverAt(W('courbe_opts', 'taille'), page.getByText('Taille de la ligne', { exact: true }).last(), { dur: 0.5 });
      await hoverAt(W('courbe_opts', 'points'), page.getByText(/Afficher les points/).last(), { dur: 0.5 });
      await fermer(W('renommer2', 'première', -0.6));
      await clickAt(W('renommer2', 'première'), serie('Somme de Montant'), { dur: 0.6 });
      const nom2 = pop().getByRole('textbox').first();
      await nom2.waitFor(); await peint(); anchor(W('renommer2', 'première', 0.2));
      await champ(W('renommer2', 'devient'), nom2, "Chiffre d'affaires", { ms: 60 });
      const pastille = pop().getByRole('button', { name: /^#/ }).first();
      await clickAt(W('couleur', 'pastille'), pastille, { dur: 0.6 });
      const bleu = page.getByRole('button', { name: /#2B6CB0|#1C5B9C|#2F6CD6/i }).first();
      await page.locator('[role="dialog"] button, .mb-mantine-Popover-dropdown button').nth(3).waitFor().catch(() => {});
      await peint(); anchor(W('couleur', 'pastille', 0.2)); await shot('palette');
      await clickAt(W('couleur', 'foncé'), page.getByRole('button', { name: '#227FD2' }).or(bleu).first(), { dur: 0.6 });
      await peint(); anchor(W('couleur', 'foncé', 0.2));
      // la palette puis le menu de la série : un clic dans le vide du panneau ferme les deux
      await clickAt(W('ordre', 'gauche', -0.3), null, { xy: { x: 200, y: 600 }, dur: 0.5 });
      await peint(); anchor(W('ordre', 'gauche', -0.1));
      await hoverAt(W('ordre', 'poignée'), serieBtn('Somme de Montant').getByRole('img', { name: 'grabber icon' }), { dur: 0.8 });
      await hoverAt(W('ordre', 'ordre'), serieBtn('Nombre').getByRole('img', { name: 'grabber icon' }), { dur: 0.6 });
      await hoverAt(W('legende', 'noms'), await legende('Commandes'), { dur: 0.7 });
      await shot('legende');
      await sauver(W('legende', 'Sauvegardez'), W('legende', 'Sauvegardez', 0.85));

      // ventilation par catégorie, empilée à 100 %
      await question(T('ventilation'), ids.categories, null, { x: 700, y: 100 });
      await hoverAt(W('ventilation', 'catégorie'), await legende('Gadget'), { dur: 0.9 });
      await hoverAt(W('ventilation', 'couleur'), await legende('Widget'), { dur: 0.7 });
      await roue(W('cent', 'Affichage', -0.9), { dur: 0.6 });
      await onglet('Affichage').waitFor(); await peint(); anchor(W('cent', 'Affichage', -0.7));
      await clickAt(W('cent', 'Affichage', 0.1), onglet('Affichage'), { dur: 0.5 });
      await page.getByText('Empiler - 100%', { exact: true }).waitFor(); await peint(); anchor(W('cent', 'Affichage', 0.3));
      await clickAt(W('cent', 'Empiler'), page.getByText('Empiler - 100%', { exact: true }), { dur: 0.6 });
      await peint(); anchor(W('cent', 'Empiler', 0.2)); await shot('cent');
      await surGraphe(W('parts', 'vaut'), 0.56, 0.35, { dur: 0.9 });
      await surGraphe(W('parts', 'part'), 0.72, 0.6, { dur: 0.8 });
      await shot('parts');
      await sauver(W('sauver3', 'Sauvegardons'), W('sauver3', 'Sauvegardons', 0.9));
    },

    // 4. axes et repères
    async axes() {
      const page = P();
      await question(T('s4') + 0.8, ids.ventes);
      await roue(W('objectif', 'repères'), { dur: 0.8 });
      await onglet('Affichage').waitFor(); await peint(); anchor(W('objectif', 'repères', 0.2));
      await clickAt(W('objectif', 'Affichage'), onglet('Affichage'), { dur: 0.5 });
      await page.getByText('Ligne d’objectif', { exact: true }).waitFor(); await peint(); anchor(W('objectif', 'Affichage', 0.2));
      await clickAt(W('objectif', 'Ligne'), page.getByText('Ligne d’objectif', { exact: true }), { dur: 0.6 });
      const val = page.getByRole('textbox', { name: /Valeur d.objectif/ }).or(page.getByLabel(/Valeur d.objectif/)).first();
      await val.waitFor(); await peint(); anchor(W('objectif', 'Ligne', 0.2));
      await champ(W('objectif_val', 'Valeur'), val, '20000', { ms: 75 });
      const lib = page.getByRole('textbox', { name: /Libellé d.objectif/ }).or(page.getByLabel(/Libellé d.objectif/)).first();
      await champ(W('objectif_val', 'Libellé'), lib, 'Objectif mensuel', { ms: 55 });
      await shot('objectif');
      await surGraphe(W('alerte', 'ligne'), 0.45, 0.255, { dur: 1.0 });
      await surGraphe(W('alerte', 'alerte'), 0.62, 0.255, { dur: 1.0 });
      await clickAt(W('tendance', 'Courbe'), page.getByText('Courbe de tendance', { exact: true }), { dur: 0.6 });
      await peint(); anchor(W('tendance', 'Courbe', 0.2));
      await surGraphe(W('tendance', 'hausse'), 0.75, 0.22, { dur: 1.0 });
      await shot('tendance');
      await clickAt(W('valeurs', 'Afficher'), page.getByText('Afficher les valeurs sur les points de données', { exact: true }), { dur: 0.7 });
      await page.getByText('Certaines', { exact: true }).waitFor(); await peint(); anchor(W('valeurs', 'Afficher', 0.2));
      await hoverAt(W('valeurs', 'Certaines'), page.getByText('Certaines', { exact: true }), { dur: 0.6 });
      await shot('valeurs');
      await clickAt(W('axe_x', 'Axes'), onglet('Axes'), { dur: 0.6 });
      const lx = page.getByRole('textbox').filter({ hasText: '' }).locator('xpath=self::*[@value="Date de commande: Mois"]').first();
      const libX = page.locator('input[value="Date de commande: Mois"]').first();
      await libX.waitFor(); await peint(); anchor(W('axe_x', 'Axes', 0.2));
      await champ(W('axe_x', 'renommez'), libX, 'Mois', { ms: 90 });
      await shot('axe_x');
      await at(W('axe_y', 'vertical', -0.3));
      await page.getByText('Plage automatique de l’axe des ordonnées').or(page.getByText("Plage automatique de l'axe des ordonnées")).first().scrollIntoViewIfNeeded();
      await peint(); anchor(W('axe_y', 'vertical', -0.2));
      await hoverAt(W('axe_y', 'libellé'), page.getByText('Libellé', { exact: true }).last(), { dur: 0.6 });
      await hoverAt(W('axe_y', 'plage'), page.getByText(/Plage automatique de l.axe des ordonnées/).first(), { dur: 0.6 });
      await hoverAt(W('axe_y', 'échelle'), page.getByText('Échelle', { exact: true }).last(), { dur: 0.6 });
      await shot('axe_y');
      // sans plage automatique, Min / Max valent 0 / 100 (toutes les barres plafonnaient : QA globale Débutant 2026-12) :
      // on tape un vrai maximum (30 000 €, au-dessus du meilleur mois ≈ 23 000 €) avant de revenir à l'automatique.
      // Instants relatifs à l'interrupteur, calés sur la vidéo publiée (Min sur « minimum », Max sur « maximum »,
      // retour à l'automatique sur « graphiques ») : 0 ; +2,3 ; +3,2 ; +5,7 s.
      const plageAuto = page.getByText(/Plage automatique de l.axe des ordonnées/).first();
      const tp = W('plage_fixe', 'Sans');
      await clickAt(tp, plageAuto, { dur: 0.6 });
      await peint(); anchor(tp + 0.2); await shot('plage_fixe');
      const zoneAxe = page.getByRole('complementary');
      await hoverAt(tp + 2.3, zoneAxe.getByText('Min', { exact: true }).first(), { dur: 0.6, dx: 60, dy: 30 });
      const champMax = zoneAxe.getByText('Max', { exact: true }).first().locator('xpath=following::input[1]');
      await champ(tp + 3.2, champMax, '30000', { ms: 70, dur: 0.5, tab: false });
      // validation à la perte du focus, sans Tab (le Tab sélectionnait « Linéaire » dans la liste Échelle)
      await P().evaluate(() => document.activeElement && document.activeElement.blur());
      await peint();
      await shot('plage_max');
      await clickAt(tp + 5.7, plageAuto, { dur: 0.6 });
      await peint(); anchor(tp + 5.9);
      await sauver(W('sauver4', 'Sauvegardez'), W('sauver4', 'Sauvegardez', 0.9));
    },

    // 5. tableaux et mise en forme conditionnelle
    async tableau() {
      const page = P();
      await question(T('s5') + 0.8, ids.catalogue, () => page.getByRole('columnheader', { name: /^Prix/ }));
      await roue(W('tab_onglets', 'onglets'), { dur: 0.8 });
      await onglet('Colonnes').waitFor(); await peint(); anchor(W('tab_onglets', 'onglets', 0.2));
      await hoverAt(W('tab_onglets', 'Colonnes'), onglet('Colonnes'), { dur: 0.5 });
      await hoverAt(W('tab_onglets', 'Affichage'), onglet('Affichage'), { dur: 0.5 });
      await hoverAt(W('tab_onglets', 'Mise en forme'), onglet('Mise en forme conditionnelle'), { dur: 0.5 });
      const ligne = n => page.getByRole('listitem', { name: n });
      await hoverAt(W('oeil', 'œil'), ligne('Fournisseur').getByRole('button', { name: /eye/ }), { dur: 0.7 });
      await clickAt(W('oeil', 'fournisseur'), ligne('Fournisseur').getByRole('button', { name: /eye/ }), { dur: 0.3 });
      await peint(); anchor(W('oeil', 'fournisseur', 0.2)); await shot('oeil');
      await clickAt(W('mini', 'Prix'), ligne('Prix').getByRole('button', { name: 'ellipsis icon' }), { dur: 0.7 });
      const mini = page.getByText('Afficher un mini diagramme en barres', { exact: true });
      await mini.waitFor(); await peint(); anchor(W('mini', 'Prix', 0.2));
      await clickAt(W('mini', 'activez'), mini, { dur: 0.6 });
      await peint(); anchor(W('mini', 'activez', 0.2)); await shot('mini');
      await champ(W('titre_col', 'renomme'), page.locator('input[value="Prix"]').last(), 'Prix de vente', { ms: 65 });
      await shot('titre_col');
      await fermer(W('mini_res', 'prix', -0.3));
      await hoverAt(W('mini_res', 'barre'), page.getByRole('columnheader', { name: /^Prix/ }), { dur: 0.8, dy: 120 });
      await hoverAt(W('mini_res', 'compare'), page.getByRole('columnheader', { name: /^Prix/ }), { dur: 1.2, dy: 330 });
      await clickAt(W('regle', 'Mise en forme'), onglet('Mise en forme conditionnelle'), { dur: 0.7 });
      await page.getByText('Ajouter une règle').waitFor(); await peint(); anchor(W('regle', 'Mise en forme', 0.2));
      await clickAt(W('regle', 'Ajouter'), page.getByText('Ajouter une règle'), { dur: 0.6 });
      const colonnes = page.getByRole('textbox', { name: 'Choisissez une colonne' }).first();
      await colonnes.waitFor(); await peint(); anchor(W('regle', 'Ajouter', 0.2)); await shot('regle_vide');
      // la liste des colonnes s'ouvre d'elle-même après « Ajouter une règle » : un clic sur le champ la refermerait
      if (await option('Note').isVisible()) await hoverAt(W('regle', 'colonne'), colonnes, { dur: 0.6 });
      else await clickAt(W('regle', 'colonne'), colonnes, { dur: 0.6 });
      await option('Note').waitFor(); await peint(); anchor(W('regle', 'colonne', 0.2));
      await clickAt(W('regle', 'Note'), option('Note'), { dur: 0.5 });
      // Échap ne referme pas la liste des colonnes : un clic sur l'intitulé de la question la referme
      await clickAt(W('regle', 'Note', 0.6), page.getByText(/Quelles colonnes doivent/).first(), { dur: 0.4 });
      await peint(); anchor(W('regle', 'Note', 0.7));
      await shot('regle_note');
      await hoverAt(W('styles', 'couleur unique'), page.getByText('Couleur unique', { exact: true }).first(), { dur: 0.7 });
      await hoverAt(W('styles', 'plage'), page.getByText('Plage de couleurs', { exact: true }).first(), { dur: 0.6 });
      await hoverAt(W('styles', 'plage', 1.6), page.getByText('Couleur unique', { exact: true }).first(), { dur: 0.6 }).catch(() => {});
      // opérateur « est inférieur à », valeur 3, rouge, toute la ligne
      const op = page.getByRole('textbox').filter({ has: page.locator('xpath=.') }).locator('xpath=//input[@value="est égal à"]').first();
      const opIn = page.locator('input[value="est égal à"]').first();
      await clickAt(W('condition', 'inférieure', -0.3), opIn, { dur: 0.6 });
      await option('est inférieur à').waitFor(); await peint(); anchor(W('condition', 'inférieure', -0.1));
      await clickAt(W('condition', 'inférieure', 0.4), option('est inférieur à'), { dur: 0.5 });
      const valeur = page.locator('aside input[type="number"], [data-testid="sidebar-left"] input[type="number"]').first()
        .or(page.getByPlaceholder('0')).first();
      await champ(W('condition', ['3', 'trois']), valeur, '3', { dur: 0.5 });
      await shot('condition');
      await clickAt(W('condition', 'rouge'), page.getByRole('complementary').getByRole('button', { name: /^#[0-9A-F]{6}$/i }).first(), { dur: 0.6 });
      await peint(); anchor(W('condition', 'rouge', 0.2)); await shot('palette_regle');
      await clickAt(W('condition', 'rouge', 0.7), page.getByRole('button', { name: /#ED6E6E|#EF8C8C|#E35050/i }).first(), { dur: 0.5 });
      await peint();
      await clickAt(W('condition', 'ligne'), page.getByRole('complementary').getByRole('switch').last(), { dur: 0.6 });
      await peint(); anchor(W('condition', 'ligne', 0.2)); await shot('surbrillance');
      const fin = page.getByRole('button', { name: /^Ajouter la règle$|^Mettre à jour la règle$|^Terminé$/ }).first();
      await clickAt(W('mal_notes', 'produits', -0.4), fin, { dur: 0.6 });
      await peint(); anchor(W('mal_notes', 'produits', -0.2));
      await hoverAt(W('mal_notes', 'yeux'), page.getByRole('columnheader', { name: 'Note' }), { dur: 0.8, dy: 30 });
      await shot('mal_notes');
      // seconde règle : plage de couleurs sur le prix
      await clickAt(W('regle2', 'Deuxième'), page.getByText('Ajouter une règle'), { dur: 0.7 });
      await option('Prix').waitFor(); await peint(); anchor(W('regle2', 'Deuxième', 0.2));
      await clickAt(W('regle2', 'Prix'), option('Prix'), { dur: 0.6 });
      await clickAt(W('regle2', 'Prix', 0.55), page.getByText(/Quelles colonnes doivent/).first(), { dur: 0.4 });
      await peint(); anchor(W('regle2', 'Prix', 0.65));
      await clickAt(W('regle2', 'Plage'), page.getByText('Plage de couleurs', { exact: true }).first(), { dur: 0.6 });
      await peint(); anchor(W('regle2', 'Plage', 0.2)); await shot('plage_couleurs');
      await hoverAt(W('regle2', 'rouge'), page.getByRole('complementary').getByText(/couleur/i).last(), { dur: 0.7 });
      await clickAt(W('ordre_regles', 'règles'), page.getByRole('button', { name: /^Ajouter la règle$|^Mettre à jour la règle$/ }).first(), { dur: 0.6 });
      await page.getByText(/appliquées dans cet ordre/).waitFor(); await peint(); anchor(W('ordre_regles', 'règles', 0.2));
      await hoverAt(W('ordre_regles', 'haut'), page.getByRole('complementary').getByText('Prix', { exact: true }).first(), { dur: 0.7 });
      await hoverAt(W('ordre_regles', 'glissant'), page.getByRole('complementary').getByText('Note', { exact: true }).first(), { dur: 0.7 });
      await shot('ordre_regles');
      await sauver(W('ordre_regles', 'Sauvegardez'), W('ordre_regles', 'Sauvegardez', 0.85));
    },

    // 6. camembert et nombre
    async autres() {
      const page = P();
      await question(T('s6') + 0.8, ids.camembert);
      await roue(W('camembert', 'axes'), { dur: 0.8 });
      await onglet('Données').waitFor(); await peint(); anchor(W('camembert', 'axes', 0.2));
      await hoverAt(W('camembert', 'Données'), onglet('Données'), { dur: 0.5 });
      await hoverAt(W('camembert', 'Affichage'), onglet('Affichage'), { dur: 0.5 });
      await hoverAt(W('camembert2', 'couleur'), page.getByRole('button', { name: /Widget/ }).first(), { dur: 0.7, ox: 0.15 });
      await hoverAt(W('camembert2', 'part'), page.getByRole('button', { name: /Doohickey/ }).first(), { dur: 0.6, ox: 0.15 });
      await clickAt(W('camembert2', 'Affichage'), onglet('Affichage'), { dur: 0.6 });
      await page.getByText('Afficher les pourcentages', { exact: true }).waitFor(); await peint(); anchor(W('camembert2', 'Affichage', 0.2));
      await hoverAt(W('camembert2', 'pourcentages'), page.getByText('Afficher les pourcentages', { exact: true }), { dur: 0.6 });
      await clickAt(W('camembert2', 'Sur'), page.getByText('Sur le graphique', { exact: true }), { dur: 0.6 });
      await peint(); anchor(W('camembert2', 'Sur', 0.2));
      await hoverAt(W('camembert2', 'seuil'), page.getByText('Pourcentage minimal de secteur', { exact: true }), { dur: 0.6 });
      await shot('camembert');
      await sauver(W('renvoi', 'Sauvegardez'), W('renvoi', 'Sauvegardez', 0.85));

      await question(T('nombre'), ids.nombre, () => page.getByText(/22\s?57[78]/).first());
      await roue(W('nombre', 'Nombre'), { dur: 0.7 });
      await onglet('Couleurs conditionnelles').waitFor(); await peint(); anchor(W('nombre', 'Nombre', 0.2));
      await clickAt(W('nombre', 'Couleurs'), onglet('Couleurs conditionnelles'), { dur: 0.6 });
      await page.getByText('Ajouter une plage').waitFor(); await peint(); anchor(W('nombre', 'Couleurs', 0.2));
      await clickAt(W('plage', 'Ajoutez'), page.getByText('Ajouter une plage'), { dur: 0.6 });
      const mn = page.getByRole('textbox', { name: 'Min' }).or(page.getByPlaceholder('Min')).first();
      await mn.waitFor().catch(() => {}); await peint(); anchor(W('plage', 'Ajoutez', 0.2)); await shot('plage');
      const ligneP = page.getByRole('complementary').first();
      const champs = ligneP.locator('input');
      await champ(W('plage', ['20', 'vingt']), champs.nth(1), '20000', { ms: 70 });
      await champ(W('plage', ['30', 'trente']), champs.nth(2), '30000', { ms: 70 });
      await clickAt(W('plage', 'vert'), ligneP.getByRole('button', { name: /^#[0-9A-F]{6}$/i }).first(), { dur: 0.6 });
      await peint(); anchor(W('plage', 'vert', 0.2)); await shot('palette_nombre');
      await clickAt(W('plage', 'vert', 0.6), page.getByRole('button', { name: /#84BB4C|#88BF4D|#689636/i }).first(), { dur: 0.5 });
      await fermer(W('plage', 'passe'));
      await shot('nombre_vert');
      await sauver(W('sauver6', 'Sauvegardez'), W('sauver6', 'Sauvegardez', 0.85));

      // réglages par défaut de l'instance : Admin > Paramètres > Localisation > Devise
      await clickAt(W('loc1', 'Admin', -1.0, 1), page.getByRole('button', { name: 'Paramètres', exact: true }).first(), { dur: 0.8 });
      const admin = page.getByRole('menuitem', { name: /Admin/ }).or(page.getByRole('link', { name: /^Admin$/ })).first();
      await admin.waitFor(); await peint(); anchor(W('loc1', 'Admin', -0.8, 1));
      await clickAt(W('loc1', 'Admin', 0.1, 1), admin, { dur: 0.5 });
      const loc = page.getByRole('link', { name: 'Localisation' }).or(page.getByText('Localisation', { exact: true })).first();
      await loc.waitFor({ timeout: 30000 }); await nettoyer(); await sleep(500); await peint(); anchor(W('loc1', 'Admin', 0.35, 1));
      await clickAt(W('loc1', 'Localisation'), loc, { dur: 0.8 });
      // Chrome ne retire sa bulle d'URL qu'au mouvement suivant de la souris : petit déplacement juste après le clic
      { const b = await loc.boundingBox().catch(() => null); if (b) { await sleep(60); await page.mouse.move(b.x + b.width / 2 + 2, b.y + b.height / 2 + 1); } }
      const unite = page.getByRole('textbox', { name: 'Unité de devise' }).or(page.locator('input[value="US Dollar"]')).first();
      await unite.waitFor({ timeout: 30000 }); await sleep(300); await peint(); anchor(W('loc1', 'Localisation', 0.3)); await shot('localisation');
      await hoverAt(W('loc1', 'Localisation', 0.6), page.getByRole('heading', { name: 'Localisation' }).or(page.getByText('Localisation', { exact: true }).last()).first(), { dur: 0.6 });
      await at(W('loc2', 'Devise', -0.5)); await unite.scrollIntoViewIfNeeded(); await peint(); anchor(W('loc2', 'Devise', -0.4));
      await hoverAt(W('loc2', 'Devise'), page.getByText('Devise', { exact: true }).first(), { dur: 0.6 });
      await clickAt(W('loc2', 'Euro', -0.9), unite, { dur: 0.5 });
      await saisir(W('loc2', 'Euro', -0.5), 'Euro', 80);
      await option('Euro').waitFor(); await peint();
      await clickAt(W('loc2', 'Euro', 0.1), option('Euro'), { dur: 0.4 });
      await page.getByText('Symbole (€)').first().waitFor(); await peint(); anchor(W('loc2', 'Euro', 0.4)); await shot('euro_defaut');
      await hoverAt(W('loc2', 'euros', 0, 1), page.getByText('Symbole (€)').first(), { dur: 0.8 });
    },

    // 7. le tableau de bord, puis cartes récapitulatives (montage)
    async fin() {
      const page = P();
      await moveTo(560, 100, 0.05);     // pendant la coupe : le curseur ne doit pas arriver sur une carte (survol, « … »)
      await ouvrir(T('tdb'), '/dashboard/' + ids.dashboard, () => page.getByText('Objectif mensuel').first());
      await sleep(800); await peint(); anchor(T('tdb') + 0.05); await shot('tdb');
      // le curseur longe l'en-tête du tableau de bord : survoler une carte ouvrirait son infobulle
      await hoverAt(W('tdb', 'tableau'), null, { xy: { x: 560, y: 60 }, dur: 1.0 });
      await hoverAt(W('tdb', 'réglages'), null, { xy: { x: 940, y: 60 }, dur: 1.6 });
      await at(F('recap3')); anchor(F('recap3'));
    },
  };
};
