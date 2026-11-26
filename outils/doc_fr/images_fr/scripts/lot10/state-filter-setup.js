// state-filter-setup (filtre State sélectionné en édition, liste des colonnes ouverte) et linked-filter-city (filtre City, onglet Filtres liés)
const { mb, ouvrirSur } = require('./u.js'); const L = require('./lf.json');
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
const QUI = process.argv[2] || 'state';
(async () => {
  const { page, fermer } = await ouvrirSur(`/dashboard/${QUI === 'state' ? L.d1 : L.d2}`, { largeur: 1000, hauteur: 640, ms: 4000 });
  await page.getByLabel('Modifier le tableau de bord').first().click(); await page.waitForTimeout(2000);
  await page.getByText(QUI === 'state' ? 'State' : 'City', { exact: true }).first().click(); await page.waitForTimeout(1500);
  if (QUI === 'state') {
    await page.getByText('People.State', { exact: true }).click().catch(e => console.log('map', e.message)); await page.waitForTimeout(1200);
  } else {
    await page.getByText('Filtres liés').first().click(); await page.waitForTimeout(1200);
  }
  await page.screenshot({ path: SP + 'sf.png' });
  const LOC = 'cdn.metabase.com/learn/images/linking-filters-in-dashboards/' + (QUI === 'state' ? 'state-filter-setup.png' : 'linked-filter-city.png');
  await mb.capturer(page, QUI === 'state' ? { x: 0, y: 55, width: 1000, height: 585 } : { x: 0, y: 165, width: 1000, height: 340 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
