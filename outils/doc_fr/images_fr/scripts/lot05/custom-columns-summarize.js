const { mb, adhocNotebook, reqFinale } = require('./cc.js');
const LOC = 'docs/latest/getting-started/images/custom-columns-summarize.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1150, hauteur: 1000 });
  await page.goto(adhocNotebook(reqFinale()));
  await mb.attendre(page);
  const br = page.getByTestId('step-summarize-0-0').getByTestId('breakout-step');
  await br.getByTestId('notebook-cell-item').filter({ hasText: 'URL Path' }).first().click();
  await mb.attendre(page, 1000);
  const fb = await page.getByTestId('step-filter-0-0').boundingBox();
  const bt = await page.getByRole('button', { name: 'Colonne personnalisée' }).last().boundingBox();
  await mb.capturer(page, { x: fb.x - 27, y: fb.y - 52, width: 1073, height: bt.y + bt.height + 25 - (fb.y - 52) }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
