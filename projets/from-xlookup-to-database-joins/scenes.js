/**
 * « From XLOOKUP to database joins » (021, 226 s) rejoué en français (Metabase 0.65.6.1).
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s par le sous-agent Analyse).
 *
 * 0 → 118,6 s   : animation plein écran anim/anim.html (face cam + incrustations, tableurs animés, schéma de jointure),
 *                 servie sur l'origine de Metabase, pilotée par window.etape() ; les deux pages de table du schéma
 *                 (110-118 s) sont des captures réelles de Metabase FR prises pendant la mise en place.
 * 118,6 → 143,9 : éditeur de requête : jointure Commandes + Produits sur « ID produit », colonne personnalisée « Total ».
 * 143,9 → 188,25: coupe vers la question SQL enregistrée (éditeur ouvert), surlignage des lignes commentées.
 * 188,25 → 226  : récapitulatif (écran d'introduction) à la place de la face cam de conclusion, puis carte de fin (montage).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep, clickAt, hoverAt } = M;
  const P = () => M.page;
  const DIR = path.join(__dirname, 'anim');
  const CAPT = path.join(__dirname, '../../travail/from-xlookup-to-database-joins/captures_anim');
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const TYPES = { html: 'text/html; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', json: 'application/json' };
  const curseur = (on) => P().evaluate(v => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, on);

  async function etape(t, nom) { await at(t); await P().evaluate(n => window.etape(n), nom); anchor(t); }
  async function etapes(t, noms) { await at(t); for (const n of noms) await P().evaluate(x => window.etape(x), n); anchor(t); }
  /** coupe franche vers une page : l'image est figée entre les deux ancres (chargement invisible au montage) */
  // ancres posées sur la grille des images (30 i/s) : aucune image ne tombe entre les deux (sinon page blanche ; QA)
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  async function coupe(t, url, pret) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    await P().goto(M.cfg.base + url);
    await pret();
    anchor(b);
  }
  async function ouvrirAnim(etat = []) {
    await P().goto(M.cfg.base + '/anim-fr/anim.html');
    await P().waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 15000 });
    for (const n of etat) await P().evaluate(x => window.etape(x), n);
    await sleep(600);
  }
  /** capture réelle (FR) d'une page de table : titre « test / … » et 7 premières lignes, comme l'original */
  async function captureTable(id, fichier) {
    const page = P();
    await page.goto(M.cfg.base + '/table/' + id);
    await page.getByTestId('cell-data').nth(20).waitFor({ timeout: 30000 });
    if (await page.getByRole('link', { name: 'Accueil' }).isVisible().catch(() => false)) await page.keyboard.press('[');
    await sleep(1200);
    await page.mouse.move(1599, 899);
    const titre = await page.getByTestId('head-crumbs-container').boundingBox().catch(() => null);
    const entetes = await page.getByTestId('header-cell').evaluateAll(es => es.map(e => e.getBoundingClientRect()).map(b => [b.left, b.right, b.bottom]));
    // bas de la 7ᵉ ligne : cellules de la 1ʳᵉ colonne seulement (une par ligne)
    const lignes = await page.getByTestId('cell-data').evaluateAll(es => { const x = Math.min(...es.map(e => e.getBoundingClientRect().left));
      return es.filter(e => Math.abs(e.getBoundingClientRect().left - x) < 2).map(e => e.getBoundingClientRect().bottom).sort((a, b) => a - b); });
    const x0 = Math.max(0, (titre ? titre.x : entetes[0][0]) - 26), x1 = Math.max(...entetes.map(e => e[1])) + 58;
    const y0 = titre ? titre.y - 20 : entetes[0][2] - 80;
    const y7 = lignes[7] || 420;
    await page.screenshot({ path: path.join(CAPT, fichier), clip: { x: x0, y: y0, width: x1 - x0, height: y7 + 6 - y0 } });
  }
  // lignes du SQL (1 = SELECT) : surlignage orange derrière le texte, balayé de gauche à droite (annotation de l'original)
  const surligner = (lignes, dureeMs = 350, ecartMs = 0) => P().evaluate(([lignes, d, e]) => {
    const cm = document.querySelector('.cm-content'); const ls = cm.querySelectorAll('.cm-line');
    lignes.forEach((n, k) => {
      const l = ls[n - 1]; const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); const nodes = [];
      for (let x; (x = w.nextNode());) nodes.push(x);
      const txt = nodes.map(x => x.data).join(''); const i0 = txt.search(/\S/);
      let acc = 0, debut = null; for (const x of nodes) { if (debut === null && acc + x.data.length > i0) debut = [x, i0 - acc]; acc += x.data.length; }
      const r = document.createRange(); r.setStart(debut[0], debut[1]); const fin = nodes[nodes.length - 1]; r.setEnd(fin, fin.data.length);
      const b = r.getBoundingClientRect();
      const div = document.createElement('div'); div.className = 'surlignage-sql';
      Object.assign(div.style, { position: 'fixed', left: (b.left - 2) + 'px', top: (b.top - 1) + 'px', height: (b.height + 2) + 'px', width: '0px',
        background: 'rgb(240, 160, 60)', mixBlendMode: 'multiply', pointerEvents: 'none', zIndex: 5, transition: `width ${d}ms linear` });
      document.body.appendChild(div);
      setTimeout(() => { div.style.width = (b.width + 4) + 'px'; }, 30 + k * e);
    });
  }, [lignes, M.DEBUG ? 0 : dureeMs, M.DEBUG ? 0 : ecartMs]);
  const effacerSurlignage = () => P().evaluate(() => document.querySelectorAll('.surlignage-sql').forEach(d => d.remove()));

  return {
    async anim() {
      const page = P();
      fs.mkdirSync(CAPT, { recursive: true });
      // mise en place (sans tempo) : captures des deux tables pour le schéma (110-118 s)
      await captureTable(ids.commandes, 'commandes.png');
      await captureTable(ids.produits, 'produits.png');
      await page.route(M.cfg.base + '/anim-fr/**', r => {
        const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', ''));
        const f = rel.startsWith('captures/') ? path.join(CAPT, rel.slice(9)) : path.join(DIR, rel);
        if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
      });
      const textes = fs.existsSync(path.join(DIR, 'textes_fr.json')) ? fs.readFileSync(path.join(DIR, 'textes_fr.json'), 'utf8') : '{}';
      await page.addInitScript(t => { if (location.pathname.startsWith('/anim-fr/')) window.TEXTES = JSON.parse(t); }, textes);
      await ouvrirAnim();
      await page.mouse.move(1599, 899);
      M.recaler(0);
      anchor(0); await shot('vide');
      // 0-21,25 : face cam plein cadre de l'original -> écran d'introduction (mêmes incrustations, mêmes instants)
      await etape(1.5, 'tableur1'); await etape(2.25, 'tableur2');
      await etape(4.75, 'rv'); await etape(5.25, 'rx'); await shot('recherches');
      await etape(11.5, 'bd'); await etape(12.0, 'jointure');
      await etape(12.6, 'egal'); await shot('intro');
      // 21,5-94 : tableurs animés
      await etape(21.5, 'feuilles'); await etape(22.5, 'produits'); await shot('feuilles');
      await etape(38.0, 'totaux_plein'); await shot('totaux');
      await etape(42.25, 'surl_cmd'); await etape(44.25, 'surl_prod'); await shot('colonnes_communes');
      await etape(47.0, 'fin_surl');
      await etape(58.5, 'totaux_vide');
      await etape(60.0, 'l1_id');
      await etape(62.5, 'cadre_ids'); await etape(66.0, 'cadre_prix'); await shot('arguments');
      await etape(68.75, 'fin_cadres');
      await etape(70.25, 'balayage'); await sleep(M.DEBUG ? 3200 : 0); await shot('balayage');
      await etape(73.5, 'l1_trouve');
      await etape(74.5, 'l1_prix');
      await etape(74.75, 'l1_cout'); await shot('cout');
      await etape(84.25, 'l1_total'); await shot('total');
      await etape(89.5, 'toutes');
      await etape(92.25, 'effacer_liaisons'); await shot('toutes');
      await etape(93.5, 'monter');
      // 95,5-118,25 : schéma de jointure
      await etape(95.5, 'schema'); await etape(95.55, 's_cmd'); await etape(96.0, 's_prod');
      await etape(97.0, 's_venn'); await etape(97.75, 's_traits'); await etape(98.5, 's_fleche'); await etape(99.0, 's_tot'); await shot('schema');
      await etape(110.0, 'cap_cmd'); await etape(110.75, 'cap_prod'); await shot('captures');
    },

    async editeur() {
      const page = P();
      const q = { dataset_query: { database: ids.db, type: 'query', query: { 'source-table': ids.commandes } }, display: 'table', visualization_settings: {} };
      const joindre = () => page.getByRole('button', { name: 'Joindre des données' });
      await coupe(118.6, '/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'), async () => {
        await joindre().waitFor({ timeout: 30000 }); await sleep(400);
        const b = await M.box(joindre(), 0.62, 0.7); await M.moveTo(b.x, b.y, 0.05);
      });
      await shot('editeur');
      // 119-121,2 : curseur posé sur « Joindre des données », clic
      await clickAt(121.2, joindre(), { dur: 0.2, ox: 0.62, oy: 0.7 });
      // 0.65 : la liste propose d'abord la base (« test »), puis ses tables (étape en plus, faite vite)
      const menu = () => page.getByRole('dialog').filter({ visible: true }).last();
      await clickAt(122.3, page.getByRole('menuitem', { name: /icon test/ }).last(), { dur: 0.45 });
      await shot('tables');
      await clickAt(122.8, page.getByText('Produits', { exact: true }).filter({ visible: true }).last(), { dur: 0.35 });
      await shot('colonne_gauche');
      // 126,6 : « ID produit » de Commandes ; 127,85 : « ID produit » de Produits
      await clickAt(126.6, menu().getByText('ID produit', { exact: true }).first(), { dur: 0.6 });
      await shot('colonne_droite');
      await clickAt(127.85, menu().getByText('ID produit', { exact: true }).first(), { dur: 0.5 });
      await shot('jointure');
      // 131,3 : colonne personnalisée
      await clickAt(131.3, page.getByRole('button', { name: 'Colonne personnalisée' }), { dur: 0.3 });
      const ed = () => page.locator('.cm-content').filter({ visible: true }).last();
      await ed().waitFor({ timeout: 10000 });
      await shot('editeur_expression');
      await at(132.8); anchor(132.8);
      for (const ch of '[pr') { await page.keyboard.type(ch); await sleep(M.DEBUG ? 0 : 70); }
      await sleep(M.DEBUG ? 400 : 0); await shot('autocompletion');
      await clickAt(133.6, page.getByRole('option', { name: /Prix/ }).first(), { dur: 0.35 });
      await at(134.0); anchor(134.0);
      for (const ch of ' * ') { await page.keyboard.type(ch); await sleep(M.DEBUG ? 0 : 120); }
      await at(134.75); anchor(134.75);
      for (const ch of '[qu') { await page.keyboard.type(ch); await sleep(M.DEBUG ? 0 : 70); }
      await page.getByRole('option', { name: /Quantité/ }).first().waitFor({ timeout: 5000 });
      await sleep(200);   // CodeMirror ignore Entrée pendant ~75 ms après l'ouverture de la liste (interactionDelay)
      await at(135.25); await page.keyboard.press('Enter'); anchor(135.25);
      await shot('expression');
      const nom = page.getByPlaceholder(/nom/i).filter({ visible: true }).last();
      await clickAt(136.7, nom, { dur: 0.35 });
      await at(137.0); anchor(137.0);
      for (const ch of 'Total') { await page.keyboard.type(ch); await sleep(M.DEBUG ? 0 : 70); }
      await shot('nom');
      await clickAt(137.8, page.getByRole('button', { name: 'Terminé' }), { dur: 0.3 });
      await clickAt(138.5, page.getByRole('button', { name: 'Visualiser' }), { dur: 0.5 });
      await page.getByTestId('cell-data').filter({ hasText: '147,98' }).first().waitFor({ timeout: 30000 });
      anchor(138.75);
      await hoverAt(139.6, null, { xy: { x: 300, y: 760 }, dur: 0.6 });
      await shot('resultat');
    },

    async sql() {
      const page = P();
      await coupe(143.9, '/question/' + ids.sql, async () => {
        await page.getByText(/ouvrir l.éditeur/i).first().click();
        await page.locator('.cm-content').filter({ hasText: 'LEFT JOIN' }).waitFor({ timeout: 30000 });
        await page.getByTestId('cell-data').filter({ hasText: '147,98' }).first().waitFor({ timeout: 30000 });
        // panneau « référence des données » ouvert avec l'éditeur (0.65) : fermé ; curseur de texte retiré
        // (en prise réelle, il s'ouvre un peu après l'éditeur : l'attendre, le fermer, attendre sa disparition)
        const panneau = page.getByText('2 tables', { exact: true });
        await panneau.waitFor({ timeout: 4000 }).catch(() => {});
        // la croix du panneau n'a ni rôle ni nom : icône Metabase « Icon-close » dans le panneau latéral
        const croix = page.locator('[role=complementary] .Icon-close, aside .Icon-close').filter({ visible: true });
        if (await croix.count()) await croix.first().click();
        else { const f = page.getByRole('button', { name: 'Fermer' }).filter({ visible: true }); if (await f.count()) await f.last().click(); }
        await panneau.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => M.log('panneau de référence toujours ouvert'));
        await sleep(800);
        await page.evaluate(() => document.activeElement && document.activeElement.blur());
        await sleep(500);
        await M.moveTo(1180, 700, 0.05);
        await curseur(false);   // pas de curseur sur le SQL (l'original ne s'en sert pas ; il traînerait dans le zoom)
      });
      await shot('sql');
      // surlignages (annotations de l'original) : colonnes choisies, calcul du total, jointure
      await at(153.5); await surligner([2, 3, 4, 6], 300, 380); anchor(153.5); await sleep(M.DEBUG ? 200 : 0); await shot('sql_colonnes');
      await at(157.5); await effacerSurlignage(); anchor(157.5);
      await at(158.75); await surligner([5], 700); anchor(158.75); await shot('sql_total');
      await at(162.75); await effacerSurlignage(); anchor(162.75);
      await at(164.25); await surligner([11], 250); anchor(164.25); await shot('sql_jointure');
      await at(172.25); await effacerSurlignage(); anchor(172.25);
    },

    async fin() {
      // 188,25 : face cam de conclusion -> écran d'introduction complet (récapitulatif), puis carte de fin au montage (213,5)
      const [a, b] = grille(188.25);
      await at(a); anchor(a);
      await ouvrirAnim(['recap']);
      anchor(b); await shot('recap');
      await at(226); anchor(226);
    },
  };
};
