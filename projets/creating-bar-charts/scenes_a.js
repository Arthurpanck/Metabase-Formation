// brouillon d'exploration
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, vis, sleep, log, dump } = M;
  const P = () => M.page;
  const resumer = () => P().getByRole('button', { name: /^sum icon Résumer$/ });
  const panneau = () => P().getByRole('complementary').filter({ hasText: 'Résumer par' });
  const pastille = (nom) => panneau().getByRole('button', { name: nom, exact: true }).getByText(nom, { exact: true });
  const pop = () => P().getByRole('dialog').last();
  const item = (txt) => pop().getByText(txt, { exact: true }).first();
  const ligne = (nom) => panneau().getByRole('listitem', { name: nom, exact: true }).first();
  return {
    async a_table() {
      const page = P();
      await page.getByTestId('header-cell').getByText('Category', { exact: true }).waitFor({ timeout: 30000 });
      anchor(0); await shot('table');
      await hoverAt(19.0, resumer(), { dur: 0.8 });
      await clickAt(19.6, resumer(), { dur: 0.2 });
      await panneau().getByText('Regrouper par', { exact: true }).waitFor({ timeout: 15000 });
      await shot('panneau');
      await clickAt(26.75, pastille('Nombre'), { dur: 0.3 });
      await item('Fonctions de base').waitFor({ timeout: 10000 });
      await hoverAt(28.0, item('Nombre de lignes'), { dur: 0.3 });
      await shot('liste');
      await page.keyboard.press('Escape'); await sleep(500); await shot('apres_echap');
      await hoverAt(34.75, ligne('Category').getByText('Category', { exact: true }), { dur: 0.3 });
      await clickAt(35.1, ligne('Category').getByText('Category', { exact: true }), { dur: 0.2 });
      await sleep(3000); await shot('graphique');
      await dump();
    },
  };
};
