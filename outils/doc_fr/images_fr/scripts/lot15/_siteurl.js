// Change temporairement site-url pour que l'aperçu de l'assistant d'intégration se charge (instance partagée : remis aussitôt)
const mb = require('../../mb.js');
module.exports = async function avecSiteUrl(fn) {
  const avant = (await mb.api('GET', '/setting/site-url'));
  await mb.api('PUT', '/setting/site-url', { value: mb.BASE });
  try { return await fn(); } finally { await mb.api('PUT', '/setting/site-url', { value: avant }); console.log('site-url remis à', avant); }
};
