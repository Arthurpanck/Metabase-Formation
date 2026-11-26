const { mb } = require('./_commun.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900, echelle: 1 });
  for (const id of process.argv.slice(2)) {
    await page.goto(mb.url(`/metric/${id}/dimensions`)); await mb.attendre(page, 2500);
    await page.getByText('Created At', { exact: true }).first().click(); await mb.attendre(page, 1000);
    await page.getByRole('button', { name: 'Définir par défaut' }).click(); await mb.attendre(page, 1500);
    try { await page.getByPlaceholder(/Sélectionnez un regr/).click({ timeout: 3000 }); await page.waitForTimeout(500);
      await page.getByRole('option', { name: /^Mois$/ }).click({ timeout: 3000 }); await mb.attendre(page, 1500); } catch (e) { console.log('unité ?', e.message.split('\n')[0]); }
    const c = await mb.api('GET', '/card/' + id);
    console.log(id, JSON.stringify(c.dimensions.find(d => d.default) || null).slice(0, 120));
  }
  await page.screenshot({ path: '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/dbg.png' });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
