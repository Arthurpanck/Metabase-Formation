/**
 * « Metabase 0.37 dashboard interactivity » (082) rejoué dans Metabase 0.65 en français.
 * Plein cadre (pas de fenêtre flottante, ni zoom, ni habillage dans l'original) : viewport 1600×900 CSS, DPR 1,5.
 * Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s) : hoverAt(arrivée) puis clickAt(clic, …, { dur: 0.05 }).
 * Données : preparer_donnees.py (« Aperçu des commandes » = Orders Overview, « Indicateurs par produit » = Individual
 * Product Metrics), comportements au clic déjà réglés comme dans l'original.
 * Site externe (page d'un nombre) : page neutre externe/nombre.html, affichée dans une iframe plein écran par-dessus
 * Metabase au clic sur « Infos sur le n° 487 » (window.open intercepté) ; le « retour » du navigateur retire l'iframe :
 * le tableau de bord réapparaît à la même position de défilement, comme dans l'original.
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, sleep, log, moveTo } = M;
  const P = () => M.page;
  const carte = (titre) => P().getByTestId('dashcard').filter({ hasText: titre }).first();
  const filtre = (nom) => P().getByTestId('parameter-widget').filter({ hasText: nom }).first();
  const SQL = 'Ventes par catégorie de produit (SQL)', ETATS = 'Ventes par État', PRODUITS = 'Ventes par produit';
  const ici = { x: 0, y: 0 };

  async function pt(loc, fx, fy) {
    const b = await loc.boundingBox();
    return { x: b.x + b.width * fx, y: b.y + b.height * fy };
  }
  /** arrivée du curseur à ta, clic à tc */
  async function clic(ta, tc, loc, o = {}) {
    await hoverAt(ta, loc, { ...o, dur: o.dur ?? 0.5 });
    await clickAt(tc, loc, { ...o, dur: 0.05 });
  }
  /** ancre posée seulement quand le nouvel état est PEINT (deux images d'animation), pas dès qu'il est dans le DOM :
   *  sous charge, la peinture suit de 0,5 s (essai 1 : mode édition et panneau 0,5-0,75 s en retard sur l'original) */
  async function ancrePeinte(t) {
    await P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))).catch(() => {});
    anchor(t);
  }
  async function vers(t, xy, dur = 0.6) { await hoverAt(t, null, { xy, dur }); }
  async function cartesPretes(n = 6) {
    await P().waitForFunction((n) => document.querySelectorAll('[data-testid=dashcard] svg, [data-testid=dashcard] .leaflet-container').length >= n
      && !document.querySelector('[data-testid=loading-indicator], [data-testid=loading-spinner], [data-testid=skeleton]'), n, { timeout: 30000, polling: 100 })
      .catch(() => log('cartes pas toutes prêtes'));
  }
  async function attendreUrl(re, ms = 15000) {
    await P().waitForURL(re, { timeout: ms }).catch(() => log('URL attendue absente', String(re), P().url()));
  }
  /** point d'une barre : abscisse de l'étiquette de l'axe, à la hauteur fy de la carte */
  async function barre(nom, fy = 0.55) {
    const c = carte(SQL);
    const l = c.locator('text').filter({ hasText: new RegExp(`^\\s*${nom}\\s*$`) }).first();
    await l.waitFor({ timeout: 20000 });
    let lab = await l.boundingBox();
    for (let i = 0; i < 20 && !lab; i++) { await sleep(100); lab = await l.boundingBox(); }
    const cb = await c.boundingBox();
    return { x: lab.x + lab.width / 2, y: cb.y + cb.height * fy };
  }
  // Californie sur la carte des États : chemin SVG repéré une fois par son infobulle, gardé en position relative
  let CA = null;
  async function trouverCalifornie() {
    const page = P();
    const c = carte(ETATS);
    const cb = await c.boundingBox();
    const paths = c.locator('svg path');
    const n = await paths.count();
    const bs = [];
    for (let k = 0; k < n; k++) { const b = await paths.nth(k).boundingBox(); if (b && b.width > 15) bs.push(b); }
    bs.sort((a, b) => a.x - b.x);   // la Californie est à l'ouest
    for (const b of bs.slice(0, 10)) {
      for (const [fx, fy] of [[0.35, 0.45], [0.45, 0.6], [0.3, 0.3]]) {
        const p = { x: b.x + b.width * fx, y: b.y + b.height * fy };
        await page.mouse.move(p.x, p.y); await sleep(150);
        const tip = (await page.locator('[role=tooltip], .echarts-tooltip, [data-testid*=tooltip]').allInnerTexts().catch(() => [])).join(' ');
        if (/Californi/.test(tip)) { CA = { fx: (p.x - cb.x) / cb.width, fy: (p.y - cb.y) / cb.height }; break; }
      }
      if (CA) break;
    }
    if (!CA) { CA = { fx: 0.66, fy: 0.5 }; log('Californie introuvable par infobulle : position estimée'); }
    log('Californie', JSON.stringify(CA));
  }
  const californie = async () => pt(carte(ETATS), CA.fx, CA.fy);
  /** défilement du conteneur du tableau de bord (la molette sous le curseur ferait défiler un tableau) */
  async function defiler(t, dy, dur) {
    await at(t); anchor(t);
    const n = Math.max(6, Math.round(dur * 30));
    const e = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    const y0 = await P().evaluate(() => {
      let el = document.querySelector('[data-testid=dashcard]');
      while (el && !(el.scrollHeight > el.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement;
      window.__defil = el || document.scrollingElement;
      return window.__defil.scrollTop;
    });
    for (let i = 0; i < n; i++) {
      await P().evaluate(y => { window.__defil.scrollTop = y; }, Math.round(y0 + dy * e((i + 1) / n)));
      await sleep(dur * 1000 / n);
    }
    anchor(t + dur);
  }

  /** défilement par crans de molette relevés sur l'original : [[t, dy], …], chaque cran amorti sur 0,3 s */
  async function crans(points) {
    await P().evaluate(() => {
      let el = document.querySelector('[data-testid=dashcard]');
      while (el && !(el.scrollHeight > el.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement;
      window.__defil = el || document.scrollingElement;
    });
    for (const [t, dy] of points) {
      await at(t); anchor(t);
      const y0 = await P().evaluate(() => window.__defil.scrollTop);
      for (let i = 1; i <= 9; i++) {
        await P().evaluate(y => { window.__defil.scrollTop = y; }, Math.round(y0 + dy * (1 - Math.pow(1 - i / 9, 3))));
        await sleep(33);
      }
    }
  }

  return {
    // 0 → 7,0 : « Version 0.37… » ; tableau de bord en lecture, curseur immobile sous la carte barres
    async debut() {
      const page = P();
      const html = fs.readFileSync(path.join(__dirname, 'externe', 'nombre.html'), 'utf8');
      await page.route('**/__externe/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
      // ligne « Modifié il y a … par … » sous le titre après le PUT du --reset (PIÈGES v25) : masquée sur toutes les pages
      const masquer = () => {
        const f = () => document.querySelectorAll('div,span,button').forEach(e => {
          if (e.children.length === 0 && /^Modifié il y a/.test(e.textContent || '')) e.style.visibility = 'hidden'; });
        const go = () => { f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true }); };
        if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
      };
      await page.addInitScript(masquer);
      await page.evaluate(masquer);
      await page.getByText(SQL).first().waitFor({ timeout: 60000 });
      await cartesPretes(6);
      await page.waitForTimeout(1500);
      await trouverCalifornie();
      const c = await carte(SQL).boundingBox();
      await M.moveTo(c.x + c.width * 0.85, c.y + c.height + 20, 0.05);
      await sleep(1200);
      M.recaler(0);
      anchor(0);
      await shot('depart');
    },

    // 7,0 → 18,6 : édition, « comportement au clic » de la carte des États
    async edition() {
      const page = P();
      const crayon = page.getByRole('button', { name: /Modifier le tableau de bord/ }).first();
      await clic(7.0, 7.8, crayon, { dur: 1.2 });
      await page.getByText(/Vous êtes en train d'éditer/).waitFor({ timeout: 15000 });
      await ancrePeinte(8.0);
      await shot('edition');
      await vers(10.0, await pt(carte(ETATS), 0.4, 0.3), 1.5);
      await vers(11.0, await pt(carte(ETATS), 0.7, 0.2), 0.8);
      const icone = carte(ETATS).getByRole('img', { name: 'click icon' });
      await icone.waitFor({ timeout: 10000 });
      await clic(11.75, 13.0, icone, { dur: 0.5 });
      await page.getByText(/Choisissez un ou plusieurs filtres/).waitFor({ timeout: 10000 });
      await sleep(150);
      await ancrePeinte(13.25);
      await shot('panneau');
    },

    // 19,5 → 36,0 : les trois options, puis Annuler (panneau) et Annuler (édition)
    async options() {
      const page = P();
      const side = page.getByTestId('click-behavior-sidebar');
      await vers(15.5, await pt(side, 0.5, 0.45), 2.0);
      const croix = side.getByRole('img', { name: /close/ }).first();
      await clic(19.5, 19.85, croix, { dur: 0.6 });
      const o1 = side.getByText(/^Ouvrir le menu d.exploration/).first();
      await o1.waitFor({ timeout: 10000 });
      await ancrePeinte(19.95);
      await hoverAt(20.0, o1, { dur: 0.12 });
      const o2 = side.getByText(/^Aller vers une destination/).first();
      await hoverAt(20.5, o2, { dur: 0.3 });
      const sb = await side.boundingBox();
      await vers(21.0, { x: sb.x - 25, y: sb.y + 150 }, 0.45);
      await vers(23.4, { x: sb.x - 10, y: sb.y + 170 }, 1.5);
      await hoverAt(24.25, o2, { dur: 0.5, ox: 0.3 });
      await vers(25.0, { x: sb.x - 30, y: sb.y + 190 }, 0.6);
      await vers(30.0, { x: sb.x - 20, y: sb.y + 240 }, 3.0);
      await shot('options');
      const annulerPanneau = side.getByRole('button', { name: 'Annuler' });
      await clic(33.0, 33.9, annulerPanneau, { dur: 1.2 });
      await sleep(300);
      // la 0.65 demande « Ignorer vos modifications ? » (le choix a été effacé) ; l'original sort directement :
      // la fenêtre est masquée dès son apparition et validée
      await page.evaluate(() => {
        const f = () => document.querySelectorAll('[role=dialog]').forEach(d => {
          if (!/Ignorer vos modifications/.test(d.textContent || '')) return;
          const m = d.closest('.mb-mantine-Modal-root, [data-portal]') || d.parentElement.parentElement;
          m.style.visibility = 'hidden'; d.style.visibility = 'hidden';
          const b = [...d.querySelectorAll('button')].find(x => /Ignorer les modifications/.test(x.textContent));
          if (b && !b.dataset.clique) { b.dataset.clique = '1'; b.click(); }
        });
        window.__obsIgnorer = new MutationObserver(f); window.__obsIgnorer.observe(document.body, { childList: true, subtree: true });
      });
      const annuler = page.getByRole('button', { name: 'Annuler', exact: true }).first();
      await clic(34.4, 35.2, annuler, { dur: 0.5 });
      // modifications non enregistrées (choix effacé) : la 0.65 peut demander confirmation
      await page.getByText(/Vous êtes en train d'éditer/).waitFor({ state: 'hidden', timeout: 15000 });
      await cartesPretes(6);
      await ancrePeinte(36.0);
      await shot('lecture');
    },

    // 36 → 58 : la carte SQL filtre le tableau de bord (Catégorie = Widget)
    async barres() {
      const page = P();
      await vers(37.4, await barre('Doohickey', 0.62), 1.4);
      await vers(41.0, await pt(carte(SQL), 0.75, 0.9), 2.0);
      await vers(45.75, await pt(carte(SQL).getByText(SQL).first(), 0.4, 0.5), 1.2);
      await vers(48.25, await barre('Widget', 0.55), 0.6);
      await vers(50.0, await barre('Widget', 0.62), 0.5);
      await vers(50.75, await barre('Doohickey', 0.7), 0.5);
      await vers(51.25, await barre('Gizmo', 0.82), 0.4);
      await vers(52.0, await barre('Widget', 0.6), 0.6);
      await clickAt(52.85, null, { xy: await barre('Widget', 0.6), dur: 0.05 });
      await attendreUrl(/categorie=Widget/);
      await page.getByText('5,061').first().waitFor({ timeout: 15000 }).catch(() => log('5,061 absent'));
      await ancrePeinte(53.9);
      await shot('widget');
      await vers(55.5, await pt(carte(SQL), 1.05, 0.7), 1.5);
      await vers(56.4, await barre('Widget', 0.6), 0.8);
      await vers(57.5, await barre('Widget', 0.66), 0.8);
    },

    // 58 → 68 : la carte des États filtre le tableau de bord (État = CA)
    async etats() {
      const page = P();
      await vers(59.0, await pt(carte(ETATS), 0.3, 0.6), 1.0);
      await vers(61.25, await californie(), 1.6);
      await vers(63.0, await pt(carte(ETATS), 0.35, 0.15), 0.9);
      await vers(64.25, await californie(), 0.8);
      await clickAt(64.6, null, { xy: await californie(), dur: 0.05 });
      await attendreUrl(/etat=CA/);
      await page.getByText('155').first().waitFor({ timeout: 15000 }).catch(() => log('155 absent'));
      await ancrePeinte(65.3);
      await shot('californie');
      await vers(65.5, await barre('Doohickey', 0.85), 0.5);
      await hoverAt(66.0, filtre('État'), { dur: 0.5 });
      await shot('filtre_etat');
    },

    // 68 → 108 : filtres liés (Ville limitée aux villes de l'État choisi)
    async lies() {
      const page = P();
      await vers(70.5, await pt(carte(ETATS), 0.5, 0.55), 2.5);
      await vers(73.5, await pt(filtre('État'), 0.6, 1.8), 2.0);
      await hoverAt(75.3, filtre('État'), { dur: 1.0 });
      await vers(77.0, await pt(filtre('État'), 0.8, 1.3), 1.0);
      await hoverAt(79.5, filtre('Ville'), { dur: 1.2 });
      await vers(82.5, await pt(filtre('Ville'), 0.7, 1.4), 1.0);
      await vers(84.0, await pt(filtre('État'), 0.6, 1.3), 1.2);
      await hoverAt(86.0, filtre('Ville'), { dur: 1.0 });
      // croix du filtre État (valeur CA)
      const croix = filtre('État').getByRole('img', { name: /close/ }).first();
      await clic(87.5, 88.15, croix, { dur: 1.0 });
      await attendreUrl(/etat=(&|$)/);
      await ancrePeinte(88.3);
      await shot('etat_vide');
      await clic(89.0, 90.5, filtre('Ville'), { dur: 0.6 });
      const champ = page.getByRole('dialog').filter({ visible: true }).locator('input').first();
      await champ.waitFor({ timeout: 10000 });
      await sleep(200);   // animation d'ouverture (QA : fenêtre visible 0,5 s après l'original)
      await ancrePeinte(90.7);
      await shot('ville_ouverte');
      await vers(92.5, await pt(champ, 0.6, 2.5), 1.3);
      await at(93.3); anchor(93.3);
      await champ.focus(); await page.keyboard.type('a', { delay: 60 });
      await sleep(400);
      await shot('ville_a');
      await vers(95.25, await pt(champ, 0.4, 3.2), 1.0);
      await vers(96.0, await pt(champ, 0.4, 4.6), 0.6);
      const vide1 = await pt(carte(ETATS), 0.35, 0.1);
      await vers(96.3, vide1, 0.3);
      await clickAt(96.4, null, { xy: vide1, dur: 0.05 });
      await page.getByRole('dialog').filter({ visible: true }).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => page.keyboard.press('Escape'));
      await ancrePeinte(96.6);
      await clic(97.0, 97.25, filtre('État'), { dur: 0.5 });
      const liste = page.getByRole('dialog').filter({ visible: true }).first();
      await liste.waitFor({ timeout: 10000 });
      await ancrePeinte(97.45);
      await shot('liste_etats');
      const ligneCA = liste.getByText('CA', { exact: true }).first();
      if (await ligneCA.isVisible().catch(() => false)) await hoverAt(98.0, ligneCA, { dur: 0.6 });
      else await vers(98.0, await pt(liste, 0.4, 0.5), 0.6);
      await sleep(200);
      await shot('survol_ca');
      const vide2 = await pt(carte(ETATS), 0.45, 0.08);
      await vers(99.5, vide2, 1.0);
      await clickAt(100.2, null, { xy: vide2, dur: 0.05 });
      await liste.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => page.keyboard.press('Escape'));
      await ancrePeinte(100.35);
      await vers(100.6, await californie(), 0.35);
      await clickAt(101.1, null, { xy: await californie(), dur: 0.05 });
      await attendreUrl(/etat=CA/);
      await ancrePeinte(101.3);
      await vers(101.5, await barre('Doohickey', 0.85), 0.3);
      await clic(102.25, 102.5, filtre('Ville'), { dur: 0.6 });
      const champ2 = page.getByRole('dialog').filter({ visible: true }).locator('input').first();
      await champ2.waitFor({ timeout: 10000 });
      await at(102.7); anchor(102.7);
      await champ2.focus(); await page.keyboard.type('a', { delay: 60 });
      await sleep(500);
      await shot('ville_ca_a');
      await vers(105.25, await pt(champ2, 0.4, 3.3), 1.5);
      await vers(106.2, await pt(champ2, 0.45, 3.4), 0.6);
      const vide3 = await pt(carte(ETATS), 0.3, 0.3);
      await vers(107.8, vide3, 1.4);
      await clickAt(108.1, null, { xy: vide3, dur: 0.05 });
      await page.getByRole('dialog').filter({ visible: true }).waitFor({ state: 'hidden', timeout: 5000 }).catch(() => page.keyboard.press('Escape'));
      await ancrePeinte(108.3);
      await shot('fin_lies');
    },

    // 110 → 150 : le tableau « Ventes par produit » mène à un autre tableau de bord (Produit + État transmis)
    async produits() {
      const page = P();
      await vers(110.5, await pt(carte(PRODUITS), 0.6, 0.3), 1.5);
      await crans([[110.8, 43], [111.7, 43], [112.6, 43], [113.6, 43], [114.4, 43]]);
      await shot('defile');
      const lignes = carte(PRODUITS).getByTestId('cell-data').filter({ hasText: /^Détails : / });
      await vers(117.5, await pt(lignes.nth(0), 0.4, 0.5), 2.0);
      const parcours = [[120, 2], [123, 4], [126, 1], [129.5, 6], [132.5, 3], [136, 7], [139.5, 2], [142.5, 4]];
      for (const [t, i] of parcours) await vers(t, await pt(lignes.nth(i), 0.45, 0.5), 1.4);
      const cible = carte(PRODUITS).getByText('Détails : Intelligent Iron Shirt').first();
      await clic(144.6, 146.4, cible, { dur: 1.2, ox: 0.4 });
      await attendreUrl(/\/dashboard\/2/);
      await page.getByText(/Détails : Intelligent Iron Shirt/).first().waitFor({ timeout: 20000 });
      await cartesPretes(2);
      await ancrePeinte(150.0);
      await shot('produit');
    },

    // 150 → 178 : filtres transmis, puis « < Retour à l'aperçu des commandes »
    async detail() {
      const page = P();
      await vers(150.5, await pt(filtre('Produit'), 0.6, 0.5), 0.5);
      await vers(153.0, await pt(filtre('État'), 0.5, 0.5), 1.5);
      await vers(156.5, { x: 25, y: 690 }, 2.0);
      await vers(160.0, { x: 90, y: 165 }, 2.0);
      await hoverAt(162.5, filtre('Produit'), { dur: 1.2 });
      await hoverAt(166.5, filtre('État'), { dur: 1.2 });
      await vers(168.5, await pt(filtre('Produit'), 0.5, 0.6), 1.2);
      const retour = page.getByText(/Retour à l'aperçu des commandes/).first();
      await hoverAt(170.8, retour, { dur: 1.0, ox: 0.45 });
      await vers(172.5, await pt(retour, 0.6, 0.5), 1.0);
      await clickAt(174.6, retour, { dur: 0.6, ox: 0.55 });
      anchor(176.3);   // QA : sans cette ancre, la page blanche de la navigation apparaissait dès 175,2 (original : 176,2)
      await attendreUrl(/\/dashboard\/3/);
      await page.getByText(SQL).first().waitFor({ timeout: 20000 });
      await cartesPretes(6);
      await ancrePeinte(178.0);
      await shot('retour');
    },

    // 178 → 204 : la colonne ID des avis ouvre un site externe
    async externe() {
      const page = P();
      await vers(178.3, await pt(carte(SQL), 0.7, 1.1), 0.3);
      await defiler(178.5, 1150, 2.5);
      await sleep(300);
      const sources = carte('Ventes par source');
      if (await sources.isVisible().catch(() => false)) await vers(181.0, await pt(sources, 0.45, 0.7), 0.5);
      await shot('bas');
      const info = carte('Avis').getByText(/^Infos sur le n° 487$/).first();
      await info.waitFor({ timeout: 10000 });
      const ib = await info.boundingBox();
      await vers(186.0, { x: ib.x + 380, y: ib.y - 60 }, 3.5);
      await vers(191.0, { x: ib.x + 180, y: ib.y + 90 }, 4.0);
      await vers(195.0, { x: ib.x - 15, y: ib.y + 60 }, 3.0);
      // le « site externe » : iframe plein écran (pas de nouvel onglet), servie par page.route
      // Metabase ouvre l'URL externe par un lien target=_blank cliqué en JS (HTMLAnchorElement.click) : intercepté pour
      // afficher la page dans une iframe plein écran de la page filmée (servie par page.route), sans nouvel onglet
      await page.evaluate(() => {
        const orig = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
          if (!/nombres\.exemple\.org/.test(this.href)) return orig.call(this);
          const n = (this.href.match(/(\d+)\/?$/) || [0, '487'])[1];
          const f = document.createElement('iframe');
          f.id = '__site_externe'; f.src = '/__externe/nombre/' + n;
          f.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;border:0;background:#fff;z-index:2147483646;pointer-events:none';
          document.body.appendChild(f);
        };
      });
      page.context().once('page', (np) => { log('ATTENTION nouvel onglet', np.url()); np.close().catch(() => {}); });
      await hoverAt(196.0, info, { dur: 1.0, ox: 0.4 });
      await clickAt(198.3, info, { dur: 0.05, ox: 0.4 });
      await page.locator('#__site_externe').waitFor({ timeout: 5000 }).catch(() => log('iframe absente (window.open non appelé ?)'));
      await page.frameLocator('#__site_externe').locator('.disque').waitFor({ timeout: 5000 }).catch(() => log('page externe non rendue'));
      await ancrePeinte(199.25);
      await vers(200.0, { x: 115, y: 330 }, 0.6);
      await shot('site');
      await at(204.4);
      await page.evaluate(() => document.getElementById('__site_externe')?.remove());
      await ancrePeinte(204.5);
      await shot('retour_tdb');
    },

    // 205 → 214,9 : remontée en haut de page, fin
    async fin() {
      await vers(205.5, { x: 920, y: 470 }, 0.8);
      await vers(206.8, { x: 900, y: 430 }, 1.0);
      await crans([[206.95, -350], [207.85, -350], [208.9, -350], [209.5, -400]]);
      await vers(211.0, { x: 1190, y: 12 }, 1.2);
      await at(214.9); anchor(214.9);
      await shot('fin');
    },
  };
};
