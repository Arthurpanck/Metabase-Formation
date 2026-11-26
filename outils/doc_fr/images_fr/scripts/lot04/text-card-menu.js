const { mb, LOT, tableau } = require('./commun.js');
const LOC = 'docs/latest/dashboards/images/text-card-menu.png';
(async () => {
  const d = await tableau('Tableau de bord des ventes', []);
  const { page, fermer } = await mb.ouvrir({ largeur: 1440, hauteur: 900 });
  await page.goto(mb.url(`/dashboard/${d.id}`));
  await mb.attendre(page);
  await page.getByLabel('Modifier le tableau de bord').click();
  await page.waitForTimeout(800);
  const btn = page.getByLabel('Ajouter un titre ou une zone de texte');
  await btn.click();
  await btn.hover();
  await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelectorAll('button').forEach(x => { if (/^(Annuler|Sauvegarder|Enregistrer)$/.test(x.innerText.trim())) x.style.visibility = 'hidden'; }));
  const b = await btn.boundingBox();
  await mb.capturer(page, { x: b.x - 70, y: 0, width: 423, height: 221 }, LOC);
  console.log(mb.comparer(LOC), JSON.stringify(b));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
