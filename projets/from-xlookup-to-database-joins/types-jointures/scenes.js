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
  const PAUSE = 500;          // arrêt sur la cible avant le clic (règle 7 : ≥ 0,4 s mesuré après la décélération du trajet)
  const VMAX = 700 / 1.2;     // vitesse moyenne visée du curseur : 700 px/s (pointe ≈ 2× avec l'accélération) en sortie 1080p (1 px CSS = 1,2 px), hors zoom
  /** durée d'un trajet jusqu'à `xy` : au moins `min`, et assez longue pour rester sous VMAX (×facteur du zoom en cours) */
  let pos = { x: 700, y: 760 }; // position du curseur (suivie ici : moteur.js ne l'expose pas)
  const trajet = (xy, min = 0.7, zoom = 1) => Math.max(min, Math.hypot(xy.x - pos.x, xy.y - pos.y) * zoom / VMAX);
  /** arrivée sur la cible à t, arrêt de 0,4 s ANCRÉ (anchor(t + 0,4) à l'instant du clic : le recalage du montage ne
   *  peut pas le comprimer, même quand la page suivante met du temps à venir), puis clic natif */
  async function cliquer(t, loc, o = {}) {
    const xy = await M.box(loc);
    if (o.via) await detour(t, xy, o.via);
    await hoverAt(t, loc, { dur: o.dur ?? trajet(xy, o.min, o.zoom) }); pos = xy;
    await at(t + PAUSE / 1000); anchor(t + PAUSE / 1000);
    await loc.click({ delay: 70, timeout: 15000 });
  }
  async function survoler(t, xy, o = {}) { await hoverAt(t, null, { xy, dur: o.dur ?? trajet(xy, o.min, o.zoom) }); pos = xy; }
  /** première partie d'un long trajet par un point de passage (évite de survoler un bouton à infobulle en chemin) :
   *  part à t - durée totale, arrive au point de passage ; hoverAt/cliquer fait la seconde partie jusqu'à t */
  async function detour(t, xy, via) {
    const d1 = trajet(via, 0.5);
    const d2b = Math.max(0.5, Math.hypot(xy.x - via.x, xy.y - via.y) / VMAX);
    await at(t - d1 - d2b); anchor(t - d1 - d2b);
    await M.moveTo(via.x, via.y, M.DEBUG ? 0.05 : d1); pos = via;
  }
  async function survolerLoc(t, loc, o = {}) { const xy = await M.box(loc); if (o.via) await detour(t, xy, o.via); await hoverAt(t, loc, { dur: o.dur ?? trajet(xy, o.min, o.zoom) }); pos = xy; }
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
  const VIA = { x: 430, y: 262 };   // au-dessus du bloc « Joindre des données », à gauche de « Produits » (QA : infobulle « Ctrl+clic… »)
  const choix = (nom) => P().getByRole('menuitem', { name: nom });
  const visualiser = () => P().getByRole('button', { name: 'Visualiser' });
  const editeur = () => P().getByRole('button', { name: /Éditeur/ });
  const compte = () => P().getByRole('button', { name: 'Nombre de lignes' });
  const resultat = async (n) => { await P().getByText(`Affichage de ${n} lignes`).waitFor({ timeout: 30000 }); };
  /** centre de la cellule de la colonne `col` (en-tête) dont le texte vaut `val` ; avec `ligneDe`, la cellule de la colonne `col`
   *  sur la même ligne que la cellule « ID commande » = ligneDe (cellule vide de la commande 11) */
  const cellule = (col, val, ligneDe = null) => P().evaluate(([col, val, ligneDe]) => {
    const net = s => (s || '').replace(/\s+/g, ' ').trim();
    const ent = h => [...document.querySelectorAll('[data-testid=header-cell]')].find(e => net(e.innerText) === h).getBoundingClientRect();
    const cells = [...document.querySelectorAll('[data-testid=cell-data]')];
    const dans = (b, h) => { const x = b.left + b.width / 2; return x > h.left - 4 && x < h.right + 60; };
    const hc = ent(col);
    let y;
    if (ligneDe != null) { const hi = ent('ID commande'); y = cells.map(e => e.getBoundingClientRect()).find((b, i) => net(cells[i].innerText) === ligneDe && dans(b, hi)); y = y.top + y.height / 2; }
    else { const b = cells.map(e => e.getBoundingClientRect()).find((b, i) => net(cells[i].innerText) === val && dans(b, hc)); y = b.top + b.height / 2; }
    // colonne numérique alignée à droite : viser le texte (bord droit de l'en-tête), sinon le centre
    return { x: Math.round(Math.min(hc.right - 14, hc.left + hc.width / 2 + 20)), y: Math.round(y) };
  }, [col, val, ligneDe]);

  return {
    async demo() {
      const page = P();
      // mise en place sans tempo : éditeur ouvert sur la jointure (externe gauche, celle de la démonstration précédente)
      await page.goto(M.cfg.base + '/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'));
      await visualiser().waitFor({ timeout: 30000 });
      await sleep(1500);
      await M.moveTo(700, 760, 0.05);
      await sleep(800);           // curseur immobile avant la première image utile (sinon il « saute » à la coupe)
      M.recaler(D.debut);
      anchor(D.debut);
      await shot('editeur_gauche');
      await relever('jointure', page.getByText('Joindre des données', { exact: true }).locator('xpath=../..'));

      // p13-p14 : résultat de la jointure externe gauche : 11 lignes, la commande 11 en dernier, sans prix ni total
      await cliquer(D.visu_gauche, visualiser(), { min: 1.0 });
      await resultat(11); anchor(D.visu_gauche + 0.7);
      await shot('resultat_gauche');
      await survoler(D.survol_11, await cellule('ID commande', '11'), { min: 0.8, zoom: 1.5 });
      await survoler(D.glisse_11, await cellule('Total', null, '11'), { min: 1.0, zoom: 1.5 });
      await relever('compte_gauche', compte());

      // p15-p16 : retour à l'éditeur, icône de Venn (infobulle « Changer le type de jointure »), menu, « Jointure interne »
      await cliquer(D.editeur1, editeur(), { min: 0.9 });
      await venn().waitFor({ timeout: 15000 }); anchor(D.editeur1 + 0.6);
      await survolerLoc(D.survol_venn1, venn(), { min: 0.5, via: VIA });
      await shot('infobulle');
      await cliquer(D.menu1, venn(), { dur: 0.3 });
      await choix('Jointure interne').waitFor({ timeout: 10000 }); anchor(D.menu1 + 0.6);
      await shot('menu1');
      await relever('menu', page.getByRole('menu').filter({ visible: true }).last());
      await relever('venn', venn());
      await survolerLoc(D.survol_complete, choix('Jointure externe complète'), { min: 1.4, zoom: 1.7 });
      await cliquer(D.interne, choix('Jointure interne'), { min: 1.0, zoom: 1.7 });
      await shot('interne_choisie');

      // p17 : « Visualiser » : 10 lignes
      await cliquer(D.visu_interne, visualiser(), { min: 0.9 });
      await resultat(10); anchor(D.visu_interne + 0.7);
      await shot('resultat_interne');
      { const c = await cellule('ID commande', '10'); await survoler(D.survol_10, { x: c.x, y: c.y + 36 }, { min: 0.8 }); }

      // p18 : même chemin pour « Jointure externe droite »
      await cliquer(D.editeur2, editeur(), { min: 0.9 });
      await venn().waitFor({ timeout: 15000 }); anchor(D.editeur2 + 0.6);
      await cliquer(D.menu2, venn(), { min: 0.5, via: VIA });
      await choix('Jointure externe droite').waitFor({ timeout: 10000 }); anchor(D.menu2 + 0.6);
      await shot('menu2');
      await cliquer(D.droite, choix('Jointure externe droite'), { min: 1.2, zoom: 1.7 });
      await shot('droite_choisie');

      // p19 : « Visualiser » : 13 lignes ; produits 1, 3 et 10 sans commande ni total
      await cliquer(D.visu_droite, visualiser(), { min: 0.9 });
      await resultat(13); anchor(D.visu_droite + 0.7);
      await shot('resultat_droite');
      await survoler(D.ligne1, await cellule('Produits → ID produit', '1'), { min: 0.8, zoom: 1.5 });
      await survoler(D.ligne3, await cellule('Produits → ID produit', '3'), { min: 0.5, zoom: 1.5 });
      const c13 = await cellule('Produits → ID produit', '10');
      await survoler(D.ligne13, c13, { min: 0.6, zoom: 1.5 });
      await survoler(D.glisse_13, { x: (await cellule('ID commande', '9')).x, y: c13.y }, { min: 1.0, zoom: 1.5 });
      await relever('ligne13', page.getByTestId('cell-data').first());
      await at(D.fin); anchor(D.fin);
      fs.writeFileSync(path.join(__dirname, 'zones.json'), JSON.stringify(zones, null, 1));
    },
  };
};
