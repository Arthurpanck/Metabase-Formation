const { chromium } = require('playwright');
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const ARROW = src.match(/const ARROW = `([^`]*)`/)[1], HAND = src.match(/const HAND = `([^`]*)`/)[1];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 4 });
  for (const [n, svg] of [['fleche', ARROW], ['main', HAND]]) {
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await p.locator('svg').screenshot({ path: `${n}.png`, omitBackground: true });
  }
  await b.close();
})();
