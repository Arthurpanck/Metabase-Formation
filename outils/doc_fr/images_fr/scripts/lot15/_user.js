// utilisateur non admin du lot 15 (accueil sans éléments récents)
const mb = require('../../mb.js'); const fs = require('fs');
(async () => {
  const F = __dirname + '/user.json';
  let u = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : null;
  if (!u) {
    const pw = 'Lot15-' + Math.random().toString(36).slice(2) + 'Aa1!';
    const r = await mb.api('POST', '/user', { first_name: 'Exemple', last_name: 'Lot15', email: 'exemple.lot15@example.com', password: pw });
    u = { id: r.id, email: r.email, pw };
    await mb.api('PUT', `/user/${r.id}/modal/qbnewb`).catch(() => {});
    await mb.api('PUT', `/user/${r.id}/modal/datasetnewb`).catch(() => {});
  }
  const s = await fetch(mb.BASE + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u.email, password: u.pw }) }).then(r => r.json());
  u.session = s.id; fs.writeFileSync(F, JSON.stringify(u)); console.log(u.id, !!u.session);
})().catch(e => { console.error(e); process.exit(1); });
