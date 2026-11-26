const { mb, carte, ouvrirSur } = require('./u.js'); const { FINAL } = require('./ma.js');
const LOC = 'cdn.metabase.com/learn/images/multi-aggregation/final-analysis.png';
(async () => {
  const c = await carte('Moyenne de Nombre par Category', FINAL);
  const { page, fermer } = await ouvrirSur(`/question/${c.id}/notebook`, { largeur: 1100, hauteur: 1400 });
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: bas.y + bas.height + 20 - 48 }, LOC, { largeurMax: 1528 });
  console.log(mb.comparer(LOC), c.id); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
