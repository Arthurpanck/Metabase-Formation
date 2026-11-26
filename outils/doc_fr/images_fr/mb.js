// Bibliothèque commune pour refaire en français les captures d'écran de doc_fr/ dans un Metabase réel.
//   const mb = require('/home/user/metabase-formation/outils/doc_fr/images_fr/mb.js');
//   const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
//   await page.goto(mb.url('/question/1'));  ...  await mb.capturer(page, page.locator('main'), 'docs/latest/questions/images/x.png');
//   await fermer();
// - Metabase : MB_BASE (défaut http://localhost:3000), session admin dans outils/metabase/session.txt (ou MB_SESSION).
// - capturer() : capture à l'échelle 2 (comme les originaux, « retina »), convertit au format du fichier cible
//   (png, webp, jpg), sauvegarde l'original anglais une seule fois dans ORIGINAUX (hors dépôt), puis écrase l'image de doc_fr/assets.
// - comparer(loc) : planche original | nouvelle image, à regarder avant de valider.
// - journal(lot, loc, statut, note) : une ligne JSON dans outils/doc_fr/images_fr/rapports/<lot>.jsonl.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const RACINE = path.resolve(__dirname, '../../..');
const ASSETS = path.join(RACINE, 'doc_fr/assets');
const ORIGINAUX = process.env.ORIGINAUX || '/home/user/originaux_en';
const TMP = process.env.MB_TMP || '/tmp/images_fr';
const BASE = process.env.MB_BASE || 'http://localhost:3000';
fs.mkdirSync(TMP, { recursive: true });

function session() {
  if (process.env.MB_SESSION) return process.env.MB_SESSION.trim();
  const parPort = `/home/user/mb_sessions/${new URL(BASE).port || '80'}.txt`;   // une session admin par instance
  if (fs.existsSync(parPort)) return fs.readFileSync(parPort, 'utf8').trim();
  return fs.readFileSync(path.join(RACINE, 'outils/metabase/session.txt'), 'utf8').trim();
}
const url = p => BASE + p;

async function api(methode, chemin, corps) {
  const r = await fetch(BASE + '/api' + chemin, {
    method: methode, headers: { 'Content-Type': 'application/json', 'X-Metabase-Session': session() },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${methode} ${chemin} -> ${r.status} ${t.slice(0, 400)}`);
  try { return JSON.parse(t); } catch { return t; }
}

// CSS facultatif : masque les publicités des offres payantes et l'icône de boutique (voir docs/PIEGES.md).
const CSS_SANS_PUB = `a[aria-label="store icon"]{visibility:hidden!important}`;

async function ouvrir({ largeur = 1440, hauteur = 900, echelle = 2, sansPub = true, sessionId } = {}) {
  const browser = await chromium.launch({ args: ['--lang=fr-FR', '--disable-features=Translate'] });
  const ctx = await browser.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: echelle,
    locale: 'fr-FR', timezoneId: 'Europe/Paris' });
  const u = new URL(BASE);
  await ctx.addCookies([{ name: 'metabase.SESSION', value: sessionId || session(), domain: u.hostname, path: '/', httpOnly: true }]);
  if (sansPub) await ctx.addInitScript(css => {
    document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); });
  }, CSS_SANS_PUB);
  // pas de réseau extérieur (suivi, cartes en ligne…) : seules les requêtes vers Metabase passent
  // Exception : les tuiles OpenStreetMap des cartes à épingles et en grille. Le navigateur ne passe pas le proxy du
  // conteneur (ERR_TUNNEL_CONNECTION_FAILED) : on les télécharge avec curl (qui le passe), avec un cache disque.
  const TUILE = /^https:\/\/([a-c]\.)?tile\.openstreetmap\.org\//;
  await ctx.route(r => !r.href.startsWith(BASE), async route => {
    const u = route.request().url();
    if (!TUILE.test(u)) return route.abort();
    const f = path.join(TMP, 'tuiles', u.replace(/[^a-z0-9.]+/gi, '_'));
    try {
      if (!fs.existsSync(f)) {
        fs.mkdirSync(path.dirname(f), { recursive: true });
        await new Promise((ok, ko) => require('child_process').execFile('curl', ['-sf', '-A', 'doc-fr-captures/1.0', '-o', f, u.replace(/\/\/[a-c]\.tile\./, '//tile.')], e => e ? ko(e) : ok()));
      }
      await route.fulfill({ body: fs.readFileSync(f), contentType: 'image/png' });
    } catch (e) { if (process.env.MB_DEBUG) console.error("tuile", u, e.message); await route.abort(); }
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  return { browser, ctx, page, fermer: () => browser.close() };
}

// Attend que Metabase ait fini de charger (plus d'indicateur de chargement visible) puis une petite pause.
async function attendre(page, ms = 800) {
  try { await page.waitForLoadState('networkidle', { timeout: 15000 }); } catch {}
  try { await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 15000 }); } catch {}
  await page.waitForTimeout(ms);
}

function sauvegarderOriginal(loc) {
  const src = path.join(ASSETS, loc), dst = path.join(ORIGINAUX, loc);
  if (!fs.existsSync(dst)) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); }
}

// cible : Locator, { x, y, width, height } (pixels CSS de la page), ou null pour toute la fenêtre.
// opts.marge : pixels CSS ajoutés autour d'un Locator ; opts.fond : couleur pour aplatir la transparence (jpg).
async function capturer(page, cible, loc, opts = {}) {
  const dest = path.join(ASSETS, loc);
  if (!fs.existsSync(dest)) throw new Error('image inconnue dans doc_fr/assets : ' + loc);
  sauvegarderOriginal(loc);
  const tmp = path.join(TMP, loc.replace(/[\/]/g, '__') + '.png');
  const m = opts.marge || 0;
  if (cible && typeof cible.boundingBox === 'function') {
    await cible.first().scrollIntoViewIfNeeded().catch(() => {});
    const b = await cible.first().boundingBox();
    if (!b) throw new Error('élément introuvable ou invisible pour ' + loc);
    await page.screenshot({ path: tmp, clip: { x: Math.max(0, b.x - m), y: Math.max(0, b.y - m), width: b.width + 2 * m, height: b.height + 2 * m }, animations: 'disabled' });
  } else if (cible) {
    await page.screenshot({ path: tmp, clip: cible, animations: 'disabled' });
  } else {
    await page.screenshot({ path: tmp, fullPage: !!opts.pleinePage, animations: 'disabled' });
  }
  execFileSync('python3', ['-I', path.join(__dirname, 'convertir.py'), tmp, dest, ...(opts.largeurMax ? ['--largeur-max', String(opts.largeurMax)] : [])]);
  return dest;
}

// Planche de contrôle : original anglais à gauche, nouvelle image à droite (PNG dans TMP). Renvoie son chemin.
function comparer(loc) {
  const sortie = path.join(TMP, 'cmp__' + loc.replace(/[\/]/g, '__') + '.png');
  execFileSync('python3', ['-I', path.join(__dirname, 'convertir.py'), '--planche', path.join(ORIGINAUX, loc), path.join(ASSETS, loc), sortie]);
  return sortie;
}

// Annule un remplacement (remet l'original anglais).
function restaurer(loc) {
  const o = path.join(ORIGINAUX, loc);
  if (fs.existsSync(o)) fs.copyFileSync(o, path.join(ASSETS, loc));
}

function journal(lot, loc, statut, note = '') {
  const d = path.join(__dirname, 'rapports'); fs.mkdirSync(d, { recursive: true });
  fs.appendFileSync(path.join(d, lot + '.jsonl'), JSON.stringify({ loc, statut, note, t: new Date().toISOString() }) + '\n');
}

module.exports = { BASE, ASSETS, ORIGINAUX, TMP, url, api, session, ouvrir, attendre, capturer, comparer, restaurer, journal };
