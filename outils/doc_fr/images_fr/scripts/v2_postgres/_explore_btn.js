const mb = require('../../mb.js');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800, echelle: 1 });
  await page.goto(mb.url('/dashboard/3')); await mb.attendre(page, 2500);
  await page.getByLabel('Modifier le tableau de bord').click(); await mb.attendre(page, 1500);
  await page.getByLabel('Ajouter une action').first().click(); await mb.attendre(page, 1500);
  await page.screenshot({ path: '/tmp/images_fr/v2p_eb0.png' });
  await page.getByText(/Choisir une action|Sélectionner une action|Choisissez une action/).first().click().catch(e => console.log('pas de choix', e.message.slice(0, 80)));
  await mb.attendre(page, 1500);
  await page.screenshot({ path: '/tmp/images_fr/v2p_eb1.png' });
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
