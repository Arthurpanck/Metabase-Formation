// utilitaire : appliquer des autorisations de collection {groupe: {collection: niveau}}
const mb = require('../../mb.js');
module.exports = async function perm(groups) {
  const g = await mb.api('GET', '/collection/graph');
  await mb.api('PUT', '/collection/graph', { revision: g.revision, groups });
};
