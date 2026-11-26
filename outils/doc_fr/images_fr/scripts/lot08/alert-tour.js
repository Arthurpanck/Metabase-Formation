// tour-of-metabase : fenêtre Nouvelle alerte, menu « À propos de quoi… » ouvert (question avec ligne d'objectif)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/alert.webp';
(async () => {
  let card = (await mb.api('GET', '/collection/6/items?models=card')).data.find(x => x.name === 'Commandes par trimestre');
  if (!card) card = await mb.api('POST', '/card', { name: 'Commandes par trimestre', display: 'area', collection_id: 6,
    visualization_settings: { 'graph.show_goal': true, 'graph.goal_value': 5000, 'graph.goal_label': 'Objectif', 'graph.show_values': true },
    dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'quarter' }]] } } });
  const { page, fermer } = await mb.ouvrir({ largeur: 1613, hauteur: 1047 });
  await page.goto(mb.url(`/question/${card.id}`)); await mb.attendre(page, 2500);
  await page.getByRole('button', { name: /Déplacer, mettre à la corbeille/ }).last().click(); await page.waitForTimeout(600);
  await page.getByRole('menuitem', { name: /alerte/i }).first().click(); await mb.attendre(page, 1500);
  await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/[ \u000f]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[ \u000f]/g, ' '); });
  const dlg = page.getByRole('dialog').last();
  console.log(await dlg.locator('input').evaluateAll(xs => xs.map(x => x.value))); await dlg.locator('input').first().click(); await page.waitForTimeout(800);
  console.log(await page.getByRole('option').allInnerTexts());
  await page.getByRole('option').first().hover(); await page.waitForTimeout(300);
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
