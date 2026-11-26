// Déclare (ou retire) le faux fournisseur local dans Admin > IA.
//   MB_BASE=http://localhost:3003 node configurer_fournisseur.js on   (faux_fournisseur.js doit écouter sur 4787)
//   MB_BASE=http://localhost:3003 node configurer_fournisseur.js off  (remet l'état initial : aucun fournisseur)
// L'instance doit avoir été démarrée avec MB_LLM_ALLOWED_NETWORKS=allow-all (sinon l'adresse locale est refusée).
// La clé est factice (aucun secret) : le faux serveur accepte n'importe quoi.
const mb = require('../../mb.js');
(async () => {
  if (process.argv[2] === 'off') {
    try { await mb.api('DELETE', '/llm/providers/anthropic'); } catch (e) { console.log('suppression :', e.message.slice(0, 150)); }
    try { await mb.api('PUT', '/setting/llm-metabot-provider', { value: null }); } catch (e) { console.log(e.message.slice(0, 150)); }
  } else {
    try { await mb.api('PUT', '/setting/llm-anthropic-api-base-url', { value: 'http://127.0.0.1:4787' }); } catch (e) { console.log(e.message.slice(0, 150)); }
    await mb.api('PUT', '/llm/providers/anthropic', { config: { 'api-key': 'sk-ant-factice-sans-valeur', 'base-url': 'http://127.0.0.1:4787' } });
    await mb.api('PUT', '/setting/llm-metabot-provider', { value: 'anthropic/claude-sonnet-4-6' });
  }
  console.log(JSON.stringify(await mb.api('GET', '/llm/providers')));
  const p = await mb.api('GET', '/session/properties'); console.log('configuré :', p['llm-metabot-configured?'], p['llm-metabot-provider']);
})().catch(e => { console.error(e); process.exit(1); });
