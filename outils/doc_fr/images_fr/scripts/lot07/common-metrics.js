const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/common-metrics.png';
const DBG = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 1300 });
  try {
    await page.goto(mb.url('/metric/new'));
    await mb.attendre(page, 2500);
    await page.getByText('Sample Database', { exact: true }).last().click(); await mb.attendre(page, 800);
    await page.getByText('Orders', { exact: true }).last().click(); await mb.attendre(page, 1500);
    await page.getByTestId('sidebar-toggle').click().catch(() => {}); await page.waitForTimeout(800);
    await page.getByText('Nombre', { exact: true }).last().click(); await page.waitForTimeout(800);
    const sec = page.getByText(/^Métriques/).last();
    await sec.click().catch(e => console.log('section ?', e.message.split('\n')[0])); await page.waitForTimeout(800);
    await page.mouse.move(1090, 1290);
    await page.screenshot({ path: DBG });
    const d = await page.getByText('Données', { exact: true }).filter({ visible: true }).first().boundingBox();
    const e = await page.getByText('Expression personnalisée').last().boundingBox();
    await mb.capturer(page, { x: d.x - 20, y: d.y - 20, width: 1100 - (d.x - 20) - 40, height: e.y + e.height + 40 - (d.y - 20) }, LOC);
    console.log(mb.comparer(LOC));
  } catch (e) { await page.screenshot({ path: DBG }); throw e; } finally { await fermer(); }
})().catch(e => { console.error(e); process.exit(1); });
