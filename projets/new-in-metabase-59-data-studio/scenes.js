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
  const barre = (nom) => P().getByRole('link', { name: nom, exact: true }).filter({ visible: true }).first();

  /** fonctions d'IA de la 0.65 absentes de l'original (Metabot, Document, Exploration IA) : masquées */
  const sansIA = () => P().evaluate(() => {
    const f = () => {
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|^Document$/.test(e.textContent.trim())) e.style.display = 'none'; });
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '') || /Metabot/.test(b.textContent)) b.style.display = 'none'; });
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});
  /** page Metabase prête (plus de « Chargement… ») */
  async function pret() {
    await P().waitForLoadState('domcontentloaded');
    await P().waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], .LoadingSpinner'), null, { timeout: 20000 }).catch(() => log('chargement long'));
    await sansIA(); await sleep(400);
  }
  /** coupe franche vers une page : image figée entre les deux ancres pendant le chargement */
  async function coupe(t, url, attente) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    await P().goto(M.cfg.base + url);
    await pret();
    if (attente) await attente();
    anchor(b);
  }

  // ---------- page animée ----------
  let animOuverte = false;
  async function ouvrirAnim(t) {
    const [a, b] = grille(t);
    await at(a); anchor(a);
    await P().goto(M.cfg.base + '/anim-fr/anim.html');
    await P().waitForFunction(() => !window.animPrete || window.animPrete(), null, { timeout: 15000 });
    // état de la scène : toutes les étapes de début de scène jusqu'à t (une étape est idempotente)
    const avant = ETAPES.filter(e => e.t <= t + 1e-3);
    const debut = avant.map(e => !!e.debut_scene).lastIndexOf(true);
    for (const e of avant.slice(Math.max(0, debut))) await P().evaluate(n => window.etape && window.etape(n), e.nom);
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
  const onglet = (nom) => P().locator('main a[href*="/data-studio/transforms/"]').filter({ hasText: new RegExp('^' + nom + '$') }).filter({ visible: true }).first();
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
        await menuApps(32.47 + 0.15, 0.05);
        await menu().waitFor({ timeout: 8000 });
      });
      await shot('menu_apps');
      const ds = menu().getByRole('menuitem', { name: /Studio de données/ });
      await hoverAt(33.65, ds, { dur: 0.7 });
      await clickAt(34.2, ds, { dur: 0.3 });
      await page.waitForURL(/data-studio/, { timeout: 15000 }); await pret();
      anchor(34.6);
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
      await clickAt(60.75, page.getByRole('link', { name: /events_transformed/ }).filter({ visible: true }).first(), { dur: 0.6 });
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
      await clickAt(80.8, page.getByRole('link', { name: 'Transformations', exact: true }).filter({ visible: true }).first(), { dur: 1.2 });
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
    },
  };
};
