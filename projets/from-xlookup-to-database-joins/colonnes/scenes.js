/**
 * Section « retirer les colonnes inutiles après une jointure » (ajout du 14 décembre 2026 à la vidéo Intermédiaire n° 05).
 * Metabase 0.65.6.1 en français, même base « test » + commande 11 que la section « types de jointure ».
 *
 * La section est insérée juste après la démonstration des types de jointure (../types-jointures) : elle part de son
 * DERNIER écran (résultat de la jointure externe droite, 13 lignes, 7 colonnes, zoom ×1,5, curseur sur la ligne du
 * produit 10 dans la colonne « ID commande ») et finit sur une coupe franche vers le motion design « RECHERCHEX ».
 * Temps = temps de la SECTION ; instants des gestes (temps.json > D) calés sur les mots de la voix (temps.py).
 * Règle 7 : trajets ≥ 0,6 s à ≤ 700 px/s, arrêt de 0,5 s ANCRÉ avant chaque clic (cliquer() repris de types-jointures).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep, hoverAt } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'ids.json')));
  const fT = path.join(__dirname, 'temps.json');
  // sans temps.json (premier passage --debug, avant la voix) : instants fictifs croissants
  const D = fs.existsSync(fT) ? JSON.parse(fs.readFileSync(fT)).D
    : Object.fromEntries(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'evenements.json'))).D).map((k, i) => [k, i * 3]));
  const PAUSE = 600;          // arrêt ancré avant l'appui (mesure de la 1re prise : 500 ms -> 0,34 s vus après la décélération)
  const VMAX = 500 / 1.2;     // 500 px/s de moyenne en sortie 1080p (1re prise à 700 : un trajet mesuré à 1 050 px/s)
  let pos = { x: 700, y: 760 };
  const trajet = (xy, min = 0.7, zoom = 1) => Math.max(min, Math.hypot(xy.x - pos.x, xy.y - pos.y) * zoom / VMAX);
  async function cliquer(t, loc, o = {}) {
    const xy = await M.box(loc);
    await hoverAt(t, loc, { dur: o.dur ?? trajet(xy, o.min, o.zoom) }); pos = xy;
    await at(t + PAUSE / 1000); anchor(t + PAUSE / 1000);
    await loc.click({ delay: 70, timeout: 15000 });
  }
  async function survoler(t, xy, o = {}) { await hoverAt(t, null, { xy, dur: o.dur ?? trajet(xy, o.min, o.zoom) }); pos = xy; }
  const zones = {};
  const relever = async (nom, loc) => { const b = await loc.boundingBox().catch(() => null); if (b) zones[nom] = [b.x, b.y, b.width, b.height]; };

  const c = ids.champs;
  // la question telle qu'à la fin de la démonstration des types : jointure externe DROITE, toutes les colonnes, « Total »
  const q = { dataset_query: { database: ids.db, type: 'query', query: { 'source-table': ids.commandes,
    joins: [{ 'source-table': ids.produits, alias: 'Produits', strategy: 'right-join', fields: 'all',
      condition: ['=', ['field', c['commandes.id_produit'], null], ['field', c['produits.id_produit'], { 'join-alias': 'Produits' }]] }],
    expressions: { Total: ['*', ['field', c['produits.prix'], { 'join-alias': 'Produits' }], ['field', c['commandes.quantité'], null]] } } },
    display: 'table', visualization_settings: {} };

  const visualiser = () => P().getByRole('button', { name: 'Visualiser' });
  const editeur = () => P().getByRole('button', { name: /Éditeur/ });
  const choisir = () => P().getByRole('button', { name: 'Choisir des colonnes' });   // 0 : bloc « Données », 1 : jointure
  const liste = () => P().getByRole('dialog').filter({ visible: true }).last();
  const option = (n) => liste().getByRole('option', { name: n, exact: true });
  const resultat = async (n) => { await P().getByText(`Affichage de ${n} lignes`).waitFor({ timeout: 30000 }); };
  const ouverte = async (n) => { await option(n).waitFor({ timeout: 10000 }); };
  const fermee = async () => { await P().getByRole('option', { name: 'Tout sélectionner' }).waitFor({ state: 'hidden', timeout: 10000 }); };
  /** centre d'un en-tête de colonne */
  const entete = (h) => P().evaluate((h) => {
    const e = [...document.querySelectorAll('[data-testid=header-cell]')].find(e => e.innerText.replace(/\s+/g, ' ').trim() === h);
    const b = e.getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) };
  }, h);
  /** même calcul que types-jointures/scenes.js (cellule()) : position finale du curseur de la démonstration précédente */
  const cellule = (col, val) => P().evaluate(([col, val]) => {
    const net = s => (s || '').replace(/\s+/g, ' ').trim();
    const ent = h => [...document.querySelectorAll('[data-testid=header-cell]')].find(e => net(e.innerText) === h).getBoundingClientRect();
    const cells = [...document.querySelectorAll('[data-testid=cell-data]')];
    const dans = (b, h) => { const x = b.left + b.width / 2; return x > h.left - 4 && x < h.right + 60; };
    const hc = ent(col);
    const b = cells.map(e => e.getBoundingClientRect()).find((b, i) => net(cells[i].innerText) === val && dans(b, hc));
    return { x: Math.round(Math.min(hc.right - 14, hc.left + hc.width / 2 + 20)), y: Math.round(b.top + b.height / 2) };
  }, [col, val]);

  return {
    async demo() {
      const page = P();
      // mise en place sans tempo : résultat de la jointure externe droite (13 lignes), comme à la fin de la section précédente
      await page.goto(M.cfg.base + '/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'));
      await visualiser().waitFor({ timeout: 30000 });
      await sleep(1200);
      await visualiser().click();
      await resultat(13);
      await sleep(1500);
      const c13 = await cellule('Produits → ID produit', '10');
      pos = { x: (await cellule('ID commande', '9')).x, y: c13.y };
      await M.moveTo(pos.x, pos.y, 0.05);
      await sleep(1200);           // curseur immobile avant la première image utile
      M.recaler(D.debut);
      anchor(D.debut);
      await shot('depart');

      // c01 : la jointure ajoute toutes les colonnes de « Produits » ; le résultat s'allonge vers la droite
      // survol de la 1re ligne (pas des en-têtes : leur fiche « Aucune description… » s'ouvrirait)
      await survoler(D.h_id, await cellule('Produits → ID produit', '1'), { min: 1.0 });
      await survoler(D.h_prix, await cellule('Produits → Prix', '29,46'), { min: 1.2 });
      await relever('table7', page.locator('[data-testid=header-cell]').first());
      await shot('entetes_jointes');

      // c02 : « Éditeur », flèche de « Produits » (sélecteur de colonnes de la jointure), « Tout sélectionner », « Nom », « Prix »
      await cliquer(D.editeur, editeur(), { min: 0.9 });
      await choisir().nth(1).waitFor({ timeout: 15000 }); anchor(D.editeur + 0.75);
      await sleep(300);
      await relever('jointure', page.getByText('Joindre des données', { exact: true }).locator('xpath=../..'));
      await relever('donnees', page.getByText('Données', { exact: true }).locator('xpath=../..'));
      await cliquer(D.fleche, choisir().nth(1), { min: 0.9 });
      await ouverte('Prix'); anchor(D.fleche + 0.9);
      await shot('liste_produits');
      await relever('liste_produits', liste());
      await cliquer(D.tout, option('Tout sélectionner'), { min: 0.7, zoom: 1.5 });
      await shot('tout_decoche');
      await cliquer(D.nom, option('Nom'), { min: 0.7, zoom: 1.5 });
      await cliquer(D.prix, option('Prix'), { min: 0.6, zoom: 1.5 });
      await shot('nom_prix');

      // c03 : sélecteur du bloc « Données » (la liste de « Produits » se ferme au clic dehors), « ID produit » décoché
      await cliquer(D.donnees, choisir().first(), { min: 0.9, zoom: 1.5 });
      if (!(await option('Quantité').isVisible().catch(() => false))) {   // le 1er clic n'a fait que fermer la liste
        M.log('ATTENTION : 2e clic sur la flèche de « Données » (le 1er a seulement fermé la liste)');
        await choisir().first().click({ timeout: 10000 });
      }
      await ouverte('Quantité'); anchor(D.donnees + 0.9);
      await shot('liste_commandes');
      await relever('liste_commandes', liste());
      await cliquer(D.id_produit, option('ID produit'), { min: 0.7, zoom: 1.5 });
      await shot('id_decoche');

      // c04 : « Visualiser » (ferme la liste puis lance la requête) : 5 colonnes
      await cliquer(D.visualiser, visualiser(), { min: 1.0 });
      await sleep(400);
      if (await option('Quantité').isVisible().catch(() => false)) {
        M.log('ATTENTION : 2e clic sur « Visualiser » (le 1er a seulement fermé la liste)');
        await visualiser().click({ timeout: 10000 });
      }
      await resultat(13);
      anchor(D.visualiser + 0.9);
      await shot('resultat_5');
      const ents = await page.evaluate(() => [...document.querySelectorAll('[data-testid=header-cell]')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
      M.log('colonnes : ' + ents.join(' | '));
      if (ents.join('|') !== 'ID commande|Quantité|Total|Produits → Nom|Produits → Prix') throw new Error('colonnes inattendues : ' + ents.join(' | '));
      await survoler(D.h_debut, await cellule('ID commande', '10'), { min: 0.9 });
      // fin du balayage juste à droite de la dernière colonne (sans cacher le prix) : la table s'arrête là
      { const p = await cellule('Produits → Prix', '70,08'); await survoler(D.h_fin, { x: p.x + 70, y: p.y }, { min: 1.4, zoom: 1.5 }); }
      await relever('table5', page.locator('[data-testid=header-cell]').last());
      await at(D.fin); anchor(D.fin);
      fs.writeFileSync(path.join(__dirname, 'zones.json'), JSON.stringify(zones, null, 1));
    },
  };
};
