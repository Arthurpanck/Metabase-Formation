const { mb, carte, ouvrirSur, union } = require('./u.js'); const { FINAL } = require('./ma.js');
const LOC = 'cdn.metabase.com/learn/images/multi-aggregation/create-second-summary.png';
(async () => {
  const c = await carte('Moyenne de Nombre par Category', FINAL);
  const { page, fermer } = await ouvrirSur(`/question/${c.id}/notebook`, { largeur: 1100, hauteur: 1400 });
  const res = page.getByText('Résumer', { exact: true }).filter({ visible: true });
  const a = await res.nth(0).boundingBox();
  const last = await page.getByText('Moyenne de Nombre', { exact: true }).boundingBox();
  const step = { x: 0, y: a.y - 20, width: 1100, height: last.y + last.height + 30 - (a.y - 20) };
  await mb.capturer(page, step, LOC, { largeurMax: 1530 });
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
