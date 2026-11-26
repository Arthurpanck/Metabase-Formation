const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/trash.png';
const noms = [['Tendance Aerodynamic Copper Knife', 'line'], ['Note moyenne des produits', 'gauge'], ['Produits les plus vendus', 'row'],
  ['Acheteurs par tranche d’âge', 'bar'], ['Satisfaction client par catégorie', 'bar'], ['Remise accordée par trimestre', 'line'],
  ['Tendance Enormous Wool Car', 'line'], ['Tendance Heavy-Duty Silk Chair', 'line']];
(async () => {
  const t = await mb.api('GET', '/collection/trash');
  const deja = (await mb.api('GET', `/collection/${t.id}/items`)).data.map(x => x.name);
  for (const [name, display] of noms) {
    if (deja.includes(name)) continue;
    const c = await mb.api('POST', '/card', { name, display, collection_id: 7, visualization_settings: {},
      dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]] } } });
    await mb.api('PUT', `/card/${c.id}`, { archived: true });
  }
  const { page, fermer } = await mb.ouvrir({ largeur: 1505, hauteur: 900 });
  await page.goto(mb.url(`/trash`));
  await mb.attendre(page, 1500);
  // masque les collections des autres agents dans la barre latérale (pollution de l'instance partagée)
  await page.evaluate(() => { for (const el of document.querySelectorAll('[data-testid="sidebar-collection-link-root"]')) {
    if (!['Nos analyses', 'Votre collection personnelle', 'Examples'].includes(el.innerText.trim())) (el.closest('li') || el).style.display = 'none'; } });
  await page.getByRole('columnheader', { name: 'Nom' }).click().catch(() => page.getByText('Nom', { exact: true }).click());
  await mb.attendre(page);
  await page.mouse.move(1400, 880);
  await mb.capturer(page, { x: 0, y: 0, width: 1505, height: 618 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
