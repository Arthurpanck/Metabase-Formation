/**
 * Scénario de « New in Metabase 59: Data studio » (054), rejoué dans Metabase 0.65 (édition gratuite) en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json).
 * Passages face cam, cartes de titre, captures incrustées, graphe de dépendances (Pro) et carte de fin : page animée
 * anim/anim.html (servie sur l'origine de Metabase, pilotée par window.etape(), étapes datées dans anim/etapes.json),
 * montrée plein cadre au montage. Le reste : interface réelle (Studio de données, transformations, données connectées,
 * segments et mesures, éditeur de requête). Fonctions Pro de l'original (bibliothèque, graphe, diagnostic, Python) :
 * page réelle « Passer à Pro » de la 0.65, puis illustration animée.
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
  const DIR = path.join(__dirname, 'anim');
  const ETAPES = fs.existsSync(path.join(DIR, 'etapes.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'etapes.json'))) : [];
  const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml',
    ttf: 'font/ttf', woff2: 'font/woff2', json: 'application/json' };
  const SQL_EVENEMENTS = fs.readFileSync(path.join(__dirname, 'preparer_donnees.py'), 'utf8').match(/SQL_EVENEMENTS = """([\s\S]*?)"""/)[1];
  const grille = (t) => { const k = Math.ceil(t * 30 - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const menu = () => P().getByRole('menu').filter({ visible: true }).last();
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  /** lien par son texte (les href sont retirés par sansURL : un <a> sans href n'a plus le rôle « link ») */
  const lien = (nom) => P().locator('a').filter({ hasText: nom instanceof RegExp ? nom : new RegExp('^\\s*' + esc(nom) + '\\s*$') }).filter({ visible: true }).first();
  const barre = (nom) => lien(nom);

  /** fonctions d'IA de la 0.65 absentes de l'original (Metabot, Document, Exploration IA) : masquées */
  const sansIA = () => P().evaluate(() => {
    const f = () => {
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|^Document$/.test(e.textContent.trim())) e.style.display = 'none'; });
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '') || /Metabot/.test(b.textContent)) b.style.display = 'none'; });
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});
  /** libellés de filtre non traduits par la 0.65 (« is true », « is not », « is false ») : corrigés à l'affichage */
  const traductions = () => P().evaluate(() => {
    const R = [[/ is not /g, ' n’est pas '], [/ is true\b/g, ' est vrai'], [/ is false\b/g, ' est faux'], [/ et (\S+ \S+ est faux)/g, ' et $1']];
    const f = () => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { let v = n.nodeValue; if (!/ is (not|true|false)/.test(v)) continue; for (const [a, b] of R) v = v.replace(a, b); n.nodeValue = v; }
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true });
  }).catch(() => {});
  /** bulle d'URL de Chrome au survol des liens (absente de l'original) : href retirés, la navigation passe par le routeur */
  const sansURL = () => P().evaluate(() => {
    const f = () => document.querySelectorAll('a[href]').forEach(a => { a.dataset.href = a.getAttribute('href'); a.removeAttribute('href'); });
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
  }).catch(() => {});
  /** page Metabase prête (plus de « Chargement… ») */
  async function pret() {
    await P().waitForLoadState('domcontentloaded');
    await P().waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], .LoadingSpinner'), null, { timeout: 20000 }).catch(() => log('chargement long'));
    await sansIA(); await traductions(); await sansURL(); await sleep(400);
    // barre latérale du Studio repliée d'elle-même à l'ouverture directe d'une table : dépliée (comme l'original)
    const ouvrir = P().getByRole('button', { name: /^Ouvrir la barre latérale/ }).filter({ visible: true });
    if (await ouvrir.count()) { await ouvrir.first().click(); await sleep(500); }
  }
  /** coupe franche vers une page : image figée entre les deux ancres pendant le chargement */
  async function coupe(t, url, attente) {
    const [a, b] = grille(t);
    await at(a); anchor(a); await sleep(250);
    await P().goto(M.cfg.base + url);
    await pret();
    if (attente) await attente();
    anchor(b);
  }

  // ---------- page animée ----------
  let animOuverte = false;
  async function ouvrirAnim(t) {
    const [a, b] = grille(t);
    await at(a); anchor(a); await sleep(250);
    await P().goto(M.cfg.base + '/anim-fr/anim.html');
    await P().waitForFunction(() => !window.animPrete || window.animPrete(), null, { timeout: 15000 });
    // état de la scène reconstitué sans animation jusqu'à la dernière étape datée <= t
    const avant = ETAPES.filter(e => e.t <= t + 1e-3);
    if (avant.length) await P().evaluate(n => window.etatJusqua ? window.etatJusqua(n) : window.etape(n, true), avant[avant.length - 1].nom);
    await moveTo(1500, 900, 0.05);
    await sleep(300);
    anchor(b); animOuverte = true;
  }
  /** joue les étapes de la page animée datées dans [t0, t1[ ; la page est déjà ouverte */
  async function jouer(t0, t1) {
    for (const e of ETAPES.filter(e => e.t > t0 + 1e-3 && e.t < t1 - 1e-3)) {
      await at(e.t);
      await P().evaluate(n => window.etape && window.etape(n), e.nom);
      anchor(e.t);
    }
    await shot('anim_' + t0);
  }
  async function anim(t0, t1) { await ouvrirAnim(t0); await jouer(t0, t1); }

  // ---------- Metabase ----------
  const NOM_LIVE = 'Événements transformés';
  /** nom d'affichage FR d'une table créée pendant la prise (API, session du navigateur) */
  async function traduireTable(nom, affiche) {
    for (let i = 0; i < 30; i++) {
      const r = await P().request.get(M.cfg.base + '/api/table');
      const t = (await r.json()).find(x => x.name === nom && x.db_id === ids.db && x.active);
      if (t) { await P().request.put(M.cfg.base + '/api/table/' + t.id, { data: { display_name: affiche } }); return t.id; }
      await sleep(500);
    }
    log('table ' + nom + ' introuvable');
  }
  /** onglet de la page d'une transformation (liens Définition / Exécuter / Paramètres / Index sous le titre) */
  const onglet = (nom) => P().locator('a[data-href*="/data-studio/transforms/"], a[href*="/data-studio/transforms/"]').filter({ hasText: new RegExp('^' + nom + '$') }).filter({ visible: true }).first();
  async function menuApps(t, dur = 0.6) {
    const bt = P().getByRole('button', { name: 'Paramètres', exact: true }).filter({ visible: true }).first();
    await clickAt(t, bt, { dur });
  }

  return {
    async mise_en_place() {
      const page = P();
      await page.route(M.cfg.base + '/anim-fr/**', r => {
        const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', ''));
        const f = path.join(DIR, rel);
        if (!fs.existsSync(f)) {
          if (rel === 'anim.html') return r.fulfill({ status: 200, contentType: 'text/html', body: '<body style="margin:0;background:#edf6fb"></body>' });
          return r.fulfill({ status: 404, body: '' });
        }
        r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
      });
      const textes = fs.existsSync(path.join(DIR, 'textes_fr.json')) ? fs.readFileSync(path.join(DIR, 'textes_fr.json'), 'utf8') : '{}';
      await page.addInitScript(t => { if (location.pathname.startsWith('/anim-fr/')) window.TEXTES = JSON.parse(t); }, textes);
      // le Studio de données ouvert une fois par le compte neuf (première visite = guide)
      await page.goto(M.cfg.base + '/data-studio/data'); await pret();
      await page.goto(M.cfg.base + '/anim-fr/anim.html');
      await page.waitForFunction(() => !window.animPrete || window.animPrete(), null, { timeout: 15000 });
      for (const e of ETAPES.filter(e => e.t <= 0.001)) await page.evaluate(n => window.etape && window.etape(n), e.nom);
      await page.mouse.move(1500, 900);
      M.recaler(0);
      anchor(0); await shot('depart');
    },

    // 0-32,47 : introduction (face cam de l'original)
    async intro() { await jouer(0, 32.47); },

    // 32,47-36,7 : app principale, menu des applications -> Studio de données
    async studio() {
      const page = P();
      await coupe(32.47, '/', async () => {
        const bt = page.getByRole('button', { name: 'Paramètres', exact: true }).filter({ visible: true }).first();
        const p = await box(bt); await moveTo(p.x, p.y, 0.05); await bt.click();
        await menu().waitFor({ timeout: 8000 });
      });
      await shot('menu_apps');
      const ds = menu().getByRole('menuitem', { name: /Studio de données/ });
      await hoverAt(33.65, ds, { dur: 0.7 });
      await clickAt(34.2, ds, { dur: 0.3 });
      await page.waitForURL(/data-studio/, { timeout: 15000 });
      // l'original arrive sur « Data structure » : coupe vers « Données connectées » (la 0.65 ouvre le guide)
      await coupe(34.4, '/data-studio/data', () => barre('Données connectées').waitFor());
      await hoverAt(35.6, barre('Données connectées'), { dur: 0.9 });
      await shot('studio');
    },

    // 36,7-42,23 : carte « Transformations », SQL ou Python
    async carte_transfo() { await anim(36.7, 42.23); },

    // 42,23-87,17 : transformations
    async transformations() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Créer une transformation' }).filter({ visible: true }).first();
      await coupe(42.23, '/data-studio/transforms', () => nouveau.waitFor());
      await hoverAt(42.3, nouveau, { dur: 0.05 });
      await clickAt(42.5, nouveau, { dur: 0.2 });
      await menu().waitFor();
      await hoverAt(42.95, menu().getByRole('menuitem', { name: /Constructeur de requêtes/ }), { dur: 0.4 });
      await hoverAt(43.2, menu().getByRole('menuitem', { name: /Requête SQL/ }), { dur: 0.25 });
      await shot('menu_nouveau');
      await clickAt(44.95, menu().getByRole('menuitem', { name: /Requête SQL/ }), { dur: 0.3 });
      const ed = page.locator('.cm-content').filter({ visible: true }).first();
      await ed.waitFor({ timeout: 15000 });
      await shot('editeur_sql');
      // 45,55 : code collé d'un coup
      await at(45.55);
      await ed.click(); await page.keyboard.insertText(SQL_EVENEMENTS); await page.keyboard.press('Escape');
      anchor(45.55); await shot('sql_colle');
      const enreg = page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
      await hoverAt(50.1, enreg, { dur: 1.2 });
      await clickAt(50.4, enreg, { dur: 0.2 });
      await dlg().waitFor();
      // nom déjà saisi à l'ouverture de la fenêtre (comme l'original) ; nom de table de l'original
      await dlg().getByRole('textbox', { name: 'Nom', exact: true }).fill(NOM_LIVE);
      await dlg().getByRole('textbox', { name: 'Nom de la table' }).fill('events_transformed');
      anchor(50.95); await shot('modale');
      await hoverAt(54.8, dlg().getByRole('textbox', { name: 'Nom de la table' }), { dur: 1.0, ox: 0.6 });
      await clickAt(55.1, dlg().getByRole('button', { name: 'Sauvegarder', exact: true }), { dur: 0.3 });
      await page.waitForURL(/transforms\/\d+/, { timeout: 15000 }); await pret();
      anchor(55.4); await shot('transfo_creee');
      fs.writeFileSync('/tmp/transfo.yml', await page.locator('body').ariaSnapshot());
      await clickAt(56.1, onglet('Exécuter'), { dur: 0.5 });
      await shot('onglet_executer');
      await clickAt(57.3, page.getByRole('button', { name: 'Exécuter maintenant' }), { dur: 0.7 });
      await page.getByText(/a été exécutée|exécutée avec succès|il y a/).filter({ visible: true }).first().waitFor({ timeout: 30000 }).catch(() => log('exécution : texte de fin non trouvé'));
      anchor(58.25); await shot('execution_ok');
      await traduireTable('events_transformed', NOM_LIVE);
      await clickAt(60.0, onglet('Paramètres'), { dur: 0.8 });
      await shot('parametres');
      const urlTransfo = new URL(page.url()).pathname.replace(/\/settings$/, '');
      // 60,75 : la table de sortie, ouverte dans l'app principale
      await clickAt(60.75, lien(/events_transformed/), { dur: 0.6 });
      await page.waitForURL(/\/question/, { timeout: 15000 }); await pret();
      await page.getByTestId('cell-data').nth(10).waitFor({ timeout: 20000 }).catch(() => log('table non affichée'));
      anchor(61.3); await shot('table_sortie');
      const nouv = page.getByRole('button', { name: 'Nouveau', exact: true }).filter({ visible: true }).first();
      await hoverAt(62.15, nouv, { dur: 0.7 });
      await clickAt(62.5, nouv, { dur: 0.1 });
      await clickAt(62.9, menu().getByRole('menuitem', { name: /icon Question$/ }), { dur: 0.3 });
      const entrepot = () => menu().getByRole('menuitem', { name: /Notre merveilleux entrepôt/ });
      await entrepot().waitFor({ timeout: 15000 }); anchor(63.2); await shot('selecteur');
      await hoverAt(63.5, menu().getByRole('menuitem', { name: /Sample Database/ }), { dur: 0.3 });
      await clickAt(63.9, entrepot(), { dur: 0.3 });
      const evt = menu().getByRole('menuitem', { name: /Événements transformés/ });
      await evt.waitFor({ timeout: 15000 });
      await hoverAt(64.85, evt, { dur: 0.6 });
      await clickAt(65.1, evt, { dur: 0.15 });
      await page.getByText('Filtre', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 15000 });
      anchor(65.6); await shot('editeur_question');
      fs.writeFileSync('/tmp/menu_q.yml', await page.locator('body').ariaSnapshot());
      // 67,4 : retour à la transformation (onglet Exécuter)
      await coupe(67.4, urlTransfo + '/run', () => page.getByRole('textbox', { name: 'Tags' }).waitFor());
      const tags = page.getByRole('textbox', { name: 'Tags' });
      await clickAt(68.95, tags, { dur: 0.8, ox: 0.85 });
      const jour = page.getByRole('option', { name: /tous les jours/ }).filter({ visible: true }).first();
      await jour.waitFor({ timeout: 8000 }); anchor(69.3); await shot('liste_tags');
      await hoverAt(70.0, jour, { dur: 0.6 });
      await clickAt(70.95, jour, { dur: 0.2 });
      await shot('tag_choisi');
      await at(73.0); await page.keyboard.press('Escape'); anchor(73.0);
      await hoverAt(74.2, null, { xy: { x: 700, y: 560 }, dur: 1.0 });
      await shot('tag_ok');
      // 80,8 : liste des transformations, puis la transformation enchaînée « Comptes - enrichis »
      await clickAt(80.8, lien('Transformations'), { dur: 1.2 });
      const ligne = page.getByRole('row').filter({ hasText: 'Comptes - enrichis' }).first();
      await ligne.waitFor({ timeout: 15000 }); await sleep(300); anchor(81.0); await shot('liste_transfos');
      await hoverAt(81.5, page.getByRole('row').filter({ hasText: "Entonnoir d'événements" }).first(), { dur: 0.4, ox: 0.15 });
      await hoverAt(82.6, ligne, { dur: 1.0, ox: 0.15 });
      await clickAt(83.2, ligne, { dur: 0.3, ox: 0.15 });
      const ed2 = page.locator('.cm-content').filter({ visible: true }).first();
      await ed2.waitFor({ timeout: 15000 }); await sleep(300); anchor(83.6); await shot('enrichis');
      // 84,4 : double-clic sur « events_transformed » (ligne 6, FROM)
      const pm = await page.evaluate(() => {
        const l = [...document.querySelectorAll('.cm-line')].find(e => /events_transformed/.test(e.textContent));
        const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { const i = n.textContent.indexOf('events_transformed'); if (i >= 0) {
          const r = document.createRange(); r.setStart(n, i + 3); r.setEnd(n, i + 9); const b = r.getBoundingClientRect();
          return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; } }
      });
      await hoverAt(84.25, null, { xy: pm, dur: 0.6 });
      await at(84.4); await page.mouse.dblclick(pm.x, pm.y); anchor(84.4);
      await shot('mot_selectionne');
      await hoverAt(86.2, null, { xy: { x: 760, y: 700 }, dur: 0.8 });
    },

    // 87,17-103,9 : pipeline de transformation (face cam), Python
    async pipeline() { await anim(87.17, 103.9); },

    // 103,9-109,6 : menu « Nouveau » ; pas de script Python dans l'édition gratuite : constructeur de requêtes
    async nouveau_menu() {
      const page = P();
      const nouveau = page.getByRole('button', { name: 'Créer une transformation' }).filter({ visible: true }).first();
      await coupe(103.9, '/data-studio/transforms', () => nouveau.waitFor());
      await hoverAt(104.1, nouveau, { dur: 0.15 });
      await clickAt(104.5, nouveau, { dur: 0.2 });
      await menu().waitFor();
      await hoverAt(105.15, menu().getByRole('menuitem', { name: /Requête SQL/ }), { dur: 0.4 });
      await hoverAt(105.55, menu().getByRole('menuitem', { name: /Copie d'une question/ }), { dur: 0.3 });
      await hoverAt(105.8, menu().getByRole('menuitem', { name: /Constructeur de requêtes/ }), { dur: 0.2 });
      await clickAt(105.95, menu().getByRole('menuitem', { name: /Constructeur de requêtes/ }), { dur: 0.1 });
      await page.getByText('Données', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 15000 }).catch(() => log('éditeur QB non vu'));
      anchor(106.2); await shot('transfo_qb');
      await hoverAt(108.0, null, { xy: { x: 700, y: 400 }, dur: 1.5 });
    },

    async carte_donnees() { await anim(109.6, 111.07); },

    // 111,07-131 : données connectées
    async donnees() {
      const page = P();
      await coupe(111.07, '/data-studio/transforms', () => barre('Données connectées').waitFor());
      await clickAt(111.1, barre('Données connectées'), { dur: 0.05 });
      const ent = page.getByText('Notre merveilleux entrepôt de données').filter({ visible: true }).first();
      await ent.waitFor(); anchor(111.5);
      await hoverAt(112.1, ent, { dur: 0.5 });
      await clickAt(112.95, ent, { dur: 0.3 });
      const ce = page.getByText('Comptes enrichis', { exact: true }).filter({ visible: true }).first();
      await ce.waitFor(); anchor(113.15); await shot('tables');
      await hoverAt(114.15, ce, { dur: 0.8 });
      await clickAt(115.0, ce, { dur: 0.3 });
      await page.getByText('Détails de la table').filter({ visible: true }).first().waitFor();
      anchor(115.5); await shot('details');
      const opt = (n) => page.getByRole('option', { name: n }).filter({ visible: true }).first();
      await clickAt(116.15, page.getByRole('textbox', { name: 'Propriétaire' }), { dur: 0.5 });
      await opt(/Camille Martin/).waitFor(); await shot('proprietaires');
      await clickAt(116.85, opt(/Camille Martin/), { dur: 0.4 });
      await clickAt(117.5, page.getByRole('textbox', { name: 'Couche de visibilité' }), { dur: 0.5 });
      await opt(/Final/).waitFor(); await shot('couches');
      await clickAt(118.15, opt(/Final/), { dur: 0.4 });
      await clickAt(119.2, page.getByRole('tab', { name: 'Champs' }), { dur: 0.6 });
      const champ = page.getByText('Dernière activité', { exact: true }).filter({ visible: true }).first();
      await champ.waitFor(); await shot('champs');
      const bc = await box(champ);
      await clickAt(119.85, null, { xy: { x: bc.x + 230, y: bc.y + 4 }, dur: 0.5 });
      await sleep(400); anchor(120.3); await shot('champ');
      // 121 : défilement du panneau jusqu'au style de date
      const style = page.getByRole('textbox', { name: 'Style de date' });
      await at(120.6); anchor(120.6);
      for (let i = 0; i < 12; i++) {
        const b = await style.boundingBox();
        if (b && b.y < 520) break;
        await page.mouse.wheel(0, 120); await sleep(M.DEBUG ? 30 : 45);
      }
      anchor(121.0);
      await clickAt(121.4, style, { dur: 0.35 });
      await opt('31/1/2018').waitFor(); await shot('styles');
      await clickAt(122.0, opt('31/1/2018'), { dur: 0.35 });
      await hoverAt(122.8, page.getByRole('radio', { name: 'HH:MM', exact: true }), { dur: 0.6 });
      await hoverAt(123.4, page.getByRole('radio', { name: /^17:24/ }), { dur: 0.5 });
      await shot('style_choisi');
      await hoverAt(124.0, page.getByText('Nom du compte', { exact: true }).filter({ visible: true }).first(), { dur: 0.6 });
      // croix du panneau « Détails du champ » (lien, à droite du titre du panneau)
      const tp = await box(page.getByText('Détails du champ', { exact: true }).first());
      const croix = { x: M.cfg.viewport.w - 39, y: tp.y };
      await hoverAt(127.2, null, { xy: croix, dur: 1.0 });
      await clickAt(127.6, null, { xy: croix, dur: 0.2 });
      await page.getByText('Détails du champ', { exact: true }).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => log('panneau du champ encore ouvert'));
      await clickAt(129.7, page.getByRole('tab', { name: 'Segments' }), { dur: 0.8 });
      await sleep(400); await shot('onglet_segments');
    },

    async actifs() { await anim(131, 139.5); },

    // 139,5-172,2 : segment, mesure, puis la question qui les utilise
    async segments() {
      const page = P();
      const urlTable = `/data-studio/data/database/${ids.db}/schema/${ids.db}:public/table/${ids.tables.accounts_enriched}`;
      const carte = () => page.getByRole('listitem', { name: 'Utilisateurs actifs' }).filter({ visible: true }).first();
      await coupe(139.5, urlTable, async () => {
        await page.getByRole('tab', { name: 'Segments' }).click();
        await carte().waitFor();
      });
      await hoverAt(140.3, carte(), { dur: 0.5, ox: 0.3 });
      await clickAt(141.6, carte(), { dur: 0.4, ox: 0.3 });
      await sleep(800); anchor(141.9); await shot('segment');
      await hoverAt(143.6, page.getByRole('button', { name: /Abonnement actif/ }).first(), { dur: 1.2, ox: 0.3 });
      await clickAt(145.4, lien('Comptes enrichis'), { dur: 0.9 });
      const mes = page.getByRole('tab', { name: 'Mesures' });
      await mes.waitFor(); anchor(145.9); await shot('retour_table');
      await clickAt(147.8, mes, { dur: 0.8 });
      const ltv = page.getByRole('listitem', { name: 'LTV' }).filter({ visible: true }).first();
      await ltv.waitFor(); await shot('mesures');
      await hoverAt(149.1, ltv, { dur: 0.6, ox: 0.3 });
      await clickAt(149.55, ltv, { dur: 0.2, ox: 0.3 });
      await sleep(800); anchor(149.9); await shot('mesure');
      const puce = page.getByRole('button', { name: 'LTV close icon' });
      await hoverAt(153.3, puce, { dur: 1.2, ox: 0.3 });
      await clickAt(153.9, puce, { dur: 0.2, ox: 0.3 });
      await page.locator('.cm-content').filter({ visible: true }).first().waitFor({ timeout: 10000 });
      await sleep(400); anchor(154.3); await shot('expression');
      await hoverAt(155.6, page.locator('.cm-line').nth(2), { dur: 1.0, ox: 0.2 });
      await clickAt(157.2, page.getByRole('button', { name: 'Mettre à jour' }), { dur: 0.9 });
      // 160,1 : retour à l'app principale, nouvelle question sur Comptes enrichis
      await menuApps(160.1, 0.8);
      await clickAt(160.75, menu().getByRole('menuitem', { name: /Appli principale/ }), { dur: 0.4 });
      await page.waitForURL(u => !/data-studio/.test(u.pathname), { timeout: 15000 }); await pret();
      const nouv = page.getByRole('button', { name: 'Nouveau', exact: true }).filter({ visible: true }).first();
      await nouv.waitFor(); anchor(161.3); await shot('accueil');
      await clickAt(162.4, nouv, { dur: 0.8 });
      await clickAt(162.6, menu().getByRole('menuitem', { name: /icon Question$/ }), { dur: 0.15 });
      const entrepot = menu().getByRole('menuitem', { name: /Notre merveilleux entrepôt/ });
      await entrepot.waitFor({ timeout: 15000 });
      await clickAt(163.45, entrepot, { dur: 0.4 });
      const ce = menu().getByRole('menuitem', { name: /Comptes enrichis/ });
      await ce.waitFor();
      await clickAt(164.5, ce, { dur: 0.5 });
      const filtre = page.getByText('Ajoutez des filtres pour affiner votre réponse').filter({ visible: true }).first();
      await filtre.waitFor({ timeout: 15000 }); anchor(164.9);
      await clickAt(165.5, filtre, { dur: 0.5 });
      const seg = page.getByRole('option', { name: 'Utilisateurs actifs' }).filter({ visible: true }).first();
      await seg.waitFor(); await shot('filtres');
      await hoverAt(166.4, seg, { dur: 0.5 });
      await clickAt(166.9, seg, { dur: 0.2 });
      const resume = page.getByText('Choisissez une fonction ou une métrique').filter({ visible: true }).first();
      await resume.waitFor();
      await clickAt(168.0, resume, { dur: 0.7 });
      const grp = page.getByRole('heading', { name: 'Mesures', exact: true }).filter({ visible: true }).first();
      await grp.waitFor(); await shot('fonctions');
      await clickAt(169.15, grp, { dur: 0.8 });
      const ltv2 = page.getByRole('option', { name: 'LTV' }).filter({ visible: true }).first();
      await ltv2.waitFor({ timeout: 8000 }).catch(() => log('LTV non visible'));
      await hoverAt(170.35, ltv2, { dur: 0.7 });
      await shot('ltv');
    },

    async bibliotheque_intro() { await anim(172.2, 184.83); },

    // 184,83-209,13 : bibliothèque (Pro dans l'édition gratuite : page réelle « Passer à Pro »), puis app principale
    async bibliotheque() {
      const page = P();
      await coupe(184.83, '/data-studio/data', () => barre('Couche sémantique').waitFor());
      await hoverAt(185.0, barre('Données connectées'), { dur: 0.05 });
      await clickAt(185.4, barre('Couche sémantique'), { dur: 0.3 });
      await page.getByText('Passer à Pro').filter({ visible: true }).first().waitFor();
      anchor(186.0); await shot('couche_pro');
      const illu = page.locator('main img, main svg').filter({ visible: true }).last();
      await hoverAt(188.5, page.getByText(/Mettez plus d.ordre/).first(), { dur: 1.5 });
      await hoverAt(192.5, null, { xy: { x: 1040, y: 330 }, dur: 2.0 });
      await hoverAt(195.5, null, { xy: { x: 1040, y: 420 }, dur: 1.5 });
      // 197,2 : app principale (accueil), parcourir les données
      await coupe(197.2, '/', () => lien('Bases de données').waitFor());
      await hoverAt(198.8, lien('Bases de données'), { dur: 1.0 });
      await hoverAt(199.3, lien('Modèles'), { dur: 0.4 });
      await hoverAt(199.9, lien('Bases de données'), { dur: 0.4 });
      await clickAt(200.9, lien('Bases de données'), { dur: 0.4 });
      await sleep(800); anchor(201.4); await shot('bases');
      const nouv = page.getByRole('button', { name: 'Nouveau', exact: true }).filter({ visible: true }).first();
      await clickAt(203.0, nouv, { dur: 1.0 });
      await clickAt(204.2, menu().getByRole('menuitem', { name: /icon Question$/ }), { dur: 0.5 });
      const entrepot = menu().getByRole('menuitem', { name: /Notre merveilleux entrepôt/ });
      await entrepot.waitFor({ timeout: 15000 });
      await clickAt(205.95, entrepot, { dur: 0.8 });
      const ce = menu().getByRole('menuitem', { name: /Comptes enrichis/ });
      await ce.waitFor();
      await hoverAt(206.9, ce, { dur: 0.6 });
      await clickAt(207.4, ce, { dur: 0.2 });
      await page.getByText('Filtre', { exact: true }).filter({ visible: true }).first().waitFor({ timeout: 15000 });
      anchor(207.9); await shot('question_ce');
    },

    async dependances_intro() { await anim(209.13, 237.27); },

    // 237,27-240,2 : graphe de dépendances (Pro : page réelle « Passer à Pro »), puis illustration animée
    async graphe() {
      const page = P();
      await coupe(237.27, '/data-studio/glossary', () => barre('Graphe de dépendances').waitFor());
      await hoverAt(237.65, barre('Graphe de dépendances'), { dur: 0.3 });
      await clickAt(238.0, barre('Graphe de dépendances'), { dur: 0.15 });
      await page.getByText('Voir comment tout se connecte').filter({ visible: true }).first().waitFor();
      anchor(238.4); await shot('graphe_pro');
      await hoverAt(239.7, null, { xy: { x: 1000, y: 320 }, dur: 1.0 });
    },

    async fin() { await anim(240.2, 317.28); await at(317.28); anchor(317.28); },
  };
};
