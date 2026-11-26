// Faux fournisseur d'IA local (API Messages d'Anthropic, avec streaming SSE et appels d'outils) pour faire
// produire à Metabot des réponses SCRIPTÉES en français, le temps d'une capture d'écran.
// Aucun secret : n'importe quelle clé est acceptée.
//   node faux_fournisseur.js [port]          (défaut 4787)
// Les réponses viennent de scenario.js (relu à chaque requête : on peut le modifier sans redémarrer).
// Chaque requête reçue est écrite dans $FAUX_LOG (défaut /tmp/faux_fournisseur) pour comprendre ce qu'envoie Metabase.
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = +(process.argv[2] || 4787);
const LOG = process.env.FAUX_LOG || '/tmp/faux_fournisseur';
fs.mkdirSync(LOG, { recursive: true });
let n = 0;

const MODELES = ['claude-sonnet-4-6', 'claude-opus-4-6', 'claude-haiku-4-5'];

function scenario() {
  const f = path.join(__dirname, 'scenario.js');
  delete require.cache[require.resolve(f)];
  return require(f);
}

function envoyerJSON(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'request-id': 'req_faux_' + n });
  res.end(JSON.stringify(obj));
}

const pause = ms => new Promise(r => setTimeout(r, ms));

async function repondreMessages(corps, res) {
  const rep = scenario().repondre(corps) || { blocs: [{ type: 'text', text: 'D’accord.' }] };
  const blocs = rep.blocs;
  const stop = blocs.some(b => b.type === 'tool_use') ? 'tool_use' : 'end_turn';
  const id = 'msg_faux_' + n;
  const usage = { input_tokens: 100, output_tokens: 50, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 };
  blocs.forEach((b, i) => { if (b.type === 'tool_use' && !b.id) b.id = `toolu_faux_${n}_${i}`; });
  if (!corps.stream) {
    return envoyerJSON(res, 200, { id, type: 'message', role: 'assistant', model: corps.model, content: blocs,
      stop_reason: stop, stop_sequence: null, usage });
  }
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  ev('message_start', { message: { id, type: 'message', role: 'assistant', model: corps.model, content: [],
    stop_reason: null, stop_sequence: null, usage: { ...usage, output_tokens: 1 } } });
  for (let i = 0; i < blocs.length; i++) {
    const b = blocs[i];
    if (b.type === 'text') {
      ev('content_block_start', { index: i, content_block: { type: 'text', text: '' } });
      const morceaux = b.text.match(/[\s\S]{1,24}/g) || [''];
      for (const m of morceaux) { ev('content_block_delta', { index: i, delta: { type: 'text_delta', text: m } }); await pause(rep.delai ?? 15); }
    } else if (b.type === 'thinking') {
      ev('content_block_start', { index: i, content_block: { type: 'thinking', thinking: '', signature: '' } });
      ev('content_block_delta', { index: i, delta: { type: 'thinking_delta', thinking: b.thinking } });
      ev('content_block_delta', { index: i, delta: { type: 'signature_delta', signature: 'faux' } });
    } else if (b.type === 'tool_use') {
      ev('content_block_start', { index: i, content_block: { type: 'tool_use', id: b.id, name: b.name, input: {} } });
      const js = JSON.stringify(b.input || {});
      for (const m of js.match(/[\s\S]{1,60}/g) || ['']) ev('content_block_delta', { index: i, delta: { type: 'input_json_delta', partial_json: m } });
    }
    ev('content_block_stop', { index: i });
  }
  ev('message_delta', { delta: { stop_reason: stop, stop_sequence: null }, usage: { output_tokens: 50 } });
  ev('message_stop', {});
  res.end();
}

http.createServer((req, res) => {
  let donnees = '';
  req.on('data', c => donnees += c);
  req.on('end', async () => {
    n++;
    let corps = {};
    try { corps = donnees ? JSON.parse(donnees) : {}; } catch {}
    const nom = `${String(n).padStart(4, '0')}_${req.method}_${req.url.replace(/[^a-z0-9]+/gi, '_')}.json`;
    fs.writeFileSync(path.join(LOG, nom), JSON.stringify({ url: req.url, method: req.method, headers: req.headers, corps }, null, 1));
    console.log(new Date().toISOString(), req.method, req.url, corps.stream ? 'stream' : '', (corps.tools || []).length + ' outils');
    try {
      if (req.method === 'GET' && /\/models\/?([?].*)?$/.test(req.url)) {
        return envoyerJSON(res, 200, { data: MODELES.map(id => ({ type: 'model', id, display_name: id, created_at: '2026-01-01T00:00:00Z' })),
          has_more: false, first_id: MODELES[0], last_id: MODELES[MODELES.length - 1] });
      }
      if (req.method === 'GET' && /\/models\/([^/?]+)/.test(req.url)) {
        const id = req.url.match(/\/models\/([^/?]+)/)[1];
        return envoyerJSON(res, 200, { type: 'model', id, display_name: id, created_at: '2026-01-01T00:00:00Z' });
      }
      if (req.method === 'POST' && /\/messages\/count_tokens/.test(req.url)) return envoyerJSON(res, 200, { input_tokens: 100 });
      if (req.method === 'POST' && /\/messages/.test(req.url)) return await repondreMessages(corps, res);
      envoyerJSON(res, 404, { type: 'error', error: { type: 'not_found_error', message: 'inconnu : ' + req.url } });
    } catch (e) {
      console.error(e);
      try { envoyerJSON(res, 500, { type: 'error', error: { type: 'api_error', message: String(e) } }); } catch {}
    }
  });
}).listen(PORT, '127.0.0.1', () => console.log('faux fournisseur sur', PORT));
