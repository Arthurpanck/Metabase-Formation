const mb = require('../../mb.js'); const perm = require('./_perm.js'); const E = require('./etat.json');
const LOC = 'docs/latest/permissions/images/admin-panel-collections.png';
(async () => {
  await perm({ 1: { [E.marketing]: 'none' }, [E.gmkt]: { [E.marketing]: 'write' }, [E.gclients]: { [E.marketing]: 'none' }, [E.gvip]: { [E.marketing]: 'none' } });
  try {
    const { page, fermer } = await mb.ouvrir({ largeur: 1100, hauteur: 900 });
    await page.goto(mb.url(`/admin/permissions/collections/${E.marketing}`)); await mb.attendre(page, 1500);
    // masque l'encart publicitaire « Obtenir des permissions avancées » (absent de l'original)
    await page.getByText('Obtenir des permissions avancées').locator('xpath=ancestor::*[.//button or .//a][1]').evaluate(e => { let n = e; while (n.parentElement && !n.parentElement.innerText.includes('Autorisations pour')) n = n.parentElement; n.style.display = 'none'; });
    await page.waitForTimeout(300);
    await mb.capturer(page, { x: 0, y: 0, width: 1100, height: 640 }, LOC);
    console.log(mb.comparer(LOC)); await fermer();
  } finally { await perm({ 1: { [E.marketing]: 'write' } }); }
})().catch(e => { console.error(e); process.exit(1); });
