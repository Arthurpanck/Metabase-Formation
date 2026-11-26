const { mb, ouvrirSur, carte, COLL } = require('./u.js');
const LOC = 'cdn.metabase.com/learn/images/cross-db-joins/combine-series.webp';
const SP = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  let did = process.env.DASH;
  if (!did) {
  const c1 = await carte('Utilisateurs par mois', { 'source-table': 1, aggregation: [['count']], breakout: [['field', 50, { 'temporal-unit': 'month' }]] }, 'bar');
  const c2 = await carte('Panier moyen par mois', { 'source-table': 2, aggregation: [['avg', ['field', 5, null]]], breakout: [['field', 13, { 'temporal-unit': 'month' }]] }, 'line');
  const d = await mb.api('POST', '/dashboard', { name: 'Tableau de bord des ventes', collection_id: COLL });
  await mb.api('PUT', `/dashboard/${d.id}`, { dashcards: [{ id: -1, card_id: c1.id, row: 0, col: 0, size_x: 24, size_y: 8, parameter_mappings: [], visualization_settings: {} }] });
  did = d.id; console.log('dash', did, c2.id); }
  const { page, fermer } = await ouvrirSur(`/dashboard/${did}`, { largeur: 1200, hauteur: 900, ms: 4000 });
  await page.getByLabel('Modifier le tableau de bord').first().click(); await page.waitForTimeout(2000);
  await page.getByTestId('dashcard').first().hover(); await page.waitForTimeout(600);
  await page.getByLabel('Visualiser autrement').first().click(); await page.waitForTimeout(3000);
  await page.getByText('Ajouter plus de données').click(); await page.waitForTimeout(2500);
  console.log(await page.evaluate(() => [...document.querySelectorAll('input')].map(i => i.placeholder + '|' + (i.offsetParent ? 'v' : 'h')).join('\n')));
  const inp = page.locator('input[placeholder*="echercher"]').filter({ visible: true }).last();
  if (await inp.count()) { await inp.click(); await inp.type('Panier moyen', { delay: 30 }); }
  await page.waitForTimeout(3000);
  await page.screenshot({ path: SP + 'cs2.png' });
  await page.getByText('Panier moyen par mois').last().click(); await page.waitForTimeout(3500);
  console.log(await page.evaluate(() => [...document.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).filter(a => !/icon$/.test(a)).join(' | ')));
  const combo = page.getByLabel(/combin/i).or(page.locator('[data-testid*=combo]'));
  if (await combo.count()) { await combo.first().click(); await page.waitForTimeout(2500); }
  await page.getByText('Terminé', { exact: true }).last().click().catch(() => {}); await page.waitForTimeout(1500);
  await page.mouse.move(1190, 890); await page.waitForTimeout(500);
  await page.screenshot({ path: SP + 'cs3.png' });
  await mb.capturer(page, null, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
