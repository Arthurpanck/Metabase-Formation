const { mb, union } = require('./_commun.js');
const LOC = 'cdn.metabase.com/learn/images/scaling-self-service-analytics/do-not-include.png';
(async () => {
  await mb.api('PUT', '/field/54', { visibility_type: 'sensitive' });
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1000 });
  try {
    await page.goto(mb.url('/admin/datamodel/database/1/schema/1:PUBLIC/table/1/field/54'));
    await mb.attendre(page, 2000);
    const sel = page.getByText('Visibilité', { exact: true }).locator('xpath=ancestor::*[.//input][1]').locator('input').first();
    await sel.click(); await page.waitForTimeout(800);
    const lb = page.getByRole('listbox').filter({ visible: true }).last();
    const vis = page.getByText('Visibilité', { exact: true });
    const r = await union(vis, lb, page.getByText('Password', { exact: true }).first());
    await mb.capturer(page, { x: r.x - 44, y: r.y - 24, width: r.width + 44 + 24, height: r.height + 40 }, LOC);
    console.log(mb.comparer(LOC));
  } finally { await fermer(); await mb.api('PUT', '/field/54', { visibility_type: 'normal' }); }
})().catch(e => { console.error(e); process.exit(1); });
