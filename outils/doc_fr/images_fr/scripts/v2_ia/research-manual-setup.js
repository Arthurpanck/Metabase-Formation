// research-manual-setup.png : Recherche IA > Configuration manuelle : deux métriques + la chronologie « Marketing »
// (créée pour l'occasion, avec 3 événements). Aucun appel au modèle n'est nécessaire.
const mb = require('../../mb.js');
const LOC = 'docs/latest/ai/images/research-manual-setup.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 860 });
  await page.goto(mb.url('/question/research')); await mb.attendre(page, 1500);
  await page.getByText('Configuration manuelle', { exact: true }).click(); await mb.attendre(page, 2500);
  await page.getByText('+ Métriques').click(); await mb.attendre(page, 1500);
  await page.getByRole('dialog').getByText('Revenue', { exact: true }).click();
  await page.getByRole('dialog').getByText('Number of Orders', { exact: true }).click();
  await page.getByRole('button', { name: 'Ajouter' }).click(); await mb.attendre(page, 2000);
  await page.getByText('+ Événements').click(); await mb.attendre(page, 1500);
  await page.getByRole('dialog').getByText('Marketing', { exact: true }).click();
  await page.getByRole('button', { name: 'Ajouter' }).click(); await mb.attendre(page, 2000);
  await page.mouse.move(1290, 500); await page.waitForTimeout(400);
  const hb = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 20, y: hb.y + hb.height + 10, width: 1260, height: 860 - (hb.y + hb.height + 10) - 20 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
