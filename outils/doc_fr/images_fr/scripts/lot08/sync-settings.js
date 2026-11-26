// metabase-at-scale : réglages « Choisir quand les syncs et les scans ont lieu » (formulaire d'ajout de base, options avancées)
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/scaling-metabase/sync-settings.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 1800 });
  await page.goto(mb.url('/admin/databases/create')); await mb.attendre(page, 1500);
  await page.getByText('Afficher les options avancées').click(); await page.waitForTimeout(800);
  const haut = await page.getByText('Masquer les options avancées').boundingBox();
  const bas = await page.getByRole('button', { name: 'Sauvegarder' }).boundingBox();
  const carte = await page.getByText('Type de base de données', { exact: true }).boundingBox();
  const x = carte.x - 40, r = bas.x + bas.width + 40;
  await mb.capturer(page, { x, y: haut.y - 30, width: r - x, height: bas.y + bas.height + 30 - (haut.y - 30) }, LOC);
  console.log(mb.comparer(LOC)); await fermer();
})().catch(e => { console.error(e); process.exit(1); });
