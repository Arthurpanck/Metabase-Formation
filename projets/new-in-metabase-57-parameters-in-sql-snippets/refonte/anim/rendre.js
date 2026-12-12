#!/usr/bin/env node
/**
 * Rendu du motion design (anim.html), image par image calée sur la voix (temps.json, mots_parties.json).
 *   node anim/rendre.js --partie motion|renvoi --apercu 3.2,10 [--sortie dossier]   # images PNG de contrôle
 *   node anim/rendre.js --partie motion|renvoi [--jobs 3]                            # -> travail/extraits/anim_<partie>.mp4
 * 1920×1080, 30 i/s, x264 crf 16, muet (la voix est posée au montage, voir monter.py).
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const ICI = __dirname, PROJ = path.join(ICI, '..'), RAC = path.join(PROJ, '../../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : d; };
const lire = (f) => JSON.parse(fs.readFileSync(path.join(PROJ, f)));
const PARTIE = opt('--partie', 'motion');
const SB = lire('storyboard.json').phrases.filter(p => p.partie === PARTIE);
const TOUS = lire('temps.json');
const temps = Object.fromEntries(SB.map(p => [p.id, TOUS[p.id]]));
const DUREE = TOUS._durees_parties[PARTIE];
const MOTS = lire('mots_parties.json')[PARTIE];
const DATA = { partie: PARTIE, temps, mots: MOTS, duree: DUREE };
const FPS = 30;
async function page(b) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.addInitScript((d) => { window.DATA = d; }, DATA);
  await p.goto('file://' + path.join(ICI, 'anim.html'));
  await p.waitForFunction(() => window.PRET === true);
  await p.evaluate(() => document.fonts.ready);
  return p;
}
async function morceau(b, a, z, fichier) {
  const p = await page(b);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), fichier], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(a * FPS), n1 = Math.round(z * FPS);
  for (let i = n0; i < n1; i++) {
    await p.evaluate((t) => window.rendre(t), i / FPS);
    const img = await p.screenshot({ type: 'png' });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await p.context().close();
}
(async () => {
  const b = await chromium.launch();
  if (opt('--apercu')) {
    const dossier = path.resolve(opt('--sortie', path.join(RAC, 'travail/extraits/apercu_' + PARTIE)));
    fs.mkdirSync(dossier, { recursive: true });
    const p = await page(b);
    for (const t of String(opt('--apercu')).split(',').map(Number)) {
      await p.evaluate((t) => window.rendre(t), t);
      await p.screenshot({ path: path.join(dossier, `t${t.toFixed(2).padStart(6, '0')}.png`) });
    }
    console.log('aperçus ->', dossier);
  } else {
    const W = path.join(RAC, 'travail/extraits'); const jobs = +opt('--jobs', 3);
    const n = Math.max(1, Math.min(jobs, Math.ceil(DUREE / 8)));
    const bornes = Array.from({ length: n + 1 }, (_, k) => Math.round(DUREE * k / n * FPS) / FPS);
    const fichiers = bornes.slice(0, -1).map((_, k) => path.join(W, `anim_${PARTIE}_${k}.mp4`));
    await Promise.all(fichiers.map((f, k) => morceau(b, bornes[k], bornes[k + 1], f)));
    const liste = path.join(W, `anim_${PARTIE}.txt`);
    fs.writeFileSync(liste, fichiers.map(f => `file '${f}'`).join('\n'));
    await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', liste, '-c', 'copy', path.join(W, `anim_${PARTIE}.mp4`)], { stdio: 'inherit' }).on('close', r));
    console.log('terminé', path.join(W, `anim_${PARTIE}.mp4`), DUREE, 's');
  }
  await b.close();
})();
