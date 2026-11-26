// fields-in-reviews et fields-in-this-table : page de référence « Champs dans <table> »
const { mb, ouvrirSur, union } = require('./u.js');
const CAS = [['cdn.metabase.com/learn/images/joins-in-metabase/fields-in-reviews.png', 4, 1198], ['cdn.metabase.com/learn/images/joins-in-metabase/fields-in-this-table.png', 2, 1198]];
(async () => {
  for (const [LOC, t, lw] of CAS) {
    const { page, fermer } = await ouvrirSur(`/reference/databases/1/tables/${t}/fields`, { largeur: 1200, hauteur: 1000, ms: 1500 });
    await page.getByTestId('sidebar-toggle').click(); await page.waitForTimeout(800);
    const h = await page.getByText(/^Champs dans/).first().boundingBox();
    const bas = await page.getByText('Created At', { exact: true }).last().boundingBox();
    const last = await page.locator('main').evaluate(m => { let y = 0; m.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (r.height > 0 && r.height < 400) y = Math.max(y, r.bottom); }); return y; });
    await mb.capturer(page, { x: 0, y: h.y - 40, width: 1200, height: Math.min(last, 990) + 20 - (h.y - 40) }, LOC, { largeurMax: lw });
    console.log(mb.comparer(LOC)); await fermer();
  }
})().catch(e => { console.error(e); process.exit(1); });
