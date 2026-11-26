const { mb } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/line-chart.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 850 });
  await page.goto(mb.url('/question/12'));
  await mb.attendre(page, 2000);
  await page.getByTestId('viz-type-button').click();
  await mb.attendre(page, 800);
  await page.getByTestId('Courbe-button').click();
  await mb.attendre(page, 1500);
  // fermer la barre latérale si elle est restée ouverte
  const t = page.getByRole('button', { name: 'Terminé' });
  if (await t.isVisible().catch(() => false)) { await t.click(); await mb.attendre(page, 1200); }
  await mb.capturer(page, page.getByTestId('visualization-root'), LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
