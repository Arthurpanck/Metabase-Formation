const mb = require('../../mb.js');
(async () => { const c = await mb.api('POST', '/collection', { name: 'Lot 11 – Analyses Learn', parent_id: null }); console.log(c.id); })();
