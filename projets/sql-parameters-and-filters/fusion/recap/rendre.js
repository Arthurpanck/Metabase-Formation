// Rend recap.html couche par couche (PNG RGBA à l'échelle de la vidéo) : fond, titre, chaque ligne.
// Usage : node rendre.js dossier_sortie [--dpr 1.3851] [--orig]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const a = process.argv.slice(2); const out = a[0]; fs.mkdirSync(out, { recursive: true });
const dpr = a.includes('--dpr') ? +a[a.indexOf('--dpr') + 1] : 1.3851; const orig = a.includes('--orig');
const COUCHES = ['fond', 'titre', 'c_colonne', 'c_val', 'c_subst', 'c_crochets', 'c_in'];
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1411, height: 780 }, deviceScaleFactor: dpr });
  await pg.goto('file://' + path.join(__dirname, 'recap.html') + (orig ? '#orig' : ''));
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  for (const c of COUCHES) {
    await pg.evaluate(c => { document.querySelectorAll('.couche').forEach(e => e.style.visibility = (e.id === c ? 'visible' : 'hidden'));
      document.body.classList.toggle('transparent', c !== 'fond'); document.documentElement.classList.toggle('transparent', c !== 'fond'); }, c);
    await pg.screenshot({ path: path.join(out, c + '.png'), omitBackground: c !== 'fond' });
  }
  await pg.evaluate(() => { document.querySelectorAll('.couche').forEach(e => e.style.visibility = 'visible'); document.body.classList.remove('transparent'); document.documentElement.classList.remove('transparent'); });
  await pg.screenshot({ path: path.join(out, 'tout.png') });
  await b.close();
})();
