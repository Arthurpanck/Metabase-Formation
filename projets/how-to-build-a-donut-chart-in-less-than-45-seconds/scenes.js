/**
 * « How to build a donut chart in less than 45 seconds » (010), version HORIZONTALE 1920×1080 (playlist Débutant, S3 anneau),
 * rejouée dans Metabase 0.65.8 en français. Géométrie de la série (kpi-cards / 077) : viewport 1520×786 CSS, dpr 1,5789.
 * La version verticale (short 1080×1920) est dans vertical/.
 *
 * Tempo : instants = NOUVELLE VOIX (script_fr.json), pas la vidéo d'origine : l'original enchaîne ~20 clics en 30 s ;
 * la règle 7 (CONSIGNE.md de maj_debutant) demande des trajets ≥ 0,6 s et une pause ≈ 0,4 s avant chaque clic.
 * T = instants des clics, posés sur les mots de la voix (timeline.json, calculé par planifier.py).
 * geste(tc) : le curseur part à tc - 0,4 - dur, arrive à tc - 0,4, s'arrête, clique à tc.
 */
const fs = require('fs');
const path = require('path');
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json'))).clics;

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep } = M;
  const P = () => M.page;
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const reglages = () => P().getByRole('complementary').filter({ has: P().getByRole('tablist') });
  /** trajet calme (≥ 0,6 s), arrêt 0,4 s, clic à tc */
  async function geste(tc, loc, o = {}) {
    await hoverAt(tc - 0.4, loc, { ...o, dur: o.dur ?? 0.7 });
    await clickAt(tc, loc, { ...o, dur: 0.05 });
  }
  async function taper(t, txt) {
    await at(t); anchor(t);
    for (const ch of txt) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(110); }
    anchor(t + 0.11 * txt.length);
  }

  return {
    async debut() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Nouveau' }).first();
      await nouveau.waitFor({ timeout: 30000 });
      await page.getByText(/Salut|Content de te voir|Bonjour/).first().waitFor({ timeout: 20000 }).catch(() => {});
      if (await vis(page.getByRole('heading', { name: 'Bien démarrer' }))) {
        await page.getByRole('button', { name: 'Afficher/masquer la barre latérale' }).click();
        await page.getByRole('heading', { name: 'Bien démarrer' }).waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      }
      await M.moveTo(900, 420, 0.05);
      await sleep(500);
      M.recaler(0);
      anchor(0);
      await shot('accueil');
      await geste(T.nouveau, nouveau, { dur: 0.9 });
      await shot('menu_nouveau');
      await geste(T.question, page.getByRole('menuitem', { name: /Question/ }).first());
      const nos = page.getByRole('menuitem', { name: /Nos analyses/ });
      await nos.waitFor({ timeout: 15000 });
      await shot('mini_menu');
      await geste(T.nos_analyses, nos);
      const cmd = page.getByRole('menuitem', { name: /Commandes/ }).first();
      await cmd.waitFor({ timeout: 15000 });
      await geste(T.commandes, cmd);
      await page.getByTestId('aggregate-step').waitFor({ timeout: 15000 });
      anchor(T.commandes + 0.5);
      await shot('editeur');
    },

    async resumer() {
      const page = P();
      await geste(T.fonction, page.getByTestId('aggregate-step').getByText(/Choisissez une fonction/).first());
      const somme = dlg().getByText('Somme de ...', { exact: true }).first();
      await somme.waitFor({ timeout: 15000 });
      await shot('fonctions');
      await geste(T.somme, somme);
      const ventes = dlg().getByText('Ventes', { exact: true }).first();
      await ventes.waitFor({ timeout: 15000 });
      await geste(T.ventes, ventes);
      await shot('somme');
      await geste(T.colonne, page.getByTestId('breakout-step').getByText(/Choisissez une colonne/).first());
      const region = dlg().getByText('Région', { exact: true }).first();
      await region.waitFor({ timeout: 15000 });
      await shot('colonnes');
      await geste(T.region, region);
      await geste(T.visualiser, page.getByRole('button', { name: 'Visualiser' }).first());
      await page.getByTestId('cell-data').getByText('Ouest', { exact: true }).first().waitFor({ timeout: 20000 });
      anchor(T.visualiser + 0.6);
      await shot('tableau');
    },

    async camembert() {
      const page = P();
      await geste(T.visualisation, page.getByText('Visualisation', { exact: true }).last(), { dur: 0.8 });
      const pie = page.getByRole('option', { name: /Camembert/ });
      await pie.waitFor({ timeout: 15000 });
      await shot('types');
      await geste(T.camembert, pie, { dy: -10 });
      await page.getByText('Total', { exact: true }).first().waitFor({ timeout: 15000 });
      anchor(T.camembert + 0.5);
      await shot('anneau');
    },

    async format() {
      const page = P();
      await geste(T.roue, page.getByRole('button', { name: 'gear icon' }).first());
      await reglages().waitFor({ timeout: 15000 });
      anchor(T.roue + 0.3);
      await shot('options');
      await geste(T.points, reglages().getByRole('button', { name: 'ellipsis icon' }).first(), { dur: 0.8 });
      const style = dlg().getByRole('textbox', { name: 'Style', exact: true });
      await style.waitFor({ timeout: 15000 });
      await shot('mise_en_forme');
      await geste(T.style, style);
      const devise = page.getByRole('option', { name: 'Devise' });
      await devise.waitFor({ timeout: 15000 });
      await geste(T.devise, devise);
      const unite = dlg().getByRole('textbox', { name: 'Unité de devise' });
      await unite.waitFor({ timeout: 15000 });
      await shot('devise');
      await geste(T.unite, unite);
      await taper(T.unite + 0.3, 'Euro');
      const euro = page.getByRole('option', { name: /^Euro/ }).first();
      await euro.waitFor({ timeout: 15000 });
      await shot('euro');
      await geste(T.euro, euro, { dur: 0.6 });
      const dec = dlg().getByRole('textbox', { name: 'Nombre de décimales' });
      await geste(T.decimales, dec);
      await at(T.decimales + 0.3); anchor(T.decimales + 0.3);
      await page.keyboard.type('0', { delay: 60 });
      await shot('decimales');
    },

    async affichage() {
      const page = P();
      await geste(T.affichage, reglages().getByRole('tab', { name: 'Affichage', exact: true }), { dur: 0.9 });
      await page.getByRole('tab', { name: 'Affichage', selected: true }).waitFor({ timeout: 10000 }).catch(() => {});
      anchor(T.affichage + 0.3);
      await shot('onglet_affichage');
      const piste = reglages().getByRole('switch', { name: 'Afficher les libellés', exact: true }).locator('xpath=following-sibling::span[1]');
      await geste(T.libelles, piste);
      await sleep(400);
      await shot('libelles');
      // survol d'une part : centre = libellé « Total », rayon = 0,75 × demi-côté du plus grand svg du graphique
      const tot = await box(page.getByText('Total', { exact: true }).first());
      const R = await page.getByTestId('query-visualization-root').first().evaluate(root => {
        let best = null;
        for (const s of root.querySelectorAll('svg')) { const b = s.getBoundingClientRect(); if (!best || b.width * b.height > best.width * best.height) best = b; }
        return Math.min(best.width, best.height) / 2;
      });
      const c = { x: tot.x, y: tot.y - 12 };
      const sur = (frac) => ({ x: c.x + 0.75 * R * Math.sin(2 * Math.PI * frac), y: c.y - 0.75 * R * Math.cos(2 * Math.PI * frac) });
      M.log('anneau centre', Math.round(c.x), Math.round(c.y), 'rayon', Math.round(R));
      await hoverAt(T.survol, null, { xy: sur(0.12), dur: 0.9 });
      const t1 = Date.now();
      await shot('infobulle');
      await at(T.fin);
      if (!M.DEBUG) { const reste = (T.fin - T.survol) * 1000 - (Date.now() - t1); if (reste > 0) await sleep(reste); }
      anchor(T.fin);
      await sleep(M.DEBUG ? 0 : 500); anchor(T.fin + 0.5);
    },
  };
};
