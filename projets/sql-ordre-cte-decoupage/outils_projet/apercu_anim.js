// Aperçu de anim/anim.html sans Metabase filmé : node outils_projet/apercu_anim.js sortie.png etape1,etape2,... [etats suivants…]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [sortie, ...etats] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 810 } });
  const DIR = path.join(__dirname, '../anim');
  await p.route('http://localhost:3000/anim-fr/**', r => r.fulfill({ body: fs.readFileSync(path.join(DIR, new URL(r.request().url()).pathname.replace('/anim-fr/', ''))), contentType: 'text/html; charset=utf-8' }));
  await p.goto('http://localhost:3000/anim-fr/anim.html'); await p.evaluate(() => document.fonts.ready);
  let i = 0;
  for (const e of etats) {
    for (const n of e.split(',')) { await p.evaluate(n => window.etape(n), n); await p.waitForTimeout(120); }
    await p.waitForTimeout(1300);
    await p.screenshot({ path: sortie.replace('.png', `_${++i}.png`) });
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
