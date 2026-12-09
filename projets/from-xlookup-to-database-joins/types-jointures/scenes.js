/**
 * Section « types de jointure » (ajout de décembre 2026 à la vidéo Intermédiaire n° 05), partie Metabase rejouée.
 * Metabase 0.65.6.1 en français, même base « test » que le projet parent + la commande 11 (preparer_donnees.py).
 *
 * Temps = temps de la SECTION (0 = début du motion design). Le motion design (anim/rendre.js) couvre [0, demo_debut] et
 * est posé au montage par config.json > montage.plans_originaux ; la prise Metabase commence à demo_debut.
 * Les instants des gestes (temps.json > D) viennent de la durée réelle des répliques (temps.py) : chaque clic tombe sur
 * le mot qui le nomme. Règle 7 (lisibilité) : trajets ≥ 0,6 s, arrêt 0,4 s sur la cible avant chaque clic, menus ouverts
 * ≥ 1,5 s avant le choix.
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep, clickAt, hoverAt } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'ids.json')));
  const TEMPS = JSON.parse(fs.readFileSync(path.join(__dirname, 'temps.json')));
  const D = TEMPS.D;          // instants des gestes (s, temps de la section)
  const PAUSE = 400;          // arrêt sur la cible avant le clic (règle 7)
  const zones = {};           // cadres réels (px CSS) relevés pendant la prise -> zooms (montage.py)
  const relever = async (nom, loc) => { const b = await loc.boundingBox().catch(() => null); if (b) zones[nom] = [b.x, b.y, b.width, b.height]; };

  const c = ids.champs;
  // la question telle qu'à la fin de la démonstration précédente : Commandes + Produits sur « ID produit », colonne « Total »
  const q = { dataset_query: { database: ids.db, type: 'query', query: { 'source-table': ids.commandes,
    joins: [{ 'source-table': ids.produits, alias: 'Produits', strategy: 'left-join', fields: 'all',
      condition: ['=', ['field', c['commandes.id_produit'], null], ['field', c['produits.id_produit'], { 'join-alias': 'Produits' }]] }],
    expressions: { Total: ['*', ['field', c['produits.prix'], { 'join-alias': 'Produits' }], ['field', c['commandes.quantité'], null]] } } },
    display: 'table', visualization_settings: {} };

  const venn = () => P().getByRole('button', { name: 'Changer le type de jointure' });
  const choix = (nom) => P().getByRole('menuitem', { name: nom });
  const visualiser = () => P().getByRole('button', { name: 'Visualiser' });
  const editeur = () => P().getByRole('button', { name: /Éditeur/ });
  const compte = () => P().getByRole('button', { name: 'Nombre de lignes' });
  const resultat = async (n) => { await P().getByText(`Affichage de ${n} lignes`).waitFor({ timeout: 30000 }); };

  return {
    async demo() {
      const page = P();
      // mise en place sans tempo : éditeur ouvert sur la jointure (externe gauche, celle de la démonstration précédente)
      await page.goto(M.cfg.base + '/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'));
      await visualiser().waitFor({ timeout: 30000 });
      await sleep(1500);
      await M.moveTo(700, 760, 0.05);
      M.recaler(D.debut);
      anchor(D.debut);
      await shot('editeur_gauche');
      await relever('jointure', page.getByText('Joindre des données', { exact: true }).locator('xpath=../..'));

      // 1. résultat de la jointure externe gauche : 11 lignes, la commande 11 sans nom ni prix
      await clickAt(D.visu_gauche, visualiser(), { dur: 0.8, pause: PAUSE });
      await resultat(11); anchor(D.visu_gauche + 0.6);
      await shot('resultat_gauche');
      await relever('ligne11', page.getByTestId('cell-data').filter({ hasText: /^11$/ }).first().locator('xpath=ancestor::*[@role="row"][1]'));
      await relever('compte', compte());
      await hoverAt(D.survol_11, null, { xy: { x: 640, y: 560 }, dur: 0.8 });

      // 2. retour à l'éditeur, icône de Venn (infobulle « Changer le type de jointure »), « Jointure interne »
      await clickAt(D.editeur1, editeur(), { dur: 0.9, pause: PAUSE });
      await venn().waitFor({ timeout: 15000 }); anchor(D.editeur1 + 0.5);
      await hoverAt(D.survol_venn1, venn(), { dur: 0.9 });
      await clickAt(D.menu1, venn(), { dur: 0.3, pause: PAUSE });
      await choix('Jointure interne').waitFor({ timeout: 10000 });
      await shot('menu1');
      await relever('menu', page.getByRole('menu').filter({ visible: true }).last());
      await hoverAt(D.survol_interne, choix('Jointure externe droite'), { dur: 0.7 });
      await clickAt(D.interne, choix('Jointure interne'), { dur: 0.6, pause: PAUSE });
      await shot('interne_choisie');
      await clickAt(D.visu_interne, visualiser(), { dur: 0.9, pause: PAUSE });
      await resultat(10); anchor(D.visu_interne + 0.6);
      await shot('resultat_interne');
      await hoverAt(D.survol_10, null, { xy: { x: 640, y: 560 }, dur: 0.8 });

      // 3. même chemin pour « Jointure externe droite »
      await clickAt(D.editeur2, editeur(), { dur: 0.9, pause: PAUSE });
      await venn().waitFor({ timeout: 15000 }); anchor(D.editeur2 + 0.5);
      await clickAt(D.menu2, venn(), { dur: 0.9, pause: PAUSE });
      await choix('Jointure externe droite').waitFor({ timeout: 10000 });
      await shot('menu2');
      await clickAt(D.droite, choix('Jointure externe droite'), { dur: 0.7, pause: PAUSE });
      await shot('droite_choisie');
      await clickAt(D.visu_droite, visualiser(), { dur: 0.9, pause: PAUSE });
      await resultat(13); anchor(D.visu_droite + 0.6);
      await shot('resultat_droite');
      await relever('lignes_droite', page.getByRole('row').nth(1));
      await hoverAt(D.survol_13, null, { xy: { x: 300, y: 300 }, dur: 0.8 });
      await at(D.fin); anchor(D.fin);
      fs.writeFileSync(path.join(__dirname, 'zones.json'), JSON.stringify(zones, null, 1));
    },
  };
};
