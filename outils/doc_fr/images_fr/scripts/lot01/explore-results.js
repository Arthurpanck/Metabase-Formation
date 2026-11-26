const { mb, P, carte } = require('./commun.js');
const LOC = P + 'explore-results.png';
(async () => {
  const c = await carte('Commandes SQL', { query: 'SELECT * FROM orders', 'template-tags': {} }, 'table', {}, 'native');
  const { page, fermer } = await mb.ouvrir({ largeur: 1200, hauteur: 700 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 1500);
  const b = await page.getByRole('button', { name: /Explorer les résultats/ }).boundingBox();
  const o = await page.getByText(/OUVRIR L.ÉDITEUR/i).first().boundingBox();
  await mb.capturer(page, { x: b.x - 24, y: b.y - 20, width: 1200 - (b.x - 24), height: o.y + o.height + 20 - (b.y - 20) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
