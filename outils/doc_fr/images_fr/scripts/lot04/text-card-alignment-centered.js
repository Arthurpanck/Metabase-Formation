const { mb, LOT, texte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/text-card-alignment-centered.png';
(async () => {
  const d = await tableau('Carte de texte centrée', [{ row: 0, col: 0, x: 9, y: 4,
    vs: texte('## Centré et fier\n\nCe texte est **centré** dans la carte.', { 'text.align_horizontal': 'center', 'text.align_vertical': 'middle' }) }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page);
  await mb.capturer(page, page.getByTestId('dashcard').first(), LOC, { marge: 3 });
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
