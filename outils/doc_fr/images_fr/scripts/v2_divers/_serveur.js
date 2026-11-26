// Navigateur persistant piloté par HTTP : POST du code JS (corps async avec page, mb, ctx) sur http://localhost:9555
// Lancer : MB_BASE=http://localhost:3004 node _serveur.js   (en arrière-plan)
const http = require('http');
const mb = require('../../mb.js');
(async () => {
  const { page, ctx, browser } = await mb.ouvrir({ largeur: 1440, hauteur: 900, sessionId: 'aucune' });
  page.setDefaultTimeout(60000);
  http.createServer((req, res) => {
    let code = ''; req.on('data', d => code += d); req.on('end', async () => {
      try {
        const f = new Function('page', 'mb', 'ctx', 'browser', `return (async () => { ${code} })()`);
        const r = await f(page, mb, ctx, browser);
        res.end(JSON.stringify(r === undefined ? 'ok' : r, null, 1));
      } catch (e) { res.statusCode = 500; res.end(String(e && e.stack || e)); }
    });
  }).listen(9555, () => console.log('prêt'));
})();
