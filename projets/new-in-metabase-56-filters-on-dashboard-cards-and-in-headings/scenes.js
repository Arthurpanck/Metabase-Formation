/**
 * Scénario de « New in Metabase 56: Filters on dashboard cards and in headings » (032), rejoué dans Metabase 0.65 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Départ : tableau de bord « Totaux des commandes » (preparer_donnees.py) avec ses deux filtres de carte
 * (« Trimestres » sur le cumul, « Catégorie » vide sur les ventes quotidiennes) ; le filtre « Date » de l'en-tête est créé ici.
 * Fenêtre de l'original : x 222-1697, y 62 du cadre 1920 → CSS = (px - 222, py - 62) × 1380 / 1475.
 * 0-8,2 s : carte de titre (montage.intro) à la place de la face cam plein cadre ; 56,75 s : carte de fin.
 */
/** Faute de la traduction Metabase 0.65.6.1 visible ici (menu du filtre de date : « Aujourd''hui ») : apostrophes doublées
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
  const css = (px, py) => ({ x: Math.round((px - 222) * 1380 / 1475), y: Math.round((py - 62) * 1380 / 1475) });
  const carte = (nom) => P().getByTestId('dashcard').filter({ hasText: nom }).first();
  const visible = (loc) => loc.filter({ visible: true }).last();

  return {
    async tableau() {
      const page = P();
      if (process.env.TRADUCTION_BRUTE !== '1') { await corrigerTraduction(page, M.cfg.base); await page.reload(); }
      await carte('Cumul des commandes').waitFor({ timeout: 30000 });
      await carte('Cumul des commandes').getByText(/Trimestres/).filter({ visible: true }).first().waitFor();
      await carte('Total des ventes quotidiennes').getByText('Gizmo').filter({ visible: true }).first().waitFor();
      await moveTo(1100, 150, 0.05);   // départ sur la ligne du titre (comme l'original), hors des graphiques
      await sleep(1500);
      M.recaler(0); anchor(0); await shot('depart');

      // 9,8 : survol du filtre de carte « Trimestres » (sans clic)
      const trim = carte('Cumul des commandes').getByText(/Trimestres/).filter({ visible: true }).first();
      await hoverAt(9.8, trim, { dur: 0.8 });
      await shot('survol_trimestres');

      // 11,25 → 12,7 : sur « Catégorie », temps d'arrêt, puis clic
      const cat = carte('Total des ventes quotidiennes').getByRole('button', { name: /Catégorie/ }).first();
      await hoverAt(11.25, cat, { dur: 0.9 });
      await clickAt(12.7, cat, { dur: 0.1 });
      const doo = page.getByRole('checkbox', { name: 'Doohickey' });
      await doo.waitFor(); anchor(13.0); await shot('categories');
      await clickAt(13.6, doo, { dur: 0.4 });
      await clickAt(14.1, page.getByRole('checkbox', { name: 'Gadget' }), { dur: 0.3 });
      const ajout = visible(page.getByRole('button', { name: 'Ajouter un filtre' }));
      await hoverAt(14.5, ajout, { dur: 0.3 });
      await clickAt(14.7, ajout, { dur: 0.1 });
      await page.getByText(/2 sélections/).filter({ visible: true }).first().waitFor();
      // la carte se recharge : attendre la légende à 2 séries (Gizmo disparu) et la courbe redessinée avant l'ancre
      await carte('Total des ventes quotidiennes').getByText('Gizmo').filter({ visible: true }).first().waitFor({ state: 'hidden' });
      await page.waitForFunction(() => ![...document.querySelectorAll('[data-testid="dashcard"]')].some(c => c.querySelector('[data-testid="loading-indicator"], .LoadingSpinner')), null, { timeout: 15000 }).catch(() => {});
      await sleep(400); anchor(15.2); await shot('categorie_2');
      // le curseur quitte le bouton (l'original le laisse dans la carte)
      await hoverAt(16.2, null, { xy: { x: 1300, y: 520 }, dur: 1.0 });   // garé dans la marge droite, hors des graphiques (pas d'infobulle)

      // 22,0 → 22,3 : crayon « Modifier le tableau de bord »
      const crayon = page.getByLabel(/Modifier le tableau de bord/).first();
      await hoverAt(21.0, null, { xy: { x: 1300, y: 140 }, dur: 0.8 });   // remonte par la marge droite
      await hoverAt(22.0, crayon, { dur: 0.8 });
      await clickAt(22.3, crayon, { dur: 0.1 });
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor();
      await sleep(200); anchor(22.5); await shot('edition');

      // 23,75 : survol de l'entonnoir « Ajouter un filtre » de la carte des ventes quotidiennes (infobulle jusqu'à 28,4)
      const cVentes = carte('Total des ventes quotidiennes');
      await hoverAt(23.3, cVentes, { ox: 0.5, oy: 0.4, dur: 0.6 });
      const entonnoirVentes = cVentes.getByRole('img', { name: 'filter icon' }).first();
      await hoverAt(23.75, entonnoirVentes, { dur: 0.4 });
      await shot('entonnoir_carte');

      // 28,4 → 29,5 : vers l'en-tête « Aperçu des ventes pour… », puis sur son entonnoir ; clic à 30,6
      const entete = carte('Aperçu des ventes pour');
      await hoverAt(28.8, entete, { ox: 0.6, oy: 0.5, dur: 0.4 });
      const entonnoirEntete = entete.getByRole('img', { name: 'filter icon' }).first();
      await hoverAt(29.5, entonnoirEntete, { dur: 0.6 });
      await shot('entonnoir_entete');
      await clickAt(30.6, entonnoirEntete, { dur: 0.1 });
      const selDate = visible(page.getByRole('menuitem', { name: /Date/ }).or(page.getByText(/^Sélecteur de date$/)));
      await selDate.waitFor(); anchor(30.75); await shot('menu_types');
      await clickAt(31.35, selDate, { dur: 0.45 });
      await page.getByText('Type de filtre ou de paramètre').filter({ visible: true }).first().waitFor();
      anchor(31.5); await shot('parametres');

      // 32,6 / 33,1 : colonne de la carte des ventes quotidiennes ; 33,55 / 34,25 : colonne du cumul
      const sel = (nom) => carte(nom).getByText(/^Sélectionner(…|\.\.\.)$/).first();
      const creeLe = () => visible(page.getByRole('option', { name: /Created At/ }).or(page.getByText('Created At', { exact: true }))).first();
      await clickAt(32.6, sel('Total des ventes quotidiennes'), { dur: 0.6 });
      await shot('colonnes_ventes');
      await clickAt(33.1, page.getByRole('dialog').filter({ visible: true }).last().getByText('Created At', { exact: true }).first(), { dur: 0.3 });
      await clickAt(33.55, sel('Cumul des commandes'), { dur: 0.35 });
      await shot('colonnes_cumul');
      await clickAt(34.25, page.getByRole('dialog').filter({ visible: true }).last().getByText('Created At', { exact: true }).first(), { dur: 0.4 });
      await shot('relies');

      // 35,1 : « Terminé » ; 36,2 : « Sauvegarder »
      await clickAt(35.1, page.getByRole('button', { name: 'Terminé' }).first(), { dur: 0.5 });
      await clickAt(36.2, page.getByRole('button', { name: 'Sauvegarder' }).first(), { dur: 0.7 });
      await moveTo(1300, 260, 0.3);     // le bouton Metabot apparaît sous le curseur (infobulle) : s'en écarter
      await page.getByText(/Vous êtes en train d.éditer ce tableau de bord/).waitFor({ state: 'hidden' });
      await page.getByText('Gadget').filter({ visible: true }).first().waitFor();
      await sleep(300); anchor(37.0); await shot('sauvegarde');

      // 38,5 → 38,65 : widget « Date » de l'en-tête ; 39,75 → 40,1 : « 12 derniers mois »
      const wDate = page.getByText('Date', { exact: true }).filter({ visible: true }).first();
      await hoverAt(38.5, wDate, { dur: 1.0 });
      await clickAt(38.65, wDate, { dur: 0.1 });
      const prec = visible(page.getByRole('button', { name: /12 derniers mois/ }).or(page.getByText(/12 derniers mois/)));
      await prec.waitFor(); anchor(38.95); await shot('date_ouvert');
      await hoverAt(39.75, prec, { dur: 0.6 });
      await clickAt(40.1, prec, { dur: 0.1 });
      await page.getByText(/12 mois précédents/).filter({ visible: true }).first().waitFor();
      await carte('Cumul des commandes').getByText('2027').filter({ visible: true }).first().waitFor({ state: 'hidden' });
      await sleep(600); anchor(40.5); await shot('date_applique');
      // le curseur s'écarte (la main disparaît vers 41 s dans l'original)
      await hoverAt(41.5, null, { xy: { x: 1372, y: 893 }, dur: 1.0 });   // coin bas-droit, au bord du cadre (le curseur sort de l'image dans l'original)
      await at(57.0); anchor(57.0); await shot('fin');
    },
  };
};
