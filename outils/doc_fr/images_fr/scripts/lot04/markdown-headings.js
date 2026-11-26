const { mb, LOT, texte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/markdown-headings.png';
(async () => {
  const d = await tableau('Titres Markdown', [{ row: 0, col: 0, x: 12, y: 3, vs: texte('# Titre 1\n## Titre 2\n### Titre 3') }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page);
  const b = await page.getByTestId('dashcard').first().locator('.text-card-markdown').boundingBox();
  await mb.capturer(page, { x: b.x - 6, y: b.y - 4, width: 420, height: b.height + 6 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
