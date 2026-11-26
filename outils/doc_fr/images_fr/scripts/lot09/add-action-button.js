const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/action-dashboard/add-action-button.png';
const SC = '/tmp/claude-0/-home-user/d4963da3-2d01-5706-8420-6b0e39418593/scratchpad/';
(async () => {
  const d = await mb.api('POST', '/dashboard', { name: 'Application de comptes', collection_id: 8 });
  console.log(d.id);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 600 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page, 1500);
  await page.getByLabel(/Modifier le tableau de bord/).first().click().catch(e => console.log('no edit btn'));
  await mb.attendre(page, 1000);
  await page.screenshot({ path: SC + 'probe.png' });
  console.log(await page.evaluate(() => [...document.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).filter(Boolean).join(' | ')));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
