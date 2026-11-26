const { mb } = require('./_commun.js');
const LOC = 'docs/latest/data-modeling/semantic-layer/images/explore-measure.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1260, hauteur: 880 });
  await page.goto(mb.url('/explore'));
  await mb.attendre(page, 1500);
  await page.getByText('Net Promoter Score').first().click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Exécuter/ }).click();
  await mb.attendre(page, 4000);
  const ic = page.locator('[aria-label="bar icon"]').last();
  if (await ic.count()) { await ic.click(); await mb.attendre(page, 1500); }
  try { await page.getByText('par mois', { exact: true }).click({ timeout: 4000 }); await page.waitForTimeout(600);
    await page.getByText(/^Trimestre$/).last().click({ timeout: 4000 }); await mb.attendre(page, 2000); } catch (e) { console.log('trimestre ?', e.message.split('\n')[0]); }
  await page.mouse.move(1250, 870);
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png' });
  const t = await page.getByText('Explorer', { exact: true }).first().boundingBox();
  await mb.capturer(page, { x: 0, y: t.y - 20, width: 1260, height: 880 - (t.y - 20) }, LOC);
  console.log(page.url(), mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
