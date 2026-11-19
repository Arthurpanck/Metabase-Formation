// Capture (DPR 2) du tableau de bord FR « Vue d'ensemble de l'entreprise » pour la carte titre : node capture_intro.js sortie.png [base]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [out, base = 'http://localhost:3000'] = process.argv.slice(2);
const sid = fs.readFileSync(path.join(__dirname, '../../outils/metabase/session.txt'), 'utf8').trim();
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1300, height: 1000 }, deviceScaleFactor: 2, locale: 'fr-FR' });
  await ctx.addCookies([{ name: 'metabase.SESSION', value: sid, url: base }]);
  const p = await ctx.newPage();
  const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json'), 'utf8'));
  await p.goto(base + '/dashboard/' + ids.vue);
  await p.getByText('Somme du total par catégorie').first().waitFor({ timeout: 30000 });
  await p.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(3000);
  const g = p.getByTestId('dashboard-grid');
  const bb = await g.boundingBox(); console.log(JSON.stringify(bb));
  await p.screenshot({ path: out, clip: { x: bb.x, y: bb.y - 70, width: bb.width, height: Math.min(bb.height + 70, 1000 - bb.y + 70) } });
  await b.close(); console.log(out);
})();
