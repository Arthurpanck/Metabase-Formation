const mb = require('../../mb.js');
(async () => { const [m, p, b] = process.argv.slice(2); console.log(JSON.stringify(await mb.api(m, p, b ? JSON.parse(b) : undefined), null, 1)); })().catch(e => { console.error(e.message); process.exit(1); });
