const mb = require('../../mb.js');
const LOC = 'docs/latest/exploration-and-organization/images/edit-an-event.png';
const ids = require('./events-ids.json');
(async () => {
  const { page, fermer } = await mb.ouvrir({ largeur: 1300, hauteur: 760 });
  await page.goto(mb.url(`/collection/${ids.spat}/timelines`));
  await mb.attendre(page, 1500);
  const dlg = page.getByRole('dialog');
  await dlg.getByText('L’anomalie').hover();
  const menus = dlg.getByLabel(/ellipsis|Plus|options/i);
  console.log(await dlg.evaluate(d => [...d.querySelectorAll('button')].map(b => (b.getAttribute('aria-label')||'') + '|' + b.innerText).join(' ; ')));
  const btns = await dlg.locator('button').all();
  // le bouton … de l'événement : celui qui est sur la ligne de l'événement
  const ev = await dlg.getByText('L’anomalie').boundingBox();
  for (const b of btns) { const bb = await b.boundingBox(); if (bb && Math.abs(bb.y - ev.y) < 40 && bb.x > ev.x + 200) { await b.click(); break; } }
  await page.waitForTimeout(600);
  const box = await dlg.boundingBox();
  await mb.capturer(page, { x: box.x - 70, y: Math.max(0, box.y - 50), width: box.width + 140, height: Math.min(760 - Math.max(0, box.y - 50), box.height + 80) }, LOC);
  console.log(box, mb.comparer(LOC));
  await fermer();
})().catch(e => { console.error(e); process.exit(1); });
