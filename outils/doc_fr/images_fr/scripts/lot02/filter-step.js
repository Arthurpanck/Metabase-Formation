const { mb, q64, union, pad } = require('./_c.js');
const LOC = 'docs/latest/questions/images/filter-step.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1000 });
  await page.goto(mb.url(q64({ dataset_query: { database: 1, type: 'query', query: { 'source-table': 2 } }, display: 'table', visualization_settings: {} }).replace('/question', '/question/notebook')));
  await mb.attendre(page);
  await page.getByTestId('action-buttons').getByRole('button', { name: 'Filtre' }).click();
  await page.waitForTimeout(600);
  if (process.env.SHOT0) await page.screenshot({ path: process.env.SHOT0 });
  const pop = page.getByRole('dialog').last();
  await pop.getByText('Created At', { exact: true }).click();
  await page.waitForTimeout(600);
  if (process.env.SHOT) { await page.screenshot({ path: process.env.SHOT }); }
  await page.mouse.move(1200, 900); await page.waitForTimeout(800);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const p = await page.getByRole('dialog').last().boundingBox(); console.log(p);
  const step = await page.getByText('Filtre', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: step.x - 25, y: step.y - 15, width: 750, height: p.y + p.height + 6 - (step.y - 15) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
