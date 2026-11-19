// 028 « New in Metabase 55: New ways to visualize » — Visualizer des cartes de tableau de bord, Metabase 0.65.6.1 (fr)
// Instants = vidéo d'origine (storyboard.json, relevés à 4 i/s). Trois démos, une par tableau de bord (ids.json) ;
// les passages face cam plein cadre de l'original (0-9,4 ; 45,7-51,63 ; 85,1-92,4 ; 117,73-) sont couverts au montage
// (carte de titre, cartes de section) : les changements de tableau de bord se font derrière ces cartes.
const fs = require('fs');
const path = require('path');
const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));

module.exports = (M) => {
  const p = () => M.page;
  const B = M.cfg.base || 'http://localhost:3000';
  // px du cadre 1920×1080 de l'original -> px CSS du viewport (fenêtre de chaque démo, storyboard.fenetre_ref_par_demo)
  const css = (x, y, d = 2) => { const [x0, y0, w] = d === 1 ? [238, 115, 1445] : [201, 117, 1517]; return { x: (x - x0) * 1600 / w, y: (y - y0) * 1600 / w }; };
  const carte = (i) => p().locator('[data-testid="dashcard"]').nth(i);
  const outil = (i, icone) => carte(i).getByRole('img', { name: icone + ' icon', exact: true });
  const dlg = () => p().getByRole('dialog').filter({ visible: true }).last();
  const type = (nom) => dlg().getByRole('img', { name: nom, exact: true });
  const sauver = () => dlg().getByRole('button', { name: 'Sauvegarder', exact: true });
  const colonne = (txt) => dlg().getByTestId('column-list-item').filter({ hasText: txt }).first();
  const fermeVisualizer = async () => {
    await p().getByRole('heading', { name: /Gérer les données|Ajouter des données/ }).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
    await M.sleep(300);
  };
  const ouvrir = async (id) => {
    await p().goto(`${B}/dashboard/${id}`);
    await p().locator('[data-testid="dashcard"]').first().waitFor({ timeout: 20000 });
    await p().waitForFunction(() => !document.querySelector('[data-testid="loading-indicator"]'), null, { timeout: 20000 }).catch(() => {});
    await M.sleep(1500);
  };
  // « Modifié il y a quelques secondes par … » sous le titre après un PUT par API (PIÈGES v15) : attendre sa disparition
  const sansRevision = async () => {
    await p().waitForFunction(() => { const e = [...document.querySelectorAll('*')].find(x => x.childElementCount === 0 && /^Modifié il y a/.test(x.textContent || ''));
      if (!e) return true; for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).opacity === '0' || getComputedStyle(n).visibility === 'hidden') return true; return !e.offsetParent; },
      null, { timeout: 8000, polling: 200 }).catch(() => {});
  };

  // carte i rendue (graphique dessiné, plus de squelette de chargement) avant l'ancre qui suit un enregistrement / une copie
  const rendue = async (i) => {
    await carte(i).locator('svg path').first().waitFor({ timeout: 20000 }).catch(() => {});
    await p().waitForFunction((k) => { const c = document.querySelectorAll('[data-testid="dashcard"]')[k];
      return c && !c.querySelector('[data-testid="loading-indicator"], [class*="Skeleton"], [data-testid*="skeleton"]'); }, i, { timeout: 15000 }).catch(() => {});
    await M.sleep(M.DEBUG ? 600 : 300);
  };

  const graphiqueRendu = async () => {
    await M.sleep(120);
    await p().waitForFunction(() => { const d = [...document.querySelectorAll('[role=dialog]')].pop();
      return d && !d.querySelector('[data-testid="loading-indicator"], .LoadingSpinner, [class*="Spinner"]') && d.querySelector('svg path'); }, null, { timeout: 15000 }).catch(() => {});
  };

  return {
    // ---------- démo 1 : une requête, plusieurs visualisations (0 → 45,7) ----------
    demo1: async () => {
      await ouvrir(ids.d1); await sansRevision();
      await p().getByRole('button', { name: 'Modifier le tableau de bord' }).click();
      await p().getByText("Vous êtes en train d'éditer ce tableau de bord.").waitFor();
      await M.sleep(1200);
      const r0 = css(990, 276, 1); await M.moveTo(r0.x, r0.y, 0.1);
      M.recaler(0); M.anchor(0);
      await M.shot('depart');
      // l'original flâne en haut à droite de la carte pendant l'annonce (zoom 1 : 13,2-21)
      await M.hoverAt(11.5, null, { xy: css(810, 327, 1), dur: 1.2 });
      await M.hoverAt(16.0, null, { xy: css(700, 300, 1), dur: 1.5 });
      await M.hoverAt(19.25, carte(0), { ox: 0.6, oy: 0.4, dur: 0.8 });
      await M.clickAt(19.75, outil(0, 'lineandbar'), { dur: 0.45 });
      await type('Aire').waitFor();
      M.anchor(19.9);
      await M.shot('visualizer');
      await M.hoverAt(22.0, type('Aire'), { dur: 1.2 });
      await M.clickAt(22.4, type('Aire'), { dur: 0.1 }); await graphiqueRendu(); M.anchor(22.45);
      await M.clickAt(24.33, sauver(), { dur: 0.33 });
      await fermeVisualizer(); await rendue(0); M.anchor(24.6);
      // dupliquer la carte, puis rendre la copie en courbe sans catégorie
      await M.hoverAt(26.6, carte(0), { ox: 0.75, oy: 0.3, dur: 1.2 });
      await M.clickAt(27.2, outil(0, 'copy'), { dur: 0.4 });
      await p().locator('[data-testid="dashcard"]').nth(1).waitFor(); await rendue(1); M.anchor(27.45);
      await M.hoverAt(27.75, carte(1), { ox: 0.5, oy: 0.3, dur: 0.3 });
      await M.clickAt(28.2, outil(1, 'lineandbar'), { dur: 0.25 });
      await type('Aire').waitFor(); M.anchor(28.4);
      await M.hoverAt(29.3, colonne('Category'), { ox: 0.5, dur: 0.8 });
      await M.clickAt(29.93, colonne('Category').getByRole('button', { name: 'Supprimer' }), { dur: 0.3 });
      await M.hoverAt(30.6, type('Courbe'), { dur: 0.6 });
      await M.clickAt(31.1, type('Courbe'), { dur: 0.1 }); await graphiqueRendu(); M.anchor(31.15);
      await M.clickAt(32.47, sauver(), { dur: 0.6 });
      await fermeVisualizer(); await rendue(1); M.anchor(32.75);
      // dupliquer la courbe ; la copie (en bas à gauche) devient un anneau par catégorie
      await M.hoverAt(33.3, carte(1), { ox: 0.75, oy: 0.3, dur: 0.45 });
      await M.clickAt(33.7, outil(1, 'copy'), { dur: 0.3 });
      await p().locator('[data-testid="dashcard"]').nth(2).waitFor(); await rendue(2); M.anchor(33.95);
      await M.hoverAt(34.6, carte(2), { ox: 0.5, oy: 0.3, dur: 0.55 });
      await M.clickAt(35.13, outil(2, 'lineandbar'), { dur: 0.25 });
      await type('Aire').waitFor(); M.anchor(35.35);
      await M.clickAt(36.65, colonne('Category'), { ox: 0.4, dur: 0.5 });
      await M.clickAt(37.17, colonne('Created At').getByRole('button', { name: 'Supprimer' }), { dur: 0.3 });
      await M.hoverAt(38.4, type('Camembert'), { dur: 0.8 });
      await M.clickAt(38.6, type('Camembert'), { dur: 0.1 });
      await M.sleep(600);
      // survol de la part Widget (orange) : infobulle de l'anneau
      // centre = libellé « Total » de l'anneau, rayon = 0,75 × demi-côté du plus grand svg (PIÈGES v11) ; Widget = quart haut droit
      const ctr = await M.box(dlg().getByText('Total', { exact: true }).last());
      const demi = await p().evaluate(() => Math.max(...[...document.querySelectorAll('[role=dialog] svg')].filter(e => e.offsetParent !== null || e.getBoundingClientRect().width)
        .map(e => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height))) / 2);
      const rr = 0.75 * demi;
      await M.hoverAt(39.4, null, { xy: { x: ctr.x + rr * 0.9, y: ctr.y - rr * 0.35 }, dur: 0.4 });
      await M.shot('anneau');
      // sortir de l'anneau par le haut : l'infobulle suit le curseur et couvrirait « Sauvegarder »
      await M.hoverAt(40.0, null, { xy: { x: ctr.x + rr * 0.3, y: ctr.y - rr * 1.75 }, dur: 0.35 });
      await M.clickAt(40.4, sauver(), { dur: 0.35 });
      await fermeVisualizer(); await rendue(2); M.anchor(40.7);
      await M.hoverAt(42.5, null, { xy: css(1300, 300, 1), dur: 1.5 });
      await M.shot('fin_demo1');
      await M.at(45.6); M.anchor(45.6);
    },

    // ---------- démo 2 : combiner deux séries (51,63 → 85,1) ----------
    demo2: async () => {
      await M.at(46.0); M.anchor(46.0);
      await ouvrir(ids.d2); await sansRevision();
      const r = css(700, 420); await M.moveTo(r.x, r.y, 0.1);
      await M.at(51.6); M.anchor(51.633);
      await M.shot('depart');
      await M.clickAt(52.72, p().getByRole('button', { name: 'Modifier le tableau de bord' }), { dur: 0.87 });
      await p().getByText("Vous êtes en train d'éditer ce tableau de bord.").waitFor();
      M.anchor(52.9);
      // repos juste sous la barre d'outils de la carte (sur l'icône, l'infobulle resterait 14 s à l'écran)
      await M.hoverAt(54.9, carte(0), { ox: 0.62, oy: 0.16, dur: 1.2 });
      await M.clickAt(69.27, outil(0, 'lineandbar'), { dur: 0.3 });
      await type('Aire').waitFor(); M.anchor(69.5);
      await M.hoverAt(70.7, dlg().getByText('Ajouter plus de données'), { dur: 0.8 });
      await M.clickAt(71.15, dlg().getByText('Ajouter plus de données'), { dur: 0.1 });
      const ligne = dlg().getByRole('button', { name: "table2 icon Nombre d'utilisateurs" });
      // liste alphabétique : la ligne est plus bas que dans l'original (ordre récent) ; défilement à la molette, dans le
      // zoom 3, jusqu'à la ramener vers y ≈ 300 px CSS
      await ligne.waitFor();
      await M.hoverAt(71.55, null, { xy: { x: 230, y: 420 }, dur: 0.35 });
      for (let i = 0; i < 12; i++) {
        const y = (await ligne.boundingBox()).y; if (y < 330) break;
        await p().mouse.wheel(0, Math.min(120, y - 300)); await M.sleep(M.DEBUG ? 120 : 40);
      }
      await M.sleep(150); M.anchor(72.0);
      await M.hoverAt(72.25, ligne, { ox: 0.3, dur: 0.25 });
      await M.clickAt(72.97, ligne, { ox: 0.3, dur: 0.1 });
      await dlg().getByText("Nombre d'utilisateurs").last().waitFor(); M.anchor(73.2);
      await M.hoverAt(74.2, type('Combiné'), { dur: 0.8 });
      await M.clickAt(74.47, type('Combiné'), { dur: 0.1 });
      await M.clickAt(75.4, dlg().getByRole('button', { name: 'Paramètres', exact: true }), { dur: 0.7 });
      await dlg().getByRole('tab', { name: 'Affichage' }).waitFor().catch(() => {}); await M.sleep(500); M.anchor(75.6);
      await M.shot('parametres');
      // pastille de couleur d'une série (panneau Paramètres) : boutons « #RRGGBB » dans l'ordre des séries (0 = Total des
      // commandes, 1 = Nombre d'utilisateurs) ; ceux de la palette sont rendus plus loin dans le DOM. M.box attend la fin du
      // glissement du panneau (mesure trop tôt en prise : clic dans le champ du nom)
      const pastille = async (k) => M.box(dlg().getByRole('button', { name: /^#[0-9A-F]{6}$/i }).nth(k));
      // palette 3 × 9 : l'original prend la turquoise claire (ligne 2, colonne 7) puis l'orange foncé (ligne 3, colonne 6)
      const couleur = (i) => p().getByTestId('color-selector-popover').getByRole('button').nth(i);
      await M.clickAt(76.93, null, { xy: await pastille(1), dur: 0.25 });
      await couleur(15).waitFor(); await M.shot('palette');
      await M.clickAt(77.77, couleur(15), { dur: 0.5 });
      await p().getByTestId('color-selector-popover').waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
      await M.clickAt(78.2, null, { xy: await pastille(0), dur: 0.3 });
      await couleur(23).waitFor();
      await M.clickAt(78.8, couleur(23), { dur: 0.4 });
      await p().getByTestId('color-selector-popover').waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
      M.anchor(78.85);
      await M.clickAt(80.17, sauver(), { dur: 0.37 });
      await fermeVisualizer(); await rendue(0); M.anchor(80.45);
      await M.hoverAt(81.5, carte(0), { ox: 0.03, oy: 0.5, dur: 0.9 });
      await M.hoverAt(83.0, carte(1), { ox: 0.8, oy: 0.3, dur: 0.9 });
      await M.clickAt(83.47, outil(1, 'close'), { dur: 0.35 });
      // carte retirée puis toast « Carte supprimée » filmé en temps réel jusqu'à la coupe (QA : +1,25 s)
      await p().waitForFunction(() => document.querySelectorAll('[data-testid="dashcard"]').length === 1, null, { timeout: 10000 }).catch(() => {});
      M.anchor(83.5);
      if (!M.DEBUG) await M.sleep(1500);
      await M.shot('fin_demo2');
      await M.at(85.0); M.anchor(85.0);
    },

    // ---------- démo 3 : un entonnoir à partir de quatre nombres (92,4 → 117,73) ----------
    demo3: async () => {
      await M.at(85.4); M.anchor(85.4);
      await ouvrir(ids.d3); await sansRevision();
      const r = css(520 + 201, 330 + 117); await M.moveTo(r.x, r.y, 0.1);
      await M.at(92.37); M.anchor(92.4);
      await M.shot('depart');
      // l'original marque un temps sur le crayon (infobulle « Edit dashboard » 99,0-99,4)
      await M.hoverAt(99.0, p().getByRole('button', { name: 'Modifier le tableau de bord' }), { dur: 0.6 });
      await M.clickAt(99.4, p().getByRole('button', { name: 'Modifier le tableau de bord' }), { dur: 0.1 });
      await p().getByText("Vous êtes en train d'éditer ce tableau de bord.").waitFor();
      M.anchor(99.6);
      await M.hoverAt(100.6, carte(0), { ox: 0.5, oy: 0.55, dur: 0.9 });
      await M.hoverAt(101.8, outil(0, 'lineandbar'), { dur: 0.5 });
      await M.clickAt(102.7, outil(0, 'lineandbar'), { dur: 0.1 });
      await type('Entonnoir').waitFor(); M.anchor(102.9);
      await M.hoverAt(103.5, dlg().getByText('Ajouter plus de données'), { dur: 0.5 });
      await M.clickAt(103.97, dlg().getByText('Ajouter plus de données'), { dur: 0.1 });
      for (const [t, nom] of [[105.37, 'Clients'], [105.7, 'Opportunités'], [106.03, 'Prospects']]) {
        await M.clickAt(t, dlg().getByRole('button', { name: 'table2 icon ' + nom, exact: true }), { ox: 0.3, dur: t === 105.37 ? 0.8 : 0.25 });
        await M.sleep(250);
      }
      await M.shot('entonnoir_desordre');
      // réordonner les étapes : puces sous le graphique (dnd-kit : appui, ~40 pas, relâche)
      const puce = (nom) => dlg().getByTestId('well-item').filter({ hasText: new RegExp('^' + nom + '$') }).first();
      const glisser = async (t, nom, avant) => {
        const a = await M.box(puce(nom)), c = await M.box(puce(avant), 0.15);
        await M.hoverAt(t - 0.25, null, { xy: a, dur: 0.4 });
        await M.at(t); M.anchor(t);
        await p().mouse.down(); await M.sleep(150);
        await M.moveTo(c.x, c.y, M.DEBUG ? 0.4 : 0.8);
        await M.sleep(150); await p().mouse.up();
        M.anchor(t + 1.1);
      };
      await glisser(107.25, 'Prospects', 'Clients');
      await M.shot('reordre1');
      await glisser(108.7, 'Opportunités', 'Clients');
      await M.shot('reordre2');
      await M.clickAt(110.83, sauver(), { dur: 0.43 });
      await fermeVisualizer(); await rendue(0); M.anchor(111.1);
      for (const [t, i] of [[112.65, 1], [113.4, 1], [114.1, 1]]) {
        await M.hoverAt(t - 0.35, carte(i), { ox: 0.5, oy: 0.4, dur: 0.3 });
        await M.clickAt(t, outil(i, 'close'), { dur: 0.25 });
        await M.sleep(300);
      }
      // agrandir l'entonnoir (≈ 23 × 8 de la grille) par la poignée du coin bas droit
      const c0 = await carte(0).boundingBox();
      const poignee = { x: c0.x + c0.width - 4, y: c0.y + c0.height - 4 };
      await M.hoverAt(115.3, null, { xy: poignee, dur: 0.6 });
      await M.at(115.5); M.anchor(115.5);
      await p().mouse.down(); await M.sleep(50);
      await M.moveTo(c0.x + c0.width * 23 / 6 - 4, c0.y + c0.height * 8 / 3 - 4, M.DEBUG ? 0.4 : 1.0);
      await M.sleep(150); await p().mouse.up();
      M.anchor(116.8);
      await M.shot('agrandi');
      await M.hoverAt(117.4, p().getByRole('button', { name: 'Sauvegarder', exact: true }), { dur: 0.5 });
      await M.at(117.7); M.anchor(117.7);
      await M.shot('fin');
    },
  };
};
