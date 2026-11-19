/** Brouillon d'exploration (sera remplacé par le scénario minuté). */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, moveTo, sleep, log } = M;
  const P = () => M.page;
  const pop = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  return {
    async explo() {
      const page = P();
      await page.getByRole('button', { name: 'Nouveau' }).first().waitFor({ timeout: 30000 });
      await shot('accueil');
      await clickAt(1, page.getByRole('button', { name: 'Nouveau' }).first());
      await clickAt(2, page.getByRole('menuitem', { name: 'Question' }));
      await sleep(1500); await shot('donnees');
      await clickAt(3, page.getByText('Sample Database', { exact: true }).first()).catch(e => log('pas de SD', e.message));
      await sleep(800); await shot('sd');
      await clickAt(4, page.getByText('Orders', { exact: true }).first());
      await sleep(1500); await shot('editeur');
      await clickAt(5, page.getByText('Choisissez une fonction ou une métrique'));
      await shot('fonctions');
      await clickAt(6, pop().getByRole('option', { name: /^Somme de/ }).first());
      await shot('somme');
      await clickAt(7, pop().getByText('Subtotal', { exact: true }).first());
      await clickAt(8, page.getByText('Choisissez une colonne pour regrouper par'));
      await shot('regrouper');
      await hoverAt(9, pop().getByText('Created At', { exact: true }).first());
      await shot('ca_survol');
      await clickAt(10, pop().getByRole('button', { name: 'Compartiment temporel' }).first());
      await shot('compartiments');
      await clickAt(11, pop().getByText('Année', { exact: true }).first());
      await shot('annee');
      const plus = () => page.getByTestId('breakout-step').getByLabel('add icon');
      await clickAt(12, plus());
      await clickAt(13, pop().getByRole('heading', { name: 'Product', exact: true }));
      await shot('product');
      await clickAt(14, pop().getByText('Category', { exact: true }).first());
      await clickAt(15, plus());
      await clickAt(16, pop().getByRole('heading', { name: 'User', exact: true }));
      await shot('user');
      await clickAt(17, pop().getByText('State', { exact: true }).first());
      await shot('trois');
      await clickAt(18, page.getByRole('button', { name: 'Visualiser' }));
      await page.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
      await shot('table');
      await clickAt(19, page.getByText('Visualisation', { exact: true }).last());
      await shot('choix_visu');
      await clickAt(20, page.getByRole('button', { name: 'pivot_table icon' }));
      await sleep(2500); await shot('pivot');
      await clickAt(21, page.getByRole('button', { name: 'gear icon' }).last()).catch(e => log(e.message));
      await sleep(1500); await shot('options');
      const champ = (n) => page.getByRole('button', { name: new RegExp('^grabber icon ' + n) });
      await clickAt(22, champ('User → State').getByRole('button', { name: 'ellipsis icon' }));
      await sleep(800); await shot('options_state');
      await clickAt(23, page.getByText('Lignes', { exact: true }));
      await sleep(500);
      // repli d'un état (bouton « moins » à côté de AK)
      const ak = page.getByTestId('pivot-table').getByText('AK', { exact: true }).first();
      const b = await box(ak);
      await clickAt(24, null, { xy: { x: b.x + 28, y: b.y } });
      await sleep(800); await shot('repli_ak');
      // glisser Created At: Année vers Colonnes (au-dessus de Product → Category)
      const ca = await box(champ('Created At: Année'), 0.1, 0.5);
      const pc = await box(champ('Product → Category'), 0.1, 0.3);
      await moveTo(ca.x, ca.y, 0.1); await page.mouse.down();
      for (let i = 1; i <= 30; i++) { await page.mouse.move(ca.x + (pc.x - ca.x) * i / 30, ca.y + (pc.y - ca.y) * i / 30); await sleep(20); }
      await sleep(300); await shot('glisse'); await page.mouse.up(); await sleep(1500); await shot('depose');
      M.dump && await M.dump();
    },
  };
};
