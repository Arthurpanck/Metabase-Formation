/**
 * « New in Metabase 53: Conditional expressions with if » (018, 32,9 s) rejoué dans Metabase 0.65.6.1 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Départ : question ad hoc Orders dans l'éditeur, colonne personnalisée « Statut de la remise » déjà présente
 *   (if([Discount] > 0, "Remise disponible", "Aucune remise")), aperçus des deux étapes ouverts (mise en place sans tempo).
 * 0-7,5 s : carte de titre au montage (face cam de l'original). Curseur absent jusqu'à 12,6 s.
 * Écarts 0.65 : la formule s'affiche mise en forme sur 5 lignes ; nom en bas du popover ; « Annuler » / « Mettre à jour ».
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep } = M;
  const P = () => M.page;
  const EXPR = ['if', [[['>', ['field', 3, null], 0], 'Remise disponible']], { default: 'Aucune remise' }];
  const NOM = 'Statut de la remise';
  const pastille = () => P().getByText(NOM, { exact: true }).first();
  const popover = () => P().getByRole('dialog').filter({ has: P().getByRole('button', { name: 'Annuler' }) }).last();
  /** point (CSS) sous le milieu d'un extrait de la formule affichée (CodeMirror) : le curseur « pointe » le texte */
  const posTexte = (sub, fx = 0.5) => P().evaluate(([sub, fx]) => {
    const dlgs = [...document.querySelectorAll('[role=dialog]')].filter(d => d.querySelector('.cm-content'));
    const root = dlgs[dlgs.length - 1].querySelector('.cm-content');
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let txt = '', nodes = [];
    for (let n; (n = w.nextNode());) { nodes.push([n, txt.length]); txt += n.data; }
    const i = txt.indexOf(sub); if (i < 0) throw new Error('texte absent : ' + sub);
    const at = k => { for (let j = nodes.length - 1; j >= 0; j--) if (nodes[j][1] <= k) return [nodes[j][0], k - nodes[j][1]]; };
    const r = document.createRange(); r.setStart(...at(i)); r.setEnd(...at(i + sub.length - 1)); r.setEnd(r.endContainer, r.endOffset + 1);
    const b = r.getBoundingClientRect(); return { x: b.left + b.width * fx, y: b.top + b.height * 0.5 };
  }, [sub, fx]);

  /** conteneur qui défile (ancêtre défilant de l'éditeur) : défilement doux par JS, sans curseur */
  async function defiler(t, dy, dur) {
    await at(t); anchor(t);
    await P().evaluate(async ([dy, dur]) => {
      // le plus grand conteneur défilant de la page (le corps de l'éditeur de requêtes)
      const el = [...document.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 5 && /(auto|scroll)/.test(getComputedStyle(e).overflowY))
        .sort((a, b) => b.clientHeight - a.clientHeight)[0] || document.scrollingElement;
      const y0 = el.scrollTop, t0 = performance.now(), ez = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      await new Promise(r => { const f = now => { const p = Math.min(1, (now - t0) / (dur * 1000)); el.scrollTop = y0 + dy * ez(p); p < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
    }, [dy, M.DEBUG ? 0.05 : dur]);
    anchor(t + dur);
  }
  /** position y (CSS, fenêtre) d'un locator */
  /** juste à droite d'un extrait (le curseur ne cache pas le texte qu'il montre ; QA) */
  const apres = async (sub) => { const p = await posTexte(sub, 1); return { x: p.x + 7, y: p.y }; };
  const yDe = async (loc) => (await loc.boundingBox()).y;
  const curseur = (on) => P().evaluate(v => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, on);

  return {
    async editeur() {
      const page = P();
      const card = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, expressions: { [NOM]: EXPR } } }, display: 'table', visualization_settings: {} };
      await page.goto(M.cfg.base + '/question/notebook#' + Buffer.from(JSON.stringify(card)).toString('base64'));
      await pastille().waitFor({ timeout: 30000 });
      // texte d'aide de l'éditeur vide masqué (CSP : pas de <style> injecté ; le CSSOM, lui, est permis)
      await page.evaluate(() => new MutationObserver(() => document.querySelectorAll('.cm-placeholder').forEach(e => { e.style.visibility = 'hidden'; }))
        .observe(document.body, { childList: true, subtree: true }));
      // aperçus des deux étapes (Données, Colonne personnalisée), comme dans l'original
      const plays = page.getByRole('button', { name: 'play icon' });
      await plays.first().waitFor();
      const n = await plays.count();
      for (let i = n; i > 0; i--) {
        await plays.first().click();
        for (let k = 0; k < 100 && await plays.count() >= i; k++) await sleep(100);
      }
      await page.getByText('Remise disponible', { exact: true }).first().waitFor({ timeout: 30000 });
      await page.getByText('Hudson Borer').first().waitFor({ timeout: 30000 });
      await M.moveTo(1180, 420, 0.05);
      await curseur(false);
      await sleep(800);
      M.recaler(0);
      anchor(0);
      await shot('depart');
      // 8,7-9,1 : défilement qui amène la pastille en bas de la fenêtre (y ≈ 740 CSS comme dans l'original)
      // (0.65 : page plus courte, la pastille est déjà presque visible ; elle doit rester en bas pour que le popover
      //  s'ouvre vers le haut, comme dans l'original)
      const dy1 = (await yDe(pastille())) - 765;
      M.log('défilement 1 :', dy1.toFixed(0));
      if (dy1 > 8) await defiler(8.7, dy1, 0.4);
      await shot('pastille_visible');
      // 12,6 : le curseur apparaît dans l'aperçu puis descend vers la pastille
      await at(12.55); await curseur(true); anchor(12.6);
      await hoverAt(13.25, null, { xy: { x: 460, y: 690 }, dur: 0.6 });
      await clickAt(13.75, pastille(), { dur: 0.45 });
      await popover().getByRole('button', { name: 'Mettre à jour' }).waitFor();
      // la formule se remplit après l'ouverture du popover (QA : 3-4 images d'éditeur vide) : ancre quand elle est là
      await popover().locator('.cm-content').filter({ hasText: 'if(' }).waitFor({ timeout: 10000 });
      anchor(14.1);
      await shot('popover');
      // 14,1-22,4 : le curseur parcourt la formule pendant que la voix la lit (aucune saisie)
      await hoverAt(15.0, null, { xy: await apres('if('), dur: 0.6 }); await shot('formule_if');
      await hoverAt(16.9, null, { xy: await apres('> 0,'), dur: 0.6 }); await shot('formule_condition');
      await hoverAt(19.4, null, { xy: await apres('"Remise disponible",'), dur: 0.7 }); await shot('formule_vrai');
      await hoverAt(21.6, null, { xy: await apres('"Aucune remise"'), dur: 0.6 }); await shot('formule_faux');
      // 22,5-23,0 : vers les boutons, clic sur « Annuler » (comme l'original : la formule reste inchangée)
      await clickAt(23.0, popover().getByRole('button', { name: 'Annuler' }), { dur: 0.45 });
      await popover().waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      anchor(23.1);
      await shot('ferme');
      // 23,4-25,0 : défilement vers l'aperçu de la colonne personnalisée ; curseur sur « Created At » ligne 5 puis 10
      const lab = page.getByText('Colonne personnalisée', { exact: true }).first();
      const dy2 = (await yDe(lab)) - 178;
      const cellules = () => page.getByText(/^(octobre 10, 2027|janvier 17, 2029)/).filter({ visible: true });
      // défilement (0,8 s au lieu de 1,6 : il doit être fini avant de viser les cellules ; ancres croissantes)
      await hoverAt(23.35, null, { xy: { x: 1050, y: 560 }, dur: 0.25 });
      await defiler(23.4, dy2, 0.7);
      const c5 = cellules().nth(2);
      await hoverAt(24.45, c5, { dur: 0.3 });
      await shot('ligne5');
      await hoverAt(25.25, cellules().nth(3), { dur: 0.6 });
      await shot('ligne10');
      await at(32.9); anchor(32.9);
    },
  };
};
