const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/use-metric-in-qb.png';
const DBG = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png';
(async () => {
  const q = { dataset_query: { database: 1, type: 'query', query: { 'source-table': 2, aggregation: [['metric', 177], ['metric', 176]], breakout: [['field', 18, { 'source-field': 14 }]] } }, display: 'table', visualization_settings: {} };
  const { page, fermer } = await mb.ouvrir({ largeur: 1340, hauteur: 820 });
  try {
    await page.goto(mb.url('/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64')));
    await mb.attendre(page, 2500);
    const plus = page.locator('[data-testid="aggregate-step"] button:has([aria-label="add icon"]), [data-testid="aggregate-step"] [aria-label="add icon"]').first();
    await plus.click(); await page.waitForTimeout(800);
    await page.getByText('Expression personnalisée').last().click(); await page.waitForTimeout(800);
    await page.keyboard.type('[Chiffre d’affaires] / [Nombre de commandes]', { delay: 20 });
    await page.waitForTimeout(500); await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(300);
    const nom = page.getByPlaceholder(/nom|Nom/).last();
    await nom.fill('Moyenne par commande').catch(e => console.log('nom ?', e.message.split('\n')[0]));
    await page.waitForTimeout(500);
    await page.screenshot({ path: DBG });
    const d = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
    await mb.capturer(page, { x: d.x - 20, y: d.y - 20, width: 1340 - (d.x - 20) - 10, height: 820 - (d.y - 20) - 10 }, LOC);
    console.log(mb.comparer(LOC));
  } catch (e) { await page.screenshot({ path: DBG }); throw e; } finally { await fermer(); }
})().catch(e => { console.error(e); process.exit(1); });
