const { mb, LOT, tableauFiltres } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/time-grouping.png';
(async () => {
  const { d } = await tableauFiltres('Tableau de bord élégant', { tg: 'month' });
  const full = await mb.api('GET', `/dashboard/${d.id}`);
  await mb.api('PUT', `/dashboard/${d.id}`, { parameters: [full.parameters[2], full.parameters[0], full.parameters[1]] });
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1500);
  const w = page.getByTestId('parameter-widget').filter({ hasText: 'Mois' }).first();
  await w.click();
  await page.waitForTimeout(800);
  const b = await w.boundingBox();
  const c = await page.getByTestId('dashcard').nth(1).boundingBox();
  await mb.capturer(page, { x: b.x - 16, y: b.y - 14, width: c.x + c.width - b.x + 36, height: 411 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
