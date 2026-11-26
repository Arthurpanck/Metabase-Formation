// research-results.png : Recherche IA lancée : arbre des graphiques générés à gauche, un graphique en barres sélectionné.
const mb = require('../../mb.js');
const LOC = 'docs/latest/ai/images/research-results.png';
const SC = process.env.SC || '/tmp';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 860 });
  await page.goto(mb.url('/question/research')); await mb.attendre(page, 1500);
  await page.locator('[contenteditable="true"], textarea').first().click();
  await page.keyboard.type('Montre-moi les tendances du chiffre d’affaires de juin 2022 à juin 2023');
  await page.getByText('Créer le plan', { exact: true }).click();
  await page.getByText('découpées par date').waitFor({ timeout: 90000 });
  await mb.attendre(page, 1500);
  if (process.argv[2] !== 'ia') await page.getByRole('switch').uncheck({ force: true });
  await page.getByRole('button', { name: 'Démarrer la recherche' }).click();
  await page.waitForTimeout(20000); await mb.attendre(page, 3000);
  console.log(page.url());
  // le document de synthèse est créé par le serveur sous le nom anglais « Summary » : on le renomme « Résumé »
  const id = page.url().match(/research\/(\d+)/)[1];
  const ex = await mb.api('GET', '/exploration/' + id);
  if (ex.document && ex.document.id) await mb.api('PUT', '/document/' + ex.document.id, { name: 'Résumé' });
  await page.reload(); await mb.attendre(page, 3000);
  await page.mouse.move(1290, 880); await page.waitForTimeout(500);
  await page.screenshot({ path: SC + '/rr1.png' });
  if (process.argv[3] === 'go') {
    const hb = await page.getByTestId('app-bar').boundingBox();
    await mb.capturer(page, { x: 10, y: hb.y + hb.height + 10, width: 1280, height: 860 - (hb.y + hb.height + 10) }, LOC);
    console.log(mb.comparer(LOC));
  }
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
