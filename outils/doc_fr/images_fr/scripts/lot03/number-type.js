const { mb, LOT } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/number-type.png';
(async () => {
  const cards = await mb.api('GET', '/card?f=all');
  const id = cards.filter(x => x.name == 'Nombre de commandes').pop().id;
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/question/${id}`)); await mb.attendre(page);
  await page.getByRole('button', { name: 'Visualisation' }).click(); await page.waitForTimeout(800);
  await page.mouse.move(900, 600);
  const b = await page.getByTestId('display-options-sensible').boundingBox();
  await mb.capturer(page, { x: b.x - 16, y: b.y - 12, width: b.width + 32 > 300 ? b.width + 32 : 300, height: 100 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
