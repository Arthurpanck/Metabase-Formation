const { mb, LOT, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/large-chart-with-kpis-to-the-right.png';
(async () => {
  const d = await tableau('Tableau de bord élégant', [], [], { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1080 + 40, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 800);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByLabel('Ajouter une section').click();
  await page.waitForTimeout(600);
  await page.getByRole('menuitem', { name: 'Grand graphique avec KPI à droite' }).click();
  await mb.attendre(page, 1000);
  await page.mouse.click(5, 890);
  await page.mouse.move(5, 890);
  await page.waitForTimeout(300);
  const a = await page.getByTestId('dashcard').first().boundingBox();
  const n = await page.getByTestId('dashcard').count(); let R = 0, B = 0; for (let i = 0; i < n; i++) { const q = await page.getByTestId('dashcard').nth(i).boundingBox(); R = Math.max(R, q.x + q.width); B = Math.max(B, q.y + q.height); }
  const W = R - a.x + 28;
  await mb.capturer(page, { x: a.x - 14, y: a.y - 22, width: W, height: W * 527 / 1080 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
