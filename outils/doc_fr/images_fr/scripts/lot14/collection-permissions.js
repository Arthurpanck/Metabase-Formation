const mb = require('../../mb.js'); const perm = require('./_perm.js'); const E = require('./etat.json');
const LOC = 'docs/latest/permissions/images/collection-permissions.png';
(async () => {
  const m = E.marketing;
  await perm({ 1: { [m]: 'read' }, [E.gana]: { [m]: 'write' }, [E.gmkt]: { [m]: 'write' }, [E.gclients]: { [m]: 'none' }, [E.gventes]: { [m]: 'none' }, [E.gvip]: { [m]: 'none' } });
  try {
    const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 900 });
    await page.goto(mb.url(`/collection/${m}/permissions`)); await mb.attendre(page, 1500);
    const dlg = page.getByRole('dialog');
    await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.waitForTimeout(300);
    await mb.capturer(page, dlg, LOC, { marge: 0 });
    console.log(mb.comparer(LOC)); await fermer();
  } finally { await perm({ 1: { [m]: 'write' }, [E.gana]: { [m]: 'none' } }); }
})().catch(e => { console.error(e); process.exit(1); });
