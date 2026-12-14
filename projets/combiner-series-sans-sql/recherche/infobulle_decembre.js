// Contrôle : infobulle du point de décembre (courbe Clients) et de la barre de décembre sur la carte combinée.
const ids = require('../ids.json');
require('./commun')(process.argv[2], async ({ p, cap, B }) => {
  await p.goto(`${B}/dashboard/${ids.dash}`); await p.waitForTimeout(5000);
  const c = p.getByTestId('dashcard').filter({ hasText: "Chiffre d'affaires et clients" }).first();
  const b = await c.boundingBox();
  const pos = (re, z) => p.evaluate(([s, z]) => { const re = new RegExp(s); for (const e of document.querySelectorAll('body *')) {
    const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(); if (!re.test(t)) continue;
    const r = e.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (x < z.xmin || x > z.xmax || y < z.ymin || y > z.ymax) continue; return { x, y }; } return null; }, [re, z]);
  const z = { xmin: b.x, xmax: b.x + b.width, ymin: b.y, ymax: b.y + b.height };
  const jan = await pos('^janvier 2026$', z), oct = await pos('^octobre 2026$', z);
  const y0 = await pos('^0$', { ...z, xmin: b.x + b.width * 0.75 }), y4 = await pos('^400$', { ...z, xmin: b.x + b.width * 0.75 });
  const x = jan.x + 11 * (oct.x - jan.x) / 9, y = y0.y + (y4.y - y0.y) * 0.9;
  await p.mouse.move(x, y + 80, { steps: 10 }); await p.mouse.move(x, y, { steps: 15 }); await p.mouse.move(x + 2, y + 1, { steps: 3 });
  await cap('point_decembre');
  await p.mouse.move(x, y + 200, { steps: 15 }); await p.mouse.move(x + 2, y + 201, { steps: 3 });
  await cap('barre_decembre');
});
