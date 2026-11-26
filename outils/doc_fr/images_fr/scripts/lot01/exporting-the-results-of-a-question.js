const { mb, P, carte } = require('./commun.js');
const LOC = P + 'exporting-the-results-of-a-question.png';
(async () => {
  const c = await carte('Chiffre d’affaires et commandes par mois', { 'source-table': 2,
    filter: ['time-interval', ['field', 13, null], -24, 'month'],
    aggregation: [['aggregation-options', ['count'], { name: 'Commandes', 'display-name': 'Commandes' }], ['aggregation-options', ['sum', ['field', 5, null]], { name: 'CA', 'display-name': 'Chiffre d’affaires' }]],
    breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'combo',
    { 'graph.dimensions': ['CREATED_AT'], 'graph.metrics': ['Commandes', 'CA'],
      series_settings: { CA: { display: 'line', color: '#88BF4D', axis: 'right' }, Commandes: { display: 'bar', color: '#7172AD' } }, 'graph.x_axis.title_text': 'Date de commande' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 760 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 1500);
  const ids = await page.evaluate(() => [...document.querySelectorAll('[data-testid*=ownload], [aria-label*=élécharger]')].map(e => (e.dataset.testid||'') + '|' + (e.getAttribute('aria-label')||'')));
  console.log(ids);
  await page.locator('[data-testid="question-results-download-button"], [aria-label="Télécharger les résultats"]').first().click();
  await page.waitForTimeout(900);
  await page.mouse.move(1290, 300);
  await mb.capturer(page, { x: 1300 - 884, y: 760 - 451, width: 884, height: 451 }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
