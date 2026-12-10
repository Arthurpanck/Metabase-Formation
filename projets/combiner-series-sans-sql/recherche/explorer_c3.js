// Méthode C : ordre retenu = Empiler, puis Clients -> courbe pointillée, axe « Droite » forcé ; titres d'axes.
require('./commun')(process.argv[2], async ({ p, cap, ids, B }) => {
  await p.goto(`${B}/question/${ids.c_sumif}`); await p.waitForTimeout(5000);
  await p.getByTestId('viz-settings-button').click(); await p.waitForTimeout(1500);
  await p.getByRole('tab', { name: 'Affichage' }).click(); await p.waitForTimeout(800);
  await p.getByText('Empiler', { exact: true }).click(); await p.waitForTimeout(1200);
  await p.getByRole('tab', { name: 'Données' }).click(); await p.waitForTimeout(800);
  const item = p.getByRole('button', { name: /^grabber icon #[0-9A-F]{6} Clients( chevrondown icon)? ellipsis icon close icon$/ });
  await item.getByRole('button', { name: 'ellipsis icon' }).click(); await p.waitForTimeout(1000);
  const d = p.getByRole('dialog').filter({ visible: true }).last();
  await d.getByRole('button', { name: 'line icon' }).click(); await p.waitForTimeout(1000);
  await cap('popover_ligne');
  const boutons = await d.getByRole('button').evaluateAll(es => es.map(e => (e.getAttribute('aria-label') || '') + '|' + (e.innerText || '').trim()));
  console.log('boutons popover', boutons.join(' ; '));
  await d.getByRole('button', { name: 'Droite', exact: true }).click(); await p.waitForTimeout(1500); await cap('droite');
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  await p.getByRole('tab', { name: 'Axes' }).click(); await p.waitForTimeout(1200); await cap('axes');
  const txt = await p.locator('[role=tabpanel]').filter({ visible: true }).first().innerText().catch(() => '');
  console.log('axes :', txt.replace(/\n/g, ' | '));
  await p.evaluate(() => { const e = [...document.querySelectorAll('[role=tabpanel]')].find(x => x.offsetParent); if (e) e.scrollTop = 2000; });
  await cap('axes_bas');
});
