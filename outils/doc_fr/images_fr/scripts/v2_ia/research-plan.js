// research-plan.png : Recherche IA, plan créé à partir d'un prompt (réponses scriptées par le faux fournisseur).
const mb = require('../../mb.js');
const LOC = 'docs/latest/ai/images/research-plan.png';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 1000 });
  await page.goto(mb.url('/question/research')); await mb.attendre(page, 1500);
  await page.locator('[contenteditable="true"], textarea').first().click();
  await page.keyboard.type('aide-moi à comprendre le chiffre d’affaires, les commandes et les notes des produits');
  await page.getByText('Créer le plan', { exact: true }).click();
  await page.getByText('J’ai aussi ajouté').waitFor({ timeout: 90000 });
  await mb.attendre(page, 2500);
  console.log(page.url());
  await page.mouse.move(1290, 500); await page.waitForTimeout(400);
  const hb = await page.getByTestId('app-bar').boundingBox();
  await mb.capturer(page, { x: 20, y: hb.y + hb.height + 10, width: 1260, height: 1000 - (hb.y + hb.height + 10) - 20 }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
