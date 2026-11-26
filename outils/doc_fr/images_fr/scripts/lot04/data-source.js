const { mb, LOT } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/data-source.png';
const AVEC_FILTRE = 'data-source' === 'filter';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 8, ...(AVEC_FILTRE ? { filter: ['>', ['field', 64, null], 295] } : {}) } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1000 });
  await page.goto(mb.url('/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64')));
  await mb.attendre(page, 1200);
  await page.getByTestId('step-preview-button').last().click();
  await mb.attendre(page, 1500);
  const ref = AVEC_FILTRE ? page.getByText('Filtre', { exact: true }).filter({ visible: true }).first() : page.getByTestId('qb-header').first();
  const b = await ref.boundingBox();
  const y0 = AVEC_FILTRE ? b.y - 22 : b.y;
  await mb.capturer(page, { x: AVEC_FILTRE ? b.x - 25 : 0, y: y0, width: 738, height: AVEC_FILTRE ? 566 : 633 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
