// collection-permissions : fenêtre des autorisations de la collection Canoes (modifications non enregistrées)
// prérequis : node groupes.js creer
const mb = require('../../mb.js');
const LOC = 'cdn.metabase.com/learn/images/guide-to-collection-permissions/collection-permissions-modal.png';
(async () => {
  let c = (await mb.api('GET', '/collection')).find(x => x.name === 'Canoes' && x.location === '/6/');
  if (!c) c = await mb.api('POST', '/collection', { name: 'Canoes', parent_id: 6 });
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 800 });
  await page.goto(mb.url(`/collection/${c.id}/permissions`)); await mb.attendre(page, 1500);
  const dlg = page.getByRole('dialog').last();
  const choisir = async (groupe, actuel, cible) => {
    const ligne = dlg.getByRole('row').filter({ hasText: groupe });
    await ligne.getByText(actuel, { exact: true }).click(); await page.waitForTimeout(600);
    const opts = page.getByRole('option'); console.log(await opts.allInnerTexts());
    await opts.filter({ hasText: cible }).first().click(); await page.waitForTimeout(600);
  };
  await choisir('Tous les utilisateurs', 'Gérer', /Aucun accès/);
  await choisir('Canoes', 'Aucun accès', /Gérer/);
  await choisir('Sailboats', 'Aucun accès', /^Voir/);
  await page.mouse.move(5, 5);
  await mb.capturer(page, dlg, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
