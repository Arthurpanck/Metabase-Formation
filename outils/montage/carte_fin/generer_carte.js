// Carte de fin « Merci d'avoir regardé ! » avec le logo officiel Metabase (logo_metabase.svg, repris du site
// metabase.com : points bleus + mot « Metabase »). Rendu 1920×1080 par Chromium (Playwright), police Lato Black.
// Usage : node generer_carte.js [sortie.png]   (défaut : carte_fin.png à côté de ce script)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ICI = __dirname;
const sortie = path.resolve(process.argv[2] || path.join(ICI, 'carte_fin.png'));
const svg = fs.readFileSync(path.join(ICI, 'logo_metabase.svg'), 'utf8')
  .replace(/width="1035" height="256"/, 'width="620" height="153"');
const lato = 'data:font/ttf;base64,' + fs.readFileSync(path.resolve(ICI, '../polices/Lato-Black.ttf')).toString('base64');

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: LatoBlack; src: url('${lato}'); }
html, body { margin: 0; width: 1920px; height: 1080px; background: rgb(221, 238, 247); overflow: hidden; }
.cadre { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 92px; }
.logo { display: block; transform: translateY(-10px); }
h1 { margin: 0; font-family: LatoBlack; font-weight: 900; font-size: 96px; color: rgb(19, 58, 102); letter-spacing: 0; }
</style></head><body><div class="cadre"><div class="logo">${svg}</div><h1>Merci d’avoir regardé !</h1></div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: sortie, clip: { x: 0, y: 0, width: 1920, height: 1080 } });
  await b.close();
  console.log(sortie);
})();
