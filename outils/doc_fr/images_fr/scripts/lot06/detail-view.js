const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/detail-view.png';
(async () => {
  // v65 : la vue détaillée pleine page (lien « Ouvrir en pleine page » du panneau de détail)
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 800 });
  await page.goto(mb.url('/table/3-products/detail/146'));
  await mb.attendre(page, 1500);
  await page.mouse.move(5, 795);
  const bar = await page.getByTestId('app-bar').boundingBox();
  const c = await page.getByText('Created At', { exact: true }).last().boundingBox();
  await mb.capturer(page, { x: 0, y: bar.height + 30, width: 1100, height: c.y + c.height + 45 - bar.height - 30 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
