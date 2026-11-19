/**
 * « How to create a dashboard » — PARTIE C (209,7 → 309,4 s de l'original ; phrases 48-69, « you can even edit the visualization
 * on each card… » → « …see you in the next one! »), rejouée dans Metabase 0.65.6.1 en français. Fondu et logo de fin : montage.
 * Instants = vidéo d'origine, relevés à 4 i/s (voir NOTES_c.md). clickAt(t, …) / hoverAt(t, …) : le curseur ARRIVE sur la cible à t.
 * État de départ (fin de la partie B) : « Tableau de bord d'exemple » en MODE ÉDITION, onglet « Onglet 2 » actif.
 * Écarts 0.65 (détail dans NOTES_c.md) :
 *  - réglages d'une courbe : l'icône « Visualiser autrement » ouvre le Visualiseur ; ses réglages s'ouvrent par « Paramètres »
 *    (étape en plus, faite vite) ; on y change la couleur de la série puis « Sauvegarder » (au lieu de « Done ») ;
 *  - « Exporter l'onglet en PDF » est dans le menu de partage (« Part »), plus dans « … » ; le PDF est intercepté dans la page
 *    (pas de bulle de téléchargement de Chrome) et montré dans un aperçu neutre injecté 257,4 → 263,4 (l'original : Quick Look) ;
 *  - menu « … » : Passer en plein écran, Actualisation auto, Événements, Modifier les paramètres, Déplacer, Dupliquer, Déplacer
 *    vers la corbeille (pas d'« Usage insights ») ; le curseur survole « Dupliquer » puis « Déplacer » pendant que la voix les cite.
 */
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, box, sleep, log } = M;
  const P = () => M.page;
  const BASE = () => M.cfg.base;
  const Q = { cumul: 42, nb_comptes: 44, par_mois: 45, offre: 47, ca_cmd: 48, total_cat: 49 };
  const NOM_TDB = "Tableau de bord d'exemple";

  const carte = (txt) => P().locator('[data-testid="dashcard"]').filter({ hasText: txt });
  const dlg = () => P().getByRole('dialog').filter({ visible: true }).last();
  const onglet = (n) => P().getByRole('tab', { name: `Onglet ${n}` });
  const sauvegarder = () => P().getByRole('button', { name: 'Sauvegarder', exact: true }).first();
  const crayon = () => P().getByLabel('Modifier le tableau de bord').first();
  const partage = () => P().getByLabel('Part', { exact: true }).first();
  const plus = () => P().getByLabel(/^Déplacer, mettre à la corbeille/).first();
  const menuitem = (re) => P().getByRole('menuitem', { name: re }).filter({ visible: true }).first();
  const vis = (loc) => loc.isVisible().catch(() => false);

  async function api(m, p, data) {
    const r = await P().request.fetch(BASE() + '/api' + p, { method: m, data });
    if (!r.ok()) throw new Error(`${m} ${p} -> ${r.status()} ${(await r.text()).slice(0, 300)}`);
    const t = await r.text(); return t && '{['.includes(t[0]) ? JSON.parse(t) : t;
  }
  const virtuel = (display, vs) => Object.assign({ virtual_card: { archived: false, dataset_query: {}, display, name: null, visualization_settings: {} } }, vs);
  /** au moins n cartes, plus d'indicateur de chargement */
  async function charge(n = 1) {
    const page = P();
    await page.waitForFunction((k) => document.querySelectorAll('[data-testid="dashcard"]').length >= k, n, { timeout: 30000 }).catch(() => {});
    await page.waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"], [data-testid="loading-spinner"]'), null, { timeout: 30000 }).catch(() => {});
    await sleep(150);
  }
  /** position de défilement du plus grand conteneur défilant (le tableau de bord), ou de la page */
  const defilement = () => P().evaluate(() => {
    let best = window.__defil && window.__defil.isConnected && window.__defil.scrollHeight > window.__defil.clientHeight + 5 ? window.__defil : null;
    if (!best) {
      let aire = 0;
      for (const e of document.querySelectorAll('main *, body > div *')) {
        if (e.scrollHeight <= e.clientHeight + 5 || e.clientWidth * e.clientHeight <= aire) continue;
        const s = getComputedStyle(e).overflowY;
        if (s === 'auto' || s === 'scroll') { best = e; aire = e.clientWidth * e.clientHeight; }
      }
      window.__defil = best;
    }
    return Math.round((best || document.scrollingElement).scrollTop);
  });
  /** molette en plusieurs crans (défilement visible), à la position du curseur ; rend la main quand le défilement (lissé par
   *  Chrome en mode --record) est terminé, pour que l'anchor qui suit corresponde à l'image */
  async function molette(dy, crans = 8) {
    for (let i = 0; i < crans; i++) { await P().mouse.wheel(0, dy / crans); await sleep(M.DEBUG ? 15 : 35); }
    let p = await defilement(), stable = 0;
    for (let i = 0; i < 40 && stable < 3; i++) { await sleep(60); const q = await defilement(); stable = q === p ? stable + 1 : 0; p = q; }
    return p;
  }

  // --- export PDF : le fichier produit par jsPDF (lien <a download> sur un blob) est capté dans la page, sans téléchargement
  //     (sinon Chrome affiche sa bulle de téléchargement par-dessus la page en mode --record)
  async function installerCapturePdf() {
    await P().evaluate(() => {
      if (window.__capPdf) return; window.__capPdf = true; window.__pdf = null;
      const blobs = new Map(), oc = URL.createObjectURL;
      URL.createObjectURL = function (o) { const u = oc.call(URL, o); if (o instanceof Blob) blobs.set(u, o); return u; };
      const vise = (a) => a instanceof HTMLAnchorElement && a.download && /\.pdf$/i.test(a.download);
      const capte = async (a) => {
        try {
          const b = blobs.get(a.href) || await (await fetch(a.href)).blob();
          const u = new Uint8Array(await b.arrayBuffer()); let s = '';
          for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
          window.__pdf = { nom: a.download, b64: btoa(s) };
        } catch (e) { window.__pdf = { erreur: String(e) }; }
      };
      const od = EventTarget.prototype.dispatchEvent;
      EventTarget.prototype.dispatchEvent = function (e) { if (e && e.type === 'click' && vise(this)) { capte(this); return true; } return od.call(this, e); };
      const ocl = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () { if (vise(this)) { capte(this); return; } return ocl.call(this); };
    });
  }
  /** attend le PDF capté, l'écrit, convertit la 1re page en PNG ; repli : capture d'écran de la page */
  async function imagePdf() {
    const page = P();
    const ok = await page.waitForFunction(() => window.__pdf, null, { timeout: 25000 }).then(() => true).catch(() => false);
    const r = ok ? await page.evaluate(() => window.__pdf) : null;
    const dir = path.join(os.tmpdir(), 'mb-pdf-012'); fs.mkdirSync(dir, { recursive: true });   // écrasé à chaque prise
    if (r && r.b64) {
      try {
        const f = path.join(dir, 'export.pdf');
        fs.writeFileSync(f, Buffer.from(r.b64, 'base64'));
        execFileSync('pdftoppm', ['-png', '-r', '80', '-f', '1', '-l', '1', '-singlefile', f, path.join(dir, 'page')]);
        log('PDF capté :', r.nom, fs.statSync(f).size, 'octets ->', dir);
        return { nom: r.nom, src: 'data:image/png;base64,' + fs.readFileSync(path.join(dir, 'page.png')).toString('base64') };
      } catch (e) { log('conversion PDF impossible :', e.message); }
    } else log('PDF non capté :', JSON.stringify(r && r.erreur));
    const png = await page.screenshot();                        // repli : la page telle qu'affichée
    return { nom: (r && r.nom) || `Metabase - ${NOM_TDB}.pdf`, src: 'data:image/png;base64,' + png.toString('base64') };
  }
  /** aperçu neutre du PDF (voile + fenêtre blanche, barre de titre avec le nom du fichier), sous le curseur dessiné */
  async function montrerApercu(img) {
    await P().evaluate(({ src, nom }) => {
      const o = document.createElement('div'); o.id = '__apercu_pdf';
      o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(30,33,40,.58);pointer-events:none;opacity:0;transition:opacity .2s ease-out';
      const w = document.createElement('div');
      w.style.cssText = 'position:absolute;left:161px;top:92px;width:1122px;height:688px;background:#fff;border-radius:12px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.06);transform:scale(.96);transition:transform .2s ease-out';
      const t = document.createElement('div');
      t.style.cssText = 'height:40px;flex:none;display:flex;align-items:center;justify-content:center;background:#f5f6f8;border-bottom:1px solid #e2e4e8;font:600 14px Lato,"Helvetica Neue",Arial,sans-serif;color:#4c5773';
      t.textContent = nom;
      const c = document.createElement('div');
      c.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;background:#e9ebef';
      const i = document.createElement('img'); i.src = src;
      i.style.cssText = 'height:616px;max-width:1080px;object-fit:contain;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.18)';
      c.appendChild(i); w.append(t, c); o.appendChild(w); document.documentElement.appendChild(o);
      requestAnimationFrame(() => requestAnimationFrame(() => { o.style.opacity = '1'; w.style.transform = 'none'; }));
    }, img);
    await P().waitForFunction(() => { const i = document.querySelector('#__apercu_pdf img'); return i && i.complete; }, null, { timeout: 5000 }).catch(() => {});
  }
  const retirerApercu = () => P().evaluate(() => document.getElementById('__apercu_pdf')?.remove());

  return {
    // Amorce SANS tempo (SUPPRIMÉE à la fusion : la partie B laisse cet état)
    async c_amorce() {
      const page = P();
      let A = null; try { A = require('./scenes_a.js'); } catch (e) {}
      if (A && typeof A.visiterRecents === 'function') await A.visiterRecents(M);
      else for (const id of [Q.ca_cmd, Q.total_cat, Q.cumul, Q.nb_comptes, Q.offre, Q.par_mois]) {
        await page.goto(BASE() + '/question/' + id);
        await page.getByTestId('query-visualization-root').waitFor({ timeout: 30000 }).catch(() => {});
        await sleep(300);
      }
      const d = await api('POST', '/dashboard', { name: NOM_TDB, collection_id: 5 });
      const dc = (id, tab, card_id, col, row, sx, sy, vs = {}) => ({ id, dashboard_tab_id: tab, card_id, col, row, size_x: sx, size_y: sy, visualization_settings: vs, parameter_mappings: [], series: [] });
      await api('PUT', `/dashboard/${d.id}`, {
        width: 'fixed',
        tabs: [{ id: -1, name: 'Onglet 1' }, { id: -2, name: 'Onglet 2' }],
        dashcards: [
          dc(-1, -1, null, 0, 0, 24, 1, virtuel('heading', { text: 'Analyse des ventes', 'dashcard.background': false })),
          dc(-2, -1, null, 0, 1, 24, 3, virtuel('text', { text: '# titre 1\nCe tableau de bord porte sur les ventes' })),
          dc(-3, -1, Q.nb_comptes, 0, 4, 12, 6),
          dc(-4, -1, Q.ca_cmd, 12, 4, 12, 6),
          dc(-5, -1, Q.total_cat, 0, 10, 12, 6),
          dc(-6, -1, Q.cumul, 12, 10, 12, 6),
          dc(-7, -1, Q.cumul, 0, 16, 12, 5),
          dc(-8, -2, null, 0, 0, 24, 1, virtuel('heading', { text: 'Saisissez votre titre ici', 'dashcard.background': false })),
          dc(-9, -2, Q.offre, 0, 1, 12, 5),
          dc(-10, -2, Q.nb_comptes, 12, 1, 12, 5),
          dc(-11, -2, Q.par_mois, 12, 6, 12, 5),
        ],
      });
      await page.goto(BASE() + `/dashboard/${d.id}`);
      await page.getByText('Analyse des ventes').first().waitFor({ timeout: 30000 });
      await charge(7);
      await crayon().click();
      await sauvegarder().waitFor({ timeout: 15000 });
      await onglet(2).click({ position: { x: 25, y: 12 } });
      await page.getByText('Saisissez votre titre ici').first().waitFor({ timeout: 15000 });
      await carte('Commandes par mois').first().waitFor({ timeout: 15000 });
      await charge(4); await sleep(800);
      const o = await box(carte('Offre').first());
      await M.moveTo(o.x, o.y, 0.05);                    // ≈ où la partie B laisse le curseur (carte « Offre », 209,25)
      await shot('depart');
      M.recaler(209.7);
    },

    // 209,7 → 223,8 s — « you can even edit the visualization on each card… change the color of it », « like this one for
    // example, but for the text card let's go back to the first tab »
    async c_couleur() {
      const page = P();
      await at(209.7); anchor(209.7);
      await hoverAt(212.0, null, { xy: { x: 690, y: 505 }, dur: 1.2 });                 // case vide sous « Offre »
      const pm = carte('Commandes par mois').first();
      await hoverAt(212.75, pm, { ox: 0.18, oy: 0.4, dur: 0.6 });
      await hoverAt(214.25, pm, { ox: 0.12, oy: 0.52, dur: 1.0 });
      await hoverAt(214.75, pm, { ox: 0.55, oy: 0.12, dur: 0.45 });
      const visu = pm.getByLabel('Visualiser autrement').first();
      await hoverAt(215.5, visu, { dur: 0.6 });                                           // infobulle « Visualiser autrement »
      await clickAt(216.1, visu, { dur: 0.15 });
      const param = page.getByRole('button', { name: 'Paramètres', exact: true });
      await param.waitFor({ timeout: 20000 });
      anchor(216.3); await shot('visualiseur');
      await clickAt(216.75, param, { dur: 0.35 });                                         // étape en plus (0.65)
      const axes = page.getByRole('tab', { name: 'Axes', exact: true }).filter({ visible: true }).first();
      await axes.waitFor({ timeout: 10000 });
      await hoverAt(217.4, axes, { dur: 0.5 });                                            // survol seul, comme l'original
      const pastille = page.getByRole('button', { name: '#88BF4D' }).filter({ visible: true }).first();
      await hoverAt(218.9, pastille, { dur: 1.0 });
      await clickAt(219.2, pastille, { dur: 0.1 });
      const rouge = page.getByRole('button', { name: '#EF8C8C' }).filter({ visible: true }).first();
      await rouge.waitFor({ timeout: 10000 }); await shot('palette');
      await clickAt(220.1, rouge, { dur: 0.55 });
      await sleep(200); await shot('courbe_rouge');
      const sv = dlg().getByRole('button', { name: 'Sauvegarder', exact: true });
      await clickAt(221.35, sv, { dur: 0.8 });
      await page.getByRole('button', { name: 'Paramètres', exact: true }).waitFor({ state: 'hidden', timeout: 15000 });
      await charge(4);
      anchor(221.5); await shot('onglet2_rouge');
      await hoverAt(223.25, onglet(1), { ox: 0.35, dur: 1.2 });
      await clickAt(223.5, onglet(1), { ox: 0.35, dur: 0.1 });
      await page.getByText('Ce tableau de bord porte sur les ventes').first().waitFor({ timeout: 15000 });
      await charge(7);
      anchor(223.75); await shot('onglet1');
    },

    // 223,8 → 233,6 s — « here we have this text card », « you can make the background transparent », « you can even adjust the
    // alignment of the text, whatever you want. » (zoom de montage ×2 224,7-229,1 sur la barre d'icônes de la carte texte)
    async c_texte() {
      const page = P();
      const tx = carte('Ce tableau de bord porte sur les ventes').first();
      await hoverAt(224.5, tx, { ox: 0.72, oy: 0.45, dur: 0.7 });
      await hoverAt(225.6, tx, { ox: 0.86, oy: 0.12, dur: 0.8 });
      const opt = tx.getByLabel('Afficher les options de visualisation').first();
      await hoverAt(226.5, opt, { dur: 0.6 });                                             // infobulle « Options de visualisation »
      await clickAt(227.65, opt, { dur: 0.15 });
      const fond = dlg().getByRole('switch', { name: "Afficher l'arrière-plan" });
      await fond.waitFor({ timeout: 15000 });
      anchor(227.9); await shot('options_texte');
      await hoverAt(229.0, fond, { dur: 0.9 });
      await clickAt(229.9, fond, { dx: 1, dur: 0.1 });                                     // dx → clic forcé sur la piste
      await sleep(150); await shot('fond_desactive');
      const horiz = dlg().getByRole('textbox', { name: 'Alignement horizontal' });
      await hoverAt(230.75, horiz, { ox: 0.85, dur: 0.6 });
      await clickAt(230.9, horiz, { ox: 0.85, dur: 0.1 });
      await page.getByRole('option', { name: 'Centrer' }).filter({ visible: true }).first().waitFor({ timeout: 5000 }).catch(() => {});
      await shot('liste_horizontal');
      // l'original referme la liste sans choisir (≈ 231,9) avant d'ouvrir l'autre : 2e clic sur le même champ
      await clickAt(231.85, horiz, { ox: 0.85, dur: 0.1 });
      await page.getByRole('option', { name: 'Centrer' }).filter({ visible: true }).first().waitFor({ state: 'hidden', timeout: 3000 })
        .catch(() => log('liste horizontale encore ouverte'));
      const vert = dlg().getByRole('textbox', { name: 'Alignement vertical' });
      await clickAt(232.2, vert, { ox: 0.85, dur: 0.3 });
      await page.getByRole('option', { name: 'Milieu' }).filter({ visible: true }).first().waitFor({ timeout: 3000 })
        .catch(async () => { log('liste verticale fermée : 2e clic'); await vert.click({ position: { x: 300, y: 18 } }); });
      await shot('liste_vertical');
      const fin = dlg().getByRole('button', { name: 'Terminé', exact: true });
      await clickAt(233.4, fin, { dur: 0.45 });
      await sleep(300);
      if (await vis(fond)) { log('« Terminé » : 2e clic (liste fermée au 1er)'); await fin.click(); }
      await fond.waitFor({ state: 'hidden', timeout: 10000 });
      anchor(233.6); await shot('texte_sans_fond');
    },

    // 233,6 → 248,3 s — « Also let's save it, also you can replace the cards themselves by another question », « for example here,
    // let's check it out, and you can duplicate them as well. », « Now this is all done in the edit mode… so let's save it »
    async c_remplacer() {
      const page = P();
      const nb = carte('Nombre de comptes').first();
      await hoverAt(235.0, nb, { ox: 0.9, oy: 0.25, dur: 1.2 });
      const rempl = nb.getByLabel('Remplacer').first();
      await hoverAt(236.0, rempl, { dur: 0.6 });                                           // infobulle « Remplacer » (236 → 240)
      await clickAt(240.1, rempl, { dur: 0.1 });
      const choix = dlg().getByRole('link', { name: /Commandes par mois$/ }).first();
      await choix.waitFor({ timeout: 15000 });
      anchor(240.4); await shot('fenetre_remplacer');
      await hoverAt(240.5, choix, { ox: 0.3, dur: 0.3 });
      await clickAt(241.1, choix, { ox: 0.3, dur: 0.15 });
      await page.getByText('Question remplacée').first().waitFor({ timeout: 15000 }).catch(() => log('pas de « Question remplacée »'));
      await charge(7);
      anchor(241.5); await shot('remplacee');
      const pm = carte('Commandes par mois').first();
      await hoverAt(242.5, pm, { ox: 0.75, oy: 0.3, dur: 0.8 });
      const dup = pm.getByLabel('Dupliquer').first();
      await hoverAt(243.0, dup, { dur: 0.4 });
      await clickAt(243.2, dup, { dur: 0.1 });
      await page.waitForFunction(() => [...document.querySelectorAll('[data-testid="dashcard"]')].filter(e => e.innerText.includes('Commandes par mois')).length >= 2, null, { timeout: 15000 });
      await charge(8); await sleep(300);
      anchor(243.3); await shot('dupliquee');
      const copie = carte('Commandes par mois').nth(1);
      await hoverAt(244.25, copie, { ox: 0.5, oy: 0.45, dur: 0.8 });
      await hoverAt(245.75, copie, { ox: 0.55, oy: 0.5, dur: 1.2 });
      // GARDE (prise en retard) : si at() rend la main tout de suite, l'anchor suivant tombe au même instant réel que le
      // précédent et le montage fige l'image prise à cet instant, qui contient déjà le début de l'action suivante ; une courte
      // pause avant l'anchor garde l'état voulu à l'écran (sans effet sur le tempo : l'anchor est pris après la pause)
      await at(246.7); await sleep(M.DEBUG ? 0 : 300); anchor(246.7);
      log('défilement', await molette(-1500, 6));   // retour en haut (246,7 → 247,0)
      anchor(247.0);
      await hoverAt(247.75, sauvegarder(), { dur: 0.75 });
      await clickAt(248.05, sauvegarder(), { dur: 0.1 });
      // quitter tout de suite la place du bouton : en lecture, c'est celle du bouton Metabot (infobulle « Discuter avec Metabot »)
      await hoverAt(248.4, null, { xy: { x: 1290, y: 330 }, dur: 0.3 });
      await crayon().waitFor({ timeout: 20000 });
      await charge(8);
      anchor(248.5); await shot('enregistre');
    },

    // 248,3 → 264,0 s — « …and I want to show you something else, that here we can export this dashboard as a PDF, or this tab
    // actually only, so we can see how it looks », « you can share it with your clients or with your managers or colleagues »
    async c_export() {
      const page = P();
      await hoverAt(248.85, null, { xy: { x: 1300, y: 560 }, dur: 0.3 });
      await at(248.9); anchor(248.9);
      log('défilement', await molette(700, 10));   // 3e rangée (248,9 → 249,3)
      await sleep(M.DEBUG ? 0 : 300);
      anchor(249.4); await shot('bas_de_page');
      await at(250.2); await sleep(M.DEBUG ? 0 : 500); anchor(250.2);   // GARDE (voir 246,7) : 3e rangée encore à l'écran (essai2/3)
      log('défilement', await molette(-1500, 6));   // retour en haut (250,3 → 250,5)
      anchor(250.5);
      await hoverAt(251.6, null, { xy: { x: 1290, y: 600 }, dur: 0.9 });
      await installerCapturePdf();
      await hoverAt(252.25, partage(), { dur: 0.6 });                                      // (original : « … ») infobulle
      await clickAt(252.6, partage(), { dur: 0.1 });
      const exp = menuitem(/Exporter l.onglet en PDF/);
      await exp.waitFor({ timeout: 10000 });
      anchor(252.75); await shot('menu_partage');
      await hoverAt(253.25, exp, { ox: 0.35, dur: 0.45 });
      await clickAt(254.4, exp, { ox: 0.35, dur: 0.15 });
      anchor(254.5);
      await hoverAt(256.0, null, { xy: { x: 900, y: 325 }, dur: 1.2 });                 // hors des graphiques (pas d'infobulle)
      const img = await imagePdf();
      await shot('apres_export');
      await at(257.4); await montrerApercu(img); anchor(257.4);
      const toast = page.getByRole('status').filter({ hasText: 'Terminé' }).getByRole('button', { name: 'Fermer' });
      if (await vis(toast)) await toast.dispatchEvent('click').catch(() => {});           // notification « Terminé ! » fermée sous le voile
      await shot('apercu_pdf');
      await hoverAt(258.0, null, { xy: { x: 740, y: 484 }, dur: 1.0 });
      await hoverAt(259.0, null, { xy: { x: 1020, y: 484 }, dur: 0.9 });
      await hoverAt(260.0, null, { xy: { x: 1120, y: 476 }, dur: 0.8 });
      await hoverAt(261.0, null, { xy: { x: 1190, y: 466 }, dur: 0.8 });
      await hoverAt(262.2, null, { xy: { x: 1330, y: 442 }, dur: 1.0 });
      await at(263.4); await retirerApercu(); anchor(263.4);
      await shot('apercu_ferme');
    },

    // 264,0 → 281,0 s — « you can also duplicate the whole dashboard… », « …or you can even move it to another collection »,
    // « If you want to embed it, you press on the sharing button here », « we will have a separate video about embedding »
    async c_menus() {
      const page = P();
      await hoverAt(264.25, plus(), { dur: 0.75 });                                        // infobulle
      await clickAt(264.4, plus(), { dur: 0.1 });
      const dupl = menuitem(/ Dupliquer$/), depl = menuitem(/ Déplacer$/);
      await dupl.waitFor({ timeout: 10000 });
      anchor(264.5); await shot('menu_points');
      await hoverAt(265.6, dupl, { ox: 0.3, dur: 0.8 });                                   // la voix décrit « Dupliquer » (261 → 268)
      await hoverAt(269.0, depl, { ox: 0.3, dur: 0.6 });                                   // puis « Déplacer » (268,5 → 272,9)
      await hoverAt(271.5, plus(), { dur: 0.8 });
      await clickAt(275.4, plus(), { dur: 0.1 });                                          // ferme le menu
      await dupl.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      await hoverAt(276.25, partage(), { dur: 0.6 });                                      // infobulle
      await clickAt(276.6, partage(), { dur: 0.1 });
      const integrer = page.getByRole('button', { name: 'Intégrer' }).filter({ visible: true }).first();
      await integrer.waitFor({ timeout: 10000 });
      anchor(276.75); await shot('menu_partage_2');
      await hoverAt(277.9, integrer, { dur: 0.6 });                                        // « embed »
      await clickAt(280.4, null, { xy: { x: 1340, y: 330 }, dur: 0.9 });                   // clic sur le fond : menu fermé
      await integrer.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
      anchor(280.5);
    },

    // 281,0 → 300,2 s — « …you can edit each question on the dashboard when you are not in the edit mode », « like for example
    // here, you can edit this question », « so when you are in the edit mode you can customize the cards, you can move them
    // anywhere you want, and when you're not in the edit mode you can just directly edit the question on any card. »
    async c_question() {
      const page = P();
      const pm = carte('Commandes par mois').first();
      await hoverAt(281.0, pm, { ox: 0.9, oy: 0.1, dur: 0.6 });
      const opts = pm.getByLabel(/^Plus d.options$/).first();
      await hoverAt(282.2, opts, { dur: 0.4 });
      await clickAt(282.4, opts, { dur: 0.1 });
      const modq = menuitem(/Modifier la question$/);
      await modq.waitFor({ timeout: 10000 });
      anchor(282.5); await shot('menu_carte');
      await hoverAt(283.0, modq, { ox: 0.4, dur: 0.4 });
      await clickAt(283.55, modq, { ox: 0.4, dur: 0.1 });
      await page.getByRole('button', { name: 'Visualiser', exact: true }).waitFor({ timeout: 20000 });
      await page.getByText('Created At: Mois').first().waitFor({ timeout: 10000 }).catch(() => {});
      anchor(284.0); await shot('editeur');
      await hoverAt(284.6, null, { xy: { x: 650, y: 420 }, dur: 0.5 });                     // curseur immobile jusqu'à 288,8
      await at(288.9); anchor(288.9);
      await page.goBack();                                                                 // retour (original : sans clic visible)
      await page.getByText('Ce tableau de bord porte sur les ventes').first().waitFor({ timeout: 20000 });
      await charge(8);
      anchor(289.8); await shot('retour_tdb');
      await hoverAt(290.5, crayon(), { dur: 0.6 });                                         // infobulle « Modifier le tableau de bord »
      await clickAt(290.9, crayon(), { dur: 0.1 });
      await sauvegarder().waitFor({ timeout: 15000 });
      anchor(291.0); await shot('edition');
      await hoverAt(291.75, carte('Commandes par mois').first(), { ox: 0.92, oy: 0.85, dur: 0.7 });
      await hoverAt(292.75, carte('Somme du total par catégorie').first(), { ox: 0.75, oy: 0.2, dur: 0.9 });
      await hoverAt(293.5, carte('Commandes par mois').first(), { ox: 0.85, oy: 0.95, dur: 0.6 });
      await hoverAt(294.1, carte('Ce tableau de bord porte sur les ventes').first(), { ox: 0.75, oy: 0.6, dur: 0.5 });
      await hoverAt(294.75, sauvegarder(), { dur: 0.6 });
      await clickAt(294.9, sauvegarder(), { dur: 0.1 });
      await hoverAt(295.2, null, { xy: { x: 1180, y: 260 }, dur: 0.25 });                  // hors de la place du bouton Metabot
      await crayon().waitFor({ timeout: 20000 });
      anchor(295.3); await shot('lecture');
      const ca = carte("Chiffre d'affaires et commandes dans le temps").first();
      await hoverAt(295.6, ca, { ox: 0.5, oy: 0.3, dur: 0.3 });
      await hoverAt(296.2, ca, { ox: 0.93, oy: 0.08, dur: 0.6 });
      const opts2 = ca.getByLabel(/^Plus d.options$/).first();
      await clickAt(296.7, opts2, { dur: 0.3 });
      await menuitem(/Modifier la question$/).waitFor({ timeout: 10000 });
      anchor(296.8); await shot('menu_carte_ca');
    },

    // 300,2 → 309,4 s — « And yeah, that's it… », « give it a try… see you in the next one! » : le menu de carte reste ouvert,
    // le curseur reste sur l'icône ; fondu de sortie au montage à 309,4.
    async c_fin() {
      await at(309.4); anchor(309.4);
      await shot('fin');
    },
  };
};
