#!/usr/bin/env node
/** Capture haute définition (×3) de l'éditeur d'expression FR pour la carte de titre (cartes.py) :
 *  étape « Colonne personnalisée » + éditeur avec « c » tapé et la liste des fonctions proposées.
 *  Usage (Metabase libre, après preparer_donnees.py) : node projets/how-to-create-custom-columns/capture_titre.js
 *  -> travail/how-to-create-custom-columns/editeur_fr.png
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const projet = __dirname, cfg = JSON.parse(fs.readFileSync(path.join(projet, 'config.json')));
const IDS = JSON.parse(fs.readFileSync(path.join(projet, 'ids.json')));
const sortie = path.join(projet, '../../travail/how-to-create-custom-columns/editeur_fr.png');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 890 }, deviceScaleFactor: 3, locale: 'fr-FR' });
  await ctx.request.post(cfg.base + '/api/session', { data: { username: cfg.user, password: cfg.password } });
  const page = await ctx.newPage();
  const q = { dataset_query: { database: IDS.db, type: 'query', query: { 'source-table': IDS.events } }, display: 'table', visualization_settings: {} };
  await page.goto(cfg.base + '/question/notebook#' + Buffer.from(JSON.stringify(q)).toString('base64'));
  await page.mouse.move(1430, 880);
  await page.getByRole('button', { name: /Colonne personnalisée/ }).first().click();
  await page.locator('.cm-content').first().waitFor();
  await page.keyboard.type('c');
  await page.getByRole('option').filter({ visible: true }).first().waitFor();
  await page.waitForTimeout(700);
  console.log('options visibles :', await page.getByRole('option').filter({ visible: true }).count());
  const etape = await page.getByText('Colonne personnalisée', { exact: true }).first().boundingBox();
  await page.screenshot({ path: sortie, clip: { x: etape.x - 16, y: etape.y - 14, width: 380, height: 321 } });
  console.log('->', sortie);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
