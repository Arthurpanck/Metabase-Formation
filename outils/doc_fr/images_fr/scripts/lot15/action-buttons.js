// full-app-ui-components : boutons d'action de l'en-tête d'une question
const mb = require('../../mb.js'); const ids = require('./ids.json');
const LOC = 'docs/latest/embedding/images/action-buttons.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 700 });
  await page.goto(mb.url(`/question/${ids.parCat}`)); await mb.attendre(page);
  const f = await page.getByRole('button', { name: 'Filtre' }).boundingBox();
  const m = await page.getByLabel('Déplacer, mettre à la corbeille, et plus…').boundingBox();
  const x = f.x - 24, y = f.y - 14;
  await mb.capturer(page, { x, y, width: m.x + m.width + 20 - x, height: f.height + 28 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
