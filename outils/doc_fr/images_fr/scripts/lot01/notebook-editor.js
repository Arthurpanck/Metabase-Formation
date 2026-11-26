const { mb, P, carte, notebook } = require('./commun.js');
const LOC = P + 'notebook-editor.png';
(async () => {
  const c = await carte('Commandes des 3 derniers mois', { 'source-table': 2,
    filter: ['time-interval', ['field', 13, null], -3, 'month'], aggregation: [['count']],
    breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const { page, fermer } = await notebook(c.id, { largeur: 1090 });
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  const bas = await page.getByRole('button', { name: 'Visualiser' }).boundingBox();
  await mb.capturer(page, { x: haut.x - 16, y: haut.y - 16, width: 1090 - (haut.x - 16), height: bas.y + bas.height + 16 - (haut.y - 16) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
