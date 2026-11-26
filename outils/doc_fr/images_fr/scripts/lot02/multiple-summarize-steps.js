const { mb, carte, union, pad } = require('./_c.js');
const LOC = 'docs/latest/questions/images/multiple-summarize-steps.png';
(async () => {
  const card = await carte('Nombre moyen de commandes par mois', 'table', { 'source-query': { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] },
    aggregation: [['avg', ['field', 'count', { 'base-type': 'type/Integer' }]]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page);
  const a = page.getByTestId('step-summarize-0-0'), b = page.getByTestId('step-summarize-1-0');
  await b.hover(); await page.waitForTimeout(400);
  const u = union(await a.boundingBox(), await b.boundingBox()); u.width += 30;
  await mb.capturer(page, pad(u, 14), LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
