require('./_sankey.js').sankey('docs/latest/questions/images/sankey-gray-edges.png', { onglet: 'Affichage',
  vs: { 'sankey.node_align': 'left', 'sankey.edge_color': 'gray' }, largeur: 1640, hauteur: 520, w: 1619, h: 459 }).catch(e => { console.error(e); process.exit(1); });
