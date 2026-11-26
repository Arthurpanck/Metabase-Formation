const { mb, adhoc } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/count-distinct.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 900 });
  await page.goto(adhoc({ 'source-table': 3, aggregation: [['count']], breakout: [['field', 18, null]] }, 'table'));
  await mb.attendre(page, 1500);
  await page.getByLabel('Basculer vers les données').click();
  await mb.attendre(page, 800);
  await page.getByRole('button', { name: 'Résumer' }).first().click();
  await mb.attendre(page, 1000);
  await mb.capturer(page, { x: 0, y: 52, width: 1000, height: 410 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
