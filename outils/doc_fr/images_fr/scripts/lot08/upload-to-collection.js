// next-steps : ajouter des données (import CSV) depuis la barre latérale (v65 : fenêtre Ajouter des données, onglet CSV, ouverte par le + de la section Données)
const mb = require('../../mb.js'); const masquer = require('./masquer.js');
const LOC = 'cdn.metabase.com/learn/images/next-steps/upload-to-collection.webp';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 800 });
  await page.goto(mb.url('/collection/2')); await mb.attendre(page, 1500);
  await masquer(page);
  await page.getByRole('button', { name: 'Ajouter des données', exact: true }).click(); await page.waitForTimeout(1000);
  const dlg = page.getByRole('dialog').last();
  await dlg.getByText('CSV', { exact: true }).click(); await page.waitForTimeout(1000);
  await mb.capturer(page, dlg, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
