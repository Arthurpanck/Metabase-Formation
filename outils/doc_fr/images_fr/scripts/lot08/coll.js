const mb = require('../../mb.js');
(async () => { const c = await mb.api('POST', '/collection', { name: 'Lot 08 – Administration', parent_id: null }); console.log(c.id); })();
