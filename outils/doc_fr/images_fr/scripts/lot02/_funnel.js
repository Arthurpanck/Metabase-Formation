// node _funnel.js <cas>
const { mb, carte } = require('./_c.js');
const P = 'docs/latest/questions/images/';
const SQL = ["SELECT 'Leads' AS \"Stage\", 3901 AS \"Opportunities\"", "SELECT 'Qualification', 3714", "SELECT 'Prospecting', 3231", "SELECT 'Proposal', 2972", "SELECT 'Negotiation', 1588", "SELECT 'Closed', 737"].join('\nUNION ALL\n');
const CAS = {
  'funnel': { L: 960, H: 700 },
  'read-a-funnel': { L: 1440, H: 1000, survol: 'Proposal' },
  'funnel-settings': { L: 1440, H: 1000, reglages: true, vs: { column_settings: { '["name","Opportunities"]': { scale: 0.001, decimals: 1, prefix: 'Nombre total : ', suffix: 'K' } } } },
};
(async () => {
  const k = process.argv[2], c = CAS[k], LOC = P + k + '.png';
  const card = await carte('Opportunités par étape', 'funnel', SQL, Object.assign({ 'funnel.dimension': 'Stage', 'funnel.metric': 'Opportunities' }, c.vs || {}), 'native');
  const { page, fermer } = await mb.ouvrir({ largeur: c.L, hauteur: c.H });
  await page.goto(mb.url(`/question/${card.id}`));
  await mb.attendre(page, 2000);
  const top = await page.getByTestId('qb-header').boundingBox();
  const foot = await page.getByTestId('view-footer').boundingBox();
  const ban = await page.getByText('Cette question est écrite en SQL.').first().boundingBox().catch(() => null);
  const y = (ban && !c.reglages) ? ban.y + ban.height + 14 : top.y + top.height;
  if (c.survol) {
    const t = await page.getByText(c.survol, { exact: true }).first().boundingBox();
    await page.mouse.move(t.x + t.width - 90, t.y + 520); await page.waitForTimeout(900);
    const pcs = await page.getByText(/76[.,]19/).all(); let pc = null;
    for (const e of pcs) { const b = await e.boundingBox(); if (b && b.y < foot.y && (!pc || b.y > pc.y)) pc = b; }
    for (const e of pcs) console.log(await e.boundingBox(), await e.textContent());
    await page.evaluate(({ pc }) => {
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
      Object.assign(svg.style, { position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '99999' });
      const r = pc.x + pc.width, mk = (t, at) => { const e = document.createElementNS(NS, t); for (const k in at) e.setAttribute(k, at[k]); return e; };
      svg.appendChild(mk('line', { x1: r + 110, y1: pc.y - 45, x2: r - 22, y2: pc.y - 6, stroke: '#7172AD', 'stroke-width': 2 }));
      svg.appendChild(mk('polygon', { points: `${r - 26},${pc.y - 3} ${r - 12},${pc.y - 15} ${r - 16},${pc.y - 4}`, fill: '#7172AD' }));
      document.body.appendChild(svg);
      const d = document.createElement('div'); d.textContent = 'Pourcentage de la première étape';
      Object.assign(d.style, { position: 'fixed', left: (r + 40) + 'px', top: (pc.y - 72) + 'px', color: '#7172AD', font: '15px Lato, sans-serif', zIndex: '99999' });
      document.body.appendChild(d);
    }, { pc });
  } else await page.mouse.move(c.L - 3, y + 3);
  if (c.reglages) {
    await page.getByTestId('viz-settings-button').click(); await mb.attendre(page, 1000);
    await page.getByTestId('settings-Opportunities').click();
    await page.waitForTimeout(900); await page.mouse.move(c.L - 3, c.H - 3);
  }
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await mb.capturer(page, { x: 0, y, width: c.L, height: foot.y - y }, LOC);
  console.log(mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
