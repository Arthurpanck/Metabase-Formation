#!/usr/bin/env node
/**
 * Rendu image par image du motion design de la section (types.html) : chaque image = rendre(t), capturée par Playwright
 * (page 1600×900 CSS à ×1,2 = 1920×1080) et envoyée à ffmpeg (30 i/s, x264 crf 16).
 *   node anim/rendre.js --apercu 3.2,10,45 [--sortie dossier]          # quelques PNG (contrôle)
 *   node anim/rendre.js --video sortie.mp4 [--debut a] [--fin b] [--jobs 3]
 * Instants : ../temps.json (écrit par ../temps.py) -> window.DATA.E ; durée = temps.json > motion_fin.
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const ICI = __dirname, PROJ = path.join(ICI, '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const TEMPS = JSON.parse(fs.readFileSync(path.join(PROJ, 'temps.json')));
const TEXTES = fs.existsSync(path.join(ICI, 'textes_fr.json')) ? JSON.parse(fs.readFileSync(path.join(ICI, 'textes_fr.json'))) : null;
const DATA = { E: TEMPS.E, textes: TEXTES };
const FPS = 30;

async function page(b) {
  const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.2 });
  const p = await ctx.newPage();
  await p.addInitScript((d) => { window.DATA = d; }, DATA);
  await p.goto('file://' + path.join(ICI, 'types.html'));
  await p.waitForFunction(() => window.PRET === true);
  await p.evaluate(() => document.fonts.ready);
  return p;
}
async function morceau(b, a, z, fichier) {
  const p = await page(b);
  const n = Math.round((z - a) * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), fichier], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    await p.evaluate((t) => window.rendre(t), a + i / FPS);
    const img = await p.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.context().close();
}

(async () => {
  const b = await chromium.launch();
  if (opt('--apercu')) {
    const dossier = path.resolve(opt('--sortie', path.join(PROJ, '../../../travail/tj/apercu')));
    fs.mkdirSync(dossier, { recursive: true });
    const p = await page(b);
    for (const t of String(opt('--apercu')).split(',').map(Number)) {
      await p.evaluate((t) => window.rendre(t), t);
      await p.screenshot({ path: path.join(dossier, `t${t.toFixed(2).padStart(7, '0')}.png`) });
    }
    console.log('aperçus ->', dossier);
  } else if (opt('--video')) {
    const sortie = path.resolve(opt('--video'));
    const a = +opt('--debut', 0), z = +opt('--fin', TEMPS.motion_fin), jobs = +opt('--jobs', 3);
    // morceaux alignés sur la grille des images, rendus en parallèle puis recollés
    const nTot = Math.round((z - a) * FPS), par = Math.ceil(nTot / jobs);
    const parts = [];
    for (let j = 0; j * par < nTot; j++) parts.push([a + j * par / FPS, a + Math.min(nTot, (j + 1) * par) / FPS, sortie.replace(/\.mp4$/, `_${j}.mp4`)]);
    const t0 = Date.now();
    await Promise.all(parts.map(([u, v, f]) => morceau(b, u, v, f)));
    const liste = sortie.replace(/\.mp4$/, '.txt');
    fs.writeFileSync(liste, parts.map(x => `file '${x[2]}'`).join('\n'));
    await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', sortie], { stdio: 'inherit' }).on('close', r));
    parts.forEach(x => fs.unlinkSync(x[2])); fs.unlinkSync(liste);
    console.log('vidéo ->', sortie, nTot, 'images,', ((Date.now() - t0) / 1000).toFixed(0), 's, terminé');
  }
  await b.close();
})();
