const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/metric-explorer.png';
const DBG = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1480, hauteur: 860 });
  try {
    await page.goto(mb.url('/explore'));
    await mb.attendre(page, 1500);
    await page.getByText('Chiffre d’affaires', { exact: true }).first().click(); await page.waitForTimeout(800);
    await page.keyboard.type(', ', { delay: 30 }); await page.waitForTimeout(800);
    await page.getByText('Nombre de commandes', { exact: true }).last().click(); await page.waitForTimeout(800);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /Exécuter/ }).click();
    await mb.attendre(page, 4000);
    await page.mouse.move(1470, 850);
    await page.screenshot({ path: DBG });
    const t = await page.getByText('Explorer', { exact: true }).first().boundingBox();
    await mb.capturer(page, { x: 0, y: t.y - 20, width: 1480, height: 860 - (t.y - 20) }, LOC);
    console.log(mb.comparer(LOC));
  } catch (e) { await page.screenshot({ path: DBG }); throw e; } finally { await fermer(); }
})().catch(e => { console.error(e); process.exit(1); });
