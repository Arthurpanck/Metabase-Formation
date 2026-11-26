const { mb, carte, tableau } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-sharing/sharing-and-embedding.png';
(async () => {
  const wk = { 'temporal-unit': 'week' };
  const flt = ['time-interval', ['field', 13, null], -12, 'week'];
  const g = { 'graph.show_goal': true, 'graph.goal_value': 0 };
  const cs = [
    await carte('Chiffre d’affaires par semaine', { 'source-table': 2, filter: flt, aggregation: [['sum', ['field', 5, null]]], breakout: [['field', 13, wk]] }, 'line', { 'graph.show_goal': true, 'graph.goal_value': 12000, 'graph.show_trendline': true }),
    await carte('Comptes utilisateurs créés par semaine', { 'source-table': 1, filter: ['time-interval', ['field', 50, null], -12, 'week'], aggregation: [['count']], breakout: [['field', 50, wk]] }, 'line', { 'graph.show_goal': true, 'graph.goal_value': 18 }),
    await carte('Note moyenne des produits par semaine', { 'source-table': 4, filter: ['time-interval', ['field', 55, null], -12, 'week'], aggregation: [['avg', ['field', 19, null]]], breakout: [['field', 55, wk]] }, 'line', { 'graph.show_goal': true, 'graph.goal_value': 3.5 }),
    await carte('Commandes par semaine', { 'source-table': 2, filter: flt, aggregation: [['count']], breakout: [['field', 13, wk]] }, 'line', { 'graph.show_goal': true, 'graph.goal_value': 140, 'graph.show_trendline': true }),
    await carte('Nombre de clients distincts ayant commandé par semaine', { 'source-table': 2, filter: flt, aggregation: [['distinct', ['field', 11, null]]], breakout: [['field', 13, wk]] }, 'line', { 'graph.show_goal': true, 'graph.goal_value': 140 }),
    await carte('Commandes par catégorie de produit', { 'source-table': 2, filter: flt, aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }]] }, 'bar')];
  const P = [{ id: 'd1', name: 'Filtre de date', slug: 'date', type: 'date/all-options', sectionId: 'date', default: 'past12weeks' },
    { id: 'c1', name: 'Catégorie', slug: 'categorie', type: 'string/=', sectionId: 'string' }];
  const d = await tableau('Exemple de tableau de bord des KPI', cs.map((c, i) => ({ card_id: c.id, row: Math.floor(i / 3) * 6, col: (i % 3) * 8, size_x: 8, size_y: 6, parameter_mappings: [[0,3,4,5].includes(i) ? { parameter_id: 'd1', card_id: c.id, target: ['dimension', ['field', 13, null]] } : null, [0,3,4,5].includes(i) ? { parameter_id: 'c1', card_id: c.id, target: ['dimension', ['field', 18, { 'source-field': 14 }]] } : null].filter(Boolean) })), P);
  await mb.api('PUT', `/dashboard/${d.id}`, { width: 'full' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1453, hauteur: 853 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 3000); await page.waitForFunction(() => document.querySelectorAll('[data-testid="dashcard"] [class*="Skeleton"]').length === 0, null, { timeout: 30000 }).catch(() => {}); await mb.attendre(page, 2000);
  const btn = page.getByTestId('sharing-menu-button').or(page.getByRole('button', { name: /partag/i })).first();
  await btn.hover(); await page.waitForTimeout(800);
  console.log(await page.getByRole('tooltip').textContent().catch(() => '?'));
  if (process.argv[2]) await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png' });
  await mb.capturer(page, null, LOC);
  console.log(d.id, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
