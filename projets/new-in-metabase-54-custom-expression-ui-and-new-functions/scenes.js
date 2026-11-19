// exploration provisoire 2
module.exports = (M) => {
  const { shot, sleep, dump, log } = M;
  return {
    async explo() {
      const page = M.page;
      await sleep(2000);
      await page.getByRole('button', { name: /Colonne personnalisée/ }).first().click(); await sleep(800);
      await page.getByRole('button', { name: 'Combiner des colonnes' }).click(); await sleep(800); await shot('combiner'); await dump();
      await page.getByRole('button', { name: 'Terminé' }).last().click(); await sleep(800); await shot('combine_fait'); await dump();
      await page.getByLabel('Navigateur de fonctions').click(); await sleep(1000); await shot('navigateur'); await dump();
      // se placer avant [Abonnés] et taper text(
      const ed = page.locator('.cm-content').first();
      log('texte', await ed.innerText());
      await ed.click(); await page.keyboard.press('End'); await sleep(200);
      await shot('fin');
    },
  };
};
