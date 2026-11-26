require('./cc.js').ecranCC('docs/latest/getting-started/images/weeks-since-creation.png', 4, { editer: true, largeur: 1750 }).catch(e => { console.error(e); process.exit(1); });
