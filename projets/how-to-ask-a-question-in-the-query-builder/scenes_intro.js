/**
 * Intro (0 → 53,5 s de l'original) : animation plein écran rejouée en français (intro/intro.html), servie sur
 * l'origine de Metabase. Plein écran au montage : zoom ×(1920 / fenetre_largeur) centré (800, 450) dans config.json.
 * Instants relevés à 4 i/s sur l'original.
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep } = M;
  const P = () => M.page;
  const DIR = path.join(__dirname, 'intro');
  const TYPES = { html: 'text/html; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', json: 'application/json' };
  async function etape(t, nom) { await at(t); await P().evaluate(n => window.etape(n), nom); anchor(t); await shot(nom); }

  return {
    async intro() {
      const page = P();
      await page.route(M.cfg.base + '/intro-fr/**', r => {
        const f = path.join(DIR, decodeURIComponent(new URL(r.request().url()).pathname.replace('/intro-fr/', '')));
        if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
      });
      const textes = fs.existsSync(path.join(DIR, 'textes_fr.json')) ? fs.readFileSync(path.join(DIR, 'textes_fr.json'), 'utf8') : '{}';
      await page.addInitScript(t => { if (location.pathname.startsWith('/intro-fr/')) window.TEXTES = JSON.parse(t); }, textes);
      await page.goto(M.cfg.base + '/intro-fr/intro.html');
      await page.waitForFunction(() => window.introPrete && window.introPrete(), null, { timeout: 15000 });
      await page.mouse.move(1599, 899);   // curseur hors champ (le curseur factice reste caché : cursor:none)
      await sleep(500);
      anchor(0); await shot('titre');
      await etape(13.5, 'phrase'); await sleep(1500); await shot('phrase_complete');
      await etape(16.25, 'donnees');
      await etape(18.5, 'filtre');
      await etape(19.6, 'resumer');
      await etape(24.0, 'avances');
      await etape(35.25, 'pile');
      await etape(36.75, 'p2');
      await etape(38.0, 'p3');
      await etape(39.0, 'p4');
      await etape(41.5, 'p5');
      await etape(46.7, 'focus');
      await at(53.4); anchor(53.4);
    },
  };
};
