const { mb, LOT, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/add-section.png';
(async () => {
  const d = await tableau('Tableau de bord élégant', [], [], { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur: 800, hauteur: 700 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 800);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  const btn = page.getByLabel('Ajouter une section');
  await btn.hover();
  await page.waitForTimeout(800);
  const b = await btn.boundingBox();
  const bar = await page.getByTestId('edit-bar').boundingBox().catch(() => null);
  const y0 = bar ? bar.y : 0;
  await mb.capturer(page, { x: 4, y: y0, width: 791, height: 130 }, LOC);
  console.log(mb.comparer(LOC), JSON.stringify(b), JSON.stringify(bar));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
