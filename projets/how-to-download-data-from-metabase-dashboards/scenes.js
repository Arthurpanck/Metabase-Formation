/**
 * « How to download data from Metabase dashboards » (014, short vertical) rejoué dans Metabase 0.65.6.1 en français.
 * Fenêtre PORTRAIT (viewport 1000×1642 CSS = rapport 0,609 de l'original, mesuré par l'Analyse) ; zooms, carte titre et logo
 * au montage (config.json). Instants = vidéo d'origine (storyboard.json, relevés à 4-10 i/s) : hoverAt(arrivée) puis
 * clickAt(clic, …, { dur: 0.05 }).
 * Données : exemple 0.65 remanié comme en 013 (« Aperçu e-commerce »), tableau croisé remonté sous le graphique mixte
 * (preparer_donnees.py) pour que tout tienne à l'écran sans défilement, comme dans l'original.
 * Écarts 0.65 : menu de carte « Modifier la question / Événements / Télécharger les résultats » ; fenêtre « Télécharger les
 * données » avec une case « Conserver les données formatées » (au lieu des boutons Formatted / Unformatted) ; toast
 * « Terminé ! » après le téléchargement (l'original n'affiche rien). Le vrai fichier n'est pas enregistré : le clic sur le
 * lien de téléchargement est neutralisé dans la page (sinon Chrome affiche sa bulle de téléchargement, en anglais).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep } = M;
  const P = () => M.page;
  const carte = (titre) => P().getByTestId('dashcard').filter({ hasText: titre }).first();
  const ellipse = (c) => c.getByRole('button').filter({ has: P().locator('.Icon-ellipsis') }).first();
  /** point relatif (fx, fy) d'un élément */
  async function pt(loc, fx, fy) {
    const b = await loc.boundingBox();
    return { x: b.x + b.width * fx, y: b.y + b.height * fy };
  }
  /** arrivée du curseur à ta, clic à tc */
  async function clic(ta, tc, loc, o = {}) {
    await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.5 });
    await clickAt(tc, loc, { ...o, dur: 0.05 });
  }
  const COMBO = "Chiffre d'affaires et commandes dans le temps";
  const PIVOT = 'Commandes par source et par trimestre';

  return {
    // 0 → 10,15 s : face cam de l'original (carte titre FR au montage) ; 10,2-13,4 : curseur posé sur la 3e carte de chiffres
    async debut() {
      const page = P();
      await page.getByText(PIVOT).first().waitFor({ timeout: 60000 });
      await page.getByTestId('pivot-table').first().waitFor({ timeout: 30000 }).catch(() => {});
      // ligne « Modifié il y a quelques secondes par … » sous le titre (PIÈGES v15) : attendre qu'elle disparaisse
      await page.getByText(/^Modifié il y a/).first().waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
      // téléchargement réel neutralisé : Metabase crée un lien blob et appelle a.click() ; le toast « Terminé ! » reste
      await page.evaluate(() => {
        const o = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
          if (this.download || /^blob:/.test(this.href)) { window.__dl = (window.__dl || 0) + 1; return; }
          return o.call(this);
        };
      });
      const kpi = await pt(carte('Total des commandes ce'), 0.4, 0.55);
      await M.moveTo(kpi.x, kpi.y, 0.05);
      await sleep(1500);
      M.recaler(0);   // la mise en place ne consomme pas l'horloge du tempo (PIÈGES v4)
      anchor(0);
      await shot('depart');
      await at(10.2); anchor(10.2);
      await shot('kpi');
    },

    // 10,6 → 18,0 : « Here I'm looking at our example e-commerce dashboard… click on the ellipsis and say download results »
    async menu() {
      const page = P();
      const c = carte(COMBO);
      // 13,5 : le curseur glisse vers l'ellipse (au survol de la carte, l'ellipse apparaît)
      await hoverAt(13.5, null, { xy: await pt(c, 0.86, 0.12), dur: 0.1 });
      await hoverAt(14.6, null, { xy: await pt(c, 0.95, 0.05), dur: 1.1 });
      await clic(14.9, 15.15, ellipse(c), { dur: 0.3 });
      const dl = page.getByRole('menuitem', { name: 'Télécharger les résultats' });
      await dl.waitFor({ timeout: 10000 });
      await shot('menu');
      await clic(16.5, 16.95, dl, { dur: 0.6 });
      await page.getByRole('button', { name: 'Télécharger', exact: true }).waitFor({ timeout: 10000 });
      anchor(17.05);
      await shot('fenetre');
    },

    // 18,5 → 25,9 : « CSV, Excel, JSON, PNG ; formatted or unformatted, and click download »
    async telecharger() {
      const page = P();
      const json = page.getByText('.json', { exact: true }).first();
      const png = page.getByText('.png', { exact: true }).first();
      const fmt = page.getByText('Conserver les données formatées', { exact: true }).first();
      const ex = page.getByText(/^Ex\. 6 septembre/).first();
      const bouton = page.getByRole('button', { name: 'Télécharger', exact: true });
      await hoverAt(17.4, json, { dur: 0.4 });
      await hoverAt(18.0, fmt, { dur: 0.5, dx: -40 });
      // 20,0-21,5 : balayage gauche → droite sous les pastilles, pendant « CSV, Excel, JSON, PNG »
      const csv = await pt(page.getByText('.csv', { exact: true }).first(), 0.5, 1.6);
      const fin = await pt(png, 0.6, 1.6);
      await hoverAt(20.0, null, { xy: csv, dur: 0.25 });
      await hoverAt(21.5, null, { xy: fin, dur: 1.5 });
      await hoverAt(22.0, png, { dur: 0.4 });
      await shot('formats');
      // « formatted » (22,86) : sur la case ; « unformatted » (23,82) : sur l'exemple de format
      await hoverAt(22.6, fmt, { dur: 0.5, dx: -60 });
      await shot('formatees');
      await hoverAt(23.9, ex, { dur: 0.35 });
      await hoverAt(24.75, bouton, { dur: 0.35, dy: 6 });
      await clickAt(25.85, bouton, { dur: 0.05, dy: 6 });
      await shot('clic_telecharger');
    },

    // 26,2 → 33,4 : « a really cool feature that just came out in v51: if we go to a pivot table… download results »
    async pivot() {
      const page = P();
      const c = carte(COMBO);
      await hoverAt(27.3, null, { xy: await pt(c, 0.85, 0.06), dur: 1.0 });   // au-dessus de la légende
      await shot('toast');
      // infobulle sur une barre du graphique : visible 29,9-30,05 s dans l'original (QA) ; on arrive par le côté droit,
      // au-dessus de l'axe (pas de barre traversée), puis on entre sur la barre en 0,45 s
      await hoverAt(29.45, null, { xy: await pt(c, 0.93, 0.08), dur: 1.2 });
      await hoverAt(29.9, null, { xy: await pt(c, 0.83, 0.66), dur: 0.45 });
      await sleep(200);
      await shot('infobulle');
      const pv = carte(PIVOT);
      await hoverAt(30.25, null, { xy: await pt(pv, 0.94, 0.0), dur: 0.3 });
      await clic(30.5, 30.95, ellipse(pv), { dur: 0.25 });
      const dl = page.getByRole('menuitem', { name: 'Télécharger les résultats' });
      await dl.waitFor({ timeout: 10000 });
      await clic(32.0, 32.55, dl, { dur: 0.6 });
      const piv = page.getByText('Garder les données pivotées', { exact: true });
      await piv.waitFor({ timeout: 10000 });
      anchor(32.65);
      await shot('fenetre_pivot');
    },

    // 33,4 → 46,1 : « but we have this new checkbox to keep data pivoted… keeping everybody happy. Cheers! »
    async fin() {
      const page = P();
      const xlsx = page.getByText('.xlsx', { exact: true }).last();
      const piv = page.getByText('Garder les données pivotées', { exact: true });
      const bouton = page.getByRole('button', { name: 'Télécharger', exact: true });
      await hoverAt(33.0, xlsx, { dur: 0.4, dx: 30 });
      await at(37.75); anchor(37.75);
      await hoverAt(38.15, piv, { dur: 0.4, dx: -60 });
      await hoverAt(38.4, bouton, { dur: 0.25, dy: 6 });
      const t1 = Date.now();
      await shot('pivotees');
      // survol tenu jusqu'au fondu de fin : au moins 8 s RÉELLES (sinon, après un retard, le montage fige l'arrivée)
      await at(46.6);
      if (!M.DEBUG) { const reste = 8200 - (Date.now() - t1); if (reste > 0) await sleep(reste); }
      anchor(46.6);
      await at(49.1); if (!M.DEBUG) await sleep(2500); anchor(49.1);
      M.log('téléchargements neutralisés', await page.evaluate(() => window.__dl || 0));
    },
  };
};
