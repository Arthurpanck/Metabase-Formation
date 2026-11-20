// exploration provisoire
module.exports = (M) => {
  const { shot, sleep } = M; const P = () => M.page;
  return {
    async explo() {
      await P().getByText(/^Un aperçu de/).first().waitFor({ timeout: 20000 }).catch(() => {});
      await shot('accueil');
      await P().getByRole('button', { name: /Nouveau/ }).first().click(); await sleep(500); await shot('menu_nouveau');
      await P().getByRole('menuitem', { name: /SQL/ }).first().click(); await sleep(1500);
      await P().locator('.cm-content').first().waitFor(); await shot('editeur');
      await P().locator('.cm-content').first().click();
      await P().keyboard.insertText('SELECT\n  *\nFROM\n  PRODUCTS\nWHERE\n  CATEGORY = {{CATEGORY}}');
      await sleep(1500); await shot('variable');
      await M.dump();
    }
  };
};
