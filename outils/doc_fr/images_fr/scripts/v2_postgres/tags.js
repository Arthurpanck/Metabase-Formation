const mb = require('../../mb.js');
const LOC = 'docs/latest/data-modeling/images/tags.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 700 });
  await page.goto(mb.url('/data-studio/transforms/2/run')); await mb.attendre(page, 2000);
  await page.mouse.click(273, 36); await page.waitForTimeout(800);
  const inp = page.getByPlaceholder(/Ajouter des tags|Ajouter/).first();
  await inp.click(); await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/images_fr/v2p_tg0.png' });
  const t = await page.getByText('comptes actifs', { exact: true }).last().boundingBox();
  const lb = await page.getByRole('listbox').boundingBox();
  const clip = { x: t.x - 50, y: t.y - 26, width: 1100 - 40 - (t.x - 50) + 26, height: lb.y + lb.height + 26 - (t.y - 26) };
  await mb.capturer(page, clip, LOC);
  console.log(clip, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
