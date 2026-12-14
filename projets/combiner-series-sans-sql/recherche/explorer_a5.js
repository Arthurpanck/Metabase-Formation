// Méthode A, chemin « Barres » : compatibilité des questions proposées, Clients en courbe pointillée à droite,
// renommage des séries, libellés d'axes, titre ; rendu final sur le tableau de bord.
require('./commun')(process.argv[2], async ({ p, cap, dlg, ids, B }) => {
  await p.goto(`${B}/dashboard/${ids.dashboard}`); await p.waitForTimeout(4000);
  await p.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await p.waitForTimeout(1500);
  const carte = p.getByTestId('dashcard').filter({ hasText: "Chiffre d'affaires par mois et par catégorie" }).first();
  await carte.hover(); await carte.getByRole('img', { name: 'lineandbar icon', exact: true }).click(); await p.waitForTimeout(3000);
  await dlg().getByText('Ajouter plus de données').click(); await p.waitForTimeout(1500);
  const etat = await dlg().getByRole('button', { name: /^table2 icon/ }).evaluateAll(es => es.map(e => e.innerText.trim() + (e.disabled || e.getAttribute('aria-disabled') === 'true' ? ' [DÉSACTIVÉ]' : '')));
  console.log('liste :', etat.join(' ; '));
  await dlg().getByPlaceholder('Rechercher quelque chose').fill('Clients'); await p.waitForTimeout(1500); await cap('recherche_clients');
  await dlg().getByRole('button', { name: 'table2 icon Clients par semaine' }).click(); await p.waitForTimeout(2500); await cap('ajout_semaine');
  await dlg().getByRole('button', { name: 'table2 icon Clients par semaine' }).click(); await p.waitForTimeout(1500);
  await dlg().getByRole('button', { name: 'table2 icon Clients par mois' }).click(); await p.waitForTimeout(2500); await cap('ajout_mois');
  await dlg().getByRole('button', { name: 'Terminé' }).click(); await p.waitForTimeout(1000);
  await dlg().getByRole('button', { name: 'Paramètres', exact: true }).click(); await p.waitForTimeout(2000);
  const bloc = (nom) => dlg().locator(`input[value="${nom}"]`).locator('xpath=ancestor::*[.//*[@aria-label="chevrondown icon" or @aria-label="chevronup icon"]][1]');
  const b = bloc('Clients par mois'); await b.scrollIntoViewIfNeeded(); await b.getByRole('img', { name: /chevron(down|up) icon/ }).click(); await p.waitForTimeout(1000);
  const zone = dlg().locator('input[value="Clients par mois"]').locator('xpath=ancestor::*[.//*[text()="Type d’affichage"]][1]');
  await zone.getByRole('button', { name: 'line icon' }).click(); await p.waitForTimeout(1200);
  await zone.scrollIntoViewIfNeeded(); await cap('clients_ligne_options');
  console.log('options ligne :', (await zone.innerText()).replace(/\n/g, ' | '));
  await zone.getByRole('button', { name: 'Droite' }).click(); await p.waitForTimeout(1200);
  // renommer les séries
  for (const c of ['Doohickey', 'Gadget', 'Gizmo', 'Widget']) {
    const tb = dlg().locator(`input[value="Chiffre d'affaires par mois et par catégorie: ${c}"]`);
    await tb.scrollIntoViewIfNeeded(); await tb.click(); await p.keyboard.press('Control+A'); await p.keyboard.type(c); await p.keyboard.press('Tab'); await p.waitForTimeout(500);
  }
  const tc = dlg().locator('input[value="Clients par mois"]'); await tc.click(); await p.keyboard.press('Control+A'); await p.keyboard.type('Clients'); await p.keyboard.press('Tab'); await p.waitForTimeout(800);
  await cap('series_renommees');
  await dlg().getByRole('tab', { name: 'Axes' }).click(); await p.waitForTimeout(1200);
  console.log('axes :', (await dlg().getByRole('tabpanel').filter({ visible: true }).first().innerText().catch(() => '?')).replace(/\n/g, ' | '));
  await cap('axes');
  await dlg().getByRole('button', { name: 'Sauvegarder', exact: true }).click(); await p.waitForTimeout(2500);
  await p.getByRole('button', { name: 'Sauvegarder', exact: true }).first().click(); await p.waitForTimeout(4000); await cap('tableau_apres');
});
