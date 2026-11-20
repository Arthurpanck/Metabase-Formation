#!/usr/bin/env node
/**
 * Captures réelles du Metabase FR local pour les incrustations de anim.html (A à E), en LECTURE SEULE :
 * aucun clic qui enregistre quoi que ce soit (la fenêtre d'accueil de /question/40 est masquée par le DOM, la table de E
 * est ouverte par l'URL d'une question non enregistrée). Requêtes vers l'extérieur bloquées (statistiques d'usage).
 *
 * Usage : node projets/new-in-metabase-59-data-studio/anim/captures.js [A B C D E]   (toutes par défaut)
 *         BASE=http://localhost:3000 (défaut) ; session : outils/metabase/session.txt
 * Sortie : anim/captures/<lettre>.png (deviceScaleFactor 2), recadrées comme les incrustations de l'original.
 * C et D montrent la liste des transformations TELLE QU'ELLE EST : relancer après la prise (quand « Événements
 * transformés » existe) pour avoir les 5 transformations de l'original.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '../../..');
const BASE = process.env.BASE || 'http://localhost:3000';
const OUT = path.join(__dirname, 'captures');
const ids = JSON.parse(fs.readFileSync(path.join(__dirname, '../ids.json'), 'utf8'));
const voulues = process.argv.slice(2).map(s => s.toUpperCase());
const veut = (l) => !voulues.length || voulues.includes(l);
const pause = (ms) => new Promise(r => setTimeout(r, ms));

async function nettoyer(page) {
  // fenêtres d'accueil, infobulles, curseur DOM éventuel, bulles « Chargement » : masqués (affichage seulement)
  await page.evaluate(() => {
    document.querySelectorAll('.mb-mantine-Modal-root, #__fakecur, [data-testid="toast-undo"], [data-testid="loading-indicator"]')
      .forEach(e => { e.style.display = 'none'; });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  });
  await page.mouse.move(1428, 848);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1429, height: 849 }, deviceScaleFactor: 2, locale: 'fr-FR' });
  const session = fs.readFileSync(path.join(RACINE, 'outils/metabase/session.txt'), 'utf8').trim();
  await ctx.addCookies([{ name: 'metabase.SESSION', value: session, url: BASE }]);
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  const page = await ctx.newPage();
  page.on('request', r => {
    const m = r.method(); const u = r.url();
    if (u.startsWith(BASE) && !['GET', 'HEAD'].includes(m) && !/\/api\/(dataset|card\/\d+\/query)/.test(u)) console.log('  (écriture ?)', m, u);
  });
  const shot = async (nom, clip) => {
    await page.screenshot({ path: path.join(OUT, nom + '.png'), clip });
    console.log(nom + '.png', JSON.stringify(clip));
  };

  if (veut('A')) {
    // A : sélecteur de données d'une nouvelle question, recherche « compte »
    await page.goto(BASE + '/question/notebook');
    const champ = page.getByPlaceholder('Rechercher des tables et plus…').or(page.getByPlaceholder('Rechercher des tables et plus...')).first();
    await champ.waitFor({ timeout: 30000 });
    await champ.click();
    await champ.pressSequentially('compte', { delay: 60 });
    await page.getByText('Comptes enrichis', { exact: true }).first().waitFor({ timeout: 20000 });
    await pause(1500);
    await page.evaluate(() => { const c = document.querySelector('#__fakecur'); if (c) c.style.display = 'none'; });
    await page.mouse.move(1428, 848);
    await shot('A', { x: 18, y: 142, width: 400, height: 278 });
  }

  if (veut('B')) {
    // B : question en erreur (id 40) : titre + message d'erreur ; fenêtre étroite (720 × 560) pour une mise en page compacte
    await page.setViewportSize({ width: 720, height: 560 });
    await page.goto(BASE + '/question/40');
    await page.getByText(/erreur s.est produite/i).first().waitFor({ timeout: 40000 });
    await pause(1000);
    await nettoyer(page);
    await pause(400);
    await shot('B', { x: 0, y: 52, width: 720, height: 450 });
    await page.setViewportSize({ width: 1429, height: 849 });
  }

  if (veut('C') || veut('D')) {
    await page.goto(BASE + '/data-studio/transforms');
    await page.getByText('Comptes - enrichis', { exact: true }).first().waitFor({ timeout: 30000 });
    await pause(1200);
    await nettoyer(page);
    // C : barre latérale + liste (Nom, Propriétaire)
    if (veut('C')) await shot('C', { x: 0, y: 0, width: 870, height: 540 });
    // D : tableau seul (Nom, Propriétaire), toutes les lignes
    if (veut('D')) {
      // en-tête + toutes les lignes (bas de la dernière ligne de transformation)
      const bas = await page.evaluate(async () => {
        const noms = (await (await fetch('/api/transform')).json()).map(t => t.name);
        const els = [...document.querySelectorAll('td, [role="cell"], [role="gridcell"], div, span')].filter(e => e.children.length === 0 && noms.includes(e.textContent.trim()));
        return Math.max(...els.map(e => e.getBoundingClientRect().bottom));
      });
      await shot('D', { x: 357, y: 186, width: 503, height: Math.round(bas + 15 - 186) });
    }
  }

  if (veut('E')) {
    // E : éditeur de requête d'une nouvelle question sur « Comptes enrichis » (non enregistrée)
    const q = { dataset_query: { database: ids.db, type: 'query', query: { 'source-table': ids.tables.accounts_enriched } }, display: 'table', visualization_settings: {} };
    await page.goto(BASE + '/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'));
    await page.getByRole('button', { name: 'Visualiser' }).first().waitFor({ timeout: 30000 });
    await pause(1200);
    await nettoyer(page);
    await shot('E', { x: 0, y: 60, width: 620, height: 400 });
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
