// Réponses scriptées du faux fournisseur (relu à chaque requête).
// repondre(corps) -> { blocs: [...] } au format Anthropic (text, tool_use).
// - Appels « structured_output » (titre de conversation, suggestions de prompts) : réponse directe.
// - Conversation de Metabot : on reconnaît la question de l'utilisateur, puis on joue l'étape n
//   (n = nombre de réponses de l'assistant depuis cette question : 0 = premier appel, 1 = après le 1er résultat d'outil…).

const texte = t => ({ type: 'text', text: t });
const outil = (name, input) => ({ type: 'tool_use', name, input });

function blocsTexte(m) {
  if (typeof m.content === 'string') return [m.content];
  return m.content.filter(c => c.type === 'text').map(c => c.text);
}
// Dernier message utilisateur « humain » (pas un résultat d'outil) et le nombre de tours d'assistant depuis.
function etat(corps) {
  const ms = corps.messages || [];
  for (let i = ms.length - 1; i >= 0; i--) {
    const m = ms[i];
    if (m.role === 'user' && blocsTexte(m).join('').trim() && !(Array.isArray(m.content) && m.content.some(c => c.type === 'tool_result'))) {
      return { question: blocsTexte(m).join('\n'), etape: ms.slice(i + 1).filter(x => x.role === 'assistant' && !(Array.isArray(x.content) && x.content.length && x.content.every(c => c.type === 'tool_use' && /^skill_preload/.test(c.id)))).length, i };
    }
  }
  return { question: '', etape: 0 };
}
// Résultats d'outils reçus depuis la question (texte brut concaténé), pour y lire un identifiant.
function resultats(corps) {
  const out = [];
  for (const m of corps.messages || []) if (Array.isArray(m.content)) for (const c of m.content) if (c.type === 'tool_result') {
    out.push(typeof c.content === 'string' ? c.content : JSON.stringify(c.content));
  }
  return out;
}

// ---------- suggestions de prompts (Admin > IA > Régénérer) ----------
function suggestions(prompt) {
  if (/Metric: Revenue/.test(prompt)) return ['Tendance du chiffre d’affaires sur les 6 derniers mois', 'Chiffre d’affaires par catégorie de produit'];
  if (/Metric: Number of Orders/.test(prompt)) return ['Nombre de commandes par État', 'Croissance mensuelle des commandes depuis l’an dernier'];
  return ['Nouveaux clients par source d’acquisition', 'Les 10 villes qui comptent le plus de clients'];
}

// ---------- titres de conversation ----------
const TITRES = [
  [/analyse/i, 'Analyse du graphique'],
  [/SQL/i, 'Requête SQL des commandes par catégorie'],
  [/./, 'Nouvelle conversation'],
];

// ---------- scénarios de conversation ----------
// Chaque scénario : { si: RegExp sur la question, etapes: [fonction(corps) -> blocs | blocs] }
const SCENARIOS = (() => { const p = require.resolve('./scenarios_conversation.js'); delete require.cache[p]; return require(p); })();

module.exports.repondre = corps => {
  const tc = corps.tool_choice;
  if (tc && tc.type === 'tool' && tc.name === 'structured_output') {
    const props = Object.keys(corps.tools[0].input_schema.properties || {});
    const { question } = etat(corps);
    if (props.includes('questions')) return { blocs: [outil('structured_output', { questions: suggestions(question) })] };
    if (props.includes('score')) {
      const titre = ((question.match(/## Chart: (.*)/) || [])[1] || 'ce graphique').trim();
      let score = /^Revenue/.test(titre) ? 0.75 : 0.5;
      if (/jour de la semaine/i.test(titre)) score = 0.95;
      return { blocs: [outil('structured_output', { chart_description: `${titre}.`, reasoning: 'Score scripté pour la capture.', score })] };
    }
    if (props.includes('title')) return { blocs: [outil('structured_output', { title: TITRES.find(([r]) => r.test(question))[1] })] };
    return { blocs: [outil('structured_output', {})] };
  }
  const e = etat(corps);
  const sc = SCENARIOS.find(s => s.si.test(e.question));
  if (!sc) return { blocs: [texte('D’accord.')] };
  let pas = sc.etapes[Math.min(e.etape, sc.etapes.length - 1)];
  if (typeof pas === 'function') pas = pas(corps, { ...e, resultats: resultats(corps) });
  if (!pas) pas = [texte('D’accord.')];
  return { blocs: pas, delai: sc.delai };
};
module.exports.aides = { texte, outil, etat, resultats };
