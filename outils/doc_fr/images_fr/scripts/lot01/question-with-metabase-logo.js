const { mb, P, carte } = require('./commun.js');
const fs = require('fs');
const LOC = P + 'question-with-metabase-logo.png';
(async () => {
  const c = await carte('Avis par année', { 'source-table': 4, aggregation: [['count']], breakout: [['field', 55, { 'temporal-unit': 'year' }]] }, 'line', { 'graph.colors': ['#F9D45C'] });
  const { page, ctx, fermer } = await mb.ouvrir({ largeur: 1434, hauteur: 800 });
  await page.goto(mb.url(`/question/${c.id}`)); await mb.attendre(page, 1500);
  await page.getByTestId('question-results-download-button').click(); await page.waitForTimeout(800);
  await page.getByText('.png', { exact: true }).click(); await page.waitForTimeout(300);
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.getByRole('button', { name: 'Télécharger' }).last().click()]);
  const f = '/tmp/images_fr/l01_export.png'; await dl.saveAs(f);
  const b64 = fs.readFileSync(f).toString('base64');
  const p2 = await ctx.newPage();
  await p2.setContent(`<html><body style="margin:0;background:#fff"><img id="i" src="data:image/png;base64,${b64}" style="display:block"></body></html>`);
  await p2.waitForTimeout(500);
  const dim = await p2.evaluate(() => { const i = document.getElementById('i'); return [i.naturalWidth, i.naturalHeight]; });
  console.log('export', dim);
  // l'export est en pixels réels : afficher à moitié pour que l'échelle 2 redonne la taille d'origine
  await p2.evaluate(([w, h]) => { const i = document.getElementById('i'); i.style.width = (w / 2) + 'px'; i.style.height = (h / 2) + 'px'; }, dim);
  await p2.setViewportSize({ width: Math.ceil(dim[0] / 2), height: Math.ceil(dim[1] / 2) });
  await mb.capturer(p2, p2.locator('#i'), LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
