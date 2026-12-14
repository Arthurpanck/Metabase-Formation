/**
 * Section « partir d'un modèle » (ajout du 14 décembre 2026 à l'Avancé 10 « Transformations Metabase : créer, enchaîner,
 * planifier, accélérer »). Metabase libre (même image que la vidéo), français, thème clair, entrepôt PostgreSQL du projet.
 *
 * Insérée après « Voici les commandes par catégorie. » : inserer.py fond la question « Nombre par Category » (image
 * livrée) vers le PREMIER écran de cette section (liste « Transformation des données » : « Ventes par jour »,
 * « Commandes nettoyées »), puis fond le DERNIER écran vers la même liste filmée dans la vidéo livrée, sur laquelle
 * reprend « Enchaînons maintenant des transformations. ».
 * Démonstration : « Nouveau » → « Constructeur de requêtes » → « Nos analyses » → modèle « Commandes avec catégorie »
 * comme source → aperçu → survol de « Sauvegarder ». La transformation n'est PAS enregistrée (la liste d'origine, juste
 * après, n'en montre que deux).
 * Temps = temps de la SECTION ; instants des gestes (temps.json > D) calés sur les mots de la voix (temps.py).
 * Règle 7 : trajets ≥ 0,6 s à ≤ 500 px/s, arrêt de 0,6 s ANCRÉ avant chaque clic (cliquer() repris de colonnes/).
 */
const fs = require('fs');
const path = require('path');

module.exports = (M) => {
  const { at, anchor, shot, sleep, hoverAt } = M;
  const P = () => M.page;
  const B = M.cfg.base;
  const fT = path.join(__dirname, 'temps.json');
  // sans temps.json (premier passage --debug, avant la voix) : instants fictifs croissants
  const D = fs.existsSync(fT) ? JSON.parse(fs.readFileSync(fT)).D
    : Object.fromEntries(Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'evenements.json'))).D).map((k, i) => [k, i * 3]));
  const PAUSE = 600;
  const VMAX = 500;           // fenêtre 1600 px CSS affichée à 1600 px dans l'image 1920 (échelle 1)
  // curseur de l'image livrée juste avant la section (question « Nombre par Category ») : (722, 140) dans l'image,
  // fenêtre en (160, 100) -> (562, 40) px CSS
  let pos = { x: 562, y: 40 };
  const trajet = (xy, min = 0.7, zoom = 1) => Math.max(min, Math.hypot(xy.x - pos.x, xy.y - pos.y) * zoom / VMAX);
  async function cliquer(t, loc, o = {}) {
    const xy = await M.box(loc);
    await hoverAt(t, loc, { dur: o.dur ?? trajet(xy, o.min, o.zoom) }); pos = xy;
    await at(t + PAUSE / 1000); anchor(t + PAUSE / 1000);
    await loc.click({ delay: 70, timeout: 15000 });
  }
  async function survoler(t, xy, o = {}) { await hoverAt(t, null, { xy, dur: o.dur ?? trajet(xy, o.min, o.zoom) }); pos = xy; }
  const zones = {};
  const relever = async (nom, loc) => { const b = await loc.boundingBox({ timeout: 500 }).catch(() => null); if (b) zones[nom] = [b.x, b.y, b.width, b.height]; };

  /** mêmes masques que ../scenes.js (gemmes, Outils, Metabot, notifications) + dates de la liste identiques à la vidéo
   *  livrée (prise du 2 décembre : « décembre 2, 2026, 6:19 PM » et « 6:20 PM ») */
  const MASQUES = () => {
    if (window.__masques) return; window.__masques = true;
    const DATES = { 'Ventes par jour': 'décembre 2, 2026, 6:19 PM', 'Commandes nettoyées': 'décembre 2, 2026, 6:20 PM' };
    const f = () => {
      document.querySelectorAll('a').forEach(a => {
        if (a.querySelector('[aria-label="gem icon"]') || /^Data actions$/.test(a.textContent.trim())) a.style.display = 'none';
      });
      document.querySelectorAll('[role=region][aria-label="Outils"], section[aria-label="Outils"]').forEach(e => { e.style.display = 'none'; });
      document.querySelectorAll('button,a').forEach(b => { if (/Metabot/.test(b.getAttribute('aria-label') || '')) b.style.visibility = 'hidden'; });
      document.querySelectorAll('[aria-label="undo-list"]').forEach(e => { e.style.visibility = 'hidden'; });
      // infobulle « Créer une transformation » au-dessus de « Nouveau », restée visible sur le menu ouvert (QA)
      document.querySelectorAll('.mb-mantine-Tooltip-tooltip').forEach(e => { e.style.display = 'none'; });
      document.querySelectorAll('[role=row]').forEach(r => {
        const nom = Object.keys(DATES).find(n => r.textContent.includes(n)); if (!nom) return;
        const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) if (/^\s*\S+ \d+, 20\d\d, \d+:\d\d [AP]M\s*$/.test(n.data) && n.data.trim() !== DATES[nom]) n.data = DATES[nom];
      });
    };
    const go = () => { f(); new MutationObserver(f).observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  };
  async function masques() {
    await P().addInitScript(MASQUES);
    await P().evaluate(MASQUES).catch(() => {});
  }
  const ligne = (nom) => P().getByRole('row').filter({ hasText: nom }).filter({ visible: true }).first();
  const pop = () => P().locator('[data-element-id=mantine-popover], [role=dialog]').filter({ visible: true }).last();

  return {
    async demo() {
      const page = P();
      await masques();
      // mise en place sans tempo : liste « Transformation des données » (Studio de données)
      await page.goto(B + '/data-studio/transforms');
      await ligne('Commandes nettoyées').waitFor({ timeout: 30000 });
      await masques();
      await sleep(1500);
      await M.moveTo(pos.x, pos.y, 0.05);
      await sleep(1200);            // curseur immobile avant la première image utile
      M.recaler(D.debut);
      anchor(D.debut);
      await shot('depart');

      // m1 : curseur immobile, puis trajet lent vers « Nouveau » (QA : survoler « Commandes nettoyées » pendant « modèle »
      // laissait croire que c'était le modèle)

      // m2 : « Nouveau » -> « Constructeur de requêtes » -> « Nos analyses » -> le modèle
      const nouveau = page.getByRole('button', { name: 'Créer une transformation' });
      await cliquer(D.nouveau, nouveau, { min: 1.0 });
      const constructeur = page.getByRole('menuitem', { name: /Constructeur de requêtes/ });
      await constructeur.waitFor({ timeout: 10000 }); anchor(D.nouveau + 0.9);
      await shot('menu_nouveau');
      await relever('menu', page.getByRole('menu').first());
      await cliquer(D.constructeur, constructeur, { min: 0.7, zoom: 1.4 });
      anchor(D.constructeur + 0.63);                      // chargement de « Nouvelle transformation » comprimé (PIÈGES v66)
      const analyses = page.getByText('Nos analyses', { exact: true }).filter({ visible: true }).first();
      await analyses.waitFor({ timeout: 20000 }); await sleep(250); anchor(D.constructeur + 0.69);
      await shot('selecteur');
      await relever('selecteur', pop());
      await cliquer(D.analyses, analyses, { min: 1.0 });   // trajet hors zoom (Z1 sorti pendant le chargement)
      anchor(D.analyses + 0.63);
      const modele = page.getByText('Commandes avec catégorie', { exact: true }).filter({ visible: true }).first();
      await modele.waitFor({ timeout: 10000 }); await sleep(250); anchor(D.analyses + 0.69);   // squelette de la liste comprimé
      await shot('collection');
      await cliquer(D.modele, modele, { min: 0.7, zoom: 1.4 });
      const obtenir = page.getByRole('button', { name: 'Obtenir une réponse' }).filter({ visible: true }).last();
      await obtenir.waitFor({ timeout: 15000 }); anchor(D.modele + 0.9);
      await shot('modele_choisi');
      await relever('donnees', page.getByText('Données', { exact: true }).first().locator('xpath=../..'));

      // m3 : aperçu (le modèle lu tel quel : ses colonnes, dont la catégorie)
      await cliquer(D.apercu, obtenir, { min: 0.9 });
      anchor(D.apercu + 0.63);
      const cat = page.locator('[data-testid=cell-data]').filter({ hasText: /^(Gizmo|Widget|Gadget|Doohickey)$/ }).nth(1);
      await cat.waitFor({ timeout: 30000 }); await sleep(250); anchor(D.apercu + 0.69);   // « On fait de la science… » comprimé
      await shot('apercu');
      await relever('apercu', page.locator('[data-testid=cell-data]').first());
      // le curseur s'écarte du bouton (infobulle), à vitesse lente : Z2 entre pendant ce trajet
      await survoler(D.h_table, { x: pos.x + 300, y: pos.y + 40 }, { min: 0.9, zoom: 1.4 });   // à droite du tableau (pas de cellule surlignée)

      // m4 : « Sauvegarder » survolé (pas enregistré : la liste qui suit, dans la vidéo livrée, n'a que deux transformations)
      const sauver = page.getByRole('button', { name: 'Sauvegarder', exact: true }).filter({ visible: true }).first();
      { const b = await M.box(sauver); await survoler(D.sauver, b, { min: 1.0 }); }   // hors zoom (Z2 sorti avant)
      await shot('sauvegarder');
      await relever('sauvegarder', sauver);
      await at(D.fin); anchor(D.fin);
      fs.writeFileSync(path.join(__dirname, 'zones.json'), JSON.stringify(zones, null, 1));
    },
  };
};
