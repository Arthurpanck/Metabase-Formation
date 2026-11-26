const { mb, P, carte, union, pad } = require('./commun.js');
const LOC = P + 'editor.png';
(async () => {
  const c = await carte('Commandes par mois, produits bien notés', { 'source-table': 2,
    filter: ['>', ['field', 16, { 'source-field': 14 }], 4], aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const { page, fermer } = await mb.ouvrir({ largeur: 1080, hauteur: 1000 });
  await page.goto(mb.url(`/question/${c.id}/notebook`));
  await mb.attendre(page);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: haut.x - 16, y: haut.y - 16, width: 1080 - (haut.x - 16), height: bas.y + bas.height + 16 - (haut.y - 16) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
