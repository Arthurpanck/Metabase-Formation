// Méthode A : réglages de séries dans le visualiseur (Clients en courbe, axe de droite ; catégories en barres empilées).
require('./commun')(process.argv[2], async ({ p, cap, dlg, ids, B }) => {
  await p.goto(`${B}/dashboard/${ids.dashboard}`); await p.waitForTimeout(4000);
  await p.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await p.waitForTimeout(1500);
  const carte = p.getByTestId('dashcard').filter({ hasText: "Chiffre d'affaires par mois et par catégorie" }).first();
  await carte.hover(); await carte.getByRole('img', { name: 'lineandbar icon', exact: true }).click(); await p.waitForTimeout(3000);
  await dlg().getByText('Ajouter plus de données').click(); await p.waitForTimeout(1500);
  await dlg().getByRole('button', { name: 'table2 icon Clients par mois' }).click(); await p.waitForTimeout(2500);
  await dlg().getByRole('button', { name: 'Terminé' }).click(); await p.waitForTimeout(1000);
  await dlg().getByRole('img', { name: 'Combiné', exact: true }).click(); await p.waitForTimeout(2000);
  await dlg().getByRole('button', { name: 'Paramètres', exact: true }).click(); await p.waitForTimeout(2000);
  const ligne = (nom) => dlg().getByRole('textbox').filter({ hasText: '' }).locator(`xpath=self::*[@value="${nom}"]`);
  const chevron = async (nom) => { const tb = dlg().locator(`input[value="${nom}"]`); await tb.scrollIntoViewIfNeeded();
    await tb.locator('xpath=ancestor::*[.//*[@aria-label="chevrondown icon"]][1]').getByRole('img', { name: 'chevrondown icon' }).click(); await p.waitForTimeout(1200); };
  await chevron('Clients par mois'); await cap('serie_clients');
  console.log((await dlg().locator('body, *').first().innerText()).slice(0, 0));
});
