const mb = require('../../mb.js'); const ids = require('./ids.json'); const { sansBarre } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/mongodb/qb-native-query.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 880 });
  await page.goto(mb.url(`/question/${ids.notes}/notebook`)); await mb.attendre(page, 4000); await sansBarre(page);
  await page.locator('button[aria-label="Afficher la requête native"]').click().catch(async e => { console.log(e.message.slice(0, 300));
    console.log('bouton ?', await page.evaluate(() => [...document.querySelectorAll('button')].map(b => b.getAttribute('aria-label') || b.textContent.trim()).join(' | '))); });
  await page.mouse.move(700, 850); await mb.attendre(page, 3000);
  if (process.argv[2] === 'voir') { await page.screenshot({ path: mb.TMP + '/qn.png' }); await fermer(); return; }
  const hb = await page.getByTestId('qb-header').boundingBox();
  await mb.capturer(page, { x: 0, y: hb.y, width: 1512, height: 880 - hb.y }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
