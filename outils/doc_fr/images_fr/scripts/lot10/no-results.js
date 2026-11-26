const { mb, ouvrirSur } = require('./u.js'); const L = require('./lf.json');
const LOC = 'cdn.metabase.com/learn/images/linking-filters-in-dashboards/no-results.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/dashboard/${L.d1}?state=VT&city=Austin`, { largeur: 1000, hauteur: 700, ms: 4000 });
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/nr.png' });
  const f = { y: 158 };
  await mb.capturer(page, { x: 0, y: f.y - 25, width: 1000, height: 490 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
