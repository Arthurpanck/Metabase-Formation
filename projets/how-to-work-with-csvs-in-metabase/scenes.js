/**
 * « How to work with CSVs in Metabase | Metabase tutorial » (022) — rejouée dans Metabase 0.65.6.1 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Données : preparer_donnees.py (base « PostgreSQL », collection « Zone de dépôt », groupe « Importeurs CSV », uploads
 * désactivés, fichiers csv/Exemple-commandes*.csv).
 * 0-39,9 : face cam et cartes (montage) ; la page de la collection attend dessous.
 * Le sélecteur de fichiers de macOS (écran système) est remplacé par une fenêtre « Ouvrir » neutre injectée dans la page ;
 * le fichier est réellement envoyé à Metabase par l'événement filechooser de Playwright.
 * Google Sheets (229-258 s) : réservé à Metabase Cloud, absent de la 0.65 auto-hébergée : page « Cloud » de l'admin puis
 * page « Bases de données » réelles, la voix décrit la fonction.
 */
const path = require('path');
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const ids = require('./ids.json');
  const CSV = (n) => path.join(__dirname, 'csv', n);
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const opt = (nom) => P().getByRole('option', { name: nom, exact: true }).filter({ visible: true }).first();
  // avant activation : bouton « Importer des données » ; après : simple icône (label d'un input file) dans l'en-tête
  const iconeImport = () => P().getByRole('main').getByRole('button', { name: 'Importer des données' })
    .or(P().getByRole('main').getByRole('img', { name: 'upload icon' }).nth(1)).first();
  const lienSidebar = (nom) => P().getByRole('complementary').getByRole('link', { name: nom }).first();
  /** retire le href du lien pendant l'approche du curseur : sinon Chrome affiche sa bulle d'URL (« localhost:3000/… ») en bas
   *  de la fenêtre ; remis juste avant le clic (les liens de la barre latérale en ont besoin pour naviguer) */
  let nCible = 0;
  /** marque le lien (attribut stable, car sans href il perd son rôle « link »), retire son href ; rend le locator marqué */
  const sansBulle = async (loc) => {
    const id = 'c' + (++nCible);
    await loc.evaluate((e, id) => { const a = e.closest('a') || e; a.dataset.cible = id; if (a.hasAttribute('href')) { a.dataset.href = a.getAttribute('href'); a.removeAttribute('href'); } }, id).catch(() => {});
    return P().locator(`[data-cible="${id}"]`);
  };
  const rendreHref = (loc) => loc.evaluate(e => { const a = e.closest('a') || e; if (a.dataset.href) a.setAttribute('href', a.dataset.href); }).catch(() => {});
  /** clic sur un lien sans bulle d'URL pendant l'approche */
  async function cliquerLien(t, loc, o = {}) {
    loc = await sansBulle(loc);
    await hoverAt(t - 0.08, loc, { ...o, dur: Math.max(0.1, (o.dur || 0.8) - 0.08) });
    await rendreHref(loc);
    await clickAt(t, loc, { ...o, dur: 0.08 });
  }

  // ---------- fenêtre « Ouvrir » neutre (remplace le sélecteur de fichiers macOS de l'original) ----------
  async function afficherOuvrir(fichiers) {
    await P().evaluate((fichiers) => {
      // CSP de Metabase : pas d'attribut style="" ; styles posés par le CSSOM (el.style.cssText)
      const h = (tag, css, txt, enfants = [], attrs = {}) => {
        const e = document.createElement(tag); e.style.cssText = css; if (txt) e.textContent = txt;
        for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
        enfants.forEach(c => e.appendChild(c)); return e;
      };
      document.getElementById('__ouvrir')?.remove();
      const police = 'font-family:Lato,"Helvetica Neue",Arial,sans-serif;';
      const grille = 'display:grid;grid-template-columns:1fr 70px 120px 170px;align-items:center;';
      const lignes = fichiers.map((f, i) => h('div', grille + 'padding:6px 14px;margin:0 6px;font-size:13px;color:#222;border-radius:4px', '', [
        h('span', '', '📄  ' + f.nom), h('span', 'color:#666', f.taille), h('span', 'color:#666', 'Document CSV'), h('span', 'color:#666', f.date)],
        { class: '__f', 'data-i': String(i) }));
      const lat = ['🖥  Bureau', '📁  Documents', '⬇  Téléchargements'].map(t => h('div', '', t));
      const fen = h('div', 'width:720px;background:#f6f6f6;border-radius:10px;box-shadow:0 18px 50px rgba(0,0,0,.35);overflow:hidden;border:1px solid #c8c8c8;' + police, '', [
        h('div', 'height:38px;display:flex;align-items:center;justify-content:center;background:#e9e9e9;border-bottom:1px solid #d0d0d0;font-size:13px;font-weight:700;color:#333', 'Ouvrir'),
        h('div', 'display:flex;height:300px', '', [
          h('div', 'width:150px;background:#ececec;border-right:1px solid #d6d6d6;padding:12px 10px;font-size:12px;color:#555;line-height:26px', '', [
            h('div', 'font-weight:700;color:#888;font-size:11px', 'FAVORIS'), ...lat,
            h('div', 'background:#d5d5d5;border-radius:4px;padding-left:4px;color:#222', '📁  Démo CSV')]),
          h('div', 'flex:1;background:#fff', '', [
            h('div', grille + 'padding:8px 20px 6px;font-size:12px;color:#777;border-bottom:1px solid #e2e2e2', '', ['Nom', 'Taille', 'Type', "Date d'ajout"].map(t => h('span', '', t))),
            h('div', 'padding-top:4px', '', lignes)])]),
        h('div', 'height:54px;display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:0 16px;border-top:1px solid #d6d6d6;background:#efefef', '', [
          h('div', 'font-size:13px;padding:5px 16px;border-radius:6px;border:1px solid #bbb;background:#fff;color:#222;cursor:pointer', 'Annuler', [], { id: '__annuler' }),
          h('div', 'font-size:13px;padding:5px 18px;border-radius:6px;border:1px solid #2f6fd6;background:#3b82f6;color:#fff;cursor:pointer', 'Ouvrir', [], { id: '__ok' })])]);
      const o = h('div', 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.12)', '', [fen], { id: '__ouvrir' });
      document.body.appendChild(o);
    }, fichiers);
  }
  const ligneFichier = (i) => P().locator(`#__ouvrir .__f[data-i="${i}"]`);
  const choisirLigne = (i) => P().evaluate((i) => document.querySelectorAll('#__ouvrir .__f').forEach((e, j) => {
    e.style.background = j === i ? '#2f6fd6' : 'transparent'; e.querySelectorAll('span').forEach(s => s.style.color = j === i ? '#fff' : (s === e.firstElementChild ? '#222' : '#666'));
  }), i);
  /** clic sur l'icône d'import : le sélecteur système est intercepté (aucune fenêtre native), la fenêtre neutre s'affiche */
  async function ouvrirSelecteur(t, fichiers, o = {}) {
    const fc = P().waitForEvent('filechooser', { timeout: 15000 });
    await clickAt(t, iconeImport(), { dur: o.dur || 0.6 });
    const chooser = await fc;
    await afficherOuvrir(fichiers);
    anchor(t + 0.3);
    return chooser;
  }

  return {
    async activer() {
      const page = P();
      // départ sur la collection « Zone de dépôt » (config.start = /collection/6 ; l'id réel est dans ids.json)
      if (!page.url().includes('/collection/' + ids.collection)) await page.goto(M.cfg.base + '/collection/' + ids.collection);
      await page.getByRole('heading', { name: 'Cette collection est vide' }).waitFor({ timeout: 30000 });
      await sleep(1000);
      await M.moveTo(1450, 324, 0.05);         // original (1563,415) px
      M.recaler(0); anchor(0);
      await shot('collection_vide');
      await hoverAt(44.3, iconeImport(), { dur: 0.9 });
      await shot('infobulle_import');
      await clickAt(45.3, iconeImport(), { dur: 0.1 });
      const config = page.getByRole('link', { name: 'Aller à la configuration' });
      await config.waitFor({ timeout: 10000 }); anchor(45.5);
      await shot('modale_import');
      await hoverAt(50.0, null, { xy: { x: 820, y: 470 }, dur: 1.6 });
      await cliquerLien(53.6, config, { dur: 1.2 });
      const champBase = page.getByRole('textbox', { name: /Base de données à utiliser pour les uploads/ });
      await champBase.waitFor({ timeout: 15000 }); await sleep(300); anchor(53.8);
      await shot('admin_uploads');
      // original : curseur posé sur la zone de la liste pendant les explications (ne cache pas le texte de description)
      await hoverAt(56.0, champBase, { dur: 1.4, ox: 0.15, oy: 0.6 });
      await clickAt(77.6, champBase, { dur: 1.2 });
      await shot('liste_bases');
      // 0.65 : la base d'exemple (SQLite) n'est pas proposée pour les uploads (original : choix « Sample Database » et avertissement)
      await hoverAt(78.4, opt(/PostgreSQL/), { dur: 0.4 });
      await hoverAt(82.0, opt(/PostgreSQL/), { dur: 1.2, ox: 0.8 });
      await hoverAt(86.0, opt(/PostgreSQL/), { dur: 1.5, ox: 0.25 });
      await clickAt(89.85, opt(/PostgreSQL/), { dur: 0.5 });
      await shot('postgres');
      const champSchema = page.getByRole('textbox', { name: /Schéma/ }).first();
      await clickAt(90.6, champSchema, { dur: 0.5 });
      await clickAt(91.8, opt('public'), { dur: 0.5 });
      await shot('schema');
      await hoverAt(92.5, page.getByRole('textbox', { name: /Préfixe/ }).first(), { dur: 0.6 });
      await clickAt(94.9, page.getByRole('button', { name: 'Activer les uploads' }), { dur: 1.2 });
      await page.getByText(/Uploads activés/).first().waitFor({ timeout: 15000 }).catch(() => log('pas de confirmation'));
      anchor(95.1);
      await shot('uploads_actives');
    },

    async sortieAdmin() {
      const page = P();
      await clickAt(96.4, page.getByRole('navigation', { name: 'Barre de navigation' }).getByRole('button', { name: 'Paramètres' }), { dur: 0.6 });
      await shot('menu_parametres');
      await clickAt(97.0, page.getByRole('menuitem', { name: /Appli principale/ }).or(page.getByText('Appli principale', { exact: true })).first(), { dur: 0.35 });
      await lienSidebar(/Zone de dépôt/).waitFor({ timeout: 15000 }); anchor(97.3);
      await shot('accueil');
      await cliquerLien(98.6, lienSidebar(/Zone de dépôt/), { dur: 0.9 });
      await page.getByRole('heading', { name: 'Cette collection est vide' }).waitFor({ timeout: 15000 }); anchor(98.9);
      await shot('collection');
    },

    async import1() {
      const page = P();
      await hoverAt(100.8, iconeImport(), { dur: 1.0 });
      const fc = await ouvrirSelecteur(101.7, [{ nom: 'Exemple-commandes.csv', taille: '31 Ko', date: "Aujourd'hui à 10:28" }], { dur: 0.1 });
      await shot('selecteur');
      await clickAt(103.7, ligneFichier(0), { dur: 1.0, ox: 0.25 });
      await choisirLigne(0);
      await shot('fichier_choisi');
      await clickAt(107.0, page.locator('#__ok'), { dur: 1.2 });
      await page.evaluate(() => document.getElementById('__ouvrir')?.remove());
      await fc.setFiles(CSV('Exemple-commandes.csv'));
      anchor(107.05);
      await shot('envoi');
      await page.getByRole('main').getByText('Exemple Commandes', { exact: true }).first().waitFor({ timeout: 60000 });
      anchor(108.0);
      await shot('modele_dans_collection');
      await hoverAt(109.5, null, { xy: { x: 980, y: 420 }, dur: 1.2 });
      await shot('fin_import1');
    },

    async cree() {
      const page = P();
      // carte 3 (110,4-114) : passage à la page « Bases de données » sous la carte
      await at(111.5); anchor(111.5);
      await page.goto(M.cfg.base + '/browse/databases');
      await page.getByRole('main').getByText('PostgreSQL', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(500); anchor(111.55);
      await M.moveTo(844, 438, 0.05);
      await shot('bases');
      await clickAt(115.2, page.getByRole('main').getByText('PostgreSQL', { exact: true }).first(), { dur: 0.9 });
      const tableImport = page.getByRole('main').getByText(/^Exemple Commandes/).first();
      await tableImport.waitFor({ timeout: 15000 }); anchor(115.4);
      await shot('tables');
      await hoverAt(115.9, page.getByRole('main').getByText('Produits', { exact: true }).first(), { dur: 0.5 });
      await hoverAt(117.0, tableImport, { dur: 0.7 });
      await shot('table_importee');
      await cliquerLien(118.3, lienSidebar(/Zone de dépôt/), { dur: 1.0 });
      const nomModele = page.getByRole('main').getByText('Exemple Commandes', { exact: true }).first();
      await nomModele.waitFor({ timeout: 15000 }); anchor(118.4);
      const nomM = await sansBulle(nomModele);
      await hoverAt(120.0, nomM, { dur: 1.2 });
      await at(120.42); await rendreHref(nomM);
      await clickAt(120.5, nomM, { dur: 0.08 });
      const entete = page.getByTestId('header-cell').getByText('_mb_row_id', { exact: true });
      await entete.waitFor({ timeout: 20000 }); await page.getByTestId('cell-data').first().waitFor({ timeout: 20000 });
      anchor(120.9);
      await shot('modele');
      await hoverAt(121.4, entete, { dur: 0.5 });
      await shot('infobulle_mb_row_id');
      await hoverAt(127.0, entete, { dur: 1.5, ox: 0.3 });
      await hoverAt(133.0, entete, { dur: 1.5, ox: 0.6 });
      await hoverAt(135.8, null, { xy: { x: 900, y: 600 }, dur: 1.4 });
      await shot('modele_repos');
    },

    async metadonnees() {
      const page = P();
      await hoverAt(138.0, page.getByRole('button', { name: /Plus d.?infos|ellipsis icon|Déplacer, mettre à la corbeille/ }).last(), { dur: 1.2 });
      await clickAt(138.2, page.getByRole('button', { name: /Plus d.?infos|ellipsis icon|Déplacer, mettre à la corbeille/ }).last(), { dur: 0.1 });
      await shot('menu_modele');
      await clickAt(139.35, page.getByRole('menuitem', { name: /métadonnées/i }).first(), { dur: 0.6 });
      await page.getByRole('button', { name: /Enregistrer les modifications|Sauvegarder/ }).first().waitFor({ timeout: 20000 });
      anchor(139.5);
      await shot('editeur_metadonnees');
      await clickAt(141.9, page.getByTestId('header-cell').getByText('Date Commande', { exact: true }).first(), { dur: 1.0 });
      await shot('colonne_date');
      const typeCol = page.getByRole('textbox', { name: 'Type de colonne' });
      await clickAt(144.6, typeCol, { dur: 1.2 });
      await shot('liste_types');
      const creation = opt(/ Date de création$/);
      await creation.scrollIntoViewIfNeeded().catch(() => {});
      await sleep(300);
      await clickAt(146.8, creation, { dur: 1.0 });
      await shot('date_creation');
      const enr = page.getByRole('button', { name: 'Enregistrer les modifications' });
      await clickAt(148.5, enr, { dur: 1.0 });
      await page.getByTestId('header-cell').getByText('_mb_row_id', { exact: true }).waitFor({ timeout: 20000 });
      await page.getByRole('button', { name: 'Enregistrer les modifications' }).waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
      anchor(148.7);
      await hoverAt(149.6, null, { xy: { x: 1395, y: 231 }, dur: 0.6 });
      await shot('modele_apres_metadonnees');
    },

    async ajout() {
      const page = P();
      await hoverAt(153.6, null, { xy: { x: 1006, y: 551 }, dur: 0.4 });   // sous la carte 4
      const pied = page.getByText(/^Affichage de \d+ lignes$/).first();
      await hoverAt(157.8, pied, { dur: 1.1, ox: 0.12, oy: 1.4 });   // flèche sous le texte (comme l'original) : le nombre reste lisible
      await shot('330_lignes');
      await hoverAt(160.5, pied, { dur: 1.0, ox: 0.3, oy: 1.4 });
      const fil = page.getByRole('main').getByRole('link', { name: /Zone de dépôt/ }).first()
        .or(page.getByText('Zone de dépôt', { exact: true }).first()).first();
      await cliquerLien(162.6, fil, { dur: 1.2 });
      await page.getByRole('main').getByText('Exemple Commandes', { exact: true }).first().waitFor({ timeout: 15000 });
      anchor(162.8);
      await shot('collection_avant_ajout');
      const fc = await ouvrirSelecteur(163.8, [{ nom: 'Exemple-commandes.csv', taille: '31 Ko', date: "Aujourd'hui à 10:28" },
        { nom: 'Exemple-commandes-extra.csv', taille: '11 Ko', date: "Aujourd'hui à 20:08" }], { dur: 0.6 });
      await clickAt(164.7, ligneFichier(1), { dur: 0.6, ox: 0.25 });
      await choisirLigne(1);
      await shot('selecteur_2');
      await clickAt(165.9, page.locator('#__ok'), { dur: 0.8 });
      await page.evaluate(() => document.getElementById('__ouvrir')?.remove());
      await fc.setFiles(CSV('Exemple-commandes-extra.csv'));
      await page.getByText('Sélectionner la destination de l’upload').first().waitFor({ timeout: 15000 });
      anchor(166.4);
      await shot('destination');
      await hoverAt(168.0, null, { xy: { x: 830, y: 380 }, dur: 1.0 });
      const radio = (n) => dlg().getByRole('radio', { name: n });
      await hoverAt(169.5, radio(/Créer un nouveau modèle/), { dur: 0.8 });
      await clickAt(171.6, radio(/Ajouter à un modèle/), { dur: 1.2 });
      await shot('ajouter');
      await clickAt(177.4, radio(/Remplacer les données/), { dur: 1.0 });
      await shot('remplacer');
      await clickAt(179.4, radio(/Ajouter à un modèle/), { dur: 0.8 });
      await hoverAt(180.4, dlg().getByRole('button', { name: 'Ajouter au modèle' }), { dur: 0.8 });
      await clickAt(181.1, dlg().getByRole('button', { name: 'Ajouter au modèle' }), { dur: 0.1 });
      await page.getByText(/Données ajoutées|ajoutées/).first().waitFor({ timeout: 60000 }).catch(() => log('pas de toast'));
      anchor(181.8);
      await shot('ajoute');
      const nom = page.getByRole('main').getByText('Exemple Commandes', { exact: true }).first();
      const nomM = await sansBulle(nom);
      await hoverAt(183.0, nomM, { dur: 1.0 });
      await at(183.22); await rendreHref(nomM);
      await clickAt(183.3, nomM, { dur: 0.08 });
      await page.getByTestId('cell-data').first().waitFor({ timeout: 20000 });
      // toast « Données ajoutées à exemple_commandes_2026… » (nom technique de la table) : il couvrirait le pied du tableau
      await page.evaluate(() => { const s = document.querySelector('[role="status"]'); if (s) s.style.visibility = 'hidden'; });
      anchor(183.9);
      await hoverAt(187.0, pied, { dur: 2.5, ox: 0.12, oy: 1.4 });
      await shot('445_lignes');
      await hoverAt(190.0, pied, { dur: 1.5, ox: 0.3, oy: 1.4 });
    },

    async permissions() {
      const page = P();
      // carte 5 (191-196) : retour à la collection sous la carte
      await at(192.5); anchor(192.5);
      await page.goto(M.cfg.base + '/collection/' + ids.collection);
      await page.getByRole('main').getByText('Exemple Commandes', { exact: true }).first().waitFor({ timeout: 20000 });
      await sleep(400); anchor(192.55);
      await M.moveTo(927, 290, 0.05);
      await shot('collection');
      await clickAt(197.3, page.getByRole('button', { name: 'Paramètres' }).last(), { dur: 1.0 });
      await shot('menu_parametres');
      await clickAt(198.2, page.getByRole('menuitem', { name: /^Admin/ }).or(page.getByText('Admin', { exact: true })).first(), { dur: 0.5 });
      const onglet = page.getByRole('navigation', { name: 'Barre de navigation' }).getByRole('link', { name: 'Autorisations' });
      await onglet.waitFor({ timeout: 15000 }); anchor(198.4);
      await clickAt(199.4, onglet, { dur: 0.8 });
      await sleep(1500); anchor(199.6);
      await shot('autorisations');
      await clickAt(201.8, page.getByRole('tab', { name: 'Bases de données' }), { dur: 1.0 });
      const pg = page.getByRole('main').getByText('PostgreSQL', { exact: true }).first();
      await pg.waitFor({ timeout: 10000 }); anchor(201.9);
      await clickAt(202.8, pg, { dur: 0.6 });
      await page.getByText(/Autorisations pour PostgreSQL/).first().waitFor({ timeout: 15000 }); anchor(203.0);
      await shot('autorisations_postgres');
      const ligne = page.getByRole('row', { name: /Importeurs CSV/ }).or(page.getByLabel('Importeurs CSV permissions')).first();
      const nomGroupe = ligne.getByText('Importeurs CSV', { exact: true });
      const valeur = ligne.getByText('Non', { exact: true });
      await hoverAt(207.9, nomGroupe, { dur: 1.4 });
      await hoverAt(210.5, valeur, { dur: 1.0 });
      await hoverAt(213.9, page.getByText('Créer des requêtes', { exact: true }).first(), { dur: 1.2 });
      await clickAt(215.3, valeur, { dur: 0.8 });
      await shot('menu_requetes');
      const choix = (n) => page.getByRole('option', { name: n }).or(page.getByRole('menuitem', { name: n }))
        .or(page.getByText(n, { exact: true })).filter({ visible: true }).last();
      await hoverAt(215.9, choix(/Constructeur de requêtes (seulement|uniquement)/), { dur: 0.6 });
      // choix fait pendant le zoom 9 (sortie à 219,3), sur la réplique « Je choisis… » (original : menu refermé à 220,9)
      await hoverAt(218.2, choix(/Constructeur de requêtes et natif/), { dur: 0.8 });
      await clickAt(219.0, choix(/Constructeur de requêtes et natif/), { dur: 0.3 });
      await hoverAt(220.9, null, { xy: { x: 700, y: 560 }, dur: 1.0 });
      await shot('modifie');
      const enr = page.getByRole('button', { name: /Enregistrer les modifications/ }).first();
      await clickAt(222.35, enr, { dur: 1.2 });
      await shot('confirmation');
      await clickAt(223.3, dlg().getByRole('button', { name: /^Oui/ }), { dur: 0.8 });
      await enr.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => log('bandeau toujours là'));
      anchor(223.5);
      await hoverAt(224.5, null, { xy: { x: 640, y: 450 }, dur: 0.9 });
      await shot('enregistre');
    },

    async cloud() {
      const page = P();
      // carte 6 (226-229,4) : page « Cloud » de l'admin (Google Sheets est réservé à Metabase Cloud)
      await at(227.6); anchor(227.6);
      await page.goto(M.cfg.base + '/admin/settings/cloud');
      const titre = page.getByRole('main').getByText(/Migrer vers/).first();
      await titre.waitFor({ timeout: 20000 }); await sleep(800); anchor(227.65);
      await M.moveTo(1180, 350, 0.05);
      await shot('cloud');
      await hoverAt(230.6, titre, { dur: 1.0 });
      await hoverAt(234.0, page.getByRole('main').getByText(/Obtenez des sauvegardes/).first(), { dur: 1.2, ox: 0.3 });
      await hoverAt(236.5, page.getByRole('main').getByText(/En savoir plus/).first(), { dur: 1.6 });
      await hoverAt(239.0, page.getByRole('main').locator('img').last(), { dur: 1.6, ox: 0.4, oy: 0.4 });
      await hoverAt(242.0, page.getByRole('main').getByRole('link', { name: /Essayer gratuitement/ }).or(page.getByRole('main').getByRole('button', { name: /Essayer gratuitement/ })).first(), { dur: 1.4 });
      await shot('essayer');
      await clickAt(245.1, page.getByRole('navigation', { name: 'Barre de navigation' }).getByRole('button', { name: 'Paramètres' }), { dur: 1.2 });
      await clickAt(245.8, page.getByRole('menuitem', { name: /Appli principale/ }).or(page.getByText('Appli principale', { exact: true })).first(), { dur: 0.4 });
      const bases = lienSidebar(/Bases de données/);
      await bases.waitFor({ timeout: 15000 }); anchor(246.0);
      await cliquerLien(247.6, bases, { dur: 1.0 });
      await page.getByRole('main').getByText('PostgreSQL', { exact: true }).first().waitFor({ timeout: 15000 }); anchor(247.8);
      await hoverAt(249.0, page.getByRole('main').getByText('PostgreSQL', { exact: true }).first(), { dur: 0.9 });
      await hoverAt(252.0, null, { xy: { x: 860, y: 520 }, dur: 1.5 });
      await shot('bases_fin');
      await at(257.8); anchor(257.8);
    },
  };
};
