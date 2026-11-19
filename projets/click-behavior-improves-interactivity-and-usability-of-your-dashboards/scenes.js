module.exports = (M) => {
  const { shot, clickAt, hoverAt } = M;
  const P = () => M.page;
  const carte = (titre) => P().getByTestId('dashcard').filter({ hasText: titre }).first();
  return {
    async debut() {
      const page = P();
      await page.getByText("Chiffre d'affaires par État").first().waitFor({ timeout: 60000 });
      await M.sleep(3000);
      await shot('depart');
      await clickAt(1, page.getByRole('button', { name: /Modifier le tableau de bord/ }).first());
      await M.sleep(1500);
      await shot('edition');
      const c = carte("Chiffre d'affaires par État");
      await hoverAt(2, c);
      await shot('survol_carte');
      await clickAt(3, c.getByRole('img', { name: 'click icon' }));
      await M.sleep(1000);
      await shot('panneau');
      await clickAt(4, page.getByText(/Mettre à jour un filtre/).first());
      await shot('filtre');
      await clickAt(5, page.getByText('Emplacement', { exact: true }).last());
      await shot('emplacement');
      await clickAt(6, page.getByText('State', { exact: true }).last());
      await shot('state');
      await clickAt(7, page.getByRole('button', { name: 'Sauvegarder' }));
      await page.getByText(/Vous êtes en train d'éditer/).waitFor({ state: 'hidden', timeout: 15000 });
      await M.sleep(2000);
      await shot('sauve');
      const c2 = carte("Chiffre d'affaires par État");
      const paths = c2.locator('svg path');
      const n = await paths.count();
      M.log('paths', n);
      for (let k = 0; k < n; k++) {
        const b = await paths.nth(k).boundingBox();
        if (!b || b.width < 25) continue;
        const pt = await page.evaluate(([bx, by, bw, bh, k]) => {
          const el = document.querySelectorAll('[data-testid=dashcard]');
          return null;
        }, [b.x, b.y, b.width, b.height, k]);
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
        await M.sleep(150);
        const tip = await page.locator('[role=tooltip], .echarts-tooltip, [data-testid*=tooltip]').allInnerTexts().catch(() => []);
        M.log(k, Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height), JSON.stringify(tip).slice(0, 80));
      }
      const tx = await paths.nth(24).boundingBox();
      await clickAt(30, null, { xy: { x: tx.x + tx.width * 0.5, y: tx.y + tx.height * 0.4 } });
      await M.sleep(3000);
      await shot('texas');
    },
  };
};
