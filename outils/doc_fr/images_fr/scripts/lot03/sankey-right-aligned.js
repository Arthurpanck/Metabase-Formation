require('./_sankey.js').sankey('docs/latest/questions/images/sankey-right-aligned.png', { onglet: 'Affichage',
  vs: { 'sankey.node_align': 'right', 'sankey.edge_color': 'source' }, largeur: 1240, hauteur: 540, w: 1200, h: 480 }).catch(e => { console.error(e); process.exit(1); });
