const { mb, carte } = require('./_commun.js');
const { SQL } = require('./_sankey.js');
const LOC = 'docs/latest/questions/images/sankey-summarize-count-source-target.png';
(async () => {
  const base = await carte('Liens du parcours', 'table', SQL, {}, 'native');
  const card = await carte('Nombre de liens par source et cible', 'sankey', { 'source-table': `card__${base.id}`, aggregation: [['count']],
    breakout: [['field', 'Source', { 'base-type': 'type/Text' }], ['field', 'Target', { 'base-type': 'type/Text' }]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 960, hauteur: 900 });
  await page.goto(mb.url(`/question/${card.id}/notebook`)); await mb.attendre(page);
  const r = await page.getByText('Résumer', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: r.x - 16, y: r.y - 20, width: 960 - (r.x - 16), height: 128 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
