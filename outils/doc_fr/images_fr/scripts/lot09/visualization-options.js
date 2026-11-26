const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/tour-of-metabase/visualization-options.webp';
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const card = { id: 107 };  // carte « Prix par catégorie » créée au premier essai (display boxplot, PRODUCTS brut, CATEGORY / PRICE)
  const { page, fermer } = await mb.ouvrir({ largeur: 1641, hauteur: 1100 });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2500);
  await page.getByRole('button', { name: 'Visualisation' }).click();
  await mb.attendre(page, 1000);
  await mb.capturer(page, { x: 0, y: 121, width: 1641, height: 922 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
