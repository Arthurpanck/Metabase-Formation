const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/customer-lookup-tool/add-conditional-formatting.png';
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1150, hauteur: 900 });
  await page.goto(mb.url('/question/202'));   // Liste des clients (règles de mise en forme conditionnelle)
  await mb.attendre(page, 2500);
  await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 800);
  await page.getByRole('tab', { name: /Mise en forme conditionnelle/ }).click(); await mb.attendre(page, 800);
  await page.getByText(/supérieur à 30/).click(); await mb.attendre(page, 800);
  const t = await page.getByRole('tab', { name: 'Colonnes' }).boundingBox();
  await mb.capturer(page, { x: 0, y: t.y - 14, width: 1150, height: 900 - (t.y - 14) - 70 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
