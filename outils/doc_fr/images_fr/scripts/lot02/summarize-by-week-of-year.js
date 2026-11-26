const { mb, carte } = require('./_c.js');
const LOC = 'docs/latest/questions/images/summarize-by-week-of-year.png';
(async () => {
  const card = await carte('Commandes par semaine de l’année', 'table', { 'source-table': 2, aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'week-of-year' }]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 1500);
  const hdr = page.locator('[data-testid="header-cell"]');
  const a = await hdr.nth(0).boundingBox(), b = await hdr.nth(1).boundingBox();
  console.log(a, b);
  await mb.capturer(page, { x: a.x, y: a.y - 6, width: a.width + b.width + 2, height: 360 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
