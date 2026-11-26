// data-permissions : vue par groupe (Canoes : Orders ; Sailboats : People et Products en « Constructeur de requêtes uniquement »)
// Rien n'est enregistré. prérequis : node groupes.js creer.   usage : node group-tables.js Canoes|Sailboats
const mb = require('../../mb.js'); const { sansBandeau } = require('./perm-commun.js');
const D = 'cdn.metabase.com/learn/images/guide-to-data-permissions/';
const nom = process.argv[2];
(async () => {
  const g = (await mb.api('GET', '/permissions/group')).find(x => x.name === nom);
  const { page, fermer } = await mb.ouvrir({ largeur: 1512, hauteur: 700 });
  const choisir = async (rowText, actuel, cible) => {
    const ligne = page.getByRole('row').filter({ hasText: rowText }).first();
    await ligne.getByText(actuel).click(); await page.waitForTimeout(600);
    await page.getByRole('option').filter({ hasText: cible }).first().click(); await page.waitForTimeout(800);
    const dlg = page.getByRole('dialog');
    if (await dlg.count() && await dlg.first().isVisible()) {
      console.log('dialogue :', (await dlg.first().innerText()).replace(/\n/g, ' | ').slice(0, 400));
      const bs = dlg.first().getByRole('button'); console.log(await bs.allInnerTexts());
      await bs.filter({ hasText: /Révoquer/ }).last().click().catch(() => page.keyboard.press('Escape'));
      await page.waitForTimeout(600);
    }
  };
  const y0 = async () => (await page.getByText('Données', { exact: true }).first().boundingBox()).y - 22;
  await page.goto(mb.url(`/admin/permissions/data/group/${g.id}`)); await mb.attendre(page, 1500);
  await sansBandeau(page);
  await choisir('Sample Database', 'Constructeur de requêtes et natif', /^Non$/);
  await page.getByRole('row').filter({ hasText: 'Sample Database' }).getByText('Sample Database').first().click(); await mb.attendre(page, 1000);
  await sansBandeau(page);
  const tables = nom === 'Canoes' ? ['Orders'] : ['People', 'Products'];
  for (const t of tables) await choisir(new RegExp('^' + t), 'Non', 'Constructeur de requêtes uniquement');
  await page.mouse.move(1450, 650); await page.waitForTimeout(300);
  if (nom === 'Canoes') {
    await mb.capturer(page, { x: 0, y: await y0(), width: 1512, height: 564 }, D + 'grant-table-access.webp'); console.log(mb.comparer(D + 'grant-table-access.webp'));
    await page.getByText('Canoes group', { exact: true }).first().click(); await mb.attendre(page, 1000); await sansBandeau(page);
    await page.mouse.move(1450, 650); await page.waitForTimeout(300);
    await mb.capturer(page, { x: 0, y: await y0(), width: 1512, height: 378 }, D + 'canoes-granular-access.png'); console.log(mb.comparer(D + 'canoes-granular-access.png'));
  } else {
    await mb.capturer(page, { x: 0, y: await y0(), width: 1512, height: 580 }, D + 'two-table-access.png'); console.log(mb.comparer(D + 'two-table-access.png'));
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
