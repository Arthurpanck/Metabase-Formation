// vermont-cities (State=VT, liste City ouverte filtrée « b ») et austins (City=Austin, liste State ouverte)
const { mb, ouvrirSur } = require('./u.js'); const L = require('./lf.json');
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
const CAS = [['cdn.metabase.com/learn/images/linking-filters-in-dashboards/vermont-cities.png', `/dashboard/${L.d2}?state=VT`, 'City', 'b'],
             ['cdn.metabase.com/learn/images/linking-filters-in-dashboards/austins.png', `/dashboard/${L.d2}?city=Austin`, 'State', '']];
(async () => {
  for (const [LOC, u, w, txt] of CAS) {
    const { page, fermer } = await ouvrirSur(u, { largeur: 1000, hauteur: 720, ms: 5000 });
    await page.getByText(w, { exact: true }).first().click(); await page.waitForTimeout(1500);
    if (txt) { await page.keyboard.type(txt, { delay: 50 }); await page.waitForTimeout(1500); }
    await page.screenshot({ path: SP + 'vc.png' });
    await mb.capturer(page, { x: 0, y: 140, width: 1000, height: 560 }, LOC);
    console.log(mb.comparer(LOC)); await fermer();
  }
})().catch(e => { console.error(e); process.exit(1); });
