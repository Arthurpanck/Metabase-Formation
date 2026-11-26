// metabot-response.png : Metabot analyse un graphique (barre latérale de chat, réponse scriptée par le faux fournisseur).
const mb = require('../../mb.js');
const LOC = 'docs/latest/ai/images/metabot-response.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['count']], breakout: [['field', 18, { 'source-field': 14 }]] } },
    display: 'row', displayIsLocked: true, visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1580, hauteur: 930 });
  await page.goto(mb.url('/question#' + Buffer.from(JSON.stringify(q)).toString('base64'))); await mb.attendre(page, 2000);
  await page.keyboard.press('Control+e'); await page.waitForTimeout(2000);
  const ed = page.locator('[data-testid="metabot-chat-input"] [contenteditable="true"]');
  await ed.click(); await page.keyboard.type('Analyse ce graphique'); await page.keyboard.press('Enter');
  await page.getByText('Misez sur Widget').waitFor({ timeout: 90000 });
  await mb.attendre(page, 2500);
  // le texte indicatif du champ n'est pas traduit en v65.7.2 : on tape une relance (non envoyée)
  await ed.click(); await page.keyboard.type('Compare avec l’année dernière');
  await page.mouse.move(1450, 650); await page.waitForTimeout(500);
  const hb = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 0, y: hb.y + hb.height, width: 1580, height: 930 - hb.height }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
