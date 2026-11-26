const { mb, JOIN_P, JOIN_R, hashQ, ouvrirSur, union } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/joins-in-metabase/select-columns-notebook-editor.png';
(async () => {
  const { page, fermer } = await ouvrirSur(`/question/notebook#${hashQ({ 'source-table': 2, joins: [JOIN_P, JOIN_R] })}`, { largeur: 1100, hauteur: 1000 });
  await page.getByTestId('fields-picker').last().click(); await page.waitForTimeout(800);
  const pop = page.locator('[data-position]').filter({ visible: true }).last();
  const p = await pop.boundingBox(); console.log(p, (await pop.innerText()).slice(0, 200));
  const d = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: d.y - 20, width: 1100, height: p.y + p.height + 30 - (d.y - 20) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
