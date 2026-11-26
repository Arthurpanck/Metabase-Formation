const { mb, LOT, carte, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/wiring-cards.png';
(async () => {
  const c = await carte('Boutons cliqués', { 'source-table': 7, aggregation: [['count']], breakout: [['field', 29, null]], filter: ['not-null', ['field', 29, null]] }, 'bar');
  const d = await tableau('Tableau de bord élégant', [{ card_id: c.id, row: 0, col: 0, x: 18, y: 6, mappings: [
      { parameter_id: 'p04d', card_id: c.id, target: ['dimension', ['field', 35, null]] },
      { parameter_id: 'p04e', card_id: c.id, target: ['dimension', ['field', 29, null], { 'stage-number': 0 }] }] }],
    [{ id: 'p04d', name: 'Date', slug: 'date', type: 'date/all-options', sectionId: 'date' },
     { id: 'p04e', name: 'Type d’événement', slug: 'type', type: 'string/=', sectionId: 'string' }]);
  const { page, fermer } = await mb.ouvrir({ largeur: 1142, hauteur: 860 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1000);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  await page.getByTestId('edit-dashboard-parameters-widget-container').getByText('Type d’événement').click();
  await page.waitForTimeout(1200);
  const f = await page.getByTestId('edit-dashboard-parameters-widget-container').boundingBox();
  await mb.capturer(page, { x: 0, y: f.y - 4, width: 1142, height: 860 - f.y + 4 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
