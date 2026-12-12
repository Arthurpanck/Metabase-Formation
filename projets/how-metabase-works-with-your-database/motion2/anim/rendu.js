// Rendu image par image de anim.html (t = instant absolu de la vidéo habillée).
//   node rendu.js images <dossier> t1,t2,...           PNG de contrôle
//   node rendu.js plan <debut_image> <fin_image> <sortie.mp4>
//     images [debut, fin) de la vidéo habillée à 30 i/s (t = i / 30), MP4 1920x1080 30 i/s, muet,
//     x264 crf 12 (intermédiaire, réencodé une seule fois à l'assemblage).
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
(async () => {
  const [mode, ...a] = process.argv.slice(2);
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('ERREUR page :', e.message); process.exitCode = 1; });
  await page.goto('file://' + path.join(__dirname, 'anim.html')); await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  if (mode === 'images') {
    fs.mkdirSync(a[0], { recursive: true });
    for (const t of a[1].split(',').map(Number)) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: path.join(a[0], `t${t.toFixed(2)}.png`) });
    }
  } else if (mode === 'plan') {
    const [i0, i1, out] = [+a[0], +a[1], a[2]];
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium',
      '-crf', '12', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = i0; i < i1; i++) {
      await page.evaluate(t => window.render(t), i / 30);
      const png = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(out, i1 - i0, 'images');
  }
  await b.close();
})();
