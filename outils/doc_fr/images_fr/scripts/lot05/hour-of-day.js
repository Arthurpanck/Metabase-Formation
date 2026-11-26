const { ecranCC, mb } = require('./cc.js');
ecranCC('docs/latest/getting-started/images/hour-of-day.png', 1, { largeur: 1450,
  clip: (sb, prev) => ({ x: sb.x - 20, y: sb.y - 205, width: 1400, height: prev.y + prev.height + 10 - (sb.y - 205) }) }).catch(e => { console.error(e); process.exit(1); });
