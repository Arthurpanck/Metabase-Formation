#!/usr/bin/env node
/**
 * Rendu image par image du motion design (anim.html) : image = rendre(t), capturée par Playwright, envoyée à ffmpeg.
 *   node anim/rendre.js --apercu 3.2,10,45 [--sortie dossier]         PNG de contrôle
 *   node anim/rendre.js --plage A B sortie.mp4 [--jobs 3]             MP4 1920×1080, 30 i/s, x264 crf 16, muet ; t de A à B
 * Minutage : temps.json (plan.py) et mots.json (mots de la voix en temps final).
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const ICI = __dirname, PROJ = path.join(ICI, '..'), RAC = path.join(PROJ, '../../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const TEMPS = JSON.parse(fs.readFileSync(path.join(PROJ, 'temps.json')));
const DATA = { T: TEMPS.T, blocs: TEMPS.blocs, duree: TEMPS.duree, mots: JSON.parse(fs.readFileSync(path.join(PROJ, 'mots.json'))) };
const FPS = 30;
async function page(b) {
  const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })).newPage();
  await p.addInitScript((d) => { window.DATA = d; }, DATA);
  p.on('pageerror', e => console.error('ERREUR page :', e.message));
  await p.goto('file://' + path.join(ICI, 'anim.html'));
  await p.waitForFunction(() => window.PRET === true);
  await p.evaluate(() => document.fonts.ready);
  return p;
}
async function morceau(b, a, z, f) {
  const p = await page(b);
  const n = Math.round((z - a) * FPS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), f], { stdio: ['pipe', 'inherit', 'inherit'] });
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
    const dos = path.resolve(opt('--sortie', path.join(RAC, 'travail/jr/apercu')));
    fs.mkdirSync(dos, { recursive: true });
    const p = await page(b);
    for (const t of String(opt('--apercu')).split(',').map(Number)) {
      await p.evaluate((t) => window.rendre(t), t);
      await p.screenshot({ path: path.join(dos, `t${t.toFixed(2).padStart(7, '0')}.png`) });
    }
    console.log('aperçus ->', dos);
  } else if (opt('--plage')) {
    const i = args.indexOf('--plage'), A = +args[i + 1], Z = +args[i + 2], sortie = path.resolve(args[i + 3]);
    const jobs = +opt('--jobs', 3), m = Math.max(1, Math.min(jobs * 2, Math.ceil((Z - A) / 12)));
    const parts = []; for (let j = 0; j < m; j++) { const a = A + Math.round((Z - A) / m * j * FPS) / FPS, z = j + 1 < m ? A + Math.round((Z - A) / m * (j + 1) * FPS) / FPS : Z; parts.push([a, z, sortie.replace(/\.mp4$/, `_${j}.mp4`)]); }
    let k = 0; const t0 = Date.now();
    await Promise.all(Array.from({ length: jobs }, async () => { while (k < parts.length) { const x = parts[k++]; await morceau(b, ...x); } }));
    const liste = sortie.replace(/\.mp4$/, '.txt');
    fs.writeFileSync(liste, parts.map(x => `file '${x[2]}'`).join('\n'));
    await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', sortie], { stdio: 'inherit' }).on('close', r));
    parts.forEach(x => fs.unlinkSync(x[2])); fs.unlinkSync(liste);
    console.log(sortie, ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
  await b.close();
})();
