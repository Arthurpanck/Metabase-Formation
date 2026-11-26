const { mb } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/switch-to-editor.png';
(async () => {
  const cards = await mb.api('GET', '/card?f=all');
  const id = cards.filter(c => c.name === 'Commandes par mois' && !c.archived).pop().id;
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 600 });
  await page.goto(mb.url(`/question/${id}`)); await mb.attendre(page, 1200);
  const ed = page.getByTestId('notebook-button');
  await ed.hover(); await page.waitForTimeout(300);
  await page.waitForTimeout(600);
  const f = await page.getByRole('button', { name: 'Filtre' }).first().boundingBox();
  await mb.capturer(page, { x: f.x - 30, y: 0, width: 1300 - (f.x - 30), height: 150 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
