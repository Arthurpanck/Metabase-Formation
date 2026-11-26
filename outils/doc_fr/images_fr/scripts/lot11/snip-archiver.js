// archive l'extrait SQL créé pour snippet-example (les extraits ne sont pas rangés dans une collection)
const mb = require('../../mb.js');
(async () => { for (const s of (await mb.api('GET', '/native-query-snippet')).filter(s => s.name === 'Commandes et produits')) { await mb.api('PUT', `/native-query-snippet/${s.id}`, { archived: true }); console.log('archivé', s.id); } })();
