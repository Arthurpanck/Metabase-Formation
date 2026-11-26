// Crée (une fois) l'utilisateur non admin du lot 9 et renvoie un identifiant de session
const mb = require('../../mb.js'); const fs = require('fs');
const F = __dirname + '/.utilisateur.json';
module.exports = async function () {
  const email = 'camille.lot09@exemple.fr', password = 'Lot09-Formation!2026';
  let u = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : null;
  if (!u) {
    u = await mb.api('POST', '/user', { first_name: 'Camille', last_name: 'Martin', email, password });
    fs.writeFileSync(F, JSON.stringify({ id: u.id }));
    for (const m of ['qbnewb', 'datasetnewb']) await mb.api('PUT', `/user/${u.id}/modal/${m}`).catch(() => {});
  }
  const r = await fetch(mb.BASE + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: email, password }) });
  const s = await r.json(); if (!s.id) throw new Error(JSON.stringify(s));
  return { id: u.id, sessionId: s.id };
};
