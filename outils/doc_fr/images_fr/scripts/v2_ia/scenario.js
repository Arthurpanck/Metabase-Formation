// Réponses scriptées du faux fournisseur. repondre(corps) -> { blocs: [...] } (blocs au format Anthropic).
function dernierTexteUtilisateur(corps) {
  for (let i = corps.messages.length - 1; i >= 0; i--) {
    const m = corps.messages[i];
    if (m.role !== 'user') continue;
    if (typeof m.content === 'string') return m.content;
    const t = m.content.filter(c => c.type === 'text').map(c => c.text).join('\n');
    if (t) return t;
  }
  return '';
}
module.exports.repondre = corps => {
  const q = dernierTexteUtilisateur(corps);
  return { blocs: [{ type: 'text', text: 'Bonjour ! Je suis prêt.' }] };
};
