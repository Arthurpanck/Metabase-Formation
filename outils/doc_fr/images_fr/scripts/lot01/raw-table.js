const { mb, P, carte, notebook } = require('./commun.js');
const LOC = P + 'raw-table.png';
(async () => {
  const c = await carte('Commandes avec produits', { 'source-table': 2,
    joins: [{ alias: 'Products', 'source-table': 3, condition: ['=', ['field', 14, null], ['field', 8, { 'join-alias': 'Products' }]], fields: 'all' }] });
  const { page, fermer } = await notebook(c.id, { largeur: 1720, hauteur: 1100, echelle: 1 });
  const st = page.locator('[data-testid^="step-join"]').first();
  await st.hover(); await st.getByTestId('step-preview-button').click();
  await mb.attendre(page, 1500);
  const haut = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
  await mb.capturer(page, { x: haut.x - 16, y: haut.y - 16, width: 1679, height: 649 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
