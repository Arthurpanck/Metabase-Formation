// brouillon d'exploration
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  return {
    async a_explore() {
      const page = P();
      await page.goto(M.cfg.base + '/dashboard/1');
      await page.getByTestId('dashcard').first().waitFor({ timeout: 30000 });
      await sleep(2000);
      await page.getByRole('tab', { name: 'Données démographiques' }).click();
      await sleep(2000);
      await clickAt(1, page.getByText('Lieu', { exact: true }).first(), { dur: 0.3 });
      await clickAt(2, page.getByRole('checkbox', { name: 'AK' }), { dur: 0.3 });
      await clickAt(3, page.getByRole('button', { name: 'Ajouter un filtre' }), { dur: 0.3 });
      await sleep(3000);
      await shot('filtre_ak');
      await M.moveTo(1300, 300, 0.1);
      for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 120); await sleep(50); }
      await sleep(800);
      await shot('bas');
      const lien = page.getByTestId('dashcard').filter({ hasText: 'Collection de tableaux de bord' });
      log('lien', await lien.count(), JSON.stringify(await lien.boundingBox()));
      const a = lien.getByRole('link').first();
      log('a', await a.count(), await a.getAttribute('href').catch(() => '?'));
      await hoverAt(4, a, { dur: 0.3 });
      await sleep(800);
      await shot('survol_lien');
      await clickAt(5, a, { dur: 0.3 });
      await sleep(3000);
      await shot('collection');
      log('url', page.url());
      await M.dump();
    },
  };
};
