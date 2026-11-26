const { mb } = require('./commun.js');
const LOC = 'docs/latest/exploration-and-organization/images/create-new-collection.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url('/collection/root'));
  await mb.attendre(page, 1500);
  await page.getByTestId('main-navbar-root').getByText(/Bien démarrer/i).first().click();
  await page.waitForTimeout(600);
  const { masquerAutres } = require('./commun.js'); await masquerAutres(page);
  await page.getByLabel('Créer une nouvelle collection').first().hover();
  await page.waitForTimeout(700);
  await mb.capturer(page, { x: 0, y: 0, width: 809, height: 272 }, LOC);
  console.log(mb.comparer(LOC));
  // remettre la section « Bien démarrer » dépliée (réglage partagé du compte admin)
  await page.getByTestId('main-navbar-root').getByText(/Bien démarrer/i).first().click();
  await page.waitForTimeout(1000);
  console.log('Ajoutez vos données visible :', await page.getByText('Ajoutez vos données').first().isVisible());
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
