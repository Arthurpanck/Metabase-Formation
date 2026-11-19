// exploration provisoire 2
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  async function api(method, chemin, data) {
    const r = await P().request.fetch(M.cfg.base + '/api' + chemin, { method, data });
    if (!r.ok()) throw new Error(`${method} ${chemin} -> ${r.status()} ${(await r.text()).slice(0, 300)}`);
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  const virt = (display, text) => ({ text, 'dashcard.background': display === 'heading' ? false : undefined,
    virtual_card: { name: null, display, visualization_settings: {}, archived: false, dataset_query: {} } });
  let DID;
  return {
    async b_amorce() {
      const page = P();
      const d = await api('POST', '/dashboard', { name: "Tableau de bord d'exemple", collection_id: 5 });
      DID = d.id;
      await api('PUT', `/dashboard/${d.id}`, { dashcards: [
        { id: -5, card_id: null, col: 0, row: 0, size_x: 24, size_y: 1, visualization_settings: virt('heading', 'Analyse des ventes') },
        { id: -6, card_id: null, col: 0, row: 1, size_x: 24, size_y: 3, visualization_settings: virt('text', '# titre 1\nCe tableau de bord porte sur les ventes') },
        { id: -1, card_id: 44, col: 0, row: 4, size_x: 12, size_y: 6 },
        { id: -2, card_id: 48, col: 12, row: 4, size_x: 12, size_y: 6 },
        { id: -3, card_id: 49, col: 0, row: 10, size_x: 12, size_y: 6 },
        { id: -4, card_id: 42, col: 12, row: 10, size_x: 12, size_y: 6 } ], tabs: [] });
      for (const q of [45, 47, 44, 48, 49, 42]) { await page.goto(M.cfg.base + `/question/${q}`); await page.locator('[data-testid="query-visualization-root"], .Visualization, [data-testid="visualization-root"]').first().waitFor({ timeout: 30000 }).catch(() => {}); await sleep(800); }
      await page.goto(M.cfg.base + `/dashboard/${d.id}`);
      await page.getByTestId('dashcard').nth(3).waitFor({ timeout: 30000 });
      await sleep(1000);
      await page.getByLabel('Modifier le tableau de bord').click();
      await sleep(1500); await shot('edition');
    },
    async b_explo() {
      const page = P();
      const sect = page.getByRole('button', { name: 'Ajouter une section' });
      await hoverAt(1, sect); await shot('survol_section');
      await clickAt(2, sect); await shot('menu_section'); await M.dump();
      await page.mouse.click(700, 300); await sleep(600); await shot('menu_ferme');
      const plus = page.getByRole('button', { name: 'Créer un nouvel onglet' });
      await hoverAt(3, plus); await shot('survol_plus');
      await clickAt(4, plus); await sleep(800); await shot('onglet2');
      await clickAt(5, sect); await shot('menu_section2');
      const grille = page.getByRole('menu', { name: 'Ajouter une section' }).getByRole('menuitem', { name: 'Grille de KPI' });
      await hoverAt(6, grille); await shot('survol_grille');
      await clickAt(7, grille); await sleep(1000); await shot('section'); await M.dump();
      for (const c of await page.getByTestId('dashcard').all()) log('card', JSON.stringify(await c.boundingBox()), (await c.innerText()).replace(/\n/g,' / ').slice(0,80));
      log('focus', await page.evaluate(() => document.activeElement && (document.activeElement.tagName + ' ' + document.activeElement.getAttribute('placeholder'))));
      await page.keyboard.type('Saisissez votre titre ici', { delay: 30 }); await sleep(300); await shot('titre_section');
      const sel = page.getByTestId('dashcard').getByRole('button', { name: /Sélectionner une question/ });
      log('nb sel', await sel.count());
      const dlg = () => page.getByRole('dialog', { name: 'Choisissez par quoi vous voulez remplacer ceci' });
      const cartes = page.getByTestId('dashcard');
      const choisir = async (i, nom, t) => {
        await clickAt(t, cartes.nth(i).getByRole('button', { name: 'Sélectionner une question' }));
        await sleep(1200); await shot('modale_' + i);
        await clickAt(t + 1, dlg().getByText(nom, { exact: true }));
        await sleep(1500); await shot('choisi_' + i);
      };
      await choisir(1, 'Nombre cumulé de comptes', 10);
      await choisir(2, 'Nombre de comptes', 12);
      await choisir(4, 'Commandes par mois', 14);
      await choisir(3, 'Offre', 16);
      for (const c of await page.getByTestId('dashcard').all()) log('card', JSON.stringify(await c.boundingBox()), (await c.innerText()).replace(/\n/g,' / ').slice(0,60));
      const filtre = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      await hoverAt(18, filtre); await shot('survol_filtre');
      await clickAt(19, filtre); await sleep(800); await shot('popover_filtre'); await M.dump();
      await page.keyboard.press('Escape'); await sleep(600); await shot('filtre_ferme');
      const larg = page.getByRole('button', { name: 'Basculer la largeur' });
      await hoverAt(20, larg); await shot('survol_largeur');
      await clickAt(21, larg); await sleep(1200); await shot('largeur1');
      const sw = page.getByRole('dialog', { name: 'Basculer la largeur' }).getByRole('switch', { name: 'Pleine largeur' });
      const piste = page.getByRole('dialog', { name: 'Basculer la largeur' }).locator('label').first();
      log('piste', JSON.stringify(await piste.boundingBox()));
      await hoverAt(22, piste); await shot('survol_switch');
      await clickAt(23, piste); await sleep(1500); await shot('pleine_largeur');
      log('checked', await sw.isChecked().catch(e => e.message));
      log('piste2', JSON.stringify(await piste.boundingBox()));
      await clickAt(24, piste); await sleep(1500); await shot('largeur_normale');
      log('checked', await sw.isChecked().catch(e => e.message));
      const cumul = page.getByTestId('dashcard').filter({ hasText: 'Nombre cumulé de comptes' });
      await hoverAt(25, cumul); await sleep(500); await shot('survol_carte'); await M.dump();
      const dep = cumul.getByLabel(/onglet/i).first();
      log('dep', await dep.count(), JSON.stringify(await dep.boundingBox().catch(() => null)));
      await hoverAt(26, dep); await sleep(500); await shot('survol_deplacer');
      await clickAt(27, dep); await sleep(800); await shot('menu_deplacer'); await M.dump();
      await clickAt(28, page.getByRole('menuitem', { name: 'Onglet 1' })); await sleep(300); await shot('deplace'); await sleep(1500); await shot('deplace2');
      await M.dump();
      for (const c of await page.getByTestId('dashcard').all()) log('card', JSON.stringify(await c.boundingBox()), (await c.innerText()).replace(/\n/g,' / ').slice(0,60));
      await page.getByRole('tab', { name: 'Onglet 1' }).click(); await sleep(2000); await shot('onglet1');
      await page.mouse.wheel(0, 900); await sleep(1000); await shot('onglet1_bas');
      await page.getByRole('button', { name: 'Sauvegarder', exact: true }).click(); await sleep(2500);
      const d = await api('GET', `/dashboard/${DID}`);
      log('tabs', JSON.stringify(d.tabs.map(t => [t.id, t.name, t.position])), 'width', d.width);
      for (const c of d.dashcards) log('dc', c.id, c.card_id, c.col, c.row, c.size_x, c.size_y, c.dashboard_tab_id, (c.visualization_settings.text || c.visualization_settings.virtual_card?.display || '').slice(0,40));
        },
  };
};
