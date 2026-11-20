/**
 * Scénario de « New in Metabase 56: Reference already defined aggregations » (049), rejoué dans Metabase 0.65 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Départ : nouvelle question sur Orders (éditeur de requête, étape « Données » seule), config.json > start.
 * 0-10,1 s : carte de titre (montage.intro) à la place de la face cam plein cadre ; 86,2 s : carte de fin (carte_fin.py).
 * Démonstration : Somme de Total par Created At: Mois → 2e « Résumer » : Max de Somme de Total par Created At: Année
 * (liste « Synthèses ») → suppression de cette étape → colonne personnalisée case([Somme de Total] > 5000, "Super mois", "Bof")
 * nommée « Évaluation ».
 */
/** Faute de la traduction Metabase 0.65.6.1 visible ici (aide de case : « d''autre », « s''évaluer ») : apostrophes doublées
 *  corrigées à l'affichage (reprise de projets/how-to-use-dashboard-filters/scenes_c.js, PIÈGES v15). TRADUCTION_BRUTE=1 : sans. */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
            if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(x => x.replace(/''/g, "'"));
          }
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const lecture = (k) => P().getByRole('button', { name: 'play icon' }).nth(k);           // ▶ « Aperçu » de l'étape k
  /** croix « close icon » à droite du titre « Aperçu » (sans nom propre : repérée par sa ligne) */
  async function croixApercu() {
    await P().getByText('Aperçu', { exact: true }).filter({ visible: true }).first().waitFor();
    await P().evaluate(() => {
      document.querySelectorAll('[data-croix-apercu]').forEach(e => e.removeAttribute('data-croix-apercu'));
      const t = [...document.querySelectorAll('*')].find(e => e.childElementCount === 0 && e.textContent.trim() === 'Aperçu' && e.offsetParent);
      const yt = t.getBoundingClientRect(); let best = null, d = 1e9;
      for (const ic of document.querySelectorAll('[aria-label="close icon"]')) {
        const r = ic.getBoundingClientRect(); if (!r.width) continue;
        const dd = Math.abs((r.top + r.bottom) / 2 - (yt.top + yt.bottom) / 2);
        if (dd < d && r.left > yt.right) { d = dd; best = ic; }
      }
      (best.closest('button,[role=button]') || best).setAttribute('data-croix-apercu', '1');
    });
    return P().locator('[data-croix-apercu]');
  }
  /** attend que le tableau d'aperçu soit rendu */
  async function apercuPret(texte) {
    await P().getByText(texte, { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 20000 });
    await sleep(150);
  }
  /** frappe régulière de « texte » entre t0 et t1 (vrais événements clavier : l'éditeur ferme parenthèses et guillemets) */
  async function taper(t0, t1, texte) {
    await at(t0); anchor(t0);
    const n = [...texte].length, st = Date.now();
    let i = 0;
    for (const ch of texte) {
      await P().keyboard.type(ch);
      i++;
      if (!M.DEBUG) { const w = st + (i / n) * (t1 - t0) * 1000 - Date.now(); if (w > 0) await sleep(w); }
    }
    anchor(t1);
  }
  const contenu = () => P().locator('.cm-content').first().innerText();

  return {
    async editeur() {
      const page = P();
      if (process.env.TRADUCTION_BRUTE !== '1') { await corrigerTraduction(page, M.cfg.base); await page.reload(); }
      const orders = page.getByRole('button', { name: 'table icon Orders' });
      await orders.waitFor({ timeout: 30000 });
      await moveTo(700, 420, 0.05); await sleep(800);
      M.recaler(0); anchor(0); await shot('depart');

      // 11,7 → 12,0 : survol de la pastille « Orders »
      await hoverAt(12.0, orders, { dur: 0.7 });
      // 12,85 → 13,15 : ▶ aperçu de l'étape Données
      await hoverAt(12.85, lecture(0), { dur: 0.6 });
      await clickAt(13.15, lecture(0), { dur: 0.1 });
      await apercuPret('Product ID'); anchor(13.5); await shot('apercu_orders');
      // 14,25-16,0 : le curseur parcourt l'aperçu
      const enTete = (nom) => page.getByTestId('header-cell').filter({ hasText: new RegExp('^' + nom + '$') }).first();
      await hoverAt(14.25, enTete('Product ID'), { dur: 0.6, dy: 40 });
      await hoverAt(14.75, enTete('Total'), { dur: 0.45 });
      await hoverAt(15.4, enTete('Total'), { dur: 0.5, dy: 26 });
      await hoverAt(15.9, enTete('Created At'), { dur: 0.45, dy: 26 });
      // 16,75 → 17,1 : fermer l'aperçu
      const croix = await croixApercu();
      await hoverAt(16.75, croix, { dur: 0.6 });
      await clickAt(17.1, croix, { dur: 0.1 });
      await page.getByText('Product ID', { exact: true }).filter({ visible: true }).first().waitFor({ state: 'hidden' });
      anchor(17.2);

      // 17,8 → 18,15 : « Résumer »
      const resumer = page.getByRole('button', { name: 'Résumer', exact: true }).filter({ visible: true }).last();
      await hoverAt(17.8, resumer, { dur: 0.55 });
      await clickAt(18.15, resumer, { dur: 0.1 });
      const somme = dlg().getByText(/^Somme de/).first();
      await somme.waitFor(); anchor(18.35); await shot('fonctions');
      await hoverAt(19.45, dlg().getByText('Nombre de lignes', { exact: true }), { dur: 0.6 });
      await hoverAt(19.7, somme, { dur: 0.25 });
      await clickAt(20.1, somme, { dur: 0.1 });
      const total = dlg().getByText('Total', { exact: true });
      await total.waitFor(); anchor(20.3); await shot('colonnes');
      await hoverAt(21.1, dlg().getByText('Subtotal', { exact: true }), { dur: 0.5 });
      await hoverAt(21.7, total, { dur: 0.45 });
      await clickAt(22.1, total, { dur: 0.1 });
      const grp = page.getByText('Choisissez une colonne pour regrouper par', { exact: true }).filter({ visible: true }).first();
      await grp.waitFor(); anchor(22.3);
      await hoverAt(23.1, grp, { dur: 0.7 });
      await clickAt(23.4, grp, { dur: 0.1 });
      const ca = dlg().getByText('Created At', { exact: true });
      await ca.waitFor(); anchor(23.6); await shot('regrouper');
      await hoverAt(24.0, dlg().getByText('User ID', { exact: true }), { dur: 0.35 });
      await hoverAt(24.5, dlg().getByText('Subtotal', { exact: true }), { dur: 0.4 });
      await hoverAt(25.0, dlg().getByText('Total', { exact: true }), { dur: 0.4 });
      await hoverAt(25.25, ca, { dur: 0.22 });
      await clickAt(25.35, ca, { dur: 0.08 });
      await page.getByRole('button', { name: /^Created At: Mois/ }).first().waitFor(); anchor(25.55); await shot('etape1');
      // 26,5 : vers la rangée de boutons puis ▶ de l'étape Résumer
      await hoverAt(26.5, page.getByRole('button', { name: 'Colonne personnalisée' }).filter({ visible: true }).last(), { dur: 0.6, dy: -30 });
      await hoverAt(27.25, lecture(1), { dur: 0.6 });
      await clickAt(27.6, lecture(1), { dur: 0.1 });
      await apercuPret('Somme de Total'); anchor(28.0); await shot('apercu_somme');
      await hoverAt(29.0, page.getByText(/^mai 20\d\d$/).filter({ visible: true }).first(), { dur: 0.7 });
      await hoverAt(29.25, page.getByText(/^juillet 20\d\d$/).filter({ visible: true }).first(), { dur: 0.25 });
      const croix2 = await croixApercu();
      await hoverAt(30.35, croix2, { dur: 0.8 });
      await clickAt(30.65, croix2, { dur: 0.1 });
      await page.getByText(/^mai 20\d\d$/).filter({ visible: true }).first().waitFor({ state: 'hidden' }); anchor(30.75);

      // 31,75 → 33,85 : 2e « Résumer »
      const resumer2 = page.getByRole('button', { name: 'Résumer', exact: true }).filter({ visible: true }).last();
      await hoverAt(31.75, resumer2, { dur: 0.8 });
      await clickAt(33.85, resumer2, { dur: 0.1 });
      const max = dlg().getByText(/^Maximum de/).first();
      await max.waitFor(); anchor(34.25); await shot('fonctions2');
      await hoverAt(34.6, max, { dur: 0.35 });
      await clickAt(35.35, max, { dur: 0.1 });
      const sdt = dlg().getByText('Somme de Total', { exact: true });
      await sdt.waitFor(); anchor(35.55); await shot('syntheses');
      // la liste « Synthèses » s'ouvre sous l'étape (le menu des fonctions était au-dessus) : le curseur la rejoint
      await hoverAt(35.95, dlg().getByText('Synthèses', { exact: true }), { dur: 0.35 });
      await hoverAt(36.25, dlg().getByText('Created At: Mois', { exact: true }), { dur: 0.5 });
      await hoverAt(36.7, sdt, { dur: 0.3 });
      await clickAt(36.9, sdt, { dur: 0.1 });
      const grp2 = page.getByText('Choisissez une colonne pour regrouper par', { exact: true }).filter({ visible: true }).last();
      await grp2.waitFor(); anchor(37.1);
      await hoverAt(37.7, grp2, { dur: 0.5 });
      await clickAt(37.9, grp2, { dur: 0.1 });
      const caMois = dlg().getByText('Created At: Mois', { exact: true });
      await caMois.waitFor(); anchor(38.1); await shot('syntheses_grp');
      const compart = dlg().getByLabel('Compartiment temporel');
      await hoverAt(38.7, caMois, { dur: 0.5 });
      await hoverAt(39.2, compart, { dur: 0.4 });
      await clickAt(39.4, compart, { dur: 0.1 });
      const annee = page.getByRole('menuitem', { name: /^Année$/ }).or(dlg().getByText('Année', { exact: true })).first();
      await annee.waitFor(); anchor(39.6); await shot('unites');
      await hoverAt(40.0, page.getByRole('menuitem', { name: /^Trimestre$/ }).or(dlg().getByText('Trimestre', { exact: true })).first(), { dur: 0.35 });
      await hoverAt(40.45, annee, { dur: 0.3 });
      await clickAt(40.6, annee, { dur: 0.1 });
      await page.getByRole('button', { name: /^Created At: Année/ }).first().waitFor(); anchor(40.8); await shot('etape2');
      await hoverAt(41.9, lecture(2), { dur: 0.9 });
      await clickAt(42.9, lecture(2), { dur: 0.15 });
      await apercuPret('Max de Somme de Total'); anchor(43.15); await shot('apercu_max');
      const croix3 = await croixApercu();
      await at(44.5); anchor(44.5);   // le curseur reste sur ▶ (infobulle) comme dans l'original
      await hoverAt(45.3, null, { xy: await box(croix3).then(p => ({ x: p.x - 60, y: p.y + 40 })), dur: 0.8 });
      await hoverAt(47.7, croix3, { dur: 0.5 });
      await clickAt(48.1, croix3, { dur: 0.1 });
      await page.getByText('Max de Somme de Total', { exact: true }).filter({ visible: true }).nth(1).waitFor({ state: 'hidden' }).catch(() => {});
      anchor(48.2);

      // 48,9 → 49,35 : supprimer la 2e étape « Résumer »
      const supprimer = page.getByRole('button', { name: /^Supprimer l.étape$/ }).filter({ visible: true }).last();
      await hoverAt(48.9, supprimer, { dur: 0.6 });
      await clickAt(49.35, supprimer, { dur: 0.1 });
      await page.getByText('Max de Somme de Total', { exact: true }).waitFor({ state: 'hidden' }); anchor(49.5); await shot('etape2_supprimee');

      // 50,45 → 50,9 : « Colonne personnalisée »
      const cc = page.getByRole('button', { name: 'Colonne personnalisée' }).filter({ visible: true }).last();
      await hoverAt(50.0, page.getByRole('button', { name: 'Trier' }).filter({ visible: true }).last(), { dur: 0.5 });
      await hoverAt(50.45, cc, { dur: 0.4 });
      await clickAt(50.9, cc, { dur: 0.1 });
      await page.locator('.cm-content').first().waitFor(); anchor(51.1); await shot('editeur');
      // le curseur se range en bas à droite (près de « Annuler » / « Terminé »)
      const termine = page.getByRole('button', { name: 'Terminé' });
      await hoverAt(51.9, null, { xy: { x: 870, y: 800 }, dur: 0.7 });   // à droite de l'aide de la fonction, qui s'ouvre en tapant

      // 52,3-66,6 : saisie de l'expression
      await taper(52.3, 52.8, 'case');
      await taper(52.95, 52.95, '(');
      await taper(53.75, 53.75, '[');
      await taper(54.15, 54.6, 'Som');
      await page.getByRole('option', { name: /Somme de Total/ }).first().waitFor();
      await at(55.3); await sleep(200);
      await page.keyboard.press('Enter'); anchor(55.5);
      await taper(58.1, 59.75, ' > 5000');
      await taper(60.5, 60.5, ',');
      await taper(60.9, 61.1, ' "');
      await taper(62.1, 63.15, 'Super mois');
      await taper(63.4, 63.4, '"');
      await taper(64.4, 64.9, ', "');
      await taper(65.5, 65.75, 'Bof');
      await taper(66.5, 66.5, '"');
      await sleep(300);
      const texte = (await contenu()).replace(/\s+/g, ' ').trim();
      log('expression :', texte);
      if (texte !== 'case([Somme de Total] > 5000, "Super mois", "Bof")') throw new Error('expression inattendue : ' + texte);
      await shot('expression');

      // 68,35-69,85 : nom « Évaluation »
      const nom = page.getByPlaceholder(/Donnez un nom à votre colonne/);
      await nom.click(); anchor(68.2);
      await taper(68.35, 69.85, 'Évaluation');
      await shot('nom');
      await hoverAt(70.9, termine, { dur: 0.6 });
      await clickAt(71.35, termine, { dur: 0.1 });
      await page.getByRole('button', { name: /^Évaluation/ }).first().waitFor(); anchor(71.55); await shot('colonne');

      // 72,7 → 73,4 : ▶ aperçu de la colonne personnalisée
      const l3 = lecture(2);
      await hoverAt(72.7, l3, { dur: 0.8 });
      await clickAt(73.4, l3, { dur: 0.1 });
      await apercuPret('Évaluation'); anchor(74.0);
      // le carnet défile pour que l'aperçu occupe la fenêtre (titre « Aperçu » en haut), comme dans l'original (74,0-74,5)
      await page.getByText('Aperçu', { exact: true }).filter({ visible: true }).first()
        .evaluate(e => e.scrollIntoView({ block: 'start', behavior: 'smooth' }));
      await sleep(700); anchor(74.5); await shot('apercu_evaluation');
      await hoverAt(75.5, null, { xy: { x: 1000, y: 600 }, dur: 0.8 });
      await at(86.2); anchor(86.2);
    },
  };
};
