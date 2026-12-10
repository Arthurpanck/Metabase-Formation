// Méthode A (suite de a5) : titre de la carte, libellés d'axes, puis filtre de date du tableau de bord relié aux deux sources.
require('./commun')(process.argv[2], async ({ p, cap, dlg, ids, B }) => {
  await p.goto(`${B}/dashboard/${ids.dashboard}`); await p.waitForTimeout(4000);
  await p.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await p.waitForTimeout(1500);
  const carte = p.getByTestId('dashcard').first();
  await carte.hover(); await carte.getByRole('img', { name: 'lineandbar icon', exact: true }).click(); await p.waitForTimeout(3000);
  const titre = dlg().getByRole('textbox', { name: 'Ajouter un titre' });
  await titre.click(); await p.keyboard.press('Control+A'); await p.keyboard.type('Chiffre d\'affaires et clients par mois'); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  await dlg().getByRole('button', { name: 'Paramètres', exact: true }).click(); await p.waitForTimeout(1500);
  await dlg().getByRole('tab', { name: 'Axes' }).click(); await p.waitForTimeout(800);
  const g = dlg().getByRole('textbox', { name: 'Libellé de l’axe gauche' }); await g.click(); await p.keyboard.type("Chiffre d'affaires"); await p.keyboard.press('Tab');
  const d = dlg().getByRole('textbox', { name: 'Libellé de l’axe droit' }); await d.click(); await p.keyboard.press('Control+A'); await p.keyboard.type('Nombre de clients'); await p.keyboard.press('Tab');
  await p.waitForTimeout(1200); await cap('titre_axes');
  await dlg().getByRole('button', { name: 'Sauvegarder', exact: true }).click(); await p.waitForTimeout(2500);
  await cap('edition_apres_visualiseur');
  // filtre de date
  await p.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' }).click(); await p.waitForTimeout(1000); await cap('menu_filtre');
  await p.getByText('Date', { exact: true }).first().click().catch(e => console.log('date', e.message.split('\n')[0])); await p.waitForTimeout(1500);
  await cap('filtre_date');
  const sel = carte.getByText(/Sélectionner/).first();
  console.log('sélecteur carte combinée', await sel.count());
  await sel.click().catch(e => console.log('sel', e.message.split('\n')[0])); await p.waitForTimeout(1500); await cap('mapping_combinee');
});
