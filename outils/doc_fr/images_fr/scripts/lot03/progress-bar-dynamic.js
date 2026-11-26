const { mb, carte } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/progress-bar-dynamic.png';
(async () => {
  const obj = await carte('Objectif dynamique', 'table', `SELECT 60.33 AS "Valeur objectif"`, {}, 'native');
  const card = await carte('Prix moyen et objectif dynamique', 'progress', { 'source-query': { 'source-table': 3, aggregation: [['avg', ['field', 44, null]]] },
    joins: [{ alias: 'Objectif dynamique', 'source-table': `card__${obj.id}`, fields: 'all',
      condition: ['=', ['+', 0, 1], ['+', 0, 1]] }] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`)); await mb.attendre(page);
  await page.getByTestId('step-preview-button').filter({ visible: true }).nth(2).click(); await mb.attendre(page, 1200);
  const h = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: h.x - 14, y: h.y - 14, width: 1010, height: 525 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
