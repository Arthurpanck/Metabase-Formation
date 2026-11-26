const { mb, carte, reglages, zoneReglages } = require('./_commun.js');
const LOC = 'docs/latest/questions/images/progress-with-format.png';
(async () => {
  const card = await carte('Revenu annuel récurrent', 'progress', { 'source-table': 2, aggregation: [['sum', ['field', 5, null]]] },
    { 'progress.goal': 2000000, 'progress.color': '#A989C5',
      column_settings: { '["name","sum"]': { number_style: 'currency', currency: 'USD', currency_style: 'symbol', number_separators: ', ', decimals: 3, scale: 0.000001, prefix: 'ARR ', suffix: ' millions' } } });
  const { page, fermer } = await reglages(card.id, 'Mise en forme', { largeur: 1150, hauteur: 640, sansEntete: true });
  await page.getByTestId('chartsettings-sidebar').getByText('Ajouter un suffixe').scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
  const z = await zoneReglages(page, 1150, 620); z.y += 56; z.height -= 56;
  await mb.capturer(page, z, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
