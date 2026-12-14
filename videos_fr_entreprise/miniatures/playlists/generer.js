// Miniatures des 3 playlists YouTube : un design propre à chaque playlist.
//   Débutant      : le parcours en 5 étapes (question → partage) sous un vrai tableau de bord.
//   Intermédiaire : une mosaïque de 4 captures en perspective, reliées par une jointure.
//   Avancé        : fond sombre et éditeur SQL (CTE, variables, filtre facultatif).
// Usage : node generer.js  → <playlist>_2560.png (2560×1440) ; puis réduire en <playlist>.png (1280×720),
// voir DESCRIPTIONS.md.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ICI = __dirname;
const RACINE = path.resolve(ICI, '../../..');
const POLICES = path.join(RACINE, 'outils/montage/polices');
const SVG_MB = fs.readFileSync(path.join(RACINE, 'projets/transformations-avance/motion_ouverture/anim/logo_metabase.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '');
const LYON = 'file://' + path.join(ICI, 'logo_metropole_lyon.svg');
const V = (n) => 'file://' + path.join(ICI, 'vignettes', n + '.png');
const MONO = '/usr/share/fonts/truetype/jetbrains-mono';

// --------------------------------------------------------------------------------------------- commun
const tete = (fond, extra = '') => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Lato;font-weight:700;src:url(file://${POLICES}/Lato-Bold.ttf)}
@font-face{font-family:Lato;font-weight:900;src:url(file://${POLICES}/Lato-Black.ttf)}
@font-face{font-family:Lato;font-weight:400;src:url(file://${POLICES}/Lato-Regular.ttf)}
@font-face{font-family:Mono;font-weight:400;src:url(file://${MONO}/JetBrainsMono-Regular.ttf)}
@font-face{font-family:Mono;font-weight:700;src:url(file://${MONO}/JetBrainsMono-Bold.ttf)}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1280px;height:720px;overflow:hidden;font-family:Lato;color:#133A66;position:relative;background:${fond}}
.entete{position:absolute;left:60px;top:46px;display:flex;align-items:center;gap:20px;z-index:9}
.entete svg{height:42px;width:auto}
.entete .sep{width:2px;height:40px;background:rgba(90,96,114,.35)}
.entete .form{font-weight:700;font-size:27px;color:#5a6072}
.lyon{position:absolute;right:56px;top:40px;z-index:9;display:flex}
.lyon img{height:58px}
.sur{font-weight:900;font-size:26px;letter-spacing:.15em;text-transform:uppercase;display:flex;align-items:center;gap:16px}
.niv{display:inline-flex;align-items:flex-end;gap:5px;height:40px}
.niv span{width:11px;border-radius:3px}
.mot{display:inline-block;font-weight:900;line-height:1;white-space:nowrap;letter-spacing:-.015em;margin-top:8px}
.pastille{display:inline-flex;align-items:center;gap:12px;font-weight:900;font-size:25px;padding:11px 24px 11px 13px;border-radius:40px}
.pastille .lec{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.pastille .lec b{width:0;height:0;border-top:9px solid transparent;border-bottom:9px solid transparent;margin-left:4px}
${extra}</style></head><body>`;
const niveau = (n, actif, inactif) =>
  `<span class="niv">${[0, 1, 2].map((k) => `<span style="height:${18 + k * 11}px;background:${k < n ? actif : inactif}"></span>`).join('')}</span>`;
const entete = (blanc) => `<div class="entete">${blanc ? SVG_MB.replace(/#5a6072/g, '#ffffff') : SVG_MB}<span class="sep"${blanc ? ' style="background:rgba(255,255,255,.35)"' : ''}></span><span class="form"${blanc ? ' style="color:#DCE7F4"' : ''}>Formation</span></div>`;
const pastille = (texte, fond, encre) =>
  `<div class="pastille" style="background:${fond};color:${encre};box-shadow:0 10px 24px ${fond}55"><span class="lec" style="background:${encre}"><b style="border-left:14px solid ${fond}"></b></span>${texte}</div>`;

// ------------------------------------------------------------------------------------------ Débutant
const ICONES = {
  question: '<circle cx="13" cy="13" r="8"/><path d="M19 19l7 7"/>',
  filtre: '<path d="M4 6h22l-8.5 10v8l-5 3V16z"/>',
  graphique: '<path d="M5 26h22"/><rect x="7" y="15" width="4" height="8"/><rect x="14" y="9" width="4" height="14"/><rect x="21" y="4" width="4" height="19"/>',
  tableau: '<rect x="4" y="4" width="10" height="10" rx="2"/><rect x="18" y="4" width="10" height="10" rx="2"/><rect x="4" y="18" width="10" height="10" rx="2"/><rect x="18" y="18" width="10" height="10" rx="2"/>',
  partage: '<path d="M27 5L4 14l9 4 4 9z"/><path d="M13 18l14-13"/>',
};
const ETAPES = [['question', 'Poser une question'], ['filtre', 'Filtrer, résumer'], ['graphique', 'Choisir le graphique'],
  ['tableau', 'Tableau de bord'], ['partage', 'Partager']];

function debutant() {
  const bleu = '#509EE3';
  const etapes = ETAPES.map(([ic, l], i) => `<div class="et"><div class="rond"><svg viewBox="0 0 32 32">${ICONES[ic]}</svg><i>${i + 1}</i></div><span>${l}</span></div>`).join('');
  return tete('linear-gradient(165deg,#FFFFFF 0%,#EEF6FC 40%,#D9ECF9 100%)', `
.halo{position:absolute;right:-140px;top:-120px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,#C7E2F7 0%,#DDEEF9 55%,rgba(221,238,249,0) 72%)}
.gauche{position:absolute;left:60px;top:150px;width:560px}
.sur{color:#2F7BC4}.mot{font-size:132px;color:#133A66}
.acc{font-weight:700;font-size:30px;color:#2c4a6e;margin:16px 0 26px}
.fen{position:absolute;left:652px;top:138px;width:600px;border-radius:16px;overflow:hidden;background:#fff;
  box-shadow:0 26px 60px rgba(19,58,102,.25),0 4px 10px rgba(19,58,102,.1);transform:rotate(-1.5deg)}
.fen .barre{height:30px;background:#F1F5F9;display:flex;align-items:center;gap:7px;padding-left:14px;border-bottom:1px solid #E2E8F0}
.fen .barre i{width:11px;height:11px;border-radius:50%;background:#CBD5E1}
.fen img{display:block;width:100%}
.bulle{position:absolute;left:600px;top:420px;background:#fff;border-radius:16px;padding:12px 18px;font-weight:900;font-size:22px;color:#2F7BC4;
  box-shadow:0 12px 28px rgba(19,58,102,.2);display:flex;align-items:center;gap:10px;transform:rotate(-3deg);z-index:4}
.bulle b{width:30px;height:30px;border-radius:50%;background:#88BF4D;color:#fff;display:flex;align-items:center;justify-content:center;font-size:20px}
.parcours{position:absolute;left:60px;right:60px;top:560px;height:120px;display:flex;justify-content:space-between;z-index:5}
.parcours:before{content:"";position:absolute;left:60px;right:60px;top:36px;border-top:4px dashed #9CC8EE}
.et{position:relative;width:200px;display:flex;flex-direction:column;align-items:center;gap:10px}
.rond{position:relative;width:76px;height:76px;border-radius:50%;background:#fff;border:4px solid ${bleu};display:flex;align-items:center;justify-content:center;
  box-shadow:0 8px 18px rgba(19,58,102,.15)}
.rond svg{width:36px;height:36px;fill:none;stroke:${bleu};stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.rond i{position:absolute;right:-8px;top:-8px;width:28px;height:28px;border-radius:50%;background:#133A66;color:#fff;font-style:normal;font-weight:900;
  font-size:16px;display:flex;align-items:center;justify-content:center}
.et span{font-weight:900;font-size:21px;color:#133A66;white-space:nowrap}`) + `
<div class="halo"></div>${entete(false)}<div class="lyon"><img src="${LYON}"></div>
<div class="fen"><div class="barre"><i></i><i></i><i></i></div><img src="${V('d1')}"></div>
<div class="bulle"><b>✓</b>Sans SQL</div>
<div class="gauche"><div class="sur">Tutoriel Metabase ${niveau(1, bleu, 'rgba(19,58,102,.15)')}</div>
<div class="mot" data-max="560">Débutant</div><div class="acc">Vos premiers pas, pas à pas</div>
${pastille('28 vidéos · 1 h 37', bleu, '#fff')}</div>
<div class="parcours">${etapes}</div></body></html>`;
}

// ------------------------------------------------------------------------------------- Intermédiaire
function intermediaire() {
  const vio = '#6B6CB0';
  const tags = ['Expressions', 'Jointures', 'Modèles', 'Métriques', 'Visualisations avancées', 'Filtrage croisé']
    .map((t) => `<span>${t}</span>`).join('');
  return tete('linear-gradient(135deg,#F7F6FC 0%,#E9E7F6 50%,#D5D2EE 100%)', `
.motif{position:absolute;left:-60px;bottom:-80px;width:520px;height:520px;border-radius:50%;border:60px solid rgba(107,108,176,.07)}
.scene{position:absolute;left:30px;top:150px;width:660px;height:560px;perspective:1500px}
.mosa{position:absolute;inset:0;transform:rotateY(22deg) rotateX(10deg) rotateZ(-5deg);transform-style:preserve-3d}
.t{position:absolute;width:300px;height:190px;border-radius:14px;overflow:hidden;border:4px solid #fff;background:#fff;
  box-shadow:0 22px 40px rgba(40,30,100,.25)}
.t img{width:100%;height:100%;object-fit:cover;object-position:left top}
.t1{left:30px;top:40px}.t2{left:350px;top:40px}.t3{left:30px;top:255px}.t4{left:350px;top:255px}
.liens{position:absolute;inset:0;overflow:visible}
.noeud{position:absolute;left:306px;top:210px;width:88px;height:88px;border-radius:50%;background:${vio};border:6px solid #fff;
  box-shadow:0 12px 30px rgba(60,50,140,.4);display:flex;align-items:center;justify-content:center;color:#fff;font-size:44px;font-weight:900;z-index:3}
.droite{position:absolute;left:700px;top:185px;width:540px}
.sur{color:#55568F}.mot{font-size:100px;color:#133A66}
.acc{font-weight:700;font-size:30px;color:#3a3d6e;margin:14px 0 22px}
.tags{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:30px}
.tags span{font-weight:700;font-size:20px;color:${vio};background:#fff;border:2px solid #C9C8E8;border-radius:22px;padding:6px 15px}`) + `
<div class="motif"></div>${entete(false)}<div class="lyon"><img src="${LYON}"></div>
<div class="scene"><div class="mosa">
  <div class="t t1"><img src="${V('i2')}"></div><div class="t t2"><img src="${V('i1')}"></div>
  <div class="t t3"><img src="${V('i3')}"></div><div class="t t4"><img src="${V('i4')}"></div>
  <svg class="liens" viewBox="0 0 660 560"><g fill="none" stroke="${vio}" stroke-width="4" stroke-linecap="round">
    <path d="M180 230 C 230 250, 280 250, 350 254"/><path d="M500 230 C 470 245, 420 250, 350 254"/>
    <path d="M180 275 C 230 260, 280 258, 350 254"/><path d="M500 275 C 470 262, 420 258, 350 254"/></g>
    <g fill="${vio}"><circle cx="180" cy="230" r="8"/><circle cx="500" cy="230" r="8"/><circle cx="180" cy="275" r="8"/><circle cx="500" cy="275" r="8"/></g></svg>
  <div class="noeud">⋈</div>
</div></div>
<div class="droite"><div class="sur">Tutoriel Metabase ${niveau(2, vio, 'rgba(19,58,102,.15)')}</div>
<div class="mot" data-max="540">Intermédiaire</div><div class="acc">Devenez un analyste autonome</div>
<div class="tags">${tags}</div>${pastille('21 vidéos · 1 h 29', vio, '#fff')}</div></body></html>`;
}

// -------------------------------------------------------------------------------------------- Avancé
function avance() {
  const k = (s) => `<b class="k">${s}</b>`, v = (s) => `<span class="v">{{${s}}}</span>`, o = (s) => `<span class="o">${s}</span>`;
  const lignes = [
    `${k('WITH')} depenses ${k('AS')} (`,
    `  ${k('SELECT')} user_id,`,
    `         ${k('SUM')}(total) ${k('AS')} depense`,
    `  ${k('FROM')} orders`,
    `  ${k('WHERE')} ${v('periode')}`,
    `  ${k('GROUP BY')} user_id`,
    `)`,
    `${k('SELECT')} p.city, ${k('AVG')}(d.depense) ${k('AS')} panier`,
    `${k('FROM')} depenses d`,
    `${k('JOIN')} people p ${k('ON')} p.id = d.user_id`,
    `${o('[[')} ${k('WHERE')} p.state = ${v('etat')} ${o(']]')}`,
    `${k('GROUP BY')} p.city`,
    `${k('ORDER BY')} panier ${k('DESC')}`,
  ].map((l, i) => `<div><em>${i + 1}</em>${l}</div>`).join('');
  const puces = ['{{variable}}', '[[ facultatif ]]', '{{snippet: …}}', 'WITH … AS'].map((t) => `<span>${t}</span>`).join('');
  return tete('radial-gradient(120% 120% at 78% 18%,#1E3D66 0%,#11233D 55%,#0A1628 100%)', `
.grille{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:40px 40px}
.lyon{background:#fff;border-radius:14px;padding:9px 14px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.lyon img{height:46px}
.gauche{position:absolute;left:60px;top:160px;width:560px;z-index:3}
.sur{color:#7FB6EE}.mot{font-size:140px;color:#fff}
.acc{font-weight:700;font-size:29px;color:#C9D8EA;margin:16px 0 22px;line-height:1.25}
.puces{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:30px}
.puces span{font-family:Mono;font-size:19px;color:#9CCBFF;background:rgba(80,158,227,.12);border:1.5px solid rgba(127,182,238,.4);border-radius:8px;padding:5px 12px}
.ed{position:absolute;left:650px;top:140px;width:590px;border-radius:16px;overflow:hidden;background:#0D1B2E;border:1.5px solid #2A4A73;
  box-shadow:0 0 90px rgba(80,158,227,.35),0 30px 60px rgba(0,0,0,.5);transform:rotate(-2deg)}
.ed .barre{height:40px;background:#152A47;display:flex;align-items:center;gap:8px;padding-left:16px;font-weight:700;font-size:17px;color:#9FB4CF}
.ed .barre i{width:12px;height:12px;border-radius:50%;background:#2E4A70}
.ed .barre i:nth-child(1){background:#E4002B}.ed .barre i:nth-child(2){background:#F9D45C}.ed .barre i:nth-child(3){background:#88BF4D}
.ed .barre span{margin-left:14px}
.code{font-family:Mono;font-size:19.5px;line-height:1.62;color:#DCE7F4;padding:16px 0;white-space:pre}
.code em{display:inline-block;width:52px;padding-right:16px;text-align:right;color:#4A6488;font-style:normal}
.k{color:#7FB6EE;font-weight:700}.v{color:#1A2B40;background:#F9D45C;border-radius:5px;padding:0 4px;font-weight:700}.o{color:#F2A86F;font-weight:700}
.ed .pied{display:flex;justify-content:flex-end;padding:12px 18px;background:#11233B;border-top:1px solid #213B5E}
.ed .pied b{background:#509EE3;color:#fff;font-weight:900;font-size:18px;border-radius:8px;padding:9px 18px}`) + `
<div class="grille"></div>${entete(true)}<div class="lyon"><img src="${LYON}"></div>
<div class="ed"><div class="barre"><i></i><i></i><i></i><span>Nouvelle question · SQL</span></div>
<div class="code">${lignes}</div><div class="pied"><b>▶ Exécuter</b></div></div>
<div class="gauche"><div class="sur">Tutoriel Metabase ${niveau(3, '#7FB6EE', 'rgba(255,255,255,.18)')}</div>
<div class="mot" data-max="560">Avancé</div><div class="acc">SQL, paramètres, extraits<br>et transformations</div>
<div class="puces">${puces}</div>${pastille('10 vidéos · 50 min', '#509EE3', '#fff')}</div></body></html>`;
}

// --------------------------------------------------------------------------------------------- rendu
(async () => {
  const nav = await chromium.launch();
  const page = await nav.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  for (const [id, f] of [['1-debutant', debutant], ['2-intermediaire', intermediaire], ['3-avance', avance]]) {
    const h = path.join(ICI, `.${id}.html`);
    fs.writeFileSync(h, f());
    await page.goto('file://' + h);
    await page.evaluate(() => document.fonts.ready);
    // le mot du niveau : la plus grande taille qui tient dans data-max px
    await page.evaluate(() => {
      const m = document.querySelector('.mot'); const max = +m.dataset.max;
      let t = parseFloat(getComputedStyle(m).fontSize);
      while (m.scrollWidth > max && t > 50) { t -= 2; m.style.fontSize = t + 'px'; }
    });
    await page.screenshot({ path: path.join(ICI, `${id}_2560.png`) });
    fs.unlinkSync(h);
    console.log('ok', id);
  }
  await nav.close();
})();
