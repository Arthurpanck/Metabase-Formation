const { mb, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/lightweight-wool-computer.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/table/3/detail/146`, { largeur: 1100, hauteur: 800, ms: 2000 });
  const b = await page.getByText('septembre 14', { exact: false }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: 0, width: 1100, height: b.y + b.height + 40 }, LOC, { largeurMax: 1019 });
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
