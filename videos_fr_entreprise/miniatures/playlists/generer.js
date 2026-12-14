// Miniatures des 3 playlists YouTube (1280×720 et 2560×1440).
// Usage : node generer.js   (depuis n'importe où)
// Logo de la Métropole de Lyon : déposer logo_metropole_lyon.png (ou .svg) dans ce dossier puis relancer ;
// tant qu'il manque, un emplacement réservé est dessiné à sa place.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ICI = __dirname;
const RACINE = path.resolve(ICI, '../../..');
const POLICES = path.join(RACINE, 'outils/montage/polices');
const LOGO_MB = path.join(RACINE, 'projets/transformations-avance/motion_ouverture/anim/logo_metabase.svg');

const PLAYLISTS = [
  { id: '1-debutant', niveau: 1, mot: 'Débutant', accroche: 'Les bases, sans écrire de SQL', videos: 28, duree: '1 h 37',
    accent: '#509EE3', fonce: '#2F7BC4', fond1: '#E4F1FB', fond2: '#CFE5F7', cartes: ['d2', 'd3', 'd1'] },
  { id: '2-intermediaire', niveau: 2, mot: 'Intermédiaire', accroche: 'Devenir un analyste autonome', videos: 21, duree: '1 h 29',
    accent: '#7172AD', fonce: '#55568F', fond1: '#ECEBF6', fond2: '#DCDBF0', cartes: ['i3', 'i2', 'i1'] },
  { id: '3-avance', niveau: 3, mot: 'Avancé', accroche: 'SQL, paramètres et transformations', videos: 10, duree: '50 min',
    accent: '#1F3A5F', fonce: '#13304F', fond1: '#E2E8F0', fond2: '#C9D4E3', cartes: ['a3', 'a2', 'a1'], sombre: true },
];

const url = (p) => 'file://' + p;
const logoLyon = ['logo_metropole_lyon.svg', 'logo_metropole_lyon.png'].map((f) => path.join(ICI, f)).find(fs.existsSync);

function html(p) {
  const barres = [0, 1, 2].map((k) =>
    `<span class="barre" style="height:${22 + k * 14}px;background:${k < p.niveau ? p.accent : 'rgba(19,58,102,.16)'}"></span>`).join('');
  const cartes = p.cartes.map((c, i) =>
    `<div class="carte c${i}"><img src="${url(path.join(ICI, 'vignettes', c + '.png'))}"></div>`).join('');
  const points = Array.from({ length: 7 * 6 }, (_, i) => `<i style="opacity:${(0.25 + 0.75 * ((i * 37) % 11) / 10).toFixed(2)}"></i>`).join('');
  const lyon = logoLyon
    ? `<img src="${url(logoLyon)}">`
    : `<div class="reserve">Logo<br>Métropole de Lyon</div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Lato;font-weight:400;src:url(${url(POLICES + '/Lato-Regular.ttf')})}
@font-face{font-family:Lato;font-weight:700;src:url(${url(POLICES + '/Lato-Bold.ttf')})}
@font-face{font-family:Lato;font-weight:900;src:url(${url(POLICES + '/Lato-Black.ttf')})}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;font-family:Lato;color:#133A66;
  background:radial-gradient(120% 120% at 85% 15%, ${p.fond2} 0%, ${p.fond1} 55%, #F4F9FD 100%);position:relative}
.points{position:absolute;right:-30px;top:-40px;display:grid;grid-template-columns:repeat(7,26px);gap:22px;transform:rotate(-8deg)}
.points i{width:26px;height:26px;border-radius:50%;background:${p.accent};filter:saturate(.8);opacity:.3}
.points{opacity:.22}
.vague{position:absolute;left:-120px;bottom:-260px;width:820px;height:420px;border-radius:50%;background:${p.accent};opacity:.08}
.entete{position:absolute;left:64px;top:52px;display:flex;align-items:center;gap:22px}
.entete img{height:46px}
.entete .sep{width:2px;height:44px;background:rgba(90,96,114,.35)}
.entete .form{font-weight:700;font-size:29px;color:#5a6072}
.lyon{position:absolute;right:48px;top:40px;height:84px;min-width:190px;padding:12px 20px;background:#fff;border-radius:18px;
  box-shadow:0 8px 24px rgba(19,58,102,.16);display:flex;align-items:center;justify-content:center;z-index:5}
.lyon img{max-height:60px;max-width:230px}
.reserve{width:190px;height:60px;border:2px dashed #E3000F;border-radius:10px;color:#E3000F;font-weight:700;font-size:15px;
  line-height:1.15;display:flex;align-items:center;justify-content:center;text-align:center}
.gauche{position:absolute;left:64px;top:168px;width:600px;z-index:3}
.sur{font-weight:900;font-size:30px;letter-spacing:.14em;text-transform:uppercase;color:${p.fonce};display:flex;align-items:center;gap:16px}
.niv{display:inline-flex;align-items:flex-end;gap:6px;height:50px}
.barre{width:13px;border-radius:4px}
.mot{display:inline-block;font-weight:900;line-height:.98;color:#133A66;margin-top:14px;white-space:nowrap;letter-spacing:-.01em}
.filet{width:120px;height:10px;border-radius:5px;background:${p.accent};margin:26px 0 22px}
.accroche{font-weight:700;font-size:31px;color:#2c4a6e;line-height:1.25}
.pastille{position:absolute;left:64px;bottom:56px;display:flex;align-items:center;gap:14px;background:${p.accent};color:#fff;
  font-weight:900;font-size:28px;padding:14px 28px 14px 18px;border-radius:40px;box-shadow:0 10px 24px ${p.accent}55;z-index:3}
.pastille .lecture{width:40px;height:40px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center}
.pastille .lecture b{width:0;height:0;border-left:15px solid ${p.accent};border-top:10px solid transparent;border-bottom:10px solid transparent;margin-left:4px}
.pastille .pt{opacity:.7}
.carte{position:absolute;width:600px;height:379px;border-radius:18px;overflow:hidden;background:#fff;border:5px solid #fff;
  box-shadow:0 24px 50px rgba(19,40,80,.28),0 4px 10px rgba(19,40,80,.12)}
.carte img{width:100%;height:100%;object-fit:cover;object-position:left top;display:block}
.c0{left:790px;top:120px;transform:rotate(9deg);filter:brightness(.97)}
.c1{left:735px;top:205px;transform:rotate(2.5deg)}
.c2{left:672px;top:300px;transform:rotate(-5deg);border-color:${p.accent}}
</style></head><body>
<div class="vague"></div><div class="points">${points}</div>
<div class="entete"><img src="${url(LOGO_MB)}"><span class="sep"></span><span class="form">Formation</span></div>
<div class="lyon">${lyon}</div>
${cartes}
<div class="gauche">
  <div class="sur">Tutoriel Metabase <span class="niv">${barres}</span></div>
  <div class="mot" id="mot">${p.mot}</div>
  <div class="filet"></div>
  <div class="accroche">${p.accroche}</div>
</div>
<div class="pastille"><span class="lecture"><b></b></span>${p.videos} vidéos <span class="pt">·</span> ${p.duree}</div>
</body></html>`;
}

(async () => {
  const nav = await chromium.launch();
  const page = await nav.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  for (const p of PLAYLISTS) {
    const f = path.join(ICI, `.${p.id}.html`);
    fs.writeFileSync(f, html(p));
    await page.goto(url(f));
    await page.evaluate(() => document.fonts.ready);
    // le mot du niveau : la plus grande taille (≤ 150 px) qui tient dans 560 px
    await page.evaluate(() => {
      const m = document.getElementById('mot');
      let t = 150; m.style.fontSize = t + 'px';
      while (m.scrollWidth > 560 && t > 60) { t -= 2; m.style.fontSize = t + 'px'; }
    });
    const hd = path.join(ICI, `${p.id}_2560.png`);
    await page.screenshot({ path: hd });
    fs.unlinkSync(f);
    console.log('ok', hd);
  }
  await nav.close();
})();
