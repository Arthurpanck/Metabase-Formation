// Méthode A : Clients -> courbe + axe de droite ; Doohickey -> barres ; puis sauvegarde et rendu sur le tableau de bord.
require('./commun')(process.argv[2], async ({ p, cap, dlg, ids, B }) => {
  await p.goto(`${B}/dashboard/${ids.dashboard}`); await p.waitForTimeout(4000);
  await p.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await p.waitForTimeout(1500);
  const carte = p.getByTestId('dashcard').filter({ hasText: "Chiffre d'affaires par mois et par catégorie" }).first();
  await carte.hover(); await carte.getByRole('img', { name: 'lineandbar icon', exact: true }).click(); await p.waitForTimeout(3000);
  await dlg().getByText('Ajouter plus de données').click(); await p.waitForTimeout(1500);
  await dlg().getByRole('button', { name: 'table2 icon Clients par mois' }).click(); await p.waitForTimeout(2500);
  await dlg().getByRole('button', { name: 'Terminé' }).click(); await p.waitForTimeout(1000);
  await dlg().getByRole('img', { name: process.env.TYPE || 'Combiné', exact: true }).click(); await p.waitForTimeout(2000);
  await dlg().getByRole('button', { name: 'Paramètres', exact: true }).click(); await p.waitForTimeout(2000);
  const bloc = (nom) => dlg().locator(`input[value="${nom}"]`).locator('xpath=ancestor::*[.//*[@aria-label="chevrondown icon" or @aria-label="chevronup icon"]][1]');
  const ouvrir = async (nom) => { const b = bloc(nom); await b.scrollIntoViewIfNeeded(); await b.getByRole('img', { name: /chevron(down|up) icon/ }).click(); await p.waitForTimeout(1000); };
  await ouvrir('Clients par mois');
  const zone = dlg().locator('input[value="Clients par mois"]').locator('xpath=ancestor::*[.//*[text()="Type d’affichage"]][1]');
  await zone.getByRole('button', { name: 'line icon' }).click(); await p.waitForTimeout(1200);
  await zone.getByRole('button', { name: 'Droite' }).click(); await p.waitForTimeout(1500);
  await zone.scrollIntoViewIfNeeded(); await cap('clients_courbe_droite');
  const nomD = "Chiffre d'affaires par mois et par catégorie: Doohickey";
  await ouvrir(nomD);
  const zd = dlg().locator(`input[value="${nomD}"]`).locator('xpath=ancestor::*[.//*[text()="Type d’affichage"]][1]');
  await zd.getByRole('button', { name: 'bar icon' }).click(); await p.waitForTimeout(1500); await cap('doohickey_barres');
  await dlg().getByRole('button', { name: 'Sauvegarder', exact: true }).click(); await p.waitForTimeout(2500);
  await p.getByRole('button', { name: 'Sauvegarder', exact: true }).first().click(); await p.waitForTimeout(4000); await cap('tableau_apres');
});
