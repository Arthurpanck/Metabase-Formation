// next-steps : événements de chronologie sur un graphique (barre latérale des événements)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/next-steps/event.webp';
(async () => {
  const tls = await mb.api('GET', '/timeline?include=events');
  const mk = async (name, icon, ev) => {
    let t = tls.find(x => x.name === name && x.collection_id === 6);
    if (!t) { t = await mb.api('POST', '/timeline', { name, collection_id: 6, icon: 'star', default: false });
      await mb.api('POST', '/timeline-event', { timeline_id: t.id, ...ev, time_matters: false, timezone: 'Europe/Paris' }); }
  };
  await mk('Événements de l’équipe marketing', 'mail', { name: 'Grande campagne marketing', icon: 'mail', timestamp: '2026-12-17T00:00:00Z' });
  await mk('Événements de l’équipe produit', 'star', { name: 'Lancement produit', description: 'Lancement de la v2.0', icon: 'star', timestamp: '2026-08-12T00:00:00Z' });
  let card = (await mb.api('GET', '/collection/6/items?models=card')).data.find(x => x.name === 'Commandes Gizmo par mois');
  if (!card) card = await mb.api('POST', '/card', { name: 'Commandes Gizmo par mois', display: 'line', collection_id: 6, visualization_settings: {},
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'month' }]],
      filter: ['and', ['between', ['field', 13, null], '2026-07-01', '2027-04-30'], ['=', ['field', 18, { 'source-field': 14 }], 'Gizmo'], ['=', ['field', 1, { 'source-field': 11 }], 'TX', 'CA']] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1509, hauteur: 680 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 2500);
  await page.locator('svg[aria-label="calendar icon"]').last().click(); await mb.attendre(page, 1000);
  for (const nom of ['Événements de l’équipe marketing', 'Événements de l’équipe produit']) {
    const lab = page.getByText(nom, { exact: true }).first();
    const row = lab.locator('xpath=ancestor::*[.//input[@type="checkbox"]][1]');
    await row.locator('input[type=checkbox]').first().check({ force: true }).catch(e => console.log('case', e.message.slice(0, 60)));
    await page.waitForTimeout(500);
    await lab.click().catch(() => {}); await page.waitForTimeout(500);
  }
  // masquer la chronologie d'un autre agent
  await page.evaluate(() => { for (const el of document.querySelectorAll('*')) if (el.children.length === 0 && el.textContent.trim() === 'Communications galactiques') {
    let c = el; for (let i = 0; i < 6 && c.parentElement; i++) { c = c.parentElement; if (c.querySelector('input[type=checkbox]')) break; } c.style.display = 'none'; } });
  await mb.attendre(page, 800);
  await page.mouse.move(5, 600);
  const top = await page.locator('[data-testid="query-visualization-root"]').boundingBox().catch(() => null);
  const y = top ? top.y : 110;
  await mb.capturer(page, { x: 0, y, width: 1509, height: Math.min(570, 680 - y) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
