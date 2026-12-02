/**
 * Refonte L2 « Fonction if et case dans Metabase » (création à partir de la vidéo 05 Intermédiaire, Metabase 0.65.8 fr).
 * Pas de vidéo d'origine à suivre : t = instant visé dans la vidéo FR, calé sur les mots de la voix (script_fr.json,
 * travail/l2/if/mots.json). Cartes (plan, sections, comparaison if / case, résumé) posées au montage : pendant une carte,
 * l'interface continue dessous (mise en place, défilements).
 * Départ : question ad hoc Orders (colonnes ID, Created At, Total, Discount) dans l'éditeur, colonne personnalisée
 * « Statut de la remise » = if([Discount] > 0, "Remise disponible", "Aucune remise") déjà créée (partie 1 : lecture de
 * la formule) ; parties 2 et 3 : formules TAPÉES (case(...), puis if à deux conditions), puis (audit A3) la même règle
 * avec des if imbriqués, colonne « Taille (if imbriqués) », même résultat que le if unique.
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, typeLines } = M;
  const P = () => M.page;
  const T = require('./minutage.json');
  const NOM1 = 'Statut de la remise', NOM2 = 'Statut avec case', NOM3 = 'Taille de la commande', NOM4 = 'Taille (if imbriqués)';
  const F2 = 'case([Discount] > 0, "Remise disponible", "Aucune remise")';
  const F3 = 'if([Total] >= 100, "Grande", [Total] >= 50, "Moyenne", "Petite")';
  // audit A3 (raccourci) : la même règle écrite comme dans Excel, un if dans le « sinon » d'un autre if
  const F4 = 'if([Total] >= 100, "Grande", if([Total] >= 50, "Moyenne", "Petite"))';
  const EXPR1 = ['if', [[['>', ['field', 3, null], 0], 'Remise disponible']], { default: 'Aucune remise' }];
  const pastille = (n) => P().getByText(n, { exact: true }).first();
  const popover = () => P().getByRole('dialog').filter({ has: P().getByRole('button', { name: 'Annuler' }) }).last();
  const plus = () => pastille(NOM1).locator('xpath=ancestor::*[.//*[@aria-label="add icon"]][1]').getByLabel('add icon');
  /** point (CSS) sur un extrait de la formule (CodeMirror) ; fx = 1 : juste après l'extrait */
  const posTexte = (sub, fx = 0.5) => P().evaluate(([sub, fx]) => {
    const dlgs = [...document.querySelectorAll('[role=dialog]')].filter(d => d.querySelector('.cm-content'));
    const root = dlgs[dlgs.length - 1].querySelector('.cm-content');
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let txt = '', nodes = [];
    for (let n; (n = w.nextNode());) { nodes.push([n, txt.length]); txt += n.data; }
    const i = txt.indexOf(sub); if (i < 0) throw new Error('texte absent : ' + sub + ' dans ' + txt);
    const at = k => { for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j][1] <= k) return [nodes[j][0], k - nodes[j][1]]; };
    const r = document.createRange(); r.setStart(...at(i)); r.setEnd(...at(i + sub.length - 1)); r.setEnd(r.endContainer, r.endOffset + 1);
    const b = r.getBoundingClientRect(); return { x: b.left + b.width * fx, y: b.top + b.height * 0.5 };
  }, [sub, fx]);
  const apres = async (sub) => { const p = await posTexte(sub, 1); return { x: p.x + 8, y: p.y + 2 }; };
  /** cellule de l'aperçu : ligne i (0 = 1re), colonne dont l'en-tête vaut nom */
  const cellule = async (nom, i) => P().evaluate(([nom, i]) => {
    const hs = [...document.querySelectorAll('[data-testid="header-cell"]')].filter(h => h.offsetParent && h.innerText.trim() === nom);
    const h = hs[hs.length - 1]; if (!h) throw new Error('colonne absente : ' + nom);
    const hb = h.getBoundingClientRect();
    const cs = [...document.querySelectorAll('[data-testid="cell-data"]')].filter(c => {
      const b = c.getBoundingClientRect(); return c.offsetParent && Math.abs(b.left + b.width / 2 - (hb.left + hb.width / 2)) < hb.width / 2 && b.top > hb.bottom - 2;
    }).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    const b = cs[i].getBoundingClientRect(); return { x: b.left + Math.min(b.width * 0.5, 60), y: b.top + b.height / 2 };
  }, [nom, i]);
  /** aperçu de l'étape « Colonne personnalisée » : (ré)ouvert avec le bouton lecture, attente des lignes */
  async function apercu(t, attendu) {
    const page = P();
    const actualiser = page.getByRole('button', { name: 'Actualiser' });
    const jouer = (await M.vis(actualiser)) ? actualiser : page.getByRole('button', { name: 'play icon' }).last();
    await clickAt(t, jouer, { dur: 0.5 });
    await page.locator('[data-testid="header-cell"]').filter({ hasText: attendu }).first().waitFor({ timeout: 30000 });
    await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
    await sleep(300);
    anchor(t + 0.15);
  }
  /** frappe régulière dans l'éditeur de formule (fermetures automatiques de CodeMirror recouvertes par la frappe) */
  async function taper(t, texte, ms) {
    await at(t); anchor(t);
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(ms); }
    await P().keyboard.press('Escape').catch(() => {});
  }
  async function nommer(t, nom) {
    const champ = popover().getByPlaceholder(/Donnez un nom/);
    await clickAt(t, champ, { dur: 0.45, ox: 0.25 });
    for (const ch of nom) { await P().keyboard.type(ch); if (!M.DEBUG) await sleep(55); }
  }

  return {
    async editeur() {
      const page = P();
      const q = { 'source-table': 2, expressions: { [NOM1]: EXPR1 },
                  fields: [['field', 9, null], ['field', 13, null], ['field', 5, null], ['field', 3, null], ['expression', NOM1]] };
      const card = { dataset_query: { database: 1, type: 'query', query: q }, display: 'table', visualization_settings: {} };
      await page.goto(M.cfg.base + '/question/notebook#' + Buffer.from(JSON.stringify(card)).toString('base64'));
      await pastille(NOM1).waitFor({ timeout: 30000 });
      // texte d'aide de l'éditeur vide masqué (CSP : CSSOM seulement)
      await page.evaluate(() => new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
        if (n.querySelectorAll) n.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; });
      }))).observe(document.body, { childList: true, subtree: true }));
      await M.moveTo(900, 640, 0.05);
      await sleep(800);
      M.recaler(0); anchor(0);
      await shot('depart');

      // 0-7 s (QA : écran figé) : la colonne personnalisée existante, puis la table
      await hoverAt(T.intro_pastille, pastille(NOM1), { dur: 1.0 });
      await hoverAt(T.intro_table, page.getByText('Orders', { exact: true }).first(), { dur: 1.0 });
      // ---- partie 1 : lire la formule if
      await hoverAt(T.table_orders, page.getByText('Orders', { exact: true }).first(), { dur: 0.6, dx: 12 });
      await hoverAt(T.vers_pastille, null, { xy: { x: 600, y: 520 }, dur: 1.2 });
      await clickAt(T.clic_pastille, pastille(NOM1), { dur: 0.6 });
      await popover().locator('.cm-content').filter({ hasText: 'if(' }).waitFor({ timeout: 10000 });
      anchor(T.clic_pastille + 0.3);
      await shot('popover');
      await hoverAt(T.mot_if, null, { xy: await apres('if('), dur: 0.6 }); await shot('if');
      await hoverAt(T.mot_condition, null, { xy: { ...(await apres('> 0,')), y: (await apres('> 0,')).y - 8 }, dur: 0.6 }); await shot('condition');
      await hoverAt(T.mot_vrai, null, { xy: await apres('"Remise disponible",'), dur: 0.7 }); await shot('vrai');
      await hoverAt(T.mot_faux, null, { xy: await apres('"Aucune remise"'), dur: 0.6 }); await shot('faux');
      await clickAt(T.annuler1, popover().getByRole('button', { name: 'Annuler' }), { dur: 0.5 });
      await popover().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await apercu(T.apercu1, NOM1);
      await shot('apercu1');
      await hoverAt(T.cell1a, null, { xy: await cellule(NOM1, 2), dur: 0.7 });
      await hoverAt(T.cell1b, null, { xy: await cellule(NOM1, 0), dur: 0.5 });
      await shot('cellules1');

      // ---- partie 2 : la même formule avec case
      await clickAt(T.plus2, plus(), { dur: 0.7 });
      await popover().locator('.cm-content').waitFor({ timeout: 10000 });
      await sleep(200);
      await taper(T.frappe2, F2, T.ms2);
      await shot('case_tape');
      await nommer(T.nom2, NOM2);
      await clickAt(T.termine2, popover().getByRole('button', { name: 'Terminé' }), { dur: 0.5 });
      await popover().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await apercu(T.apercu2, NOM2);
      await shot('apercu2');
      await hoverAt(T.cell2a, null, { xy: await cellule(NOM1, 2), dur: 0.6 });
      await hoverAt(T.cell2b, null, { xy: await cellule(NOM2, 2), dur: 0.6 });
      await hoverAt(T.cell2c, null, { xy: await cellule(NOM2, 0), dur: 0.6 });
      await shot('cellules2');

      // ---- partie 3 : plusieurs conditions
      await clickAt(T.plus3, plus(), { dur: 0.7 });
      await popover().locator('.cm-content').waitFor({ timeout: 10000 });
      await sleep(200);
      await taper(T.frappe3, F3, T.ms3);
      await shot('if3_tape');
      await hoverAt(T.mot_100, null, { xy: await apres('100,'), dur: 0.5 });
      await hoverAt(T.mot_grande, null, { xy: await apres('"Grande",'), dur: 0.6 });
      await hoverAt(T.mot_moyenne, null, { xy: await apres('"Moyenne",'), dur: 0.6 });
      await hoverAt(T.mot_petite, null, { xy: await apres('"Petite")'), dur: 0.6 });
      await shot('if3_mots');
      await nommer(T.nom3, NOM3);
      await clickAt(T.termine3, popover().getByRole('button', { name: 'Terminé' }), { dur: 0.5 });
      await popover().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await apercu(T.apercu3, NOM3);
      await shot('apercu3');
      for (const [k, col, i] of [['cell3a', 'Total', 0], ['cell3b', NOM3, 0], ['cell3c', 'Total', 2], ['cell3d', NOM3, 2], ['cell3e', 'Total', 7], ['cell3f', NOM3, 7]])
        await hoverAt(T[k], null, { xy: await cellule(col, i), dur: 0.5 });
      await shot('cellules3');

      // ---- audit A3 : le raccourci — la même règle avec des if imbriqués, même résultat
      await clickAt(T.plus4, plus(), { dur: 0.8 });
      await popover().locator('.cm-content').waitFor({ timeout: 10000 });
      await sleep(200);
      await taper(T.frappe4, F4, T.ms4);
      await shot('if4_tape');
      await hoverAt(T.mot_if2, null, { xy: await posTexte('if([Total] >= 50', 0.04), dur: 0.7 });   // le second if
      await shot('if4_imbrique');
      await hoverAt(T.mot_parentheses, null, { xy: await apres('"Grande",'), dur: 0.7 });   // la place du « sinon » du premier if
      await nommer(T.nom4, NOM4);
      await clickAt(T.termine4, popover().getByRole('button', { name: 'Terminé' }), { dur: 0.5 });
      await popover().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      await apercu(T.apercu4, NOM4);
      await shot('apercu4');
      for (const [k, col, i] of [['cell4a', NOM3, 1], ['cell4b', NOM4, 1], ['cell4c', NOM4, 7], ['cell4d', NOM4, 0], ['cell4e', NOM3, 0]])
        await hoverAt(T[k], null, { xy: await cellule(col, i), dur: 0.5 });
      await shot('cellules4');
      await at(T.fin); anchor(T.fin);
    },
  };
};
