// exécute scenes.js d'un projet avec un moteur factice : liste des gestes (type, t, dur, cible)
const path = require('path'), fs = require('fs');
const projet = path.resolve(process.argv[2]);
const log = [];
function P(nom) {
  const f = function () {};
  return new Proxy(f, {
    get(_, k) {
      if (k === 'then') return undefined;
      if (k === Symbol.toPrimitive) return () => +(process.env.PRIM || 0);
      if (k === Symbol.iterator) return function* () {};
      if (k === Symbol.asyncIterator) return undefined;
      if (k === 'length') return 0;
      if (k === 'toString') return () => nom;
      return P(nom + '.' + String(k));
    },
    apply(_, __, args) {
      const a = args.map(x => typeof x === 'string' ? x : (x instanceof RegExp ? String(x) : '')).filter(Boolean).join(',');
      return P(nom + (a ? `(${a})` : '()'));
    },
  });
}
const desc = o => (o && o.toString ? String(o.toString()) : String(o)).replace(/^page\./, '').slice(0, 90);
const page = P('page');
const M = new Proxy({
  page, DEBUG: false, cfg: JSON.parse(fs.readFileSync(path.join(projet, 'config.json'))),
  at: async () => {}, anchor: () => {}, recaler: () => {}, shot: async () => {}, sleep: async () => {}, log: () => {}, dump: async () => {},
  moveTo: async (x, y, dur) => log.push({ g: 'moveTo', t: null, dur }),
  box: async () => ({ x: 0, y: 0 }), vis: async () => false,
  hoverAt: async (t, loc, o = {}) => log.push({ g: 'survol', t, dur: o.dur ?? 0.8, cible: o.xy ? 'xy' : desc(loc) }),
  clickAt: async (t, loc, o = {}) => log.push({ g: 'clic', t, dur: o.dur ?? 0.8, cible: o.xy ? 'xy' : desc(loc) }),
  dragAt: async (t, from, to, dur = 1.0) => log.push({ g: 'glisser', t, dur }),
  typeLines: async (t, lines) => log.push({ g: 'saisie', t, txt: lines.join('|') }),
}, { get(o, k) { return k in o ? o[k] : P('M.' + String(k)); } });
(async () => {
  const mod = require(path.join(projet, 'scenes.js'));
  let sc = typeof mod === 'function' ? mod(M) : mod;
  if (sc && typeof sc.then === 'function') sc = await sc;
  const scenes = sc.scenes || sc;
  for (const [nom, f] of Object.entries(scenes)) {
    if (typeof f !== 'function') continue;
    try { await f(M); } catch (e) { log.push({ g: 'ERREUR', scene: nom, e: String(e).slice(0, 120) }); }
  }
  console.log(JSON.stringify(log));
})();
