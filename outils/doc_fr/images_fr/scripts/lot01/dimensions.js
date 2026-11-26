// ajoute des dimensions liées (Products, People) aux métriques du lot01 via l'onglet Dimensions
const { mb } = require('./commun.js');
const ids = require('./metriques-ids.json');
(async () => {
  for (const [id, noms] of [[ids.commandes, ['Category', 'Title', 'Vendor', 'State']], [ids.ca, ['Category', 'Title', 'Vendor', 'State']], [ids.panier, ['Category', 'Title', 'Vendor']], [ids.avis, ['Category', 'Title', 'Vendor']]]) {
    const { page, fermer } = await mb.ouvrir({ largeur: 1400, hauteur: 900 });
    await page.goto(mb.url(`/metric/${id}`)); await mb.attendre(page);
    await page.getByText('Dimensions', { exact: true }).click(); await page.waitForTimeout(1200);
    await page.getByText('Dimensions disponibles').click(); await page.waitForTimeout(1200);
    const panneau = page.getByText('Ajouter des dimensions disponibles').locator('xpath=ancestor::*[.//input][1]');
    for (const n of noms) {
      const s = panneau.getByPlaceholder('Rechercher…');
      await s.fill(n); await page.waitForTimeout(700);
      const it = panneau.getByText(n, { exact: true });
      const c = await it.count(); if (c) { await it.first().click(); await page.waitForTimeout(500); } else console.log('absent', id, n);
    }
    await page.getByRole('button', { name: 'Terminé' }).click(); await mb.attendre(page, 1000);
    await page.screenshot({ path: `/tmp/images_fr/l01_dim${id}.png` });
    await fermer();
  }
})().catch(e => { console.error(e); process.exit(1); });
