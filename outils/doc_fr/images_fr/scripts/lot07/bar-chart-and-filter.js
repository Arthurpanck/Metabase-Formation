const { mb, carte } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/metabase-and-your-db/bar-chart-and-filter.webp';
(async () => {
  const card = await carte('Commandes par catégorie', { 'source-table': 2,
    filter: ['between', ['field', 13, null], '2027-02-25', '2027-03-27'],
    aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }]] }, 'bar');
  const { page, fermer } = await mb.ouvrir({ largeur: 1767, hauteur: 920 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2000);
  await page.getByTestId('filters-visibility-control').click(); await page.waitForTimeout(600);
  await page.mouse.move(600, 500);
  const pill = page.getByText(/^Created At est/).first();
  await pill.click();
  await page.waitForTimeout(800);
  if (process.argv[2]) { await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png' }); }
  const b = await pill.boundingBox();
  await mb.capturer(page, { x: 0, y: b.y - 12, width: 1767, height: 920 - (b.y - 12) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
