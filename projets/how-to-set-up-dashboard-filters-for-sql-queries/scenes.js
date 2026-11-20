/**
 * « How to set up dashboard filters for SQL queries » (044, 362,35 s) rejouée dans Metabase 0.65.6.2 en français.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). clickAt/hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * Objets : preparer_donnees.py (ids.json). Fenêtre de l'original x 201-1719, y 119-959 (px 1080p) → CSS = (px − 201, py − 119) × 1700 / 1518.
 */
const fs = require('fs');
const path = require('path');
const ids = require('./ids.json');
const ANIM = path.join(__dirname, 'anim');

/** traduction officielle 0.65.6.2 : apostrophes doublées (« C''est ici que vos résultats apparaîtront ») */
async function corrigerTraduction(page, base) {
  const origine = new URL(base).origin;
  const corrige = (x) => x.replace(/''/g, "'");
  await page.route((u) => u.origin === origine && !/^\/(api|app|anim-fr)\//.test(u.pathname), async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const rep = await route.fetch();
    const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
      (m, a, json, c) => {
        try {
          const j = JSON.parse(json);
          for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs)) {
            if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(corrige);
          }
          return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
        } catch (e) { return m; }
      });
    await route.fulfill({ response: rep, body: html });
  });
}
/** ancres d'une coupe calées sur la grille 30 i/s (PIÈGES v22, ecart_ancres_min 0,02) */
const grille = (t) => { const k = Math.ceil(30 * t - 1e-6); return [(k - 1) / 30 + 0.004, k / 30 - 0.002]; };

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log, box } = M;
  const P = () => M.page;
  const K = 1700 / 1518;
  const css = (px, py) => ({ x: Math.round((px - 201) * K), y: Math.round((py - 119) * K) });
  const api = (m, p, b) => P().evaluate(async ([m, p, b]) => {
    const r = await fetch('/api' + p, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    const t = await r.text(); try { return JSON.parse(t); } catch (e) { return t; }
  }, [m, p, b]);
  /** coupe franche : page préparée hors tempo entre deux ancres de la grille, curseur posé à xy, puis recalage du tempo */
  async function coupe(t, preparer, xy) {
    const [a, b] = grille(t);
    await at(t - 0.05); anchor(a);
    await preparer();
    if (xy) await moveTo(xy.x, xy.y, 0.01);
    await sleep(400); anchor(b);
    M.recaler(b);
  }
  /** bulle d'URL de Chrome au survol d'un lien (PIÈGES v3/v23) : href retiré tant que le curseur approche, remis au mousedown */
  const sansBulle = (loc) => loc.evaluate(e => {
    const a = e.closest('a') || e; const h = a.getAttribute('href'); if (!h) return;
    a.dataset.hrefCache = h; a.removeAttribute('href');
    a.addEventListener('mousedown', () => { if (a.dataset.hrefCache) a.setAttribute('href', a.dataset.hrefCache); }, { once: true, capture: true });
  }).catch(() => {});
  /** clic « humain » (survol, pause, clic souris) : nécessaire sur les titres de carte (un clic Playwright ne navigue pas) */
  async function clicSouris(loc) {
    const b = await loc.boundingBox();
    await moveTo(b.x + Math.min(30, b.width / 2), b.y + b.height / 2, 0.05); await sleep(300);
    await P().mouse.down(); await sleep(80); await P().mouse.up();
  }
  const attendreGraphes = async () => {
    await P().getByTestId('dashcard').first().waitFor({ timeout: 30000 });
    await P().waitForFunction(() => document.querySelectorAll('[data-testid="dashcard"] svg path').length > 20, null, { timeout: 30000 }).catch(() => {});
    await sleep(800);
  };
  /** panneau « référence des données » (aside, sans nom ; croix .Icon-close hors de l'arbre d'accessibilité) ouvert avec
   *  l'éditeur SQL (absent de l'original) : fermé par un clic synthétique, sans bouger le curseur */
  const panneauRef = () => P().getByRole('complementary').filter({ hasText: /\d+ tables/ }).first();
  async function cliquerCroixRef() {
    return P().evaluate(() => {
      const t = [...document.querySelectorAll('aside, [role=complementary]')].find(e => /\d+ tables/.test(e.innerText || ''));
      const x = t && t.querySelector('.Icon-close');
      if (!x) return false;
      const cible = x.closest('button, [role=button], a') || x.parentElement || x;
      for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) cible.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window }));
      return true;
    }).catch(() => false);
  }
  async function fermerReference(attente = 4000) {
    const pan = panneauRef();
    try { await pan.waitFor({ timeout: attente }); } catch (e) { return; }
    for (let i = 0; i < 3; i++) {
      await cliquerCroixRef();
      if (await pan.waitFor({ state: 'hidden', timeout: 1500 }).then(() => true, () => false)) return;
    }
    log('panneau de référence TOUJOURS ouvert');
  }
  /** en prise réelle, le panneau s'ouvre parfois plusieurs secondes après l'éditeur : surveillance en tâche de fond (ms) */
  function surveillerReference(ms = 15000) {
    const fin = Date.now() + ms;
    (async () => {
      while (Date.now() < fin) {
        if (await panneauRef().isVisible().catch(() => false)) { log('panneau de référence apparu : fermeture'); await cliquerCroixRef(); await sleep(400); }
        await sleep(100);
      }
    })();
  }
  const editeur = () => P().locator('.cm-content').first();
  /** position (CSS) de la fin de la ligne n (1 = première) de l'éditeur SQL */
  const finLigne = (n) => P().evaluate((n) => {
    const l = document.querySelectorAll('.cm-content .cm-line')[n - 1];
    const r = document.createRange(); r.selectNodeContents(l); const b = r.getBoundingClientRect();
    return { x: b.right + 4, y: b.top + b.height / 2 };
  }, n);
  /** position (CSS) d'un extrait de la ligne n (début de l'extrait) */
  const posTexte = (n, extrait, apres = false) => P().evaluate(([n, extrait, apres]) => {
    const l = document.querySelectorAll('.cm-content .cm-line')[n - 1];
    const w = document.createTreeWalker(l, NodeFilter.SHOW_TEXT); const nodes = []; for (let x; (x = w.nextNode());) nodes.push(x);
    const txt = nodes.map(x => x.data).join(''); let i = txt.indexOf(extrait); if (apres) i += extrait.length;
    let acc = 0; for (const x of nodes) { if (acc + x.data.length >= i) { const r = document.createRange(); r.setStart(x, i - acc); r.setEnd(x, i - acc);
      const b = r.getBoundingClientRect(); return { x: b.left, y: b.top + b.height / 2 }; } acc += x.data.length; }
    return null;
  }, [n, extrait, apres]);
  /** frappe caractère par caractère de t0 à t1 (insertText : pas d'autofermeture des accolades), Échap à la fin */
  async function frappe(t0, t1, texte) {
    await at(t0); anchor(t0);
    const n = texte.length, d = Math.max(0, (t1 - t0) * 1000 / n - 4);
    for (const ch of texte) { await P().keyboard.insertText(ch); if (!M.DEBUG) await sleep(d); }
    await sleep(120); await P().keyboard.press('Escape'); anchor(t1);
  }
  const panneauVariables = () => P().getByText('Nom de variable', { exact: true }).first();
  /** molette sur le panneau des variables (curseur au-dessus) : amène l'élément à ~ dy px sous le haut du panneau */
  async function defilerPanneau(el, t, dur, haut = 230) {
    await hoverAt(t, null, { xy: { x: 1520, y: 300 }, dur: 0.3 });
    // conteneur défilant le plus proche, animé image par image (la molette n'agit pas sur ce panneau en 0.65)
    const r = await el.evaluate((e, [haut, ms]) => new Promise(ok => {
      let c = e.parentElement; while (c && !(c.scrollHeight > c.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
      if (!c) return ok('aucun conteneur');
      const de = c.scrollTop, vers = de + e.getBoundingClientRect().top - haut, t0 = performance.now();
      const pas = () => { const p = Math.min(1, (performance.now() - t0) / Math.max(1, ms)); c.scrollTop = de + (vers - de) * (1 - Math.pow(1 - p, 3));
        if (p < 1) requestAnimationFrame(pas); else ok(`${de} → ${c.scrollTop}`); };
      pas();
    }), [haut, M.DEBUG ? 0 : dur * 1000]);
    log('défilement du panneau', r);
    await sleep(150);
    const y = (await el.boundingBox())?.y;
    if (!(y > 120 && y < 400)) {   // repli : saut direct (sinon la liste des tables s'ouvre hors de l'écran)
      log('défilement insuffisant (y =', y, ') : scrollIntoView');
      await el.evaluate(e => e.scrollIntoView({ block: 'start' })); await sleep(200);
    }
    anchor(t + dur);
  }
  /** k-ième variable (0, 1…) du panneau : liste « Type de variable » ouverte à t.liste, option choisie à t.option */
  async function choisirType(k, nom, t) {
    const liste = P().getByRole('textbox', { name: 'Type de variable' }).nth(k);
    if (k > 0) await defilerPanneau(P().getByText('Nom de variable', { exact: true }).nth(k), t.liste - 0.5, 0.35);
    await liste.scrollIntoViewIfNeeded();
    await clickAt(t.liste, liste, { dur: t.dListe ?? 0.6 });
    const opt = P().getByRole('option', { name: nom, exact: true }).filter({ visible: true }).first();
    await opt.waitFor(); anchor(t.liste + 0.4);
    await shot('types_variable');
    await clickAt(t.option, opt, { dur: t.dOption ?? 0.5 });
  }
  /** « Champ à associer » de la k-ième variable : bouton, table Accounts, puis champ (arrivée, pause, clic) */
  async function associer(k, champ, t) {
    const page = P();
    // 0.65 : la liste des tables s'ouvre d'elle-même après le choix « Filtre de champ » (l'original clique « Select… »)
    const table = page.getByRole('option', { name: 'Accounts', exact: true }).filter({ visible: true }).first();
    const sel = page.getByText('Sélectionner...', { exact: true }).filter({ visible: true }).last();
    let ok = await table.waitFor({ timeout: 2000 }).then(() => true, () => false);
    for (let i = 0; !ok && i < 4; i++) {
      // la liste s'ouvre parfois vide (« Aucune table trouvée… ») et ne se remplit plus : la refermer, puis
      // rouvrir ; au 2ᵉ échec, rechoisir le type de variable (Texte → Filtre de champ), ce qui recrée le sélecteur
      log('liste des tables vide ou fermée : nouvel essai', i);
      await page.keyboard.press('Escape'); await sleep(600);
      if (i >= 1) {
        const liste = page.getByRole('textbox', { name: 'Type de variable' }).nth(k);
        await liste.click(); await page.getByRole('option', { name: 'Texte', exact: true }).filter({ visible: true }).first().click(); await sleep(800);
        await liste.click(); await page.getByRole('option', { name: 'Filtre de champ', exact: true }).filter({ visible: true }).first().click();
        ok = await table.waitFor({ timeout: 2500 }).then(() => true, () => false);
        if (ok) break;
        await page.keyboard.press('Escape'); await sleep(600);
      }
      if (i === 0) await clickAt(t.bouton, sel, { dur: 0.4 }); else await sel.click();
      ok = await table.waitFor({ timeout: 2500 }).then(() => true, () => false);
    }
    if (!ok) throw new Error('liste des tables jamais remplie');
    await shot('tables');
    await clickAt(t.table, table, { dur: 0.3 });
    const opt = page.getByRole('option', { name: champ, exact: true }).filter({ visible: true }).first();
    await opt.waitFor(); anchor(t.table + 0.15);
    await shot('champs');
    await hoverAt(t.arrivee, opt, { dur: Math.min(0.7, t.arrivee - t.table - 0.2) });
    await clickAt(t.clic, opt, { dur: 0.05 });
  }
  /** « Sauvegarder » → nom → emplacement « Tableau de bord des comptes » → « Sauvegarder » ; arrivée en édition du tableau de bord */
  async function enregistrerDansComptes(t, nom) {
    const page = P();
    const sauver = page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
    await clickAt(t.save, sauver, { dur: 0.6 });
    const dlg = page.getByRole('dialog').filter({ visible: true }).last();
    const champNom = dlg.getByRole('textbox').first();
    await champNom.waitFor(); anchor(t.save + 0.4);
    await shot('enregistrer');
    await clickAt(t.nom, champNom, { dur: 0.4, ox: 0.3 });
    await page.keyboard.press('Control+A'); await page.keyboard.insertText(nom); anchor(t.nom + 0.25);
    const champ = dlg.getByRole('button', { name: 'Où souhaitez-vous enregistrer ceci ?' });
    const sel = page.getByRole('dialog').filter({ hasText: 'Sélectionner une collection ou un tableau de bord' }).last();
    await clickAt(t.champ, champ, { dur: 0.45 });
    if (!await sel.waitFor({ timeout: 3000 }).then(() => true, () => false)) { log('sélecteur non ouvert : second clic'); await champ.click(); await sel.waitFor(); }
    anchor(t.champ + 0.2);
    await shot('selecteur');
    const tdb = sel.getByText('Tableau de bord des comptes', { exact: true }).first();
    await clickAt(t.tdb, tdb, { dur: 0.5, ox: 0.3 });
    const choisir = sel.getByRole('button', { name: /Sélectionner ce tableau de bord/ });
    await clickAt(t.select, choisir, { dur: 0.55 });
    await sel.waitFor({ state: 'hidden' }); anchor(t.select + 0.1);
    await dlg.getByText('Tableau de bord des comptes').first().waitFor();
    await shot('modale_comptes');
    const ok = dlg.getByRole('button', { name: 'Sauvegarder', exact: true });
    await clickAt(t.ok, ok, { dur: 0.5 });
    await enEdition().waitFor({ timeout: 20000 });
    await page.getByTestId('dashcard').first().waitFor();
    await page.getByTestId('cell-data').first().waitFor({ timeout: 20000 }).catch(() => {});
    await sleep(300); anchor(t.ok + 0.75);
    await moveTo(css(1000, 600).x, css(1000, 600).y, M.DEBUG ? 0.01 : 0.3);
    await shot('dans_comptes');
  }
  /** « Sauvegarder » du mode édition (arrivée ta, clic tc), puis attente du tableau rendu */
  async function sauvegarderTdb(ta, tc, fin = 1.1, dur = 0.7) {
    const b = P().getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
    await hoverAt(ta, b, { dur });
    await clickAt(tc, b, { dur: 0.05 });
    await enEdition().waitFor({ state: 'hidden', timeout: 20000 }); anchor(tc + fin);
    await attendreTableau(); anchor(tc + fin + 0.1);
    await moveTo(css(1450, 330).x, css(1450, 330).y, M.DEBUG ? 0.01 : 0.25);   // pas d'infobulle « Metabot » sous le curseur
    await shot('sauvegarde');
  }
  const attendreTableau = async () => {
    await P().waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
    await P().getByTestId('cell-data').first().waitFor({ timeout: 20000 }).catch(() => {});
    await sleep(300);
  };
  /** « Sélectionner… » de la carte → option, rapide (étape en plus de la 0.65) */
  async function reconnecter(carte, option, t1, t2) {
    const sel = carte.getByRole('button', { name: /^Sélectionner/ });
    if (!await sel.waitFor({ timeout: 2000 }).then(() => true, () => false)) { log('carte déjà connectée'); return; }
    await clickAt(t1, sel, { dur: 0.3 });
    const opt = P().getByRole('option', { name: option, exact: true }).filter({ visible: true }).first();
    await opt.waitFor(); anchor(t1 + 0.1);
    await clickAt(t2, opt, { dur: 0.3, ox: 0.25 });
    await carte.getByText(option, { exact: true }).first().waitFor(); anchor(t2 + 0.1);
  }
  /** passages face cam de l'original → anim/anim.html (servie sur l'origine de Metabase, polices Lato) */
  let animPrete = false;
  const routeAnim = (r) => {
      const f = path.join(ANIM, decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', '')));
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, contentType: f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/json', body: fs.readFileSync(f) });
  };
  /** à la sortie d'un passage animé : plus d'interception (avec elle, le sélecteur « Champ à associer » s'ouvrait parfois vide) */
  async function quitterAnim() { if (animPrete) { await P().unroute(M.cfg.base + '/anim-fr/**', routeAnim); animPrete = false; } }
  let textesInstalles = false;
  async function preparerAnim() {
    if (animPrete) return; animPrete = true;
    const page = P();
    await page.route(M.cfg.base + '/anim-fr/**', routeAnim);
    if (textesInstalles) return; textesInstalles = true;
    const textes = fs.readFileSync(path.join(ANIM, 'textes_fr.json'), 'utf8');
    await page.addInitScript(t => { if (location.pathname.startsWith('/anim-fr/')) window.TEXTES = JSON.parse(t); }, textes);
  }
  async function ouvrirAnim(scene) {
    await preparerAnim();
    await P().goto(M.cfg.base + '/anim-fr/anim.html');
    await P().waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 15000 });
    await P().evaluate(n => window.etape(n), scene);
    await sleep(300);
  }
  async function etape(t, nom) { await at(t); await P().evaluate(n => window.etape(n), nom); anchor(t); }
  const typeFiltre = (nom) => P().getByRole('menuitem', { name: new RegExp('^' + nom) }).or(P().getByRole('option', { name: new RegExp('^' + nom) })).filter({ visible: true }).first();
  /** ligne « Modifié il y a … par … » sous le titre (après un PUT par l'API, absente de l'original) : masquée (PIÈGES v25) */
  const masquerRevision = () => P().addInitScript(() => {
    let prevu = false;
    const f = () => { prevu = false;
      const r = document.evaluate("//*[starts-with(normalize-space(text()), 'Modifié il y a ')]", document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
      for (let i = 0; i < r.snapshotLength; i++) { const e = r.snapshotItem(i); if (e.style.visibility !== 'hidden') e.style.visibility = 'hidden'; } };
    new MutationObserver(() => { if (!prevu) { prevu = true; requestAnimationFrame(f); } }).observe(document, { childList: true, subtree: true, characterData: true });
  });
  const champOperateur = () => P().getByRole('textbox', { name: 'Opérateur de filtre' }).or(P().getByText('Opérateur de filtre', { exact: true }).locator('xpath=following::input[1]')).first();
  const enEdition = () => P().getByText(/Vous êtes en train d.éditer ce tableau de bord/);

  return {
    // ------------------------------------------------------------ 0 → 13,75 : question de l'éditeur, puis filtre du tableau de bord
    async intro() {
      const page = P();
      await corrigerTraduction(page, M.cfg.base);
      await masquerRevision();
      await page.goto(M.cfg.base + `/dashboard/${ids.dash_cmd}`);
      await attendreGraphes();
      await clicSouris(page.getByRole('link', { name: 'Commandes par catégorie et par mois' }).first());
      await page.waitForURL(/\/question/, { timeout: 15000 });
      await page.getByRole('button', { name: /icon Éditeur$/ }).first().click();
      await page.getByText('Résumer', { exact: true }).first().waitFor();
      await moveTo(css(1715, 250).x, css(1715, 250).y, 0.01);
      await sleep(1500);
      M.recaler(0); anchor(0);
      await shot('notebook');
      const retour = page.getByLabel('Retour à Tableau de bord des commandes').first();
      await sansBulle(retour);
      await hoverAt(5.75, retour, { dur: 1.0 });
      await clickAt(6.4, retour, { dur: 0.2 });
      await attendreGraphes(); anchor(6.75);
      await shot('dashboard');
      const crayon = page.getByLabel('Modifier le tableau de bord');
      await hoverAt(7.75, crayon, { dur: 0.8 });
      await clickAt(7.9, crayon, { dur: 0.1 });
      await enEdition().waitFor(); anchor(8.0);
      await moveTo(css(1450, 240).x, css(1450, 240).y, M.DEBUG ? 0.01 : 0.2);   // pas d'infobulle du bouton apparu sous le curseur
      await shot('edition');
      const filtre = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      await hoverAt(8.25, filtre, { dur: 0.3 });
      await clickAt(8.5, filtre, { dur: 0.1 });
      await shot('menu_types');
      /** « Sélectionner… » de la carte → option, rapide (étape en plus de la 0.65) */
  async function reconnecter(carte, option, t1, t2) {
    const sel = carte.getByRole('button', { name: /^Sélectionner/ });
    if (!await sel.waitFor({ timeout: 2000 }).then(() => true, () => false)) { log('carte déjà connectée'); return; }
    await clickAt(t1, sel, { dur: 0.3 });
    const opt = P().getByRole('option', { name: option, exact: true }).filter({ visible: true }).first();
    await opt.waitFor(); anchor(t1 + 0.1);
    await clickAt(t2, opt, { dur: 0.3, ox: 0.25 });
    await carte.getByText(option, { exact: true }).first().waitFor(); anchor(t2 + 0.1);
  }
  /** passages face cam de l'original → anim/anim.html (servie sur l'origine de Metabase, polices Lato) */
  let animPrete = false;
  const routeAnim = (r) => {
      const f = path.join(ANIM, decodeURIComponent(new URL(r.request().url()).pathname.replace('/anim-fr/', '')));
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, contentType: f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/json', body: fs.readFileSync(f) });
  };
  /** à la sortie d'un passage animé : plus d'interception (avec elle, le sélecteur « Champ à associer » s'ouvrait parfois vide) */
  async function quitterAnim() { if (animPrete) { await P().unroute(M.cfg.base + '/anim-fr/**', routeAnim); animPrete = false; } }
  let textesInstalles = false;
  async function preparerAnim() {
    if (animPrete) return; animPrete = true;
    const page = P();
    await page.route(M.cfg.base + '/anim-fr/**', routeAnim);
    if (textesInstalles) return; textesInstalles = true;
    const textes = fs.readFileSync(path.join(ANIM, 'textes_fr.json'), 'utf8');
    await page.addInitScript(t => { if (location.pathname.startsWith('/anim-fr/')) window.TEXTES = JSON.parse(t); }, textes);
  }
  async function ouvrirAnim(scene) {
    await preparerAnim();
    await P().goto(M.cfg.base + '/anim-fr/anim.html');
    await P().waitForFunction(() => window.animPrete && window.animPrete(), null, { timeout: 15000 });
    await P().evaluate(n => window.etape(n), scene);
    await sleep(300);
  }
  async function etape(t, nom) { await at(t); await P().evaluate(n => window.etape(n), nom); anchor(t); }
  const typeFiltre = (nom) => page.getByRole('menuitem', { name: new RegExp('^' + nom) }).or(page.getByRole('option', { name: new RegExp('^' + nom) })).filter({ visible: true }).first();
      await clickAt(9.0, typeFiltre('Texte ou catégorie'), { dur: 0.4 });
      const selCarte = page.getByTestId('dashcard').filter({ hasText: 'Commandes par catégorie et par mois' }).getByRole('button', { name: /^Sélectionner/ });
      await selCarte.waitFor(); anchor(9.25);
      await shot('panneau_filtre');
      await clickAt(10.0, selCarte, { dur: 0.6 });
      await shot('liste_colonnes');
      const cat = page.getByRole('option', { name: 'Category', exact: true }).first();
      await hoverAt(10.5, page.getByRole('option', { name: 'Title', exact: true }).first(), { dur: 0.3 });
      await hoverAt(10.85, cat, { dur: 0.3 });
      await clickAt(11.0, cat, { dur: 0.1 });
      await shot('relie');
      await hoverAt(12.5, null, { xy: css(1000, 700), dur: 1.2 });
    },

    // ------------------------------------------------------------ 13,75 → 24,5 : la question SQL (éditeur ouvert, graphique en aires)
    async question_sql() {
      const page = P();
      await coupe(13.75, async () => {
        // hors champ : la carte « Question SQL » rejoint le tableau de bord (l'original ne la montre qu'au retour, 22,75),
        // et le filtre « Texte » (relié à Product → Category) est enregistré
        const d = await api('GET', `/dashboard/${ids.dash_cmd}`);
        const PID = 'f1a2b3c4';
        const dashcards = d.dashcards.map(dc => ({ id: dc.id, card_id: dc.card_id, row: dc.row, col: dc.col, size_x: dc.size_x, size_y: dc.size_y,
          visualization_settings: dc.visualization_settings,
          parameter_mappings: [{ parameter_id: PID, card_id: ids.q_cmd,
            target: ['dimension', ['field', ids.champs.category, { 'base-type': 'type/Text', 'source-field': ids.champs.product_id }], { 'stage-number': 0 }] }] }));
        dashcards.push({ id: -1, card_id: ids.q_sql, row: 0, col: 12, size_x: 12, size_y: 8, visualization_settings: {}, parameter_mappings: [] });
        await api('PUT', `/dashboard/${ids.dash_cmd}`, { dashcards, parameters: [{ id: PID, name: 'Texte', slug: 'texte', type: 'string/=', sectionId: 'string' }] });
        // question ouverte DEPUIS le tableau de bord (flèche « Retour à … » comme l'original)
        await page.goto(M.cfg.base + `/dashboard/${ids.dash_cmd}`);
        await attendreGraphes();
        await clicSouris(page.getByRole('link', { name: 'Question SQL', exact: true }).first());
        await page.waitForURL(/\/question/, { timeout: 15000 });
        await page.locator('main svg path').first().waitFor({ timeout: 30000 });
        await page.getByText(/^ouvrir l.éditeur$/i).first().click();
        await page.locator('.cm-content').waitFor({ timeout: 15000 });
        surveillerReference(12000);
        await fermerReference(6000);
        await sleep(1200);
      }, css(960, 100));
      await shot('question_sql');
      const l6 = await box(page.locator('.cm-line').nth(5), 0.5, 0.5);
      await hoverAt(18.0, null, { xy: l6, dur: 2.0 });
      await shot('question_sql_curseur');
      // 22,5 → 24 : retour au tableau de bord, puis édition (QA M1)
      const retour = page.getByLabel('Retour à Tableau de bord des commandes').first();
      await sansBulle(retour);
      await hoverAt(22.2, retour, { dur: 1.2 });
      await clickAt(22.5, retour, { dur: 0.1 });
      await attendreGraphes(); anchor(22.75);
      const crayon = page.getByLabel('Modifier le tableau de bord');
      await hoverAt(23.5, crayon, { dur: 0.6 });
      await clickAt(23.9, crayon, { dur: 0.1 });
      await enEdition().waitFor(); anchor(24.0);
      await moveTo(css(700, 330).x, css(700, 330).y, M.DEBUG ? 0.01 : 0.4);
    },

    // ------------------------------------------------------------ 24,5 → 35,25 : la carte SQL ne se relie pas au filtre
    async message() {
      const page = P();
      await shot('message_depart');
      const chip = page.getByTestId('edit-dashboard-parameters-widget-container').getByText('Texte', { exact: true }).first()
        .or(page.getByText('Texte', { exact: true }).filter({ visible: true }).first());
      await hoverAt(24.75, chip, { dur: 0.25 });
      await clickAt(25.25, chip, { dur: 0.2 });
      const msg = page.getByText(/Une variable de texte dans cette carte/).first();
      await msg.waitFor(); anchor(25.5);
      await shot('message');
      // QA M5 : la main reste sur le chip (comme l'original), puis se gare sous la carte de gauche ; jamais sur « Voir comment »
      await hoverAt(29.0, chip, { dur: 0.3, dx: 8 });
      await hoverAt(33.0, null, { xy: css(560, 720), dur: 1.5 });
    },

    // ------------------------------------------------------------ 35,5 → 50,4 : face cam de l'original → « Deux types de variables SQL »
    async facecam1() {
      await coupe(35.5, () => ouvrirAnim('A'), { x: 1690, y: 930 });
      await shot('anim_a');
      await etape(38.9, 'a_champ');
      await etape(39.93, 'a_simple');
      await sleep(600); await shot('anim_a_fin');
    },

    // ------------------------------------------------------------ 50,5 → 96 : question SQL avec deux filtres de champ
    async demo1_question() {
      const page = P();
      if (process.env.RESEAU) page.on('response', r => { if (/\/api\/(database|table|search|automagic)/.test(r.url())) r.text().then(t => log('API', r.status(), r.url().replace(M.cfg.base, ''), t.length, t.slice(0, 80))).catch(() => {}); });
      await coupe(50.5, async () => {
        await quitterAnim();
        await page.goto(M.cfg.base + '/');
        await page.getByRole('button', { name: 'Nouveau' }).waitFor();
        if (await M.vis(page.getByRole('link', { name: /Accueil/ }).first())) { await page.mouse.click(800, 500); await page.keyboard.press('['); }
        await sleep(1500);
      }, css(1200, 520));
      await shot('accueil');
      const nouveau = page.getByRole('button', { name: 'Nouveau' });
      await hoverAt(51.9, nouveau, { dur: 0.9 });
      await clickAt(52.25, nouveau, { dur: 0.15 });
      const reqSql = page.getByRole('menuitem', { name: /Requête SQL/ }).first();
      await reqSql.waitFor(); anchor(52.75);
      await shot('menu_nouveau');
      await sansBulle(reqSql);
      await hoverAt(53.4, reqSql, { dur: 0.5 });
      await clickAt(53.75, reqSql, { dur: 0.1 });
      await editeur().waitFor(); anchor(54.1);
      surveillerReference(20000);
      await fermerReference(1500);
      await editeur().click();
      await at(55.0); anchor(55.0);
      await page.keyboard.insertText('SELECT\n  *\nFROM\n  accounts');   // collé d'un coup comme l'original
      await sleep(150); await page.keyboard.press('Escape'); anchor(55.1);
      await shot('requete');
      const executer = page.getByRole('button', { name: 'Obtenir une réponse' }).first();
      await hoverAt(55.75, executer, { dur: 0.6 });
      await clickAt(56.25, executer, { dur: 0.1 });
      await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 }); anchor(57.0);
      await shot('resultats');
      // 59,75 → 62 : « where {{plan}} » sur une nouvelle ligne
      await hoverAt(59.75, null, { xy: await finLigne(4), dur: 1.2 });
      await clickAt(60.0, null, { xy: await finLigne(4), dur: 0.1 });
      await page.keyboard.press('End');
      await frappe(61.2, 62.0, '\nwhere {{plan}}');   // insertText : pas d'indentation automatique (ligne 5 en colonne 0, comme l'original)
      const pv = panneauVariables();
      await pv.waitFor({ timeout: 10000 }); anchor(62.1);
      await shot('variables');
      // 63,5 → 81,25 : plan devient un filtre de champ associé à Accounts → Plan
      await choisirType(0, 'Filtre de champ', { liste: 63.5, option: 65.0, dOption: 0.5 });
      await associer(0, 'Plan', { bouton: 65.9, table: 66.35, survol: 66.5, arrivee: 67.25, clic: 81.22 });
      await hoverAt(81.75, page.getByText('Liste déroulante', { exact: true }).first(), { dur: 0.5 });
      await shot('plan_associe');
      // 83 → 85 : « and {{created}} »
      await clickAt(83.2, null, { xy: await finLigne(5), dur: 0.6 });
      await page.keyboard.press('End');
      await frappe(83.5, 84.75, ' and {{created}}');
      await page.getByText('created', { exact: true }).first().waitFor(); anchor(84.9);
      await choisirType(1, 'Filtre de champ', { liste: 85.75, option: 86.5, dOption: 0.4 });
      await associer(1, 'Created At', { bouton: 86.75, table: 87.0, arrivee: 88.35, clic: 88.6 });
      await shot('created_associe');
      await hoverAt(89.5, page.getByText('Toujours exiger une valeur', { exact: true }).last(), { dur: 0.6 });
      // 90,5 → 96 : enregistrement. 0.65 : directement DANS le « Tableau de bord des comptes » (l'original enregistre, puis
      // « Yes please! » → choix du tableau de bord) ; mêmes instants : nom 91,5, emplacement 92,3-94,3, « Sauvegarder » 95,25
      await enregistrerDansComptes({ save: 90.5, nom: 91.5, champ: 92.4, tdb: 93.6, select: 94.4, ok: 95.25 }, 'Question SQL avec filtres de champ');
    },

    // ------------------------------------------------------------ 96 → 160,5 : filtres du tableau de bord reliés aux filtres de champ
    async demo1_tableau() {
      const page = P();
      const filtre = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      await hoverAt(99.25, filtre, { dur: 0.8 });
      await clickAt(99.75, filtre, { dur: 0.1 });
      await typeFiltre('Texte ou catégorie').waitFor(); anchor(100.0);
      await clickAt(100.5, typeFiltre('Texte ou catégorie'), { dur: 0.4 });
      const carte1 = page.getByTestId('dashcard').filter({ hasText: 'Question SQL avec filtres de champ' });
      const sel1 = carte1.getByRole('button', { name: /^Sélectionner/ });
      await sel1.waitFor(); anchor(101.25);
      await shot('panneau_texte');
      await hoverAt(101.75, sel1, { dur: 0.5 });
      await clickAt(103.0, sel1, { dur: 0.1 });
      await shot('liste_plan');
      const optPlan = page.getByRole('option', { name: 'Plan', exact: true }).filter({ visible: true }).first();
      await hoverAt(103.3, optPlan, { dur: 0.25, ox: 0.25 });
      await clickAt(116.4, optPlan, { dur: 0.05, ox: 0.25 });
      await carte1.getByText('Plan', { exact: true }).first().waitFor(); anchor(116.6);
      await shot('plan_relie');
      await sauvegarderTdb(118.75, 119.1);
      // 121 → 131 : utilisation du filtre (liste des valeurs de la colonne), puis remise à zéro
      const widget = (nom) => page.getByTestId('dashboard-parameters-widget-container').getByText(nom, { exact: true }).first();
      await hoverAt(121.0, widget('Texte'), { dur: 0.7 });
      await clickAt(121.4, widget('Texte'), { dur: 0.1 });
      const caseVal = (v) => page.getByRole('checkbox', { name: v, exact: true }).filter({ visible: true }).first();
      await caseVal('Basic').waitFor({ timeout: 15000 }); anchor(122.0);
      await shot('valeurs');
      await hoverAt(123.0, caseVal('Premium'), { dur: 0.6 });
      await hoverAt(124.5, caseVal('Basic'), { dur: 0.5 });
      await clickAt(124.85, caseVal('Basic'), { dur: 0.1 });
      await clickAt(125.4, caseVal('Business'), { dur: 0.15 });
      const ajouter = page.getByRole('button', { name: 'Ajouter un filtre', exact: true }).filter({ visible: true }).last();
      await clickAt(126.2, ajouter, { dur: 0.2 });
      await attendreTableau(); anchor(127.0);
      await shot('filtre_applique');
      const effacer = page.getByTestId('dashboard-parameters-widget-container').getByRole('button', { name: /Effacer|close icon|Réinitialiser/ }).first();
      await hoverAt(127.5, effacer, { dur: 0.4 });
      await clickAt(127.85, effacer, { dur: 0.1 });
      await attendreTableau(); anchor(128.5);
      await shot('filtre_vide');
      // 131 → 142 : filtre de date relié au filtre de champ « created »
      const crayon = page.getByLabel('Modifier le tableau de bord');
      await clickAt(131.4, crayon, { dur: 0.4 });
      await enEdition().waitFor(); anchor(131.5);
      const filtre2 = page.getByRole('button', { name: 'Ajouter un filtre ou un paramètre' });
      await hoverAt(132.25, filtre2, { dur: 0.6 });
      await clickAt(132.55, filtre2, { dur: 0.1 });
      await typeFiltre('Sélecteur de date').waitFor(); anchor(133.0);
      await hoverAt(133.75, typeFiltre('Sélecteur de date'), { dur: 0.4 });
      await clickAt(134.7, typeFiltre('Sélecteur de date'), { dur: 0.1 });
      await sel1.waitFor(); anchor(134.85);
      await shot('panneau_date');
      await clickAt(136.1, sel1, { dur: 0.35 });
      const optCreated = page.getByRole('option', { name: 'Created', exact: true }).filter({ visible: true }).first();
      await optCreated.waitFor(); anchor(136.25);
      await shot('liste_created');
      await hoverAt(137.0, optCreated, { dur: 0.4, ox: 0.25 });
      await clickAt(138.15, optCreated, { dur: 0.05, ox: 0.25 });
      await carte1.getByText('Created', { exact: true }).first().waitFor(); anchor(138.25);
      await sauvegarderTdb(141.5, 141.9);
      // 143,5 → 149 : sélecteur de date « intelligent » (menu laissé ouvert pendant la voix)
      await hoverAt(143.5, widget('Date'), { dur: 0.8 });
      await clickAt(143.8, widget('Date'), { dur: 0.1 });
      await sleep(900); anchor(144.3);
      await shot('menu_date');
      await hoverAt(147.75, null, { xy: { x: (await box(widget('Date'))).x + 60, y: (await box(widget('Date'))).y + 4 }, dur: 0.6 });
      // 148,5 → 155,5 : type du widget → « Mois et année »
      await page.keyboard.press('Escape');
      await clickAt(149.25, crayon, { dur: 0.75 });
      await enEdition().waitFor(); anchor(149.5);
      const chipDate = page.getByText('Date', { exact: true }).filter({ visible: true }).first();
      await clickAt(151.2, chipDate, { dur: 0.6 });
      const oper = champOperateur();
      await oper.waitFor(); anchor(151.5);
      await shot('parametres_date');
      await clickAt(153.0, oper, { dur: 0.25 });
      const mois = page.getByRole('option', { name: 'Mois et année', exact: true }).filter({ visible: true }).first();
      await mois.waitFor(); anchor(153.25);
      await shot('operateurs_date');
      await clickAt(153.9, mois, { dur: 0.4 });
      // 0.65 : changer l'opérateur déconnecte la carte → reconnexion rapide (étape en plus)
      await reconnecter(carte1, 'Created', 154.3, 154.75);
      await sauvegarderTdb(155.2, 155.45);
      await hoverAt(157.2, null, { xy: css(1860, 1000), dur: 0.5 });
      await shot('fin_demo1');
    },

    // ------------------------------------------------------------ 160,75 → 176,5 : face cam → « Sur de vraies colonnes de la base »
    async facecam2() {
      await coupe(160.75, async () => {
        await ouvrirAnim('B');
        // hors champ (comme l'original, où les filtres s'appellent « Plan » et « Created » à 241 s) : libellés renommés
        const d = await api('GET', `/dashboard/${ids.dash_comptes}`);
        const noms = { 'string/=': ['Plan', 'plan'], 'date/month-year': ['Date de création', 'date_de_creation'] };
        if (d.parameters?.length) await api('PUT', `/dashboard/${ids.dash_comptes}`, { parameters: d.parameters.map(p => noms[p.type] ? { ...p, name: noms[p.type][0], slug: noms[p.type][1] } : p) });
      }, { x: 1690, y: 930 });
      await shot('anim_b');
      await etape(161.83, 'b_colonnes');
      await sleep(600); await shot('anim_b_fin');
    },

    // ------------------------------------------------------------ 176,5 → 183,5 : une UNION (« Entonnoir de prospects ») : pas de colonne à associer
    async demo2_union() {
      const page = P();
      await coupe(176.5, async () => {
        await quitterAnim();
        await page.goto(M.cfg.base + `/question/${ids.q_entonnoir}`);
        await page.getByTestId('cell-data').first().waitFor({ timeout: 30000 });
        await page.getByText(/^ouvrir l.éditeur$/i).first().click();
        await editeur().waitFor({ timeout: 15000 });
        surveillerReference(10000);
        await fermerReference(6000);
        // ligne vide avant le « order by » : l'original y tape « where stage = 'Leads' » pendant le zoom (QA M2)
        const p6 = await posTexte(6, 'order');
        await page.mouse.click(p6.x, p6.y); await page.keyboard.press('Home');
        await page.keyboard.insertText('\n'); await page.keyboard.press('ArrowUp');
        await page.keyboard.press('Escape');
        await sleep(800);
      }, css(1200, 600));
      await shot('union');
      await frappe(177.4, 181.0, "where etape = 'Prospects'");
      await shot('union_where');
    },

    // ------------------------------------------------------------ 183,5 → 241 : la même question avec des paramètres SQL simples
    async demo2_question() {
      const page = P();
      await coupe(183.5, async () => {
        await page.goto(M.cfg.base + '/question#' + Buffer.from(JSON.stringify({ dataset_query: { database: 1, type: 'native',
          native: { query: '', 'template-tags': {} } }, display: 'table', visualization_settings: {} })).toString('base64'));
        await editeur().waitFor({ timeout: 20000 });
        surveillerReference(15000);
        await fermerReference(6000);
        await sleep(600);
      }, css(337, 268));
      await shot('nouvelle');
      // 186,4 : la première requête collée d'un coup
      await editeur().click();
      await at(186.4); anchor(186.4);
      await page.keyboard.insertText('SELECT\n  *\nFROM\n  accounts\nwhere {{plan}} and {{created}}');
      await page.keyboard.press('Escape');
      await sleep(300); anchor(186.5);
      await fermerReference(1000);
      await shot('collee');
      await clickAt(187.9, null, { xy: await posTexte(5, '{{plan}}'), dur: 0.4 });
      await frappe(188.1, 188.5, 'plan=');
      await clickAt(189.4, null, { xy: await posTexte(5, '{{created}}'), dur: 0.4 });
      await frappe(189.9, 191.0, 'created_at=');
      await shot('egal');
      const pv = panneauVariables();
      if (!await M.vis(pv)) { log('panneau des variables fermé : ouverture'); await page.getByRole('button', { name: 'Variables' }).first().dispatchEvent('click'); }
      await pv.waitFor({ timeout: 10000 }); anchor(200.5);
      await shot('variables2');
      await hoverAt(203.0, page.getByRole('textbox', { name: 'Libellé du widget de filtre' }).first(), { dur: 0.7 });
      await choisirType(1, 'Date', { liste: 204.8, option: 206.5, dOption: 0.5 });
      await shot('created_date');
      // 221 → 227 : l'original tape cast(created_at as date) ; la base d'exemple 0.65 est en SQLite, où ce cast donne l'année :
      // même intention avec date(created_at) (seule la date est comparée)
      await clickAt(221.1, null, { xy: await posTexte(5, 'created_at'), dur: 0.5 });
      await frappe(221.5, 222.0, 'date(');
      await clickAt(222.9, null, { xy: await posTexte(5, 'created_at', true), dur: 0.3 });
      await hoverAt(225.0, null, { xy: await posTexte(5, '{{created}}'), dur: 1.5 });
      await clickAt(226.4, null, { xy: await posTexte(5, 'created_at', true), dur: 0.5 });
      await frappe(226.5, 227.0, ')');
      await shot('cast');
      await enregistrerDansComptes({ save: 233.5, nom: 234.2, champ: 235.4, tdb: 236.3, select: 237.0, ok: 237.8 }, 'Question SQL avec paramètres simples');
    },

    // ------------------------------------------------------------ 241 → 320,5 : les filtres du tableau de bord et les paramètres simples
    async demo2_tableau() {
      const page = P();
      await shot('tdb2');
      const carte1 = page.getByTestId('dashcard').filter({ hasText: 'Question SQL avec filtres de champ' });
      const carte2 = page.getByTestId('dashcard').filter({ hasText: 'Question SQL avec paramètres simples' });
      const chip = (nom) => page.getByText(nom, { exact: true }).filter({ visible: true }).first();
      await hoverAt(243.0, chip('Plan'), { dur: 1.0, dx: 30 });
      await clickAt(243.4, chip('Plan'), { dur: 0.15 });
      const sel2 = carte2.getByRole('button', { name: /^Sélectionner/ });
      await sel2.waitFor(); anchor(243.6);
      await shot('plan2');
      await hoverAt(246.75, sel2, { dur: 1.0 });
      await clickAt(247.1, sel2, { dur: 0.1 });
      const optPlan = page.getByRole('option', { name: 'Plan', exact: true }).filter({ visible: true }).first();
      await optPlan.waitFor(); anchor(247.25);
      await shot('liste_plan2');
      await hoverAt(247.7, optPlan, { dur: 0.3, ox: 0.25 });
      await clickAt(260.4, optPlan, { dur: 0.05, ox: 0.25 });
      await carte2.getByText('Plan', { exact: true }).first().waitFor(); anchor(260.5);
      await shot('plan2_relie');
      // 267,75 → 287 : le filtre de date ne se relie pas tant qu'il n'est pas en « Date unique »
      await hoverAt(267.75, chip('Date de création'), { dur: 1.2 });
      await clickAt(267.95, chip('Date de création'), { dur: 0.1 });
      const msg = carte2.getByText(/Une variable de date dans cette carte/).first();
      await msg.waitFor(); anchor(268.2);
      await shot('message_date');
      await hoverAt(272.5, msg, { dur: 1.5, oy: 0.9 });
      const oper = champOperateur();
      await hoverAt(275.0, oper, { dur: 1.5 });
      await clickAt(283.1, oper, { dur: 0.05 });
      const unique = page.getByRole('option', { name: 'Date unique', exact: true }).filter({ visible: true }).first();
      await unique.waitFor(); anchor(283.3);
      await hoverAt(283.75, unique, { dur: 0.35 });
      await clickAt(283.9, unique, { dur: 0.1 });
      await reconnecter(carte2, 'Created', 284.6, 285.25);
      await reconnecter(carte1, 'Created', 285.55, 285.9);   // 0.65 : la carte à filtres de champ a été déconnectée aussi
      await shot('dates_reliees');
      await sauvegarderTdb(286.2, 286.4, 0.2, 0.25);   // QA M4 : lecture à ≈ 286,6 comme l'original
      // 291,5 → 313 : valeur unique, tapée ; puis une seule date
      const wPlan = page.getByTestId('dashboard-parameters-widget-container').getByPlaceholder('Plan').first();
      await clickAt(291.9, wPlan, { dur: 0.4 });
      await sleep(400); await shot('plan_saisie');
      await frappe(293.25, 295.0, 'Basic');
      await hoverAt(296.5, page.getByTestId('dashboard-parameters-widget-container').getByText('Date de création', { exact: true }).first(), { dur: 1.0 });
      await shot('avant_entree');
      await at(307.75); await page.keyboard.press('Enter'); anchor(307.75);
      await attendreTableau(); anchor(308.5);
      const wDate = page.getByTestId('dashboard-parameters-widget-container').getByText('Date de création', { exact: true }).first();
      await clickAt(309.3, wDate, { dur: 0.3 });
      const jour = page.getByRole('button', { name: '18 novembre 2026', exact: true }).first();
      await jour.waitFor(); anchor(309.5);
      await shot('calendrier');
      await hoverAt(311.0, jour, { dur: 0.9 });
      await clickAt(311.4, jour, { dur: 0.1 });
      const ajouter = page.getByRole('button', { name: 'Ajouter un filtre', exact: true }).filter({ visible: true }).last();
      await clickAt(312.25, ajouter, { dur: 0.6 });
      await attendreTableau();
      await carte2.getByTestId('cell-data').first().waitFor({ timeout: 20000 }).catch(() => log('carte 2 vide'));
      anchor(313.0);
      await shot('une_ligne');
      await hoverAt(314.5, null, { xy: css(1500, 1000), dur: 1.3 });
      await hoverAt(319.5, null, { xy: css(1560, 990), dur: 3.0 });
    },

    // ------------------------------------------------------------ 320,75 → 359 : face cam → récapitulatif
    async facecam3() {
      await coupe(320.75, () => ouvrirAnim('C'), { x: 1690, y: 930 });
      await etape(323.97, 'c_titre');
      await etape(330.93, 'c_champ');
      await etape(332.43, 'c_simple');
      await etape(336.4, 'c_associes');
      await etape(345.43, 'c_impossible');
      await sleep(800); await shot('anim_c_fin');
      await at(359.0); anchor(359.0);
    },
  };
};
