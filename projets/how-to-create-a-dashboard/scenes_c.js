/**
 * « How to create a dashboard » — PARTIE C (exploration en cours)
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const BASE = () => M.cfg.base;
  const Q = { cumul: 42, nb_comptes: 44, par_mois: 45, offre: 47, ca_cmd: 48, total_cat: 49 };
  const NOM_TDB = "Tableau de bord d'exemple";

  async function api(m, p, data) {
    const r = await P().request.fetch(BASE() + '/api' + p, { method: m, data });
    if (!r.ok()) throw new Error(`${m} ${p} -> ${r.status()} ${(await r.text()).slice(0, 300)}`);
    const t = await r.text(); return t && '{['.includes(t[0]) ? JSON.parse(t) : t;
  }
  const virtuel = (display, vs) => Object.assign({ virtual_card: { archived: false, dataset_query: {}, display, name: null, visualization_settings: {} } }, vs);
  async function chargé() {
    await P().waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
    await sleep(200);
  }

  return {
    async c_amorce() {
      const page = P();
      // récents : visiter les questions (compte neuf)
      for (const id of [Q.ca_cmd, Q.total_cat, Q.cumul, Q.nb_comptes, Q.offre, Q.par_mois]) {
        await page.goto(BASE() + '/question/' + id);
        await page.getByTestId('query-visualization-root').waitFor({ timeout: 30000 }).catch(() => {});
        await chargé();
      }
      // tableau de bord à l'état de fin de la partie B
      const d = await api('POST', '/dashboard', { name: NOM_TDB, collection_id: 5 });
      const dc = (id, tab, card_id, col, row, sx, sy, vs = {}) => ({ id, dashboard_tab_id: tab, card_id, col, row, size_x: sx, size_y: sy, visualization_settings: vs, parameter_mappings: [], series: [] });
      await api('PUT', `/dashboard/${d.id}`, {
        width: 'fixed',
        tabs: [{ id: -1, name: 'Onglet 1' }, { id: -2, name: 'Onglet 2' }],
        dashcards: [
          dc(-1, -1, null, 0, 0, 24, 1, virtuel('heading', { text: 'Analyse des ventes', 'dashcard.background': false })),
          dc(-2, -1, null, 0, 1, 24, 3, virtuel('text', { text: '# titre 1\nCe tableau de bord porte sur les ventes' })),
          dc(-3, -1, Q.nb_comptes, 0, 4, 12, 6),
          dc(-4, -1, Q.ca_cmd, 12, 4, 12, 6),
          dc(-5, -1, Q.total_cat, 0, 10, 12, 6),
          dc(-6, -1, Q.cumul, 12, 10, 12, 6),
          dc(-7, -1, Q.cumul, 0, 16, 12, 5),
          dc(-8, -2, null, 0, 0, 24, 1, virtuel('heading', { text: 'Saisissez votre titre ici', 'dashcard.background': false })),
          dc(-9, -2, Q.offre, 0, 1, 12, 5),
          dc(-10, -2, Q.nb_comptes, 12, 1, 12, 5),
          dc(-11, -2, Q.par_mois, 12, 6, 12, 5),
        ],
      });
      M.idTdb = d.id;
      await page.goto(BASE() + `/dashboard/${d.id}`);
      await page.getByText('Analyse des ventes').first().waitFor({ timeout: 30000 });
      await chargé();
      await shot('lecture');
      await M.dump();
    },

    async c_explore() {
      const page = P();
      const crayon = page.getByLabel('Modifier le tableau de bord').first();
      await crayon.click();
      await sleep(1500);
      await shot('edition');
      await page.getByRole('tab', { name: /Onglet 2/ }).first().click();
      await sleep(1500); await chargé();
      await shot('onglet2');
      await M.dump();
    },
  };
};
