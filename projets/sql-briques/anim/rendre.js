#!/usr/bin/env node
/**
 * Rendu image par image du motion design (anim.html ; repris de what-is-a-metric/refonte) : chaque image est rendre(t), capturée par Playwright et envoyée à ffmpeg.
 *   node anim/rendre.js --apercu 3.2,10,45 [--sortie dossier]      # quelques images PNG (contrôle)
 *   node anim/rendre.js --segments [--travail travail/sql-briques/anim] [--seul k] [--jobs 3]
 *        segments = suites de répliques « anim: » / « diapo: » (le reste est la démo Metabase) ; chacun -> seg_<k>.mp4
 *        (1920×1080, 30 i/s, x264 crf 16) + segments.json [{k, debut, fin, fichier}] pour config.json > plans_originaux.
 * Les instants viennent de temps.json (début réel des répliques) et mots.json (mots de la voix) s'ils existent.
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const ICI = __dirname, PROJ = path.join(ICI, '..'), RAC = path.join(PROJ, '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const lire = (f) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : null;
const SB = lire(path.join(PROJ, 'storyboard.json'));
const TEMPS = lire(path.join(PROJ, 'temps.json'));
const MOTS = lire(path.join(PROJ, 'mots.json'));
const CFG = lire(path.join(PROJ, 'config.json'));
const DONNEES = null;
const FPS = 30;
const debut = (p) => TEMPS && TEMPS[p.id] != null ? TEMPS[p.id] : p.t;
const DATA = { phrases: SB.phrases.map(p => ({ id: p.id, t: p.t, fin: p.fin, image: p.image })), temps: TEMPS, mots: MOTS, donnees: DONNEES, duree: CFG.montage.duree };

function segments() {
  const ph = SB.phrases, out = [];
  let cur = null;
  ph.forEach((p, i) => {
    const anim = !p.image.startsWith('demo');
    if (anim && !cur) cur = { premier: i };
    if (!anim && cur) { cur.dernier = i - 1; cur.suivant = i; out.push(cur); cur = null; }
  });
  if (cur) { cur.dernier = ph.length - 1; cur.suivant = null; out.push(cur); }
  return out.map((s, k) => {
    const a = s.premier === 0 ? 0 : Math.max(0, debut(ph[s.premier]) - 0.35);
    const b = s.suivant != null ? debut(ph[s.suivant]) - 0.45 : CFG.montage.duree;
    return { k, debut: +a.toFixed(3), fin: +b.toFixed(3), ids: [ph[s.premier].id, ph[s.dernier].id] };
  });
}

async function page(b) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.addInitScript((d) => { window.DATA = d; }, DATA);
  await p.goto('file://' + path.join(ICI, 'anim.html'));
  await p.waitForFunction(() => window.PRET === true);
  await p.evaluate(() => document.fonts.ready);
  return p;
}

async function rendreSegment(b, s, dossier, morceau = null) {
  const p = await page(b);
  const a = morceau ? morceau[0] : s.debut, z = morceau ? morceau[1] : s.fin;
  const n = Math.round((z - a) * FPS);
  const fichier = path.join(dossier, morceau ? `seg_${s.k}_${morceau[2]}.mp4` : `seg_${s.k}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), fichier], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    const t = a + i / FPS;
    await p.evaluate((t) => window.rendre(t), t);
    const img = await p.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await p.context().close();
  return fichier;
}

(async () => {
  const b = await chromium.launch();
  if (opt('--apercu')) {
    const dossier = path.resolve(opt('--sortie', path.join(RAC, 'travail/sql-briques/apercu_anim')));
    fs.mkdirSync(dossier, { recursive: true });
    const p = await page(b);
    for (const t of String(opt('--apercu')).split(',').map(Number)) {
      await p.evaluate((t) => window.rendre(t), t);
      await p.screenshot({ path: path.join(dossier, `t${t.toFixed(2).padStart(7, '0')}.png`) });
    }
    console.log('aperçus ->', dossier);
  } else if (opt('--segments')) {
    const dossier = path.resolve(opt('--travail', path.join(RAC, 'travail/sql-briques/anim')));
    fs.mkdirSync(dossier, { recursive: true });
    const segs = segments();
    const seul = opt('--seul', null);
    const jobs = +opt('--jobs', 3);
    // tâches : chaque segment, les longs découpés en morceaux de ≤ 40 s (rendus en parallèle puis recollés)
    const taches = [];
    for (const s of segs) {
      if (seul != null && String(s.k) !== String(seul)) continue;
      const d = s.fin - s.debut, m = Math.max(1, Math.ceil(d / 40));
      if (m === 1) taches.push({ s, morceau: null });
      else for (let j = 0; j < m; j++) taches.push({ s, morceau: [s.debut + j * d / m, s.debut + (j + 1) * d / m, j], m });
    }
    const t0 = Date.now();
    let i = 0;
    await Promise.all(Array.from({ length: jobs }, async () => {
      while (i < taches.length) { const x = taches[i++]; x.fichier = await rendreSegment(b, x.s, dossier, x.morceau); console.log('rendu', path.basename(x.fichier), ((Date.now() - t0) / 1000).toFixed(0) + ' s'); }
    }));
    for (const s of segs) {
      const mx = taches.filter(x => x.s === s && x.morceau).sort((u, v) => u.morceau[2] - v.morceau[2]);
      if (!mx.length) continue;
      const liste = path.join(dossier, `seg_${s.k}.txt`);
      fs.writeFileSync(liste, mx.map(x => `file '${x.fichier}'`).join('\n'));
      await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', path.join(dossier, `seg_${s.k}.mp4`)], { stdio: 'inherit' }).on('close', r));
    }
    const prec = lire(path.join(dossier, 'segments.json')) || [];
    const res = segs.map(s => ({ ...s, fichier: path.relative(RAC, path.join(dossier, `seg_${s.k}.mp4`)) }));
    fs.writeFileSync(path.join(dossier, 'segments.json'), JSON.stringify(res, null, 1));
    console.log('segments :', res.map(s => `${s.k}:${s.debut}-${s.fin}`).join(' '), (prec.length ? '' : ''), '| terminé en', ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
  await b.close();
})();
