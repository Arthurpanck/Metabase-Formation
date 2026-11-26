const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/column-selection.png';
(async () => {
  const card = await carte('Produits (4 colonnes)', 'table', { 'source-table': 3, fields: [8, 17, 34, 18].map(i => ['field', i, null]) });
  const { page, fermer } = await reglages(card.id, null, { largeur: 1060, hauteur: 680, sansEntete: true });
  await page.screenshot({ path: '/tmp/images_fr/lot03_explore.png' });
  const lien = page.getByTestId('chartsettings-sidebar').getByText(/Ajouter ou supprimer des colonnes/);
  if (await lien.count()) { await lien.first().click(); await page.waitForTimeout(800); }
  await mb.capturer(page, await zoneReglages(page, 1060, 617), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
