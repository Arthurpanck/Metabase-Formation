const { mb, q64 } = require('./_c.js');
const LOC = 'docs/latest/questions/images/join-pick-data.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 640 });
  await page.goto(mb.url(q64({ dataset_query: { database: 1, type: 'query', query: { 'source-table': 2 } }, display: 'table', visualization_settings: {} }).replace('/question', '/question/notebook')));
  await mb.attendre(page);
  await page.getByTestId('action-buttons').getByRole('button', { name: 'Joindre des données' }).click();
  await page.waitForTimeout(1500);
  await page.getByText('Parcourir tout', { exact: true }).last().click();
  await page.waitForTimeout(1500);
  const d = page.getByRole('dialog').last();
  await d.getByText('Products', { exact: true }).first().hover().catch(() => {});
  await page.waitForTimeout(400);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const db = await d.boundingBox(); console.log(db);
  await mb.capturer(page, { x: db.x - 60, y: db.y - 6, width: db.width + 120, height: db.height + 12 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
