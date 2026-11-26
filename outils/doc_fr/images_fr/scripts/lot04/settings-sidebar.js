const { mb, LOT, visualiseur } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/settings-sidebar.png';
(async () => {
  const { page, fermer } = await visualiseur({ largeur: 1340, hauteur: 820 });
  const dlg = page.getByRole('dialog').first();
  await dlg.getByRole('button', { name: 'Paramètres' }).click();
  await mb.attendre(page, 1000);
  await mb.capturer(page, dlg, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
