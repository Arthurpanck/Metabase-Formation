// Méthode C : réglages (empiler, Clients en courbe à droite, pointillés, titres d'axes), puis aspect final.
require('./commun')(process.argv[2], async ({ p, cap, dlg, ids, B }) => {
  await p.goto(`${B}/question/${ids.c_sumif}`); await p.waitForTimeout(5000);
  await p.getByTestId('viz-settings-button').click(); await p.waitForTimeout(1500); await cap('reglages');
  const tabs = await p.getByRole('tab').allInnerTexts(); console.log('onglets', tabs);
  const item = p.getByRole('button', { name: /^grabber icon #[0-9A-F]{6} Clients( chevrondown icon)? ellipsis icon close icon$/ });
  console.log('listitem Clients', await item.count());
  await item.getByRole('button', { name: 'ellipsis icon' }).click(); await p.waitForTimeout(1200); await cap('serie_clients');
  const d = p.getByRole('dialog').filter({ visible: true }).last();
  await d.getByRole('button', { name: 'line icon' }).click(); await p.waitForTimeout(1500); await cap('clients_courbe');
  console.log('textes popover', (await d.innerText()).replace(/\n/g, ' | '));
  await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  await p.getByRole('tab', { name: 'Affichage' }).click(); await p.waitForTimeout(1200); await cap('affichage');
  await p.getByText('Empiler', { exact: true }).click(); await p.waitForTimeout(1500); await cap('empile');
  await p.getByRole('tab', { name: 'Axes' }).click(); await p.waitForTimeout(1200); await cap('axes');
  console.log('axes', (await p.getByRole('tabpanel').innerText()).replace(/\n/g, ' | '));
});
