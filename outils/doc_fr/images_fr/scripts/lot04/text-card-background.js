const { mb, LOT, texte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/text-card-background.png';
(async () => {
  const t = '## Stock de friandises\n\nLe bureau est **en manque critique de friandises**.';
  const d = await tableau('Arrière-plan des cartes de texte', [
    { row: 0, col: 0, x: 7, y: 3, vs: texte(t) },
    { row: 3, col: 0, x: 7, y: 3, vs: texte(t, { 'dashcard.background': false }) }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page);
  const a = await page.getByTestId('dashcard').nth(0).boundingBox(), b = await page.getByTestId('dashcard').nth(1).boundingBox();
  await mb.capturer(page, { x: a.x - 3, y: a.y - 3, width: a.width + 6, height: b.y + b.height - a.y + 6 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
