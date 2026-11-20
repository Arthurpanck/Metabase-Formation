(() => {
  const ARROW = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="30" viewBox="0 0 22 30"><path d="M2 1 L2 23 L7.5 18 L11.5 27.5 L15 26 L11 16.8 L18.5 16.8 Z" fill="#000" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  const HAND = `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="30" viewBox="0 0 26 30"><path d="M9 2.2c1.2 0 2 .9 2 2v8.3l.6-.1V9.6c0-1.2.8-2 2-2s2 .8 2 2v3l.5-.1v-1.8c0-1.2.8-2 2-2s2 .8 2 2v2.6l.4-.1c0-1 .8-1.8 1.8-1.8s1.9.8 1.9 1.9v6.4c0 4.6-3 8.3-7.8 8.3h-2.2c-2.8 0-4.6-1.3-6.2-3.6l-4.4-6.3c-.7-1-.5-2.2.4-2.8.9-.6 2-.4 2.7.4L7 17.6V4.2c0-1.1.8-2 2-2z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/><path d="M11.6 14v6M15.6 14v6M19.5 14v6" stroke="#000" stroke-width="1.2" stroke-linecap="round"/></svg>`;
  const make = () => {
    if (document.getElementById('__fakecur')) return;
    const c = document.createElement('div');
    c.id = '__fakecur';
    c.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;transition:none;';
    c.innerHTML = `<div id="__fc_a" style="position:absolute;left:-2px;top:-1px">${ARROW}</div><div id="__fc_h" style="position:absolute;left:-8px;top:-2px;display:none">${HAND}</div>`;
    document.documentElement.appendChild(c);
    let pos = {x: 800, y: 500};
    try { const s = sessionStorage.getItem('__fcpos'); if (s) pos = JSON.parse(s); } catch(e){}
    window.__fcSet(pos.x, pos.y);
  };
  let sc = 1;
  window.__fcSet = (x, y) => {
    const c = document.getElementById('__fakecur'); if (!c) return;
    c.style.transform = `translate(${x}px,${y}px) scale(${sc})`;
    c.dataset.x = x; c.dataset.y = y;
    try { sessionStorage.setItem('__fcpos', JSON.stringify({x, y})); } catch(e){}
    let el = document.elementFromPoint(x, y), hand = false;
    while (el && el !== document.documentElement) {
      const cs = getComputedStyle(el).cursor;
      if (cs === 'pointer') { hand = true; break; }
      if (cs && cs !== 'auto' && cs !== 'default' && cs !== 'inherit') break;
      el = el.parentElement;
    }
    if (window.__fcForce) hand = window.__fcForce === 'hand';
    document.getElementById('__fc_a').style.display = hand ? 'none' : 'block';
    document.getElementById('__fc_h').style.display = hand ? 'block' : 'none';
  };
  window.addEventListener('mousemove', e => window.__fcSet(e.clientX, e.clientY), true);
  // glisser-déposer HTML5 : le navigateur n'envoie plus de mousemove pendant le drag (curseur figé, vidéo 075)
  for (const ev of ['drag', 'dragover']) window.addEventListener(ev, e => { if (e.clientX || e.clientY) window.__fcSet(e.clientX, e.clientY); }, true);
  window.addEventListener('mousedown', () => { sc = 0.85; const c = document.getElementById('__fakecur'); if (c) window.__fcSet(+c.dataset.x, +c.dataset.y); }, true);
  window.addEventListener('mouseup', () => { sc = 1; const c = document.getElementById('__fakecur'); if (c) window.__fcSet(+c.dataset.x, +c.dataset.y); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', make); else make();
  setInterval(() => { if (!document.getElementById('__fakecur')) make(); }, 200);
})();
