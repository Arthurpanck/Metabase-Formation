const { mb, carte } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/metabase-api/api-generated-question.png';
(async () => {
  const card = await carte('Question générée par l’API', { 'source-table': 2 }, 'table');
  const { page, fermer } = await mb.ouvrir({ largeur: 1104, hauteur: 700, echelle: 1 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2000);
  await mb.capturer(page, { x: 0, y: 52, width: 1104, height: 648 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
