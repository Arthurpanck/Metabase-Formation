require('./cc.js').ecranCC('docs/latest/getting-started/images/url-path.png', 2, { editer: true, saisie: 'regexextract([Page URL], "/.*")', largeur: 1150 })
  .catch(e => { console.error(e); process.exit(1); });
