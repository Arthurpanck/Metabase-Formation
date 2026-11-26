const { mb, LOT } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/toggle-width.png';
(async () => {
  const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord d’exemple', collection_id: 9 });
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'fixed', tabs: [{ id: -1, name: 'Onglet 1' }], dashcards: [] });
  const { page, fermer } = await mb.ouvrir({ largeur: 940, hauteur: 600 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 800);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByLabel('Basculer la largeur').click();
  await page.waitForTimeout(600);
  await page.getByLabel('Basculer la largeur').hover();
  await page.waitForTimeout(800);
  await mb.capturer(page, { x: 2, y: 0, width: 936, height: 175 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
