// Passe 1 (sans rien valider côté serveur) : accueil, langue, formulaire utilisateur vide. Instance vierge 3004.
const mb = require('../../mb.js');
const S = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
const CAPT = process.argv[2] === 'capturer';
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 792, sessionId: 'aucune' });
  page.setDefaultTimeout(90000);
  await page.goto(mb.url('/setup')); await mb.attendre(page, 2500);
  await page.screenshot({ path: S + 'p1_accueil.png' });
  if (CAPT) await mb.capturer(page, null, 'docs/latest/getting-started/images/WelcomeScreen.png');
  console.log((await page.locator('body').innerText()).slice(0, 500));
  await page.getByRole('button', { name: /C’est parti|Let's get started/ }).click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: S + 'p1_langue.png', fullPage: true });
  console.log('---', (await page.locator('main, body').first().innerText()).slice(0, 1500));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
