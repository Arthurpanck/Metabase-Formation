const { mb, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/add-column-join-table.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question#${hashQ({ 'source-table': 2 })}`, { largeur: 1180, hauteur: 940, ms: 2500 });
  await page.getByTestId('viz-settings-button').click(); await page.waitForTimeout(1200);
  await page.getByText('Ajouter ou supprimer des colonnes').click(); await page.waitForTimeout(1200); await page.mouse.move(200, 600); await page.mouse.wheel(0, 260); await page.waitForTimeout(800);
  await mb.capturer(page, { x: 0, y: 48, width: 1180, height: 892 }, LOC, { largeurMax: 1177 });
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
