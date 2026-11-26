const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/segments-browser.png';
(async () => {
  let seg = (await mb.api('GET', '/segment')).find(s => s.name === 'Grosses commandes');
  if (!seg) seg = await mb.api('POST', '/segment', { name: 'Grosses commandes', table_id: 2, description: 'Plus de 100 $',
    definition: { database: 1, type: 'query', query: { 'source-table': 2, filter: ['>', ['field', 5, null], 100] } } });
  await mb.api('PUT', `/segment/${seg.id}`, { points_of_interest: "Pas vraiment. Cent dollars, ce n'est plus ce que c'était.",
    caveats: 'En USD.', revision_message: 'Notes' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url(`/reference/segments/${seg.id}`));
  await mb.attendre(page);
  await page.getByTestId('sidebar-toggle').click();
  await page.getByText('Afficher la formule segment').click();
  await page.mouse.move(600, 790);
  await mb.attendre(page);
  const bar = await page.getByTestId('app-bar').boundingBox();
  await page.screenshot({ path: '/tmp/images_fr/lot06_seg.png', fullPage: true });
  await mb.capturer(page, { x: 0, y: bar.height + 10, width: 1300, height: 700 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
