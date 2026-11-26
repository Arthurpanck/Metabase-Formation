require('./_sankey.js').sankey('docs/latest/questions/images/sankey-data-options.png', { onglet: 'Données',
  vs: { 'sankey.node_align': 'left', 'sankey.edge_color': 'source' }, largeur: 1500, hauteur: 650, w: 1468, h: 589,
  action: async page => { await page.getByTestId('chartsettings-sidebar').getByTestId('chart-setting-select').nth(2).click(); await page.waitForTimeout(800); } }).catch(e => { console.error(e); process.exit(1); });
