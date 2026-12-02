/**
 * « How to download data from Metabase dashboards » (014) rejoué dans Metabase 0.65.8 en français, version PAYSAGE
 * (1600×900 CSS, sortie 1920×1080) refaite pour la playlist « formation en entreprise » (l'original est un short vertical).
 * Instants = vidéo d'origine (storyboard.json) ; la voix (script_fr.json) est la même que celle de la version verticale.
 * Gestes lisibles (CONSIGNE maj_debutant, règle 7) : chaque trajet du curseur dure ≥ 0,6 s et le curseur se pose ≥ 0,4 s
 * sur sa cible avant de cliquer ; chaque survol tombe sur le mot qui le nomme (formats, cases, bouton).
 * Données : exemple 0.65 remanié comme en 013 (« Aperçu e-commerce »), pleine largeur, graphique mixte et tableau croisé
 * CÔTE À CÔTE sous les deux titres (preparer_donnees.py) : les deux cartes filmées tiennent à l'écran sans défilement.
 * Écarts 0.65 : menu de carte « Modifier la question / Événements / Télécharger les résultats » ; fenêtre « Télécharger les
 * données » avec une case « Conserver les données formatées » (au lieu des boutons Formatted / Unformatted) ; toast
 * « Terminé ! » après le téléchargement. Le vrai fichier n'est pas enregistré : le clic sur le lien de téléchargement est
 * neutralisé dans la page (sinon Chrome affiche sa bulle de téléchargement, en anglais).
 * Écart volontaire : l'original ne clique pas « Télécharger » pour le tableau croisé ; ici on clique sur « le tableau arrive
 * tel quel » (fin plus nette, fenêtre refermée avant la conclusion).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep } = M;
  const P = () => M.page;
  const carte = (titre) => P().getByTestId('dashcard').filter({ hasText: titre }).first();
  const ellipse = (c) => c.getByRole('button').filter({ has: P().locator('.Icon-ellipsis') }).first();
  /** point relatif (fx, fy) d'un élément */
  async function pt(loc, fx, fy) {
    const b = await loc.boundingBox();
    return { x: b.x + b.width * fx, y: b.y + b.height * fy };
  }
  /** arrivée du curseur à ta (trajet de o.dur s), clic à tc : le curseur reste posé tc - ta s sur la cible */
  async function clic(ta, tc, loc, o = {}) {
    await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.7 });
    await clickAt(tc, loc, { ...o, dur: 0.05 });
  }
  /** fenêtre « Télécharger les données » ouverte (rôle « menu » « Plus d’options » en 0.65 ; une seule à la fois) */
  const fenetre = () => P().getByRole('menu').filter({ hasText: 'Télécharger les données' }).last();
  const COMBO = "Chiffre d'affaires et commandes dans le temps";
  const PIVOT = 'Commandes par source et par trimestre';

  return {
    // 0 → 6,6 s : carte titre au montage (montage.intro, zone = graphique mixte en direct) ; curseur hors de la zone
    async debut() {
      const page = P();
      await page.getByText(PIVOT).first().waitFor({ timeout: 60000 });
      await page.getByTestId('pivot-table').first().waitFor({ timeout: 30000 }).catch(() => {});
      await page.getByText(/^Modifié il y a/).first().waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
      // téléchargement réel neutralisé : Metabase crée un lien blob et appelle a.click() ; le toast « Terminé ! » reste
      await page.evaluate(() => {
        const o = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
          if (this.download || /^blob:/.test(this.href)) { window.__dl = (window.__dl || 0) + 1; return; }
          return o.call(this);
        };
      });
      // curseur posé dans le blanc à droite du titre « Santé globale de l'activité » (aucune infobulle)
      const h = await pt(page.getByText("Santé globale de l'activité", { exact: true }).first(), 0, 0.5);
      await M.moveTo(1180, h.y, 0.05);
      await sleep(1500);
      M.recaler(0);   // la mise en place ne consomme pas l'horloge du tempo (PIÈGES v4)
      anchor(0);
      await shot('depart');
    },

    // 6,9 → 17 : « L'horreur ! Mais je vous montre comment faire. Voici le tableau de bord « Aperçu e-commerce ».
    //            Trois points, « Télécharger les résultats », »
    async menu() {
      const page = P();
      await at(6.9); anchor(6.9);
      // « Voici le tableau de bord » (10,64) : le curseur vient se poser juste à droite du titre du tableau de bord
      // (pas dessous : la barre d'onglets réagit au survol)
      const titre = page.getByRole('heading', { name: 'Aperçu e-commerce' }).first();
      await hoverAt(11.0, null, { xy: await pt(titre, 1.0, 0.5), dur: 1.0, dx: 30 });
      await shot('titre');
      const c = carte(COMBO);
      // « Trois points » (14,50) : survol de la carte (l'ellipse apparaît), puis l'ellipse
      await hoverAt(14.0, null, { xy: await pt(c, 0.93, 0.12), dur: 1.0 });
      await clic(14.65, 15.15, ellipse(c), { dur: 0.6 });
      const dl = page.getByRole('menuitem', { name: 'Télécharger les résultats' });
      await dl.waitFor({ timeout: 10000 });
      await shot('menu');
      // « Télécharger les résultats » (15,64) : arrivée 16,35, clic 16,95
      await clic(16.35, 16.95, dl, { dur: 0.7 });
      await fenetre().getByRole('button', { name: 'Télécharger', exact: true }).waitFor({ timeout: 10000 });
      anchor(17.05);
      await shot('fenetre');
    },

    // 17 → 26 : « au choix : CSV, Excel, JSON ou PNG. Cochez ou non « Conserver les données formatées », puis « Télécharger ». »
    async telecharger() {
      const f = fenetre();
      const fmt = (x) => f.getByText(x, { exact: true }).first();
      const bouton = f.getByRole('button', { name: 'Télécharger', exact: true });
      // un format par mot : CSV 18,70 · Excel 19,74 · JSON 20,54 · PNG 21,42
      await hoverAt(18.7, fmt('.csv'), { dur: 0.8 });
      await hoverAt(19.7, fmt('.xlsx'), { dur: 0.6 });
      await hoverAt(20.5, fmt('.json'), { dur: 0.6 });
      await hoverAt(21.4, fmt('.png'), { dur: 0.6 });
      await shot('formats');
      // « Conserver les données formatées » (23,46) : sur la case
      await hoverAt(23.4, f.getByText('Conserver les données formatées', { exact: true }).first(), { dur: 0.8, ox: 0.3 });
      await shot('formatees');
      // « puis « Télécharger » » (25,2) : arrivée 25,1, clic 25,85 (instant de l'original)
      await clic(25.1, 25.85, bouton, { dur: 0.8 });
      await shot('clic_telecharger');
    },

    // 26,2 → 32,6 : « Et c'est très pratique : sur un tableau croisé, « Télécharger les résultats », »
    async pivot() {
      const page = P();
      await at(26.3); anchor(26.3);
      const pv = carte(PIVOT);
      // trajet calme vers le tableau croisé pendant « Et c'est très pratique » (le toast « Terminé ! » est en bas à droite)
      // (sur la ligne du titre de la carte, pas sur l'en-tête du tableau qui se surligne au survol)
      await hoverAt(28.8, null, { xy: await pt(pv, 0.85, 0.05), dur: 1.4 });
      await shot('toast');
      // « tableau croisé » (30,1) puis les trois points : arrivée 30,4, clic 30,95 (original)
      await clic(30.4, 30.95, ellipse(pv), { dur: 0.7 });
      const dl = page.getByRole('menuitem', { name: 'Télécharger les résultats' });
      await dl.waitFor({ timeout: 10000 });
      await shot('menu_pivot');
      // « Télécharger les résultats » (31,0-32,5) : arrivée 32,0, clic 32,55 (original)
      await clic(32.0, 32.55, dl, { dur: 0.7 });
      await fenetre().getByText('Garder les données pivotées', { exact: true }).waitFor({ timeout: 10000 });
      anchor(32.65);
      await shot('fenetre_pivot');
    },

    // 33,3 → 47 : « toujours en CSV, Excel ou JSON, formatées ou non, et la nouvelle case « Garder les données pivotées » :
    //              le tableau arrive tel quel. Tout le monde est ravi ! … À bientôt ! »
    async fin() {
      const page = P();
      const f = fenetre();
      const fmt = (x) => f.getByText(x, { exact: true }).first();
      const bouton = f.getByRole('button', { name: 'Télécharger', exact: true });
      // CSV 33,90 · Excel 34,66 · JSON 35,50
      await hoverAt(33.9, fmt('.csv'), { dur: 0.8 });
      await hoverAt(34.65, fmt('.xlsx'), { dur: 0.6 });
      await hoverAt(35.5, fmt('.json'), { dur: 0.6 });
      // « formatées ou non » (36,44)
      await hoverAt(36.45, f.getByText('Conserver les données formatées', { exact: true }).first(), { dur: 0.7, ox: 0.3 });
      // « Garder les données pivotées » (38,9) : survol tenu pendant le nom de la case
      await hoverAt(38.9, f.getByText('Garder les données pivotées', { exact: true }).first(), { dur: 0.8, ox: 0.3 });
      await shot('pivotees');
      // « le tableau arrive tel quel » (40,66) : « Télécharger »
      await clic(40.6, 41.25, bouton, { dur: 0.8 });
      await f.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      anchor(41.6);
      // le curseur quitte la cellule « Totaux généraux » (surlignée au survol) pour le blanc sous le tableau croisé
      await hoverAt(43.0, null, { xy: await pt(carte(PIVOT), 0.6, 0.85), dur: 1.0 });
      await shot('fin_toast');
      // image tenue jusqu'à la fin (≈ 1 s après « À bientôt ! ») : durée RÉELLE minimale (sinon le montage fige l'arrivée)
      const t1 = Date.now();
      await at(47.0);
      if (!M.DEBUG) { const reste = 5600 - (Date.now() - t1); if (reste > 0) await sleep(reste); }
      anchor(47.0);
      M.log('téléchargements neutralisés', await page.evaluate(() => window.__dl || 0));
    },
  };
};
