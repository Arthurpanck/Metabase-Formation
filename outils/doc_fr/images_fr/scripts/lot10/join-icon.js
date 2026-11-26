const { mb, hashQ, ouvrirSur } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/join-icon.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ({ 'source-table': 2 })}`, { largeur: 1100, hauteur: 900 });
  const b = page.getByRole('button', { name: 'Joindre des données' }).filter({ hasText: 'Joindre' }).last();
  await b.hover(); await page.waitForTimeout(700);
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: bas.y + bas.height + 30 - 48 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
