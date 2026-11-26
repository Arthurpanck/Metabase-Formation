require('./cc.js').ecranCC('docs/latest/getting-started/images/days-since-creation.png', 3, { editer: true, largeur: 1500 }).catch(e => { console.error(e); process.exit(1); });
