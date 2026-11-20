#!/usr/bin/env node
/**
 * Test autonome de anim.html : la page est servie comme en prise (http://localhost:3000/anim-fr/… par page.route, sans
 * Metabase), window.TEXTES injecté depuis textes_fr.json, puis etapes.json est joué avec les vrais écarts de temps de
 * l'original ; une image est prise 0,8 s après chaque étape (ou juste avant l'étape suivante si elle vient plus tôt).
 *
 * Usage : node anim/tester.js <dossier_sortie> [--rapide] [--pose] [--de T] [--a T] [--dpr N]
 *   --rapide : écarts ÷ 4 ;  --pose : chaque étape, 0,8 s d'attente, image (sans tempo)
 *   --de T   : les étapes avant T sont appliquées d'un coup (window.etape(n, true)), comme après un goto en prise
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const OUT = args.find((a, i) => !a.startsWith('--') && !['--de', '--a', '--dpr'].includes(args[i - 1]));
if (!OUT) { console.error('usage : node tester.js <dossier_sortie> [--rapide] [--pose] [--de T] [--a T]'); process.exit(2); }
const RAPIDE = args.includes('--rapide') ? 4 : 1, POSE = args.includes('--pose');
const DE = +opt('--de', -1), A = +opt('--a', 1e9), DPR = +opt('--dpr', 1);
const BASE = 'http://localhost:3000';
const TYPES = { html: 'text/html; charset=utf-8', json: 'application/json', png: 'image/png', ttf: 'font/ttf', js: 'text/javascript', svg: 'image/svg+xml' };
const pause = (ms) => new Promise(r => setTimeout(r, Math.max(0, ms)));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const etapes = JSON.parse(fs.readFileSync(path.join(DIR, 'etapes.json'), 'utf8'));
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1429, height: 849 }, deviceScaleFactor: DPR, locale: 'fr-FR' });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', e => { erreurs.push(e.message); console.log('ERREUR page :', e.message); });
  page.on('console', m => { if (m.type() === 'error') { erreurs.push(m.text()); console.log('console :', m.text()); } });
  await page.route(BASE + '/**', r => {
    const u = new URL(r.request().url());
    if (!u.pathname.startsWith('/anim-fr/')) return r.fulfill({ status: 404, body: '' });
    const f = path.join(DIR, decodeURIComponent(u.pathname.slice('/anim-fr/'.length)));
    if (!f.startsWith(DIR) || !fs.existsSync(f)) { console.log('404', u.pathname); return r.fulfill({ status: 404, body: '' }); }
    r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  const textes = fs.readFileSync(path.join(DIR, 'textes_fr.json'), 'utf8');
  await page.addInitScript(t => { if (location.pathname.startsWith('/anim-fr/')) window.TEXTES = JSON.parse(t); }, textes);
  await page.goto(BASE + '/anim-fr/anim.html');
  await page.waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 15000 });
  const noms = await page.evaluate(() => window.nomsEtapes());
  const inconnues = etapes.filter(e => !noms.includes(e.nom)).map(e => e.nom);
  if (inconnues.length) console.log('étapes inconnues :', inconnues.join(', '));

  const avant = etapes.filter(e => e.t < DE), jouer = etapes.filter(e => e.t >= DE && e.t <= A);
  if (avant.length) { await page.evaluate(ns => window.etapes(ns, true), avant.map(e => e.nom)); await pause(300); }
  const t0 = Date.now(), tOrig0 = jouer.length ? jouer[0].t : 0;
  const quand = (e) => t0 + (e.t - tOrig0) * 1000 / RAPIDE;
  for (let i = 0; i < jouer.length; i++) {
    const e = jouer[i], suiv = jouer[i + 1];
    if (!POSE) await pause(quand(e) - Date.now());
    const reel = Date.now();
    await page.evaluate(n => window.etape(n), e.nom);
    let cible = reel + 800;
    if (!POSE && suiv) cible = Math.min(cible, quand(suiv) - 40);
    await pause(cible - Date.now());
    const f = `${String(i + avant.length).padStart(3, '0')}_${e.t.toFixed(2).padStart(6, '0')}_${e.nom}.png`;
    await page.screenshot({ path: path.join(OUT, f) });
    const retard = ((reel - quand(e)) / 1000).toFixed(2);
    console.log(f, POSE ? '' : `(retard ${retard} s)`);
  }
  await b.close();
  console.log(erreurs.length ? `${erreurs.length} erreur(s)` : 'terminé, aucune erreur');
})().catch(e => { console.error(e); process.exit(1); });
