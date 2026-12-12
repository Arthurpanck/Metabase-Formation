#!/usr/bin/env node
/**
 * Moteur d'enregistrement : rejoue un scénario Playwright minuté, avec curseur visible,
 * et (optionnellement) capture l'écran virtuel en haute résolution avec ffmpeg.
 *
 * Usage :
 *   node moteur.js <dossier_projet> --debug                  # test rapide headless, captures d'écran par étape
 *   node moteur.js <dossier_projet> --record raw.mkv         # vrai enregistrement (DISPLAY obligatoire, Xvfb)
 *   options : --scene a,b (scènes choisies)  --dbg dossier  --start /url  --explore (arbre d'accessibilité .aria.yml à chaque capture)
 *
 * Le dossier projet contient :
 *   config.json  : { base, user, password, viewport:{w,h}, dpr, chrome_ui_px, locale, color_scheme? }
 *   scenes.js    : module.exports = (M) => ({ nomScene: async () => {...}, ... })   (M = boîte à outils ci-dessous)
 *
 * Sorties : anchors.json (temps cible -> temps réel de chaque action, sert au recalage au montage),
 *           <raw>.t0 (décalage entre le début de la capture et T0 du scénario).
 * Coupes (config.json > montage.coupes = [[a, b], ...], instants d'origine, voir outils/montage/coupes.py) : les instants
 * du scénario restent ceux de l'original ; le tempo saute chaque coupe (at(t) attend l'instant final de t) et les anchors
 * gardent l'instant d'origine. Aucun geste ne doit être à cheval sur une coupe (avertissement sinon).
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const projet = path.resolve(args[0] || '.');
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const DEBUG = !!opt('--debug', false);
const RECORD = opt('--record', null);
const DBG = opt('--dbg', path.join(projet, 'debug'));
const ONLY = opt('--scene', null);
const EXPLORE = !!opt('--explore', false); // sauvegarde l'arbre d'accessibilité à chaque capture (aide à trouver les sélecteurs)
const cfg = JSON.parse(fs.readFileSync(path.join(projet, 'config.json')));
if (process.env.MB_BASE) cfg.base = process.env.MB_BASE;  // instance parallèle (sous-agent sur un autre port)
const BASE = cfg.base || 'http://localhost:3000';
const VW = cfg.viewport?.w || 1600, VH = cfg.viewport?.h || 900, DPR = cfg.dpr || 1.5;
const CHROME_UI = cfg.chrome_ui_px ?? 87; // hauteur (px CSS) de la barre d'onglets/adresse de Chromium en mode fenêtré
const COUPES = (cfg.montage?.coupes || []).map(c => [+c[0], +c[1]]).sort((p, q) => p[0] - q[0]);
/** instant d'origine -> instant de la vidéo finale (coupes retirées) ; identité sans coupe */
const versFinal = t => { let d = 0; for (const [a, b] of COUPES) { if (t >= b) d += b - a; else if (t > a) return a - d; else break; } return t - d; };
const dansCoupe = t => COUPES.some(([a, b]) => t > a + 1e-3 && t < b - 1e-3);

let page, T0, TEMPO0, step = 0, cur = { x: VW * 0.56, y: VH * 0.66 };
const anchors = [];
const captures = []; // index des captures --debug : {fichier, t (instant vidéo d'origine), scene, nom} -> contexte du traducteur
let lastT = 0, sceneCourante = '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(((Date.now() - (T0 || Date.now())) / 1000).toFixed(2), ...a);
// courbe des trajets du curseur : cubique (défaut : pointe = 3 × la vitesse moyenne) ou config.json > "ease_curseur": "sinus"
// (pointe = 1,57 × la moyenne : trajets lisibles sans les allonger, refonte des jointures, RETEX)
const ease = cfg.ease_curseur === 'sinus' ? (p => 0.5 - 0.5 * Math.cos(Math.PI * p)) : (p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/** attend l'instant t (secondes depuis T0). En debug : immédiat. */
async function at(t) {
  if (DEBUG) return;
  const w = (TEMPO0 ?? T0) + versFinal(t) * 1000 - Date.now();
  if (w > 0) await sleep(w); else if (w < -400) log(`RETARD ${(-w / 1000).toFixed(2)}s pour t=${t}`);
}
/** note "l'action prévue à t s'est produite maintenant" (+ position du curseur) -> recalage et zooms auto au montage */
function anchor(t) { if (t >= 0) {  // anchor(0) = début de la vidéo, après une mise en place sans tempo
  if (dansCoupe(t)) log(`ATTENTION anchor(${t}) dans une coupe (montage.coupes) : geste à cheval sur la coupe`);
  lastT = t; anchors.push([+t.toFixed(3), (Date.now() - T0) / 1000, Math.round(cur.x), Math.round(cur.y)]); } }
/** ancre du début d'un déplacement (t - dur), seulement si elle suit la dernière ancre : un déplacement qui commence
 *  avant l'action précédente (dur trop long) donnerait des ancres non monotones ; composer.py les trie et l'effet du clic
 *  précédent apparaît alors trop tôt (QA vidéo 016 : « Terminé » −0,45 s). Le mouvement est alors un peu plus rapide. */
function ancreDepart(t, dur) {
  if (t - dur > lastT + 0.001 || t - dur <= 0) anchor(t - dur);
  else if (t - dur < lastT - 0.001) log(`DÉPART COMPRIMÉ t=${t.toFixed(2)} : départ ${(t - dur).toFixed(2)} avant la dernière ancre ${lastT.toFixed(2)} (trajet accéléré au montage)`);
}
/** capture horodatée (debug) : PNG + arbre d'accessibilité (--explore), indexée par l'instant de la vidéo d'origine */
async function capture(n, attente = 700, cible = null) {
  if (!DEBUG) return; await sleep(attente);
  const base = `${String(++step).padStart(3, '0')}_t${lastT.toFixed(1)}_${n}`, f = `${DBG}/${base}`;
  await page.screenshot({ path: f + '.png' });
  let aria = null;
  if (EXPLORE) { aria = base + '.aria.yml'; fs.writeFileSync(f + '.aria.yml', await page.locator('body').ariaSnapshot().catch(e => String(e))); }
  captures.push({ fichier: base + '.png', aria, t: +lastT.toFixed(2), scene: sceneCourante, nom: n, cible });
}
async function shot(n) { return capture(n, 700); }
/** recale l'horloge du TEMPO : « maintenant » devient l'instant t de la vidéo d'origine (après une mise en place longue,
 *  sans tempo, avant anchor(0) : sans cela, at() rend la main tout de suite et les premières actions s'enchaînent sans les
 *  pauses de l'original). Les anchors gardent leur référence (T0), donc le montage reste juste. */
function recaler(t = 0) { if (!DEBUG) TEMPO0 = Date.now() - versFinal(t) * 1000; }
/** libellé lisible d'un élément ciblé (texte visible, sinon aria-label / title / placeholder) */
async function libelle(loc) {
  if (!loc) return null;
  try {
    return await loc.evaluate(e => ((e.innerText || '').trim() || e.getAttribute('aria-label') || e.getAttribute('title') || e.getAttribute('placeholder') || e.closest('[aria-label]')?.getAttribute('aria-label') || '').replace(/\s+/g, ' ').slice(0, 70), null, { timeout: 1500 });
  } catch (e) { return null; }
}

/** déplacement de souris en arc avec easing (ce que "voit" le curseur factice) */
async function moveTo(x, y, dur = 0.7) {
  const sx = cur.x, sy = cur.y, n = Math.max(2, Math.round(dur * 60)), st = Date.now();
  const mx = (sx + x) / 2 + (y - sy) * 0.08, my = (sy + y) / 2 - (x - sx) * 0.08;
  for (let i = 1; i <= n; i++) {
    const p = ease(i / n), q = 1 - p;
    await page.mouse.move(q * q * sx + 2 * q * p * mx + p * p * x, q * q * sy + 2 * q * p * my + p * p * y);
    const w = st + (i / n) * dur * 1000 - Date.now(); if (w > 0) await sleep(w);
  }
  cur = { x, y };
}
/** centre (ou point ox/oy) d'un locator, après attente de visibilité ET de stabilité (animations) */
async function box(loc, ox = 0.5, oy = 0.5) {
  await loc.waitFor({ state: 'visible', timeout: 15000 });
  let b = await loc.boundingBox();
  for (let i = 0; i < 10; i++) { await sleep(60); const c = await loc.boundingBox(); if (c && b && Math.abs(c.x - b.x) < 1 && Math.abs(c.y - b.y) < 1) break; b = c; }
  return { x: b.x + b.width * ox, y: b.y + b.height * oy };
}
/**
 * Arriver sur l'élément à l'instant t (le mouvement commence à t-dur) puis cliquer.
 * loc = locator Playwright (clic natif = robuste) ; ou o.xy = {x,y} pour un clic par coordonnées.
 * o : { dur, dx, dy, ox, oy, pause, xy }
 */
async function clickAt(t, loc, o = {}) {
  const dur = o.dur ?? 0.8;
  let cible = null;
  await at(t - dur);
  const p = o.xy || await box(loc, o.ox, o.oy);
  ancreDepart(t, dur); // début du déplacement : le montage ne compresse que les attentes, pas le mouvement du curseur
  await moveTo(p.x + (o.dx || 0), p.y + (o.dy || 0), DEBUG ? 0.05 : dur);
  anchor(t);
  await sleep(o.pause ?? 100);
  if (loc && !o.xy) {
    const b = await loc.boundingBox();
    const pos = { x: b.width * (o.ox ?? 0.5) + (o.dx || 0), y: b.height * (o.oy ?? 0.5) + (o.dy || 0) };
    cur = { x: b.x + pos.x, y: b.y + pos.y };
    if (EXPLORE) cible = await libelle(loc);
    await loc.click({ position: pos, delay: 70, timeout: 15000, force: !!(o.dx || o.dy) });
  } else {
    await page.mouse.down(); await sleep(70); await page.mouse.up();
  }
  if (EXPLORE) await capture('clic', 350, cible); // ce que l'écran affiche juste après chaque clic (menus, fenêtres…)
}
async function hoverAt(t, loc, o = {}) {
  const dur = o.dur ?? 0.8; await at(t - dur);
  const p = o.xy || await box(loc, o.ox, o.oy);
  ancreDepart(t, dur);
  await moveTo(p.x + (o.dx || 0), p.y + (o.dy || 0), DEBUG ? 0.05 : dur);
  anchor(t);
  if (EXPLORE && loc) await capture('survol', 450, await libelle(loc)); // infobulles
}
/** glisser-déposer (redimensionnement, sélection/zoom sur un graphique...) */
async function dragAt(t, from, to, dur = 1.0) {
  await at(t); anchor(t);
  await moveTo(from.x, from.y, DEBUG ? 0.3 : 0.5);
  await sleep(250);
  await page.mouse.down(); await sleep(150);
  await moveTo(to.x, to.y, DEBUG ? 0.8 : dur);
  await sleep(150); await page.mouse.up();
  if (t > 0) anchor(t + 1.05 + dur); // fin du geste
}
/** frappe lettre par lettre ; Escape avant chaque Entrée pour fermer l'autocomplétion des éditeurs de code */
async function typeLines(t, lines, msPerChar = 26) {
  await at(t); anchor(t);
  for (let i = 0; i < lines.length; i++) {
    for (const ch of lines[i]) { await page.keyboard.insertText(ch); if (!DEBUG) await sleep(msPerChar); }
    await page.keyboard.press('Escape');
    if (i < lines.length - 1) await page.keyboard.press('Enter');
  }
}
const vis = async (loc) => loc.isVisible().catch(() => false);
/** debug : liste les boutons / aria-labels visibles (pour trouver les bons sélecteurs) */
async function dump() {
  await sleep(800);
  const names = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],[role=option],[role=menuitem],[role=checkbox],a,[aria-label]')]
    .filter(e => e.offsetParent).map(e => (e.getAttribute('aria-label') || '') + ' | ' + (e.innerText || '').slice(0, 60).replace(/\n/g, ' ')).filter(x => x.trim() !== '|'));
  console.log([...new Set(names)].join('\n'));
}

async function main() {
  const headed = !!RECORD;
  if (headed && !process.env.DISPLAY) throw new Error('--record exige un DISPLAY (lancer Xvfb, voir docs/PROCEDURE.md)');
  // cfg.proxy_navigateur : Chromium passe par le proxy HTTPS de l'environnement (HTTPS_PROXY) pour les ressources externes
  // (tuiles OpenStreetMap des cartes à points / en grille) ; Metabase (localhost) reste en direct
  const proxy = cfg.proxy_navigateur && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } } : {};
  const browser = await chromium.launch({
    ...proxy,
    headless: !headed,
    args: headed ? [
      '--window-position=0,0', `--window-size=${VW},${VH + CHROME_UI}`, `--force-device-scale-factor=${DPR}`,
      '--hide-scrollbars', '--disable-infobars', '--disable-gpu', `--lang=${cfg.locale || 'fr-FR'}`,
      '--disable-features=Translate,TranslateUI', '--no-first-run'] : [],
  });
  // cfg.color_scheme ('dark' | 'light') : préférence système du navigateur ; Metabase (réglage « color-scheme » = auto) la suit
  const theme = cfg.color_scheme ? { colorScheme: cfg.color_scheme } : {};
  const ctx = await browser.newContext(headed ? { viewport: null, locale: cfg.locale || 'fr-FR', ...theme } : { viewport: { width: VW, height: VH }, locale: cfg.locale || 'fr-FR', ...theme });
  // Leaflet demande a./b./c.tile.openstreetmap.org (sous-domaines) : servis depuis tile.openstreetmap.org, seul hôte à
  // autoriser dans l'environnement (Metabase refuse une URL de tuiles externe qu'il ne résout pas lui-même)
  if (proxy.proxy) await ctx.route(/^https:\/\/[abc]\.tile\.openstreetmap\.org\//, async r => {
    try { await r.fulfill({ response: await r.fetch({ url: r.request().url().replace(/\/\/[abc]\.tile\./, '//tile.') }) }); }
    catch (e) { await r.abort().catch(() => {}); }
  });
  await ctx.addInitScript({ path: path.join(__dirname, 'notranslate.js') });
  await ctx.addInitScript({ path: path.join(__dirname, 'cursor.js') });
  // cfg.sans_bulle_url : pas de bulle d'URL de Chrome au survol des liens (href retiré pendant le survol, voir le script)
  if (cfg.sans_bulle_url) await ctx.addInitScript({ path: path.join(__dirname, 'sans_bulle_url.js') });
  // cfg.sans_connexion : instance VIERGE (assistant d'installation filmé, vidéo 061) : aucun compte à connecter
  if (!cfg.sans_connexion) {
    const fresh = path.join(projet, 'fresh_user.txt');
    const user = process.env.MB_USER || (fs.existsSync(fresh) ? fs.readFileSync(fresh, 'utf8').trim() : cfg.user);
    const r = await ctx.request.post(BASE + '/api/session', { data: { username: user, password: process.env.MB_PASSWORD || cfg.password } });
    if (!r.ok()) throw new Error('connexion Metabase impossible: ' + r.status());
  }
  page = await ctx.newPage();
  fs.mkdirSync(DBG, { recursive: true });
  await page.goto(BASE + (opt('--start', null) || cfg.start || '/'));
  await sleep(3000);
  await page.mouse.move(cur.x, cur.y);

  let ff = null;
  if (RECORD) {
    // libx264 (yuv420p) exige des dimensions paires : 890 × 1,5 = 1335 → 1334 (composer.py remet l'image à l'échelle du viewport)
    const W = 2 * Math.floor(VW * DPR / 2), H = 2 * Math.floor(VH * DPR / 2), yoff = Math.round(CHROME_UI * DPR) + (cfg.capture_yoff_extra || 0);
    // horodatage RÉEL de chaque image (-use_wallclock_as_timestamps + passthrough) : sous charge, x11grab prend les images en
    // retard mais leur donne l'heure prévue ; sans cela, le contenu dérive en avance de plusieurs secondes (composer.py lit les pts)
    ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-use_wallclock_as_timestamps', '1', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', String(cfg.capture_fps || 30), '-video_size', `${W}x${H}`,
      '-i', `${process.env.DISPLAY}.0+0,${yoff}`, '-fps_mode', 'passthrough', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '12', '-pix_fmt', 'yuv420p', '-progress', 'pipe:1', '-stats_period', '0.1', RECORD], { stdio: ['pipe', 'pipe', 'inherit'] });
    // instant (horloge murale) de la 1ʳᵉ image capturée : sous charge, x11grab peut démarrer plusieurs secondes après spawn ;
    // les pts du fichier partent de cette image (QA vidéo 055 : .t0 « 2 s après spawn » faux de 3,5 s, tout le rendu en avance)
    let tPremiere = null;
    ff.stdout.on('data', d => {
      if (tPremiere !== null) return;
      const m = String(d).match(/out_time_us=(\d+)/g);
      if (m) { const us = +m[m.length - 1].split('=')[1]; if (us > 0) tPremiere = Date.now() - us / 1000; }
    });
    let ffFini = false;   // ffmpeg arrêté tôt (dimensions refusées, DISPLAY absent…) : échouer au lieu d'attendre sans fin
    ff.on('exit', c => { ffFini = true; if (c) log('ffmpeg arrêté (code ' + c + ') : rien n\'est enregistré'); });
    ff.ffFini = () => ffFini;
    const tff = Date.now();
    await sleep(2000);
    for (let i = 0; i < 300 && tPremiere === null && !ffFini; i++) await sleep(50);   // jusqu'à 15 s de plus
    await sleep(500);
    // ffmpeg arrêté avant la 1ʳᵉ image (zone de capture hors de l'écran Xvfb, DISPLAY absent…) : échouer tout de suite,
    // sinon la scène est jouée pour rien et seul raw.mkv.t0 est écrit (prise 1 de intro-to-the-sql-editor : viewport
    // 810 × dpr 1,6667 + barre 145 px = 1495 px > écran 1488 -> Xvfb plus haut)
    if (ffFini) throw new Error(`ffmpeg n'a pas démarré : zone ${W}x${H} à y=${yoff} (écran Xvfb assez grand ? ex. Xvfb ${process.env.DISPLAY} -screen 0 ${W}x${yoff + H}x24)`);
    const t0cap = tPremiere !== null ? (Date.now() - tPremiere) / 1000 : (Date.now() - tff) / 1000;
    if (tPremiere === null) log('ATTENTION : 1ʳᵉ image de ffmpeg non détectée, .t0 estimé depuis le lancement');
    else log(`capture : 1ʳᵉ image ${((tPremiere - tff) / 1000).toFixed(2)} s après le lancement de ffmpeg`);
    fs.writeFileSync(RECORD + '.t0', String(t0cap));
  }

  const M = { get page() { return page; }, get cur() { return { ...cur }; }, at, anchor, recaler, shot, moveTo, box, clickAt, hoverAt, dragAt, typeLines, vis, dump, sleep, log, DEBUG, cfg };
  const SCENES = require(path.join(projet, 'scenes.js'))(M);
  T0 = Date.now();
  let ok = false;
  try {
    for (const [name, fn] of Object.entries(SCENES)) {
      if (ONLY && !String(ONLY).split(',').includes(name)) continue;
      sceneCourante = name; log('scène', name); await fn();
    }
    ok = true; log('TERMINÉ');
  } catch (e) {
    log('ÉCHEC', e.message.split('\n')[0]);
    await page.screenshot({ path: `${DBG}/ECHEC.png` });
    fs.writeFileSync(`${DBG}/ECHEC.aria.yml`, await page.locator('body').ariaSnapshot().catch(e => String(e)));
  }
  fs.writeFileSync(path.join(projet, DEBUG ? 'anchors.debug.json' : 'anchors.json'), JSON.stringify(anchors));
  if (DEBUG) fs.writeFileSync(path.join(DBG, 'captures.json'), JSON.stringify(captures, null, 1));
  await sleep(DEBUG ? 0 : 2500);
  if (ff && ff.ffFini()) ok = false;
  else if (ff) { ff.stdin.write('q'); await new Promise(r => ff.on('close', r)); }
  await browser.close();
  process.exit(ok ? 0 : 1);
}
main().catch(e => { console.error(e); process.exit(1); });
