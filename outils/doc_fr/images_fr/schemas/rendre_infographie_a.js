// node rendre_infographie_a.js <nom.html> <LOC>  — comme rendre.js, et écrit les mesures (MESURES=fichier.json) ; rend schemas/<nom>.html à la taille exacte de l'original et l'écrit via mb.capturer
const path = require('path'), { execFileSync } = require('child_process');
const mb = require('../mb.js');
const { chromium } = require('playwright');
(async () => {
  const [nom, LOC, ech] = process.argv.slice(2);
  const s = Number(ech || 1);
  const fs = require('fs'), o = path.join(mb.ORIGINAUX, LOC);
  if (!fs.existsSync(o)) { fs.mkdirSync(path.dirname(o), { recursive: true }); fs.copyFileSync(path.join(mb.ASSETS, LOC), o); }
  const orig = require('fs').existsSync(path.join(mb.ORIGINAUX, LOC)) ? path.join(mb.ORIGINAUX, LOC) : path.join(mb.ASSETS, LOC);
  const [W, H] = execFileSync('python3', ['-c', 'import sys;from PIL import Image;print(*Image.open(sys.argv[1]).size)', orig]).toString().trim().split(' ').map(Number);
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const ctx = await browser.newContext({ viewport: { width: Math.round(W / s), height: Math.round(H / s) }, deviceScaleFactor: s });
  const page = await ctx.newPage();
  await page.goto('file://' + path.join(__dirname, nom));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => window.__pret !== false);
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => ({ reduits: window.__reduits, mesures: window.__mesures }));
  if (process.env.MESURES) fs.writeFileSync(process.env.MESURES, JSON.stringify(r, null, 1));
  console.log('réduits :', JSON.stringify(r.reduits));
  r.mesures.filter(m => m.erreur).forEach(m => console.log('ERREUR', JSON.stringify(m)));
  if (process.env.APERCU) { await page.screenshot({ path: process.env.APERCU }); }
  else { await mb.capturer(page, null, LOC); console.log(mb.comparer(LOC)); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
