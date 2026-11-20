/**
 * Écran de fin de « New in Metabase 57: Parameters in SQL snippets » (047), refait en motion design FR : fin/fin.html.
 *
 * Contrat avec scenes.js : module.exports = (M) => ({ fin }) ; fin() est appelée après la dernière action Metabase
 * (≈ 33,9), page FR affichée, curseur immobile. Elle attend elle-même ses instants et rend la main après l'ancre 48,1.
 *
 * Fonctionnement : PAS de coupe. fin.html est servie sur l'origine de Metabase (page.route, /fin-fr/…) et chargée dans une
 * IFRAME TRANSPARENTE posée par-dessus l'interface (CSP de Metabase : frame-src 'self' permis ; l'iframe, servie par la
 * route, n'a pas de CSP : styles et polices locales libres). Le balayage bleu recouvre donc la vraie page Metabase.
 * La capture de l'écran final (vignette de la carte) est prise juste avant le balayage, curseur factice masqué, entre deux
 * ancres calées sur la grille 30 i/s (PIÈGES v22/v31) : aucune image de la vidéo ne montre le curseur masqué.
 *
 * Instants mesurés image par image sur l'original (30 i/s, plein cadre 1920 × 1080) :
 *  38,067 balayage (rectangle #e3ebf9 depuis le bas au centre ; 1re image visible 38,1 ; plein à 39,0)
 *  38,933 carte + disque (fondu 0,3 s, échelle 0,84 → 1) · 39,233 robot (fondu, montée, ×1,1) · 39,75 robot posé (×1)
 *  39,633 bulle (mots en fondu décalé) + mot manuscrit (révélation gauche → droite jusqu'à 40,75)
 *  40,167 flèche courbe vers le disque · 48,1 fin
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const P = () => M.page;
  const { at, anchor, shot, sleep } = M;
  const DIR = path.join(__dirname, 'fin');
  // racine du dépôt (le module peut être copié dans un dossier d'essai sous travail/)
  const RACINE = (() => { let d = __dirname; while (d !== path.dirname(d) && !fs.existsSync(path.join(d, 'outils/montage/polices'))) d = path.dirname(d); return d; })();
  const POLICES = path.join(RACINE, 'outils/montage/polices');
  const TRAVAIL = path.join(RACINE, 'travail/new-in-metabase-57-parameters-in-sql-snippets');
  const TYPES = { html: 'text/html; charset=utf-8', png: 'image/png', ttf: 'font/ttf', json: 'application/json' };
  /** ancres d'une coupe calées sur la grille 30 i/s : (k-1)/30 + 0,004 avant, k/30 - 0,002 après */
  const grille = (t) => { const k = Math.ceil(30 * t - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };
  let capture = null, cadre = null;

  async function servir() {
    await P().route(M.cfg.base + '/fin-fr/**', r => {
      const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace('/fin-fr/', ''));
      if (rel === 'capture.png') return capture ? r.fulfill({ status: 200, contentType: 'image/png', body: capture }) : r.fulfill({ status: 404, body: '' });
      const f = rel.startsWith('polices/') ? path.join(POLICES, path.basename(rel)) : path.join(DIR, path.basename(rel));
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
    });
  }
  /** iframe transparente plein viewport, au-dessus de tout (même z-index que le curseur factice, mais après lui) */
  async function poserCadre() {
    await P().evaluate(() => {
      document.getElementById('__finfr')?.remove();
      const f = document.createElement('iframe');
      f.id = '__finfr'; f.src = '/fin-fr/fin.html'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
      f.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;border:0;margin:0;padding:0;'
        + 'z-index:2147483647;pointer-events:none;background:transparent;color-scheme:light;';
      document.documentElement.appendChild(f);
    });
    cadre = await (await P().waitForSelector('#__finfr', { state: 'attached', timeout: 10000 })).contentFrame();
    await cadre.waitForFunction(() => window.finPrete && window.finPrete(), null, { timeout: 20000 });
  }
  const curseur = (vis) => P().evaluate(v => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? '' : 'hidden'; }, vis);
  async function etape(t, ...noms) { await at(t); await cadre.evaluate(n => n.forEach(x => window.etape(x)), noms); anchor(t); }

  return {
    async fin() {
      // mise en place sans tempo (≈ 34 s) : rien ne change à l'écran (iframe transparente, éléments invisibles)
      await servir();
      await poserCadre();
      // capture de l'écran final, curseur masqué, entre deux ancres de la grille (aucune image filmée ne tombe entre elles)
      const [a, b] = grille(38.0);
      // marges de 150 ms : les images de raw.mkv montrent l'écran ≈ 50 ms plus tard que leur pts (mesuré sur le balayage),
      // le masquage du curseur ne doit donc pas suivre l'ancre a de trop près, ni son retour précéder l'ancre b
      await at(a); anchor(a);
      await sleep(150);
      await curseur(false);
      capture = await P().screenshot({ scale: 'css', type: 'png' });
      await curseur(true);
      await sleep(150);
      anchor(b); M.recaler(b);
      const chargement = cadre.evaluate(() => { window.__cap = window.chargerCapture('/fin-fr/capture.png?' + Date.now()); return true; });
      fs.mkdir(TRAVAIL, { recursive: true }, () => fs.writeFile(path.join(TRAVAIL, 'fin_capture.png'), capture, () => {}));
      await chargement;
      await shot('fin_depart');

      await etape(38.067, 'balayage'); await shot('fin_balayage');
      await cadre.evaluate(() => window.__cap).catch(e => M.log('ATTENTION capture de fin :', e.message));
      await etape(38.933, 'carte'); await shot('fin_carte');
      await etape(39.233, 'robot');
      await etape(39.633, 'bulle', 'ecrit');
      await etape(39.75, 'robot_pose'); await shot('fin_bulle');
      await etape(40.167, 'fleche'); await sleep(M.DEBUG ? 900 : 0); await shot('fin_complet');
      await at(48.1); anchor(48.1);
    },
  };
};
