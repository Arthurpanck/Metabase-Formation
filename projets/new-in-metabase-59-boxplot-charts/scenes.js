module.exports = (M) => {
  const { shot, sleep } = M; const P = () => M.page;
  return {
    async explore() {
      await P().evaluate(() => { const f = () => { const b = document.querySelector('[data-testid="app-bar"]'); if (b) b.style.display = 'none'; };
        f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true }); });
      await P().waitForTimeout(4000); await shot('boxplot');
      await P().getByRole('img', { name: /gear icon/ }).last().click();
      await sleep(1000);
      await P().getByRole('radio', { name: 'Affichage' }).or(P().getByRole('tab', { name: 'Affichage' })).first().click();
      await sleep(800);
      await P().getByText('Afficher les valeurs sur les points de données').click();
      await sleep(1200); await shot('valeurs');
      await P().getByText('Tous', { exact: true }).first().click().catch(e => M.log('tous ' + e));
      await sleep(1200); await shot('tous');
      await P().getByText('Min/Max', { exact: true }).click(); await sleep(1000); await shot('minmax');
      await P().getByText('Tous les points', { exact: true }).click(); await sleep(1000); await shot('touspoints');
      await P().mouse.move(900, 400, { steps: 10 }); await sleep(800); await shot('survol');
    },
  };
};
