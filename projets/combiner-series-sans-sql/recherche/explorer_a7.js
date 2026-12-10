// Méthode A : un filtre de date du tableau de bord sur la carte combinée (une colonne par source ?).
require('./commun')(process.argv[2], async ({ p, cap, dlg, ids, B }) => {
  await p.goto(`${B}/dashboard/${ids.dashboard}`); await p.waitForTimeout(4000);
  await p.getByRole('button', { name: 'Modifier le tableau de bord' }).click(); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' }).click(); await p.waitForTimeout(800);
  await p.getByText('Sélecteur de date', { exact: true }).click(); await p.waitForTimeout(2000); await cap('filtre_date');
  const carte = p.getByTestId('dashcard').first();
  const sel = carte.getByRole('button').filter({ hasText: /Sélectionner|Created At/ });
  console.log('boutons carte', await carte.getByRole('button').allInnerTexts());
  await sel.first().click(); await p.waitForTimeout(1500); await cap('mapping_1');
  console.log('popover', (await p.getByRole('dialog').filter({ visible: true }).last().innerText().catch(() => '')).replace(/\n/g, ' | ').slice(0, 600));
});
