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
      const enreg = page.getByRole('button', { name: 'Enregistrer', exact: true }).filter({ visible: true }).first();
      await clickAt(50.4, enreg, { dur: 0.3 });
      await dlg().waitFor();
      await shot('modale');
      M.dump && await M.dump();
    },
  };
};
