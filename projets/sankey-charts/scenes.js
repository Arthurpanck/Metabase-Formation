/**
 * Scénario de « Sankey charts | Metabase tutorial » (051), rejoué dans Metabase 0.65 en français.
 * Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 * Départ : question enregistrée « Parcours utilisateur » (Sankey), config.json > start.
 * Coupes franches de l'original : 12,4 → « Catégorie vers source » ; 18,4 → retour « Parcours utilisateur » ;
 * 39,5 → modèle « Vues de pages utilisateurs ». Démonstration : Éditeur → Résumer : Nombre de lignes par Chemin de
 * provenance et Chemin de la page → Visualiser → Visualisation : Sankey → réglages (Données : Cible, format de la valeur,
 * suffixe « visites » ; Affichage : couleur des liens Cible puis Gris, Aligner Droite puis Justifier, étiquettes des liens).
 * La bulle face cam de l'original n'est pas reproduite ; 218,1 : logo de fin (montage.fin_logo).
 */
module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  const BASE = M.cfg.base;
  const ids = require('./ids.json');
  const S = 1503 / 1712;                                    // px vidéo de l'original par px CSS
  const vid = (x, y) => ({ x: (x - 208) / S, y: (y - 117) / S });   // point relevé sur l'original -> CSS
  const VW = M.cfg.viewport.w;

  const curseur = (visible) => P().evaluate((v) => { const c = document.getElementById('__fakecur'); if (c) c.style.visibility = v ? 'visible' : 'hidden'; }, visible);
  /** graphique Sankey prêt (étiquettes de nœuds rendues) */
  async function sankeyPret(etiquette) {
    for (let i = 0; i < 120; i++) {
      const ok = await P().evaluate((e) => [...document.querySelectorAll('svg text')].some(t => t.textContent.trim() === e && t.getBoundingClientRect().width), etiquette).catch(() => false);
      if (ok) { await sleep(300); return; }
      await sleep(250);
    }
    throw new Error(`Sankey : nœud « ${etiquette} » introuvable`);
  }
  /** géométrie du Sankey : nœuds (rectangles « l20 0 ») et liens (bandes en « C »), dans le repère de l'écran */
  async function geo(src, dst) {
    return P().evaluate(([src, dst]) => {
      const svg = [...document.querySelectorAll('svg')].filter(s => s.querySelector('text') && s.getBoundingClientRect().width > 300)
        .sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
      const num = (d) => (d.match(/-?\d+(\.\d+)?/g) || []).map(Number);
      const ecran = (el, x, y) => { const m = el.getScreenCTM(); return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }; };
      const paths = [...svg.querySelectorAll('path')];
      const noeuds = paths.filter(p => /l20 0l0 /.test(p.getAttribute('d'))).map(p => {
        const n = num(p.getAttribute('d')); const a = ecran(p, n[0], n[1]), b = ecran(p, n[0] + 20, n[1] + n[5]);
        return { el: p, x0: n[0], y0: n[1], h: n[5], r: { l: a.x, t: a.y, rgt: b.x, b: b.y } };
      });
      const textes = [...svg.querySelectorAll('text')].map(t => ({ s: t.textContent.trim(), r: t.getBoundingClientRect() }));
      const noeud = (s) => {
        const t = textes.find(x => x.s === s); if (!t) return null;
        const cy = t.r.y + t.r.height / 2, cx = t.r.x + t.r.width / 2;
        let best = null, d = 1e9;
        for (const n of noeuds) {
          if (cy < n.r.t - 4 || cy > n.r.b + 4) continue;
          const dd = Math.min(Math.abs(t.r.x - n.r.rgt), Math.abs(t.r.x + t.r.width - n.r.l));
          if (dd < d) { d = dd; best = n; }
        }
        return best;
      };
      const a = noeud(src);
      if (!a) return null;
      if (!dst) return { x: (a.r.l + a.r.rgt) / 2, y: (a.r.t + a.r.b) / 2 };
      const b = noeud(dst); if (!b) return null;
      for (const p of paths) {
        const d = p.getAttribute('d'); if (!/C/.test(d)) continue;
        const n = num(d);   // M x0 y0 C c1x c1y c2x c2y x1 y1 L x1 y2 ...
        const [x0, y0, , , , , x1, y1, , y2] = n;
        if (Math.abs(x0 - (a.x0 + 20)) > 1 || Math.abs(x1 - b.x0) > 1) continue;
        if (y0 < a.y0 - 1 || y0 > a.y0 + a.h + 1 || y1 < b.y0 - 1 || y1 > b.y0 + b.h + 1) continue;
        const h = y2 - y1;
        return ecran(p, (x0 + x1) / 2, (y0 + y1) / 2 + h / 2);
      }
      return null;
    }, [src, dst]);
  }
  /** survol d'un lien (src → dst) ou d'un nœud (dst omis) : arrivée à t, puis micro-mouvement (ECharts) */
  async function surv(t, src, dst, dur = 0.4, o = {}) {
    let p = null;
    for (let i = 0; i < 20 && !p; i++) { p = await geo(src, dst); if (!p) await sleep(150); }
    if (!p) throw new Error(`Sankey : ${src} → ${dst} introuvable`);
    await hoverAt(t, null, { xy: { x: p.x + (o.dx || 0), y: p.y + (o.dy || 0) }, dur });
    await P().mouse.move(p.x + (o.dx || 0) + 2, p.y + (o.dy || 0) + 1);
    if (M.DEBUG) await shot(`survol_${src}_${dst || ''}`.replace(/\//g, ''));
  }
  /** coupe franche (montage) : nouvelle page compressée dans une image (ecart_ancres_min) */
  async function coupe(t, url, etiquette, avant = 0.034) {
    await at(t - avant); await sleep(120); anchor(t - avant);
    await P().goto(BASE + url);
    if (etiquette) await sankeyPret(etiquette);
    anchor(t);
  }
  const bascule = (n) => P().getByRole('img', { name: n === 'donnees' ? 'Basculer vers les données' : 'Basculer vers la visualisation' });
  const cellule = (txt, ligne) => P().getByRole('gridcell').filter({ hasText: new RegExp('^' + txt.replace(/[/]/g, '\\/') + '$') }).nth(ligne);
  const panneau = () => P().getByTestId('chartsettings-sidebar').or(P().locator('[data-testid="sidebar-left"]')).first();

  return {
    async demo() {
      const page = P();
      await sankeyPret('Accueil');
      // pas de curseur avant 5,1 s ; garé dans une zone vide (pas sur Metabot, QA), surbrillance ECharts relâchée
      await moveTo(vid(1075, 180).x, vid(1075, 180).y, 0.05); await curseur(false);
      await P().mouse.move(vid(1075, 180).x + 3, vid(1075, 180).y + 2);
      await sleep(800);
      M.recaler(0); anchor(0); await shot('depart');

      // ---------- 0-12,4 : « Parcours utilisateur »
      await at(5.05); await moveTo(vid(1300, 150).x, vid(1300, 150).y, 0.05); await curseur(true);
      await hoverAt(5.75, null, { xy: vid(1075, 180), dur: 0.7 });
      await surv(6.0, 'Accueil', 'Catégorie', 0.25);
      await surv(6.5, 'Catégorie', null, 0.3);
      await surv(6.75, 'Catégorie', 'Produit', 0.22);
      await surv(7.0, 'Produit', null, 0.22);
      await surv(7.25, 'Produit', 'Panier', 0.22);
      await surv(7.75, 'Panier', 'Paiement', 0.3);
      await surv(8.75, 'Panier', 'Déconnexion', 0.45);
      await hoverAt(9.0, null, { xy: vid(1075, 180), dur: 0.25 });

      // ---------- 12,4 : coupe vers « Catégorie vers source » (pas de curseur jusqu'à 18,3)
      await at(12.3); await curseur(false);
      await coupe(12.4, `/question/${ids.categories}`, 'Widget');
      await curseur(false);   // la page neuve recrée le curseur
      await shot('categories');
      // ---------- 18,4 : retour à « Parcours utilisateur »
      await coupe(18.4, `/question/${ids.parcours}`, 'Accueil');
      await moveTo(vid(1075, 120).x, vid(1075, 120).y, 0.05); await curseur(true);
      await shot('retour_parcours');
      await hoverAt(19.0, null, { xy: vid(1075, 180), dur: 0.5 });
      await surv(19.5, 'Produit', 'Panier', 0.45);
      await surv(22.25, 'Connexion', 'Panier', 0.2);
      await hoverAt(22.9, bascule('donnees'), { dur: 0.5 });   // déjà sur la bascule à 22,9 dans l'image de l'original (QA)
      await clickAt(23.75, bascule('donnees'), { dur: 0.1 });
      await cellule('Accueil', 0).waitFor(); anchor(24.0); await shot('tableau_parcours');
      await hoverAt(25.9, cellule('Produit', 2), { dur: 1.0 });        // dernière ligne : Produit | Panier | 80
      await hoverAt(29.5, cellule('Panier', 4), { dur: 0.5 });
      await hoverAt(36.85, bascule('sankey'), { dur: 0.9 });
      await clickAt(36.95, bascule('sankey'), { dur: 0.05 });
      await sankeyPret('Accueil'); anchor(37.2);

      // ---------- 39,5 : coupe vers le modèle « Vues de pages utilisateurs »
      await coupe(39.5, `/model/${ids.modele}`, null);
      await page.getByText('Chemin de provenance', { exact: true }).first().waitFor({ timeout: 30000 });
      await sleep(400); anchor(39.55); await shot('modele');
      const entete = (n) => page.getByTestId('header-cell').filter({ hasText: new RegExp('^' + n + '$') }).first();
      await hoverAt(56.8, null, { xy: vid(1300, 600), dur: 0.5 });
      await hoverAt(57.7, entete('Chemin de provenance'), { dur: 0.6 });
      // cellules des colonnes « Chemin de la page » / « Chemin de provenance », ligne par ligne
      const cell = async (col, ligne) => {
        const h = await entete(col).boundingBox();
        const r = await page.getByRole('row').nth(ligne + 1).boundingBox();
        return { x: h.x + 30, y: r.y + r.height / 2 };
      };
      await hoverAt(59.6, null, { xy: await cell('Chemin de la page', 10), dur: 0.5 });
      await hoverAt(60.4, null, { xy: await cell('Chemin de la page', 12), dur: 0.4 });
      await hoverAt(61.2, null, { xy: await cell('Chemin de provenance', 14), dur: 0.4 });
      await hoverAt(61.9, null, { xy: await cell('Chemin de provenance', 17), dur: 0.4 });
      await hoverAt(62.8, null, { xy: await cell('Chemin de la page', 6), dur: 0.5 });
      await hoverAt(63.6, entete('Chemin de la page'), { dur: 0.4, dy: 0 });
      await hoverAt(64.0, null, { xy: await cell('Chemin de provenance', 1), dur: 0.35 });
      await hoverAt(64.6, null, { xy: await cell('Chemin de provenance', 12), dur: 0.5 });
      await hoverAt(67.0, null, { xy: await cell('Chemin de la page', 12), dur: 0.6 });
      await hoverAt(70.0, null, { xy: await cell('Chemin de provenance', 12), dur: 0.6 });

      // ---------- 72,2-79,4 : éditeur de requête
      const editeur = page.getByRole('button', { name: /Éditeur/ }).first();
      await hoverAt(73.3, editeur, { dur: 1.1 });
      await clickAt(73.7, editeur, { dur: 0.1 });
      const resumer = page.getByRole('button', { name: 'Résumer', exact: true }).filter({ visible: true }).last();
      await resumer.waitFor({ timeout: 20000 }); anchor(73.9); await shot('notebook');
      await hoverAt(74.4, resumer, { dur: 0.5 });
      await clickAt(74.7, resumer, { dur: 0.1 });
      const dlg = () => page.getByRole('dialog').filter({ visible: true }).last();
      const nombre = dlg().getByText('Nombre de lignes', { exact: true });
      await nombre.waitFor(); anchor(74.9); await shot('fonctions');
      await clickAt(75.5, nombre, { dur: 0.4 });
      const grp = page.getByText('Choisissez une colonne pour regrouper par', { exact: true }).filter({ visible: true }).first();
      await grp.waitFor(); anchor(75.6);
      await clickAt(76.1, grp, { dur: 0.3 });
      const prov = dlg().getByText('Chemin de provenance', { exact: true });
      await prov.waitFor(); anchor(76.2); await shot('colonnes');
      await hoverAt(76.7, dlg().getByText('Chemin de la page', { exact: true }), { dur: 0.3 });
      await clickAt(77.2, prov, { dur: 0.25 });
      const plus = page.getByRole('img', { name: 'add icon' }).filter({ visible: true }).last();   // « + » après la pastille de regroupement
      await page.getByRole('button', { name: /^Chemin de provenance/ }).first().waitFor(); anchor(77.3);
      await clickAt(77.7, plus, { dur: 0.15 });
      const pg = dlg().getByText('Chemin de la page', { exact: true });
      await pg.waitFor(); anchor(77.8); await shot('colonnes2');
      await clickAt(78.45, pg, { dur: 0.25 });
      const visualiser = page.getByRole('button', { name: 'Visualiser', exact: true });
      await page.getByRole('button', { name: /^Chemin de la page/ }).first().waitFor(); anchor(78.55);
      await clickAt(79.1, visualiser, { dur: 0.2 });
      await page.getByRole('img', { name: 'Basculer vers la visualisation' }).waitFor({ timeout: 30000 });
      await sleep(600); anchor(79.4);
      await hoverAt(79.6, null, { xy: vid(1195, 310), dur: 0.3 });
      await shot('graphique_defaut');

      // ---------- 87,4-89,2 : type de visualisation → Sankey
      const visu = page.getByRole('button', { name: 'Visualisation', exact: true });
      await hoverAt(87.45, visu, { dur: 0.8 });
      await clickAt(87.65, visu, { dur: 0.1 });
      const iconeSankey = page.getByTestId('Sankey-button');
      await iconeSankey.waitFor({ timeout: 15000 }); anchor(87.9); await shot('types');
      await hoverAt(88.4, page.getByText('Courbe', { exact: true }).filter({ visible: true }).first(), { dur: 0.3 });   // promenade dans le panneau, comme l'original
      await hoverAt(88.8, iconeSankey, { dur: 0.35 });
      await clickAt(89.2, iconeSankey, { dur: 0.1 });
      await sankeyPret('/accueil'); anchor(89.5); await shot('sankey_modele');

      // ---------- 93,5-100,85 : survols, puis tableau (zoom 3)
      await surv(93.5, '/accueil', '/categorie', 0.3);
      await surv(94.0, '/panier', '/paiement', 0.35);
      await surv(100.0, '/categorie', '/produit', 0.1);
      await hoverAt(100.6, bascule('donnees'), { dur: 0.55 });
      await clickAt(100.85, bascule('donnees'), { dur: 0.1 });
      const cPanier = page.getByRole('gridcell').filter({ hasText: /^\/panier$/ }).first();
      await cPanier.waitFor(); anchor(101.1); await shot('tableau_modele');
      // ligne « /panier | /paiement | 42 »
      const lignePaiement = page.getByRole('row').filter({ hasText: '/paiement' }).filter({ hasText: '/panier' }).first();
      await hoverAt(102.4, lignePaiement.getByRole('gridcell').first(), { dur: 1.2 });
      await hoverAt(115.15, bascule('sankey'), { dur: 0.45 });
      await clickAt(115.45, bascule('sankey'), { dur: 0.05 });
      await sankeyPret('/accueil'); anchor(115.7);

      // ---------- 119,6-147,9 : réglages, onglet Données
      const engrenage = page.getByRole('button', { name: 'gear icon' }).last();   // celui du pied, à droite de « Visualisation »
      await hoverAt(119.65, engrenage, { dur: 0.9 });
      await clickAt(120.05, engrenage, { dur: 0.1 });
      const cible = page.getByTestId('chartsettings-sidebar').getByRole('textbox').nth(1);
      await page.getByText('Valeur', { exact: true }).waitFor(); anchor(120.3); await shot('donnees');
      await hoverAt(121.5, cible, { dur: 0.9 });
      await clickAt(121.8, cible, { dur: 0.1 });
      await shot('liste_cible');
      await at(124.2); await page.keyboard.press('Escape'); anchor(124.2);
      const valeur = page.getByTestId('chartsettings-sidebar').getByRole('textbox').nth(2);   // « Valeur » : Nombre
      await hoverAt(125.9, valeur, { dur: 1.0 });
      const points = page.getByTestId('chartsettings-sidebar').getByRole('button', { name: 'ellipsis icon' }).first();
      await clickAt(126.9, points, { dur: 0.4 });
      await shot('format');
      const style = page.getByRole('dialog').filter({ visible: true }).last().getByRole('textbox').first();
      await clickAt(128.9, style, { dur: 0.3 });
      await shot('styles');
      // la liste se ferme à 130,5 sans choix (Échap fermerait toute la fenêtre de formatage)
      // clic dans une zone vide de la fenêtre (le libellé « Style » redonnait le focus au champ, QA)
      const fen = await page.getByRole('dialog').filter({ visible: true }).last().boundingBox();
      await clickAt(130.5, null, { xy: { x: fen.x + fen.width - 22, y: fen.y + 12 }, dur: 0.35 });
      const prefixe = page.getByRole('textbox', { name: 'Ajouter un préfixe' });
      const suffixe = page.getByRole('textbox', { name: 'Ajouter un suffixe' });
      await hoverAt(131.2, prefixe, { dur: 0.5 });
      await clickAt(131.45, suffixe, { dur: 0.2 });
      await at(132.3); anchor(132.3);
      for (const ch of ' visites') { await page.keyboard.type(ch); if (!M.DEBUG) await sleep(70); }
      anchor(132.9); await shot('suffixe');
      await clickAt(133.75, null, { xy: vid(240, 720), dur: 0.25 });
      await surv(134.3, '/accueil', '/categorie', 0.5);
      await surv(136.7, '/recherche', '/produit', 0.4);
      await hoverAt(137.1, null, { xy: vid(230, 730), dur: 0.35 });

      // ---------- 147,9-168 : onglet Affichage, couleur des liens
      const affichage = page.getByRole('tab', { name: 'Affichage' });
      await hoverAt(147.5, affichage, { dur: 0.8 });
      await clickAt(147.9, affichage, { dur: 0.1 });
      await page.getByText('Couleur des liens', { exact: true }).waitFor(); anchor(148.1); await shot('affichage');
      await surv(152.6, '/accueil', '/categorie', 0.5);
      await surv(153.4, '/categorie', null, 0.3);
      await surv(153.9, '/accueil', '/categorie', 0.3);
      await surv(154.3, '/recherche', '/produit', 0.3);
      await surv(155.1, '/accueil', null, 0.4);
      await hoverAt(155.9, null, { xy: { x: 909, y: 96 }, dur: 0.5 });   // repos au-dessus du graphique, dans l'en-tête (le Sankey FR commence plus haut)
      const couleur = (n) => page.getByTestId('chartsettings-sidebar').getByText(n, { exact: true }).last();
      await hoverAt(157.7, couleur('Cible'), { dur: 0.7 });
      await clickAt(158.2, couleur('Cible'), { dur: 0.1 });
      anchor(158.4); await shot('couleur_cible');
      await surv(159.9, '/accueil', null, 0.6);
      await hoverAt(162.5, couleur('Source'), { dur: 0.5 });
      await hoverAt(162.9, couleur('Gris'), { dur: 0.3 });
      await clickAt(163.9, couleur('Gris'), { dur: 0.1 });
      anchor(164.1); await shot('couleur_gris');

      // ---------- 168,5-205 : alignement
      await hoverAt(168.9, null, { xy: vid(290, 500), dur: 0.5 });
      await hoverAt(170.5, null, { xy: vid(470, 720), dur: 0.8 });
      await surv(173.0, '/connexion', '/panier', 0.6);
      await surv(174.0, '/panier', '/aide', 0.4);
      await surv(175.0, '/aide', null, 0.4);
      await hoverAt(176.8, null, { xy: { x: 1472, y: 948 }, dur: 1.2 });
      const aligner = page.getByTestId('chartsettings-sidebar').getByRole('textbox').first();
      await hoverAt(177.6, null, { xy: { x: 380, y: 948 }, dur: 0.4 });  // le long du pied de fenêtre, puis la barre latérale
      await hoverAt(178.0, null, { xy: { x: 200, y: 700 }, dur: 0.4 });  // (pas d'infobulle sur le trajet, QA)
      await hoverAt(178.5, aligner, { dur: 0.45 });
      await clickAt(195.9, aligner, { dur: 0.2 });
      await shot('liste_aligner');
      const option = (n) => page.getByRole('option', { name: n, exact: true });
      await hoverAt(196.6, option('Droite'), { dur: 0.3 });
      await clickAt(197.1, option('Droite'), { dur: 0.1 });
      anchor(197.3); await shot('droite');
      await hoverAt(198.2, null, { xy: vid(560, 940), dur: 0.5 });        // passage sous le graphique (QA)
      await surv(198.7, '/connexion', null, 0.5);
      await surv(199.9, '/panier', null, 0.5);
      await clickAt(201.3, aligner, { dur: 0.4 });
      await hoverAt(202.2, option('Justifier'), { dur: 0.3 });
      await clickAt(202.7, option('Justifier'), { dur: 0.1 });
      anchor(202.9); await shot('justifier');
      await hoverAt(205.0, null, { xy: vid(240, 740), dur: 0.6 });

      // ---------- 208,7-217,7 : étiquettes des liens
      const etiquettes = page.getByTestId('chartsettings-sidebar').getByRole('switch').first().locator('xpath=..');   // piste visible de l'interrupteur
      await hoverAt(208.7, etiquettes, { dur: 1.0 });
      await clickAt(209.1, etiquettes, { dur: 0.1 });
      anchor(209.3); await shot('etiquettes');
      await at(211.0); await curseur(false); anchor(211.0);
      await at(218.5); anchor(218.5);
    },
  };
};
