require('./_sankey.js').sankey('docs/latest/questions/images/sankey-left-aligned.png', { onglet: 'Affichage',
  vs: { 'sankey.node_align': 'left', 'sankey.edge_color': 'source' }, largeur: 1240, hauteur: 540, w: 1202, h: 482 }).catch(e => { console.error(e); process.exit(1); });
