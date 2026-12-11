// Rendu image par image de anim.html -> MP4 1920x1080 30 i/s, muet (le son est posé par remonter.py).
// node rendu.js timeline.json sortie.mp4 [--images 3.2,9.5,...  (PNG de contrôle seulement)]
// (repris de ../../../une-question-plusieurs-vues/motion/anim/rendu.js ; injecte aussi donnees.json)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
(async () => {
  const [tl, out] = process.argv.slice(2), T = JSON.parse(fs.readFileSync(tl));
  const DON = JSON.parse(fs.readFileSync(path.join(__dirname, 'donnees.json')));
  const iImg = process.argv.indexOf('--images'), seules = iImg > 0 ? process.argv[iImg + 1].split(',').map(Number) : null;
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('ERREUR', e.message));
  await page.addInitScript(([t, d]) => { window.T = t; window.DONNEES = d; }, [T, DON]);
  await page.goto('file://' + path.join(__dirname, 'anim.html')); await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  if (seules) {
    for (const t of seules) { await page.evaluate(t => window.render(t), t); await page.screenshot({ path: `${out}_${t.toFixed(2)}.png` }); }
    await b.close(); return;
  }
  const n = Math.round(T.fin * 30);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium',
    '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.render(t), i / 30);
    const png = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log(out, n, 'images');
})();
