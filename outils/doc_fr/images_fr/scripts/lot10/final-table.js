const { mb, carte, ouvrirSur } = require('./u.js'); const { FINAL } = require('./ma.js');
const LOC = 'cdn.metabase.com/learn/images/multi-aggregation/final-table.png';
(async () => {
  const c = await carte('Moyenne de Nombre par Category', FINAL);
  const { page, fermer } = await ouvrirSur(`/question/${c.id}`, { largeur: 1000, hauteur: 700, ms: 2000 });
  await page.getByTestId('filters-visibility-control').click().catch(e => console.log('pas de badge', e.message));
  await page.mouse.move(900, 650); await page.waitForTimeout(900);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/ft.png' });
  await mb.capturer(page, { x: 0, y: 55, width: 560, height: 260 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
