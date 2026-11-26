const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/formula.png';
const DBG = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 820 });
  try {
    await page.goto(mb.url('/metric/new'));
    await mb.attendre(page, 2500);
    await page.getByText('Sample Database', { exact: true }).last().click(); await mb.attendre(page, 800);
    await page.getByText('Orders', { exact: true }).last().click(); await mb.attendre(page, 1500);
    await page.getByText('Nombre', { exact: true }).last().click(); await page.waitForTimeout(600);
    await page.getByText('Somme de ...').first().click(); await page.waitForTimeout(600);
    await page.getByText('Total', { exact: true }).last().click(); await mb.attendre(page, 800);
    await page.getByPlaceholder('Nouvelle métrique').fill('Commandes, somme de Total'); await page.keyboard.press('Tab');
    await page.getByTestId('sidebar-toggle').click().catch(() => {}); await page.waitForTimeout(800);
    await page.locator('button:has([aria-label="play icon"])').last().click().catch(() => page.keyboard.press('Control+Enter'));
    await mb.attendre(page, 3000);
    await page.mouse.move(1090, 810);
    await page.screenshot({ path: DBG });
    const t = await page.getByText('Nouvelle Métrique', { exact: true }).first().boundingBox();
    await mb.capturer(page, { x: t.x - 30, y: t.y - 16, width: 1100 - (t.x - 30) - 10, height: 820 - (t.y - 16) - 8 }, LOC);
    console.log(mb.comparer(LOC));
  } catch (e) { await page.screenshot({ path: DBG }); throw e; } finally { await fermer(); }
})().catch(e => { console.error(e); process.exit(1); });
