const mb = require('../../mb.js'); const { Q, hash } = require('./commun.js');
const LOC = 'cdn.metabase.com/learn/images/mongodb/qb-question.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1000, hauteur: 900 });
  await page.goto(mb.url('/question/notebook#' + hash(Q()))); await mb.attendre(page, 4000);
  if (process.argv[2] === 'voir') { await page.screenshot({ path: mb.TMP + '/qbq.png' }); await fermer(); return; }
  const n = 0;
  const a = await page.getByText('Données', { exact: true }).locator('visible=true').last().boundingBox(); const btn = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: a.x - 25, y: a.y - 40, width: 1000 - (a.x - 25) - 30, height: btn.y + btn.height + 8 - a.y + 40 }, LOC);
  console.log(n, mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
