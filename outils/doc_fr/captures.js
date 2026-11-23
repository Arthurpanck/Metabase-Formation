// Capture côte à côte : page d'origine (metabase.com) et page traduite (doc_fr/, en file://).
//   node outils/doc_fr/captures.js <dossier_sortie_png> <page_id> [<page_id> …]
// page_id : docs/latest/questions/query-builder/join, learn/sql/getting-started/introduction…
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
function outRel(pid) {
  if (pid === 'docs/latest') return 'index.html';
  if (pid.startsWith('docs/latest/')) return pid.slice(12) + '.html';
  if (pid === 'learn') return 'learn/index.html';
  return pid + '.html';
}
(async () => {
  const [dest, ...pids] = process.argv.slice(2);
  fs.mkdirSync(dest, { recursive: true });
  const browser = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const racine = path.resolve(__dirname, '../../doc_fr');
  for (const pid of pids) {
    const nom = pid.replace(/\//g, '_');
    for (const [tag, url] of [['en', 'https://www.metabase.com/' + pid], ['fr', 'file://' + path.join(racine, outRel(pid))]]) {
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(1500);
        // bandeau cookies de l'original
        await page.evaluate(() => document.querySelectorAll('#gdpr-cookie-notice, .gdpr-cookie-notice, [data-promo-banner]').forEach(e => e.remove()));
        await page.screenshot({ path: path.join(dest, `${nom}.${tag}.png`) });
      } catch (e) { console.log('échec', tag, pid, e.message); }
    }
    console.log('ok', pid);
  }
  await browser.close();
})();
