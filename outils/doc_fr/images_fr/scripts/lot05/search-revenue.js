const { mb } = require('./commun.js');
const LOC = 'docs/latest/getting-started/images/search-revenue.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 900 });
  await page.goto(mb.url('/collection/root'));
  await mb.attendre(page);
  await page.getByRole('button', { name: 'Search' }).first().click();
  await page.keyboard.type('revenue');
  await page.getByText(/Voir et filtrer/).waitFor();
  await mb.attendre(page, 800);
  await mb.capturer(page, page.getByTestId('command-palette'), LOC, { marge: 2 });
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
