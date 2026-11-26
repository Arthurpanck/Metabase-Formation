const { mb, ouvrirSur, carte } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/models/model-icon.png';
(async () => {
  const c = await carte('Client', { 'source-table': 1, fields: [['field', 4, null], ['field', 1, null], ['field', 48, null]] });
  const { page, fermer } = await ouvrirSur(`/question/${c.id}`, { largeur: 1100, hauteur: 700, ms: 2000 });
  await page.getByTestId('toolbar-button').filter({ visible: true }).last().click(); await page.waitForTimeout(800);
  const m = page.getByRole('menu').last(); console.log(await m.innerText());
  const item = await m.getByText(/mod[eè]le/i).first(); await item.hover(); await page.waitForTimeout(300);
  const mb2 = await m.boundingBox();
  await mb.capturer(page, { x: 0, y: 48, width: 1100, height: Math.max(190, mb2.y + mb2.height + 15 - 48) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
