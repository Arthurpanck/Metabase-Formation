// row-permissions : avertissement « Révoquer l'accès même si All Users a un accès plus élevé ? » (groupe Customers temporaire, rien n'est enregistré)
const mb = require('../../mb.js'); const { sansBandeau } = require('./perm-commun.js');
const LOC = 'cdn.metabase.com/learn/images/row-permissions/all-users-warning.webp';
(async () => {
  let g = (await mb.api('GET', '/permissions/group')).find(x => x.name === 'Customers');
  if (!g) g = await mb.api('POST', '/permissions/group', { name: 'Customers' });
  try {
    const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 700 });
    await page.goto(mb.url('/admin/permissions/data/database/1')); await mb.attendre(page, 1500);
    await sansBandeau(page);
    const ligne = page.getByRole('row').filter({ hasText: 'Customers' });
    await ligne.getByText('Constructeur de requêtes et natif').click(); await page.waitForTimeout(600);
    await page.getByRole('option').filter({ hasText: /^Non$/ }).first().click(); await page.waitForTimeout(1000);
    let dlg = page.getByRole('dialog').last();
    if (/Granulaire/.test(await dlg.innerText())) { await dlg.getByRole('button', { name: 'Changer' }).click(); await page.waitForTimeout(1000); dlg = page.getByRole('dialog').last(); }
    console.log((await dlg.innerText()).slice(0, 80));
    const b = await dlg.boundingBox(); const lb = await ligne.boundingBox();
    const x = b.x - 110, y = Math.min(lb.y, b.y - 40);
    await mb.capturer(page, { x, y, width: b.width + 220, height: b.y + b.height + 60 - y }, LOC);
    console.log(mb.comparer(LOC)); await fermer();
  } finally { await mb.api('DELETE', `/permissions/group/${g.id}`); }
})().catch(e => { console.error(e); process.exit(1); });
