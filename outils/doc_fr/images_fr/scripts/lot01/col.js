const mb = require('../../mb.js');
(async()=>{ const c = await mb.api('POST','/collection',{name:'Captures lot 01', parent_id:null}); console.log(c.id); })();
