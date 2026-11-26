const { mb, carte } = require('./_c.js');
const LOC = 'docs/latest/questions/images/build-a-funnel-query.png';
(async () => {
  const sql = `SELECT ID AS "Lead ID", NAME AS "Account", CREATED_AT AS "Created At",
  CASE WHEN ID % 7 IN (0,1) THEN 'Lead' WHEN ID % 7 = 2 THEN 'Prospecting' WHEN ID % 7 = 3 THEN 'Proposal' WHEN ID % 7 = 4 THEN 'Negotiating' WHEN ID % 7 = 5 THEN 'Closed' ELSE 'Lead' END AS "Stage"
FROM PEOPLE`;
  const model = await mb.api('POST', '/card', { name: 'Leads', type: 'model', display: 'table', visualization_settings: {}, collection_id: 6,
    dataset_query: { database: 1, type: 'native', native: { query: sql } } });
  await mb.api('POST', `/card/${model.id}/query`).catch(() => {});
  const card = await carte('Leads par étape', 'table', { 'source-table': `card__${model.id}`, aggregation: [['count']], breakout: [['field', 'Stage', { 'base-type': 'type/Text' }]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 1400 });
  await page.goto(mb.url(`/question/${card.id}/notebook`));
  await mb.attendre(page, 1500);
  for (const id of ['step-data-0-0', 'step-summarize-0-0']) { await page.getByTestId(id).getByTestId('step-preview-button').click(); await mb.attendre(page, 1500); }
  await page.mouse.move(1090, 1390); await page.waitForTimeout(400);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const a = await page.getByTestId('step-data-0-0').boundingBox();
  const last = await page.getByText('Prospecting', { exact: true }).last().boundingBox();
  await mb.capturer(page, { x: a.x - 25, y: a.y - 10, width: 824, height: last.y + last.height + 25 - (a.y - 10) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
