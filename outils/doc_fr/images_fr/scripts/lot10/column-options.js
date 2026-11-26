const { mb, hashQ, ouvrirSur, JOIN_P, JOIN_R } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/column-options.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question#${hashQ({ 'source-table': 2, joins: [JOIN_P, JOIN_R] })}`, { largeur: 1205, hauteur: 808, ms: 2500 });
  await page.getByTestId('viz-settings-button').click(); await page.waitForTimeout(1200);
  await page.mouse.move(200, 500); await page.mouse.wheel(0, 2000); await page.waitForTimeout(800);
  await mb.capturer(page, { x: 0, y: 48, width: 1205, height: 760 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
