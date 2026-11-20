// brouillon d'exploration (sera remplacé)
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, vis } = M;
  const P = () => M.page;
  const pop = () => P().locator('[data-element-id="mantine-popover"], [role="dialog"]').filter({ visible: true }).last();
  return {
    async explo() {
      const page = P();
      await page.goto(M.cfg.base + '/');
      await page.getByRole('button', { name: 'Nouveau' }).first().waitFor({ timeout: 30000 });
      await shot('accueil');
      await clickAt(1, page.getByRole('button', { name: 'Nouveau' }).first());
      await shot('menu');
      await clickAt(2, page.getByRole('menuitem', { name: 'Question' }));
      await sleep(1500); await shot('donnees');
      await clickAt(3, page.getByText('Sample Database', { exact: true }).first());
      await clickAt(4, page.getByText('Accounts', { exact: true }).first());
      await page.getByRole('button', { name: 'Joindre des données' }).waitFor({ timeout: 15000 });
      await shot('editeur');
      await clickAt(5, page.getByRole('button', { name: 'Joindre des données' }));
      await sleep(800); await shot('joindre_liste');
      const people = pop().getByText('People', { exact: true }).first();
      if (!(await vis(people))) await clickAt(5.5, pop().getByText('Sample Database', { exact: true }).first());
      await clickAt(6, people);
      await sleep(1500); await shot('apres_people');
      const ep = pop().getByText('Expression personnalisée', { exact: true });
      await ep.scrollIntoViewIfNeeded();
      await clickAt(7, ep);
      await sleep(1000); await shot('editeur_expr');
      await page.keyboard.type('concat([First', { delay: 40 });
      await sleep(800); await shot('autocomp');
      await M.dump();
    },
  };
};
