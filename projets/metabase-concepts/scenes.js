/**
 * « Metabase concepts | Getting started with Metabase » rejoué dans Metabase 0.65 en français.
 * Scénario écrit en trois parties par des sous-agents (une instance Metabase chacun), fusionnées ici :
 *   scenes_a.js  0 → 67,5 s   (tableaux de bord, filtres)               — NOTES_A.md
 *   scenes_b.js  67 → 167,2 s (question, éditeur, SQL, exploration)      — NOTES_B.md
 *   scenes_c.js  167,5 → 291 s (modèles, métriques, collections)        — NOTES_C.md
 * Chaque temps = instant de l'action dans la vidéo d'origine (relevé à 4 images/s).
 *
 * RALENTI DE LISIBILITÉ (playlist Débutant) : etirement.json (écrit par etirement.py) donne la carte de temps
 * origine -> vidéo livrée. Toutes les fonctions horodatées de M passent par cette carte ; dans un passage étiré
 * (pente k > 1), les déplacements du curseur s'allongent (≥ 0,6 s, ≤ 1 s, sans empiéter sur l'action précédente)
 * et chaque clic est précédé d'une pause de 0,35 s (réduite si elle empiète sur le geste suivant). Les déplacements raccourcis faute de place sont signalés (« SERRÉ »).
 */
const fs = require('fs'), path = require('path');
const A = require('./scenes_a.js'), B = require('./scenes_b.js'), C = require('./scenes_c.js');
const PTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'etirement.json'))).points;

function f(t) {
  if (t <= 0) return t;
  for (let i = 1; i < PTS.length; i++) {
    const [o0, n0] = PTS[i - 1], [o1, n1] = PTS[i];
    if (t <= o1) return n0 + (t - o0) * (n1 - n0) / (o1 - o0);
  }
  const [o, n] = PTS[PTS.length - 1]; return n + (t - o);
}
/** pente de la carte juste avant t (sur la durée du déplacement) */
const pente = (t, dur) => { const d = Math.max(dur, 0.2); return (f(t) - f(t - d)) / d; };

// instants (origine) et durées de toutes les actions, relevés au dernier --debug : la pause avant un clic est réduite
// si elle empiétait sur le déplacement suivant
const FACT = path.join(__dirname, 'etirement_actions.json');
let ACTIONS = []; try { ACTIONS = JSON.parse(fs.readFileSync(FACT)); } catch (e) { }

module.exports = (M) => {
  let finPrec = 0;            // fin (temps livré) de l'action précédente : arrivée + pause + clic
  const PAUSE = 350;
  const vues = [];
  const note = (t, dur) => { if (M.DEBUG) { vues.push([t, dur]); fs.writeFileSync(FACT, JSON.stringify(vues)); } };
  const pauseAvant = (t, tn) => {
    const s = ACTIONS.find(([u]) => u > t + 1e-6);
    if (!s) return PAUSE;
    const [u, du] = s, k = pente(u, du);
    const dn = k > 1.05 ? Math.min(1.0, Math.max(du * k, du >= 0.3 ? 0.6 : du)) : du;
    return Math.round(Math.max(100, Math.min(PAUSE, (f(u) - Math.min(dn, 0.6) - tn - 0.12) * 1000)));
  };
  const duree = (t, dur, nom) => {
    const k = pente(t, dur), tn = f(t);
    let voulu = dur;
    if (k > 1.05) voulu = Math.min(1.0, Math.max(dur * k, dur >= 0.3 ? 0.6 : dur));
    const place = tn - finPrec;
    let d = Math.max(0.1, Math.min(voulu, place));
    if (d < Math.min(dur, 0.6) - 0.02) M.log(`SERRÉ ${nom} t=${t} -> ${tn.toFixed(2)} dur ${dur} -> ${d.toFixed(2)}`);
    return { tn, d };
  };
  const W = Object.create(M);
  W.at = (t) => M.at(f(t));
  W.anchor = (t) => M.anchor(f(t));
  W.recaler = (t = 0) => M.recaler(f(t));
  W.clickAt = async (t, loc, o = {}) => {
    note(t, o.dur ?? 0.8);
    const { tn, d } = duree(t, o.dur ?? 0.8, 'clic');
    const p = Math.max(o.pause ?? 100, pauseAvant(t, tn));
    finPrec = tn + p / 1000 + 0.12;
    return M.clickAt(tn, loc, { ...o, dur: d, pause: p });
  };
  W.hoverAt = async (t, loc, o = {}) => {
    note(t, o.dur ?? 0.8);
    const { tn, d } = duree(t, o.dur ?? 0.8, 'survol');
    finPrec = tn;
    return M.hoverAt(tn, loc, { ...o, dur: d });
  };
  W.dragAt = async (t, from, to, dur = 1.0) => {
    note(t, 0.5);
    const k = t > 0 ? pente(t + dur, dur) : 1, dd = k > 1.05 ? Math.min(1.0, dur * k) : dur;
    finPrec = f(t) + 1.05 + dd;
    return M.dragAt(f(t), from, to, dd);
  };
  W.typeLines = (t, lines, ms) => M.typeLines(f(t), lines, ms);
  W.f = f;
  const b = B(W);
  delete b.b_amorce;   // mise en place autonome de la partie B : inutile après la partie A
  return { ...A(W), ...b, ...C(W) };
};
