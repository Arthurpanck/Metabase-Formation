/**
 * Scénario de « How to connect your data source to Metabase » (061), rejoué dans Metabase 0.65 (édition gratuite) en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Instance VIERGE (preparer_donnees.py --reset, port 3001, config.json > sans_connexion) : la mise en place remplit les
 * étapes 1-2 de l'assistant (utilisatrice « Clémence », « Analytique en libre-service »), hors champ ; la vidéo commence
 * sur « Ajoutez vos données ». Démonstration : PostgreSQL → Nom d'affichage « Taco Shop » → identifiants collés
 * (pastille « Ctrl V » de l'original) → Schemas « Uniquement ceux-ci… » public → Connecter la base de données → Terminer →
 * Emmenez-moi sur Metabase → Bases de données → Taco Shop → Taco Shop Orders → cartes d'Item et Price → Total → Somme au fil
 * du temps → par Mois → infobulles novembre / décembre → clic sur décembre → Ventiler par… → Item → barres.
 * Masqués (absents de l'original) : champ « Connection string (optional) » (non traduit en 0.65), encart IA de
 * « Tout est prêt ! », bouton Metabot. La bulle face cam n'est pas reproduite ; 157,1 : logo de fin (montage.fin_logo).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  const vid = (x, y) => ({ x: x - 177, y: y - 121 });   // point relevé sur l'original (fenêtre à (177, 121), échelle 1) -> CSS
  const IDENT = { hote: 'db.tacoshop.exemple', port: '6543', base: 'postgres', utilisateur: 'analyste_tacos', mdp: 'Tacos-Lecture-2024!' };

  /** éléments absents de l'original masqués ; à réinstaller après chaque chargement complet de page */
  const masques = () => P().evaluate(() => {
    const f = () => {
      // champ « Connection string (optional) » du formulaire (nouveau, non traduit) : son bloc entier
      const cs = document.querySelector('[aria-label="Connection string (optional)"], textarea[name="connection-string"], input[name="connection-string"]')
        || [...document.querySelectorAll('textarea,input')].find(e => /jdbc:postgresql/.test(e.placeholder || ''));
      if (cs) {
        let b = cs; for (let i = 0; i < 6 && b.parentElement; i++) { b = b.parentElement; if (/Vous pouvez utiliser une chaîne/.test(b.textContent)) break; }
        if (/Vous pouvez utiliser une chaîne/.test(b.textContent) && !/Nom d.affichage/.test(b.textContent)) b.style.display = 'none';
      }
      // encart IA de « Tout est prêt ! »
      document.querySelectorAll('button').forEach(e => {
        if (/^Configurer l.IA$/.test(e.textContent.trim())) { let b = e; for (let i = 0; i < 4 && b.parentElement; i++) { b = b.parentElement; if (/Vous voulez utiliser l.IA/.test(b.textContent) && !/Tout est prêt/.test(b.textContent)) { b.style.display = 'none'; break; } } }
        if (/Metabot/.test(e.getAttribute('aria-label') || '')) e.style.display = 'none';
      });
      document.querySelectorAll('[role=menuitem]').forEach(e => { if (/Exploration IA|^Document$/.test(e.textContent.trim())) e.style.display = 'none'; });
      // infobulles noires des champs et des en-têtes (QA : « Hôte », « Port », « Item »… absentes de l'original)
      document.querySelectorAll('.mb-mantine-Tooltip-tooltip').forEach(e => { if (!e.closest('[data-garder]')) e.style.display = 'none'; });
      document.querySelectorAll('[title]').forEach(e => e.removeAttribute('title'));
      // notification « Connecté à Taco Shop » et carte « Synchronisation… / Terminé ! » (absentes de l'original)
      document.querySelectorAll('[aria-label="undo-list"], [data-testid="undo-list"]').forEach(e => e.style.display = 'none');
      document.querySelectorAll('div,section,aside').forEach(e => {
        if (e.children.length > 6 || !/^(Synchronisation|Terminé !)/.test((e.textContent || '').trim())) return;
        let b = e; while (b && b !== document.body && getComputedStyle(b).position !== 'fixed') b = b.parentElement;
        if (b && b !== document.body) b.style.display = 'none';
      });
      // sélecteur de langue de l'assistant (absent de l'original)
      const lg = document.querySelector('input[aria-label="Sélectionner une langue"]');
      if (lg) { let b = lg; for (let i = 0; i < 4 && b.parentElement && !b.parentElement.querySelector('main, [role=list]'); i++) b = b.parentElement; b.style.visibility = 'hidden'; }
      // explorations de l'accueil : visibles seulement à leur instant de l'original (window.__explo)
      // (bloc entier : titre + cartes « Un aperçu de… » / « Astuces Metabase », sans le message d'accueil ni « Personnaliser »)
      const titre = [...document.querySelectorAll('div, h2, h3, span')].find(e => /^Voici quelques explorations de/.test((e.textContent || '').trim()) && e.children.length < 6);
      if (titre) {
        let b = titre;
        while (b.parentElement && !/Astuces Metabase/.test(b.textContent) && !/Personnaliser/.test(b.parentElement.textContent)) b = b.parentElement;
        if (/Astuces Metabase/.test(b.textContent) && !/Personnaliser/.test(b.textContent)) { b.dataset.explo = '1'; b.style.visibility = window.__explo ? 'visible' : 'hidden'; }
      }
    };
    f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});

  /** pastille « Ctrl V » de l'original (incrustation en bas au centre de la fenêtre), rejouée dans la page */
  const pastille = (visible) => P().evaluate((v) => {
    let e = document.getElementById('__pastille');
    if (!e) {
      e = document.createElement('div'); e.id = '__pastille'; e.textContent = 'Ctrl V';
      Object.assign(e.style, { position: 'fixed', left: '50%', bottom: '26px', transform: 'translateX(-50%) scale(.94)', zIndex: 2147483646,
        padding: '9px 20px', borderRadius: '12px', background: 'rgba(38,40,44,.9)', boxShadow: '0 6px 18px rgba(0,0,0,.22)',
        color: '#fff', font: '700 26px Lato, "Helvetica Neue", Arial, sans-serif', letterSpacing: '1px',
        opacity: '0', transition: 'opacity .08s ease, transform .08s ease', pointerEvents: 'none' });
      document.body.appendChild(e);
    }
    e.style.opacity = v ? '1' : '0'; e.style.transform = `translateX(-50%) scale(${v ? 1 : 0.94})`;
  }, visible);

  /** deux images peintes : l'ancre suivante correspond à ce qui est VU (QA : collages étirés ×6 au montage) */
  const peint = async () => { await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {}); await sleep(80); };
  /** défilement doux de la page de l'assistant (molette en plusieurs pas, sur la durée dur) */
  async function defiler(dy, dur = 0.8) {
    const n = Math.max(4, Math.round(dur * 30));
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, dy / n); await sleep(M.DEBUG ? 5 : (dur * 1000) / n); }
    await sleep(200);
  }
  /** amène le champ à la hauteur y (px CSS) du viewport */
  async function amener(loc, y, dur = 0.8) {
    const b = await loc.boundingBox(); if (!b) return;
    const d = b.y - y; if (Math.abs(d) > 4) await defiler(d, dur);
  }
  /** saisie lettre par lettre dans un champ de formulaire (pas d'Échap, v6) */
  async function taper(t, txt, msParCar, tFin) {
    await at(t); anchor(t); await P().keyboard.type(txt, { delay: M.DEBUG ? 0 : msParCar });
    if (tFin) anchor(tFin);   // fin de saisie de l'original : le montage recale une frappe ralentie par la charge
  }
  /** marqueurs ECharts d'une courbe (carrés de 4 à 16 px), triés par x (projet 005) */
  async function points() {
    await P().waitForFunction(() => document.querySelectorAll('[data-testid="chart-container"] svg path').length > 10, null, { timeout: 30000 });
    await sleep(600);
    return P().evaluate(() => {
      const out = [];
      for (const svg of document.querySelectorAll('main svg')) {
        const r = svg.getBoundingClientRect(); if (r.width < 400) continue;
        for (const p of svg.querySelectorAll('path')) {
          const b = p.getBoundingClientRect();
          if (b.width >= 4 && b.width <= 16 && Math.abs(b.width - b.height) < 2) out.push({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
        }
      }
      out.sort((a, b) => a.x - b.x);
      return out.filter((p, i) => i === 0 || Math.abs(p.x - out[i - 1].x) > 2);
    });
  }
  /** barre d'un graphique en barres : x du libellé de l'axe, y à mi-hauteur de la barre */
  async function barre(nom) {
    return P().evaluate((nom) => {
      const t = [...document.querySelectorAll('main svg text')].find(e => e.textContent.trim() === nom);
      if (!t) return null;
      const r = t.getBoundingClientRect(), cx = r.x + r.width / 2;
      let best = null;
      for (const p of document.querySelectorAll('main svg path')) {
        const b = p.getBoundingClientRect();
        if (b.width > 15 && b.height > 4 && b.x <= cx && b.x + b.width >= cx && b.y + b.height <= r.y + 2 && b.height < 2000) {
          if (!best || b.height > best.height) best = { x: b.x + b.width / 2, y: b.y, height: b.height };
        }
      }
      return best && { x: best.x, y: best.y + Math.min(best.height * 0.5, 120) };
    }, nom);
  }
  const entete = (n) => P().getByTestId('header-cell').filter({ hasText: new RegExp('^' + n + '$') }).first();
  /** libellé (pastille) de l'en-tête : la carte d'infos ne s'ouvre qu'à son survol (v1 : cellule visée à droite du texte) */
  const libelleEntete = (n) => entete(n).getByText(n, { exact: true });
  const menu = () => P().getByRole('dialog').filter({ visible: true }).last();

  return {
    async installation() {
      const page = P();
      // ---------- mise en place, hors champ : étapes 1 et 2 de l'assistant
      await page.getByRole('button', { name: 'C’est parti' }).click();
      await page.getByRole('textbox', { name: 'Prénom' }).waitFor();
      for (const [n, v] of [['Prénom', 'Clémence'], ['Nom de famille', 'Martin'], ['E-mail', 'clemence@exemple.fr'],
        ['Créer un mot de passe', 'Tacos-2024-demo!'], ['Confirmez votre mot de passe', 'Tacos-2024-demo!']]) await page.getByRole('textbox', { name: n }).fill(v);
      await page.getByRole('textbox', { name: /Nom de l.entreprise/ }).fill('Taco Shop');
      await page.getByRole('button', { name: 'Suivant' }).click();
      await page.getByRole('radio', { name: 'Analytique en libre-service pour ma propre entreprise' }).waitFor();
      await page.getByRole('button', { name: 'Suivant' }).click();
      await page.getByRole('option', { name: 'PostgreSQL' }).waitFor();
      await masques();
      await page.evaluate(() => window.scrollTo(0, 0));
      await moveTo(vid(1600, 610).x, vid(1600, 610).y, 0.05);
      await sleep(1500);
      M.recaler(0); anchor(0); await shot('depart');

      // ---------- 0-23,5 : étape « Ajoutez vos données » (fondu par le noir de l'original à 10,4 : montage)
      await hoverAt(13.0, null, { xy: vid(1500, 230), dur: 1.4 });
      await hoverAt(14.6, null, { xy: vid(1270, 375), dur: 1.0 });
      await at(14.9); await defiler(210, 0.9); anchor(15.9);
      await hoverAt(17.4, null, { xy: vid(1230, 385), dur: 1.0 });
      await hoverAt(21.5, null, { xy: vid(1210, 395), dur: 2.0 });
      // ---------- 23,95 : PostgreSQL
      const pg = page.getByRole('option', { name: 'PostgreSQL' });
      await hoverAt(23.5, pg, { dur: 1.2 });
      await clickAt(23.95, pg, { dur: 0.15 });
      const nom = page.getByRole('textbox', { name: 'Nom d’affichage' });
      await nom.waitFor(); await sleep(250); anchor(24.4);
      await amener(nom, 330, 1.0); anchor(25.7);
      await shot('formulaire');
      // ---------- 25-29 : Nom d'affichage « Taco Shop »
      await hoverAt(25.9, nom, { dur: 0.4, ox: 0.25 });
      await clickAt(26.4, nom, { dur: 0.25, ox: 0.2 });
      await taper(27.4, 'Taco Shop', 160, 28.9);
      await shot('nom_affichage');
      // ---------- 33-39 : le curseur parcourt Hôte, Port, Nom de la base de données, Nom d'utilisateur, Mot de passe
      const champ = (n) => page.getByRole('textbox', { name: n, exact: true });
      await hoverAt(33.9, champ('Hôte'), { dur: 0.9, ox: 0.2 });
      await hoverAt(35.2, champ('Port'), { dur: 0.7, ox: 0.3 });
      await hoverAt(36.4, champ('Nom de la base de données'), { dur: 0.7, ox: 0.2 });
      await hoverAt(37.6, champ('Nom d’utilisateur'), { dur: 0.7, ox: 0.2 });
      await at(38.3); await amener(champ('Nom d’utilisateur'), 290, 0.8); anchor(39.1);
      await hoverAt(39.6, champ('Mot de passe'), { dur: 0.5, ox: 0.2 });
      await amener(champ('Hôte'), 200, 0.01);   // (immobile : la suite est filmée après 40,1, zoom sorti)
      // ---------- 41,1-43,1 : cinq collages (pastille « Ctrl V »)
      const coller = async (t, n, v, dur) => {
        await clickAt(t, champ(n), { dur, ox: n === 'Port' ? 0.3 : 0.15 });
        await pastille(true); await page.keyboard.insertText(v); await peint(); anchor(t + 0.05);
        await sleep(M.DEBUG ? 0 : 230); await pastille(false);
      };
      await coller(41.17, 'Hôte', IDENT.hote, 0.6);
      await coller(41.5, 'Port', IDENT.port, 0.25);
      await coller(41.83, 'Nom de la base de données', IDENT.base, 0.25);
      await coller(42.3, 'Nom d’utilisateur', IDENT.utilisateur, 0.3);
      await coller(43.0, 'Mot de passe', IDENT.mdp, 0.4);
      await shot('identifiants');
      // ---------- 43,5-52,3 : Schemas « Uniquement ceux-ci… » public
      const schemas = page.getByRole('textbox', { name: 'Schemas' });
      await sleep(M.DEBUG ? 0 : 300); await at(43.6); await amener(schemas, 560, 0.9); anchor(44.6);
      await hoverAt(47.5, schemas, { dur: 2.6, ox: 0.4 });
      await clickAt(47.9, schemas, { dur: 0.2, ox: 0.4 });
      const seul = page.getByRole('option', { name: /^Uniquement ceux-ci/ });
      await seul.waitFor(); await sleep(150); anchor(48.4);
      if (M.DEBUG) await shot('liste_schemas');
      await hoverAt(49.2, seul, { dur: 0.7 });
      await clickAt(49.85, seul, { dur: 0.1 });
      const zone = page.locator('textarea').filter({ visible: true }).last();
      await zone.waitFor(); anchor(50.1);
      await clickAt(50.7, zone, { dur: 0.5, ox: 0.2 });
      await taper(51.4, 'public', 150, 52.3);
      await shot('schemas');
      // ---------- 53,3-58,5 : SSL / tunnel SSH (survols)
      const ssl = page.getByText('Utiliser une connexion sécurisée (SSL)', { exact: true });
      await at(53.4); await amener(ssl, 470, 0.8); anchor(54.3);
      await hoverAt(55.8, ssl, { dur: 1.3, ox: 0.3 });
      await hoverAt(57.6, page.getByText('Utiliser un tunnel SSH', { exact: true }), { dur: 0.9, ox: 0.3 });
      // ---------- 60,25 : Connecter la base de données
      const connecter = page.getByRole('button', { name: 'Connecter la base de données' });
      await hoverAt(59.75, connecter, { dur: 1.4 });
      await clickAt(60.25, connecter, { dur: 0.1 });
      const terminer = page.getByRole('button', { name: 'Terminer' });
      await terminer.waitFor({ timeout: 30000 }); await sleep(300); anchor(62.5);
      await shot('preferences');
      // ---------- 64,6 : Terminer ; 66,5 : Emmenez-moi sur Metabase
      await hoverAt(64.25, terminer, { dur: 1.2 });
      await clickAt(64.6, terminer, { dur: 0.1 });
      const emmener = page.getByRole('link', { name: 'Emmenez-moi sur Metabase' });
      await emmener.waitFor(); await sleep(150); anchor(64.75);
      await shot('tout_est_pret');
      await hoverAt(65.6, emmener, { dur: 0.8 });
      await clickAt(66.5, emmener, { dur: 0.1 });
    },

    async accueil() {
      const page = P();
      await page.waitForURL(/localhost:\d+\/($|\?)/, { timeout: 30000 }).catch(() => {});
      await masques();
      await page.getByRole('link', { name: /Bases de données/ }).first().waitFor({ timeout: 30000 });
      await peint(); anchor(67.3); M.recaler(67.3);
      await shot('accueil_chargement');
      // explorations de Taco Shop : apparaissent quand la synchronisation est faite (≈ 77,8 dans l'original)
      const explo = page.getByText(/Voici quelques explorations de/);
      const present = async () => (await explo.count().catch(() => 0)) > 0;   // masquées (visibility) jusqu'à 77,8
      for (let i = 0; i < 180 && !(await present()); i++) await sleep(500);
      if (!(await present())) { log('explorations absentes : rechargement'); await page.reload(); await masques(); await explo.waitFor({ state: 'attached', timeout: 30000 }); }
      await at(77.75); anchor(77.75);
      await page.evaluate(() => { window.__explo = true; document.body.appendChild(document.createComment('explo')); });
      await page.waitForFunction(() => [...document.querySelectorAll('[data-explo]')].some(e => e.style.visibility === 'visible'), null, { timeout: 5000 }).catch(() => log('explorations : visibilité non confirmée'));
      await peint(); anchor(77.8);
      await shot('accueil');
      // ---------- 79,9 : Bases de données → Taco Shop → Taco Shop Orders
      const bd = page.getByRole('link', { name: /Bases de données/ }).first();
      await hoverAt(79.5, bd, { dur: 1.2 });
      await clickAt(79.9, bd, { dur: 0.1 });
      const carte = page.getByRole('link', { name: /Taco Shop/ }).filter({ hasText: /^Taco Shop$/ }).first()
        .or(page.getByText('Taco Shop', { exact: true }).filter({ visible: true }).last());
      await page.getByText('Sample Database').first().waitFor(); await sleep(200); anchor(80.25);
      await shot('bases');
      await hoverAt(81.25, carte.first(), { dur: 0.9 });
      await clickAt(81.6, carte.first(), { dur: 0.1 });
      const table = page.getByText('Taco Shop Orders', { exact: true }).filter({ visible: true }).first();
      await table.waitFor(); await sleep(200); anchor(82.0);
      await shot('tables');
      await hoverAt(83.25, table, { dur: 1.0 });
      await clickAt(83.55, table, { dur: 0.1 });
      await page.waitForURL(/\/(question|table|auto)/, { timeout: 15000 }).catch(() => {}); await peint(); anchor(83.9);
      await page.getByText(/On fait de la science/).first().waitFor({ timeout: 6000 }).then(async () => { await peint(); anchor(84.6); }).catch(() => log('pas de « On fait de la science »'));
      await moveTo(vid(1500, 860).x, vid(1500, 860).y, M.DEBUG ? 0.05 : 0.6);
      await entete('Item').waitFor({ timeout: 30000 });
      await page.getByText('Brandi King').first().waitFor({ timeout: 30000 }); await sleep(300); anchor(87.5);
      await shot('table');
    },

    async table() {
      const page = P();
      // ---------- 90,6 : survol d'Item ; 95,75 : survol de Price
      await hoverAt(90.0, libelleEntete('Item'), { dur: 1.4 });
      await page.getByText(/valeurs distinctes/).first().waitFor({ timeout: 5000 }).catch(() => log('carte Item absente'));
      await shot('carte_item');
      await hoverAt(95.0, libelleEntete('Price'), { dur: 0.5 });
      await page.getByText('Moyenne', { exact: true }).first().waitFor({ timeout: 5000 }).catch(() => log('carte Price absente'));
      await shot('carte_price');
      // ---------- 105,7 : Total → Somme au fil du temps
      await hoverAt(105.3, libelleEntete('Total'), { dur: 0.6 });
      await clickAt(105.7, libelleEntete('Total'), { dur: 0.1 });
      const somme = page.getByText('Somme au fil du temps', { exact: true }).filter({ visible: true }).first();
      await somme.waitFor(); await sleep(150); anchor(106.0);
      await shot('menu_total');
      await hoverAt(107.0, somme, { dur: 0.8 });
      await clickAt(107.55, somme, { dur: 0.1 });
      await points(); anchor(109.0);
      await hoverAt(109.6, null, { xy: vid(1000, 560), dur: 0.5 });
      await shot('courbe_semaine');
    },

    async courbe() {
      const page = P();
      // ---------- 114,3 : « par Semaine » → Mois
      const unite = page.getByTestId('timeseries-bucket-button').or(page.getByRole('button', { name: /^Semaine$/ })).first();
      await hoverAt(113.9, unite, { dur: 1.0 });
      await clickAt(114.3, unite, { dur: 0.1 });
      const mois = page.getByRole('option', { name: 'Mois', exact: true }).or(page.getByRole('menuitem', { name: 'Mois', exact: true }))
        .or(menu().getByText('Mois', { exact: true })).first();
      await mois.waitFor(); await sleep(150); anchor(114.5);
      await shot('liste_unite');
      const bm = await mois.boundingBox();
      await hoverAt(115.0, null, { xy: { x: bm.x + bm.width + 70, y: bm.y + bm.height / 2 + 40 }, dur: 0.5 });
      await hoverAt(115.3, mois, { dur: 0.3, ox: 0.6 });
      await clickAt(115.8, mois, { dur: 0.1 });
      await page.getByText(/Mois/).first().waitFor();
      let pts = await points();
      for (let i = 0; i < 20 && pts.length !== 12; i++) { await sleep(300); pts = await points(); }
      if (pts.length !== 12) log(`ATTENTION : ${pts.length} points sur la courbe mensuelle`);
      anchor(117.0);
      await shot('courbe_mois');
      // ---------- 120,5 : infobulle de novembre ; 131,2 : décembre
      const nov = pts[10], dec = pts[11];
      await hoverAt(119.9, null, { xy: { x: nov.x, y: nov.y + 18 }, dur: 1.0 });
      await hoverAt(120.5, null, { xy: nov, dur: 0.4 });
      await P().mouse.move(nov.x + 1, nov.y + 1);
      await shot('infobulle_nov');
      await hoverAt(130.3, null, { xy: { x: dec.x - 30, y: dec.y + 30 }, dur: 1.2 });
      await hoverAt(131.2, null, { xy: dec, dur: 0.5 });
      await P().mouse.move(dec.x + 1, dec.y + 1);
      await shot('infobulle_dec');
      // ---------- 137,3 : clic sur décembre → Ventiler par… → Item
      await clickAt(137.3, null, { xy: dec, dur: 0.1 });
      const ventiler = page.getByText('Ventiler par…', { exact: true }).filter({ visible: true }).first();
      await ventiler.waitFor(); await sleep(150); anchor(137.6);
      await shot('menu_point');
      await hoverAt(138.25, ventiler, { dur: 0.5 });
      await clickAt(138.5, ventiler, { dur: 0.1 });
      const item = page.getByText('Item', { exact: true }).filter({ visible: true }).last();
      await item.waitFor(); await sleep(150); anchor(138.75);
      await shot('ventiler');
      await hoverAt(139.3, item, { dur: 0.5 });
      await clickAt(139.6, item, { dur: 0.1 });
      await moveTo(vid(1500, 560).x, vid(1500, 560).y, M.DEBUG ? 0.05 : 0.8);
      let cb = null;
      for (let i = 0; i < 60 && !cb; i++) { await sleep(250); cb = await barre('California Burrito'); }
      if (!cb) throw new Error('barre California Burrito introuvable');
      await sleep(300); anchor(141.0);
      await shot('barres');
    },

    async barres() {
      // ---------- 142,3 : California Burrito, survols rapides des autres barres, retour sur California Burrito
      const page = P();
      const b = async (n) => { let p = null; for (let i = 0; i < 10 && !p; i++) { p = await barre(n); if (!p) await sleep(150); } return p; };
      const cb = await b('California Burrito');
      await hoverAt(142.6, null, { xy: cb, dur: 1.0 });
      await P().mouse.move(cb.x + 2, cb.y + 1);
      await shot('infobulle_cb');
      for (const [t, n] of [[143.3, '3 Rolled Tacos with Guacamole'], [143.7, 'Al Pastor Taco'], [144.0, 'Bean and Cheese Burrito'], [144.3, 'Fish Taco']]) {
        const p = await b(n); if (p) await hoverAt(t, null, { xy: p, dur: 0.25 });
      }
      await hoverAt(145.3, null, { xy: cb, dur: 0.6 });
      await P().mouse.move(cb.x + 2, cb.y + 2);
      await shot('infobulle_cb_2');
      // ---------- 148,1 : fondu par le noir (montage) ; clip C : graphique sans survol, curseur à droite
      await at(148.15); await moveTo(VWD(), cb.y, 0.05); await P().mouse.move(VWD() + 2, cb.y + 3); await sleep(M.DEBUG ? 0 : 300); anchor(148.4);
      await at(157.1); anchor(157.1);
      await at(160.0); anchor(160.0);
    },
  };
  function VWD() { return M.cfg.viewport.w - 12; }
};
