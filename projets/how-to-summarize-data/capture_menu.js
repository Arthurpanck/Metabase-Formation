#!/usr/bin/env node
/** Capture haute définition (×3) du menu « Résumer par » FR pour la carte de titre (cartes.py) :
 *  pastille « Somme de Total » + menu « Fonctions de base » avec « Somme de ... » en surbrillance.
 *  Usage (après une prise, Metabase libre) : node projets/how-to-summarize-data/capture_menu.js  -> travail/how-to-summarize-data/menu_fr.png
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const projet = __dirname, cfg = JSON.parse(fs.readFileSync(path.join(projet, 'config.json')));
const sortie = path.join(projet, '../../travail/how-to-summarize-data/menu_fr.png');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 3, locale: 'fr-FR' });
  const user = fs.readFileSync(path.join(projet, 'fresh_user.txt'), 'utf8').trim();
  await ctx.request.post(cfg.base + '/api/session', { data: { username: user, password: cfg.password } });
  const page = await ctx.newPage();
  await page.goto(cfg.base + '/browse/databases/1');
  await page.getByText('Orders', { exact: true }).first().click();
  await page.getByRole('button', { name: /Résumer/ }).first().click();
  const pastille = page.getByTestId('aggregation-item').first();
  const pop = () => page.getByRole('dialog').filter({ visible: true }).last();
  await pastille.click();
  await pop().getByText('Somme de ...', { exact: true }).click();
  await pop().getByText('Total', { exact: true }).click();
  await page.getByText('1,510,621.68').first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(500);
  if (await pop().isVisible().catch(() => false)) await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  if ((await pastille.getAttribute('aria-expanded')) === 'true') await pastille.dispatchEvent('click');
  await page.waitForTimeout(300);
  await pastille.click();
  await pop().waitFor();
  await pop().getByText('Somme de ...', { exact: true }).click();   // retour au menu « Fonctions de base »
  await pop().getByText('Fonctions de base').waitFor();
  await page.mouse.move(1590, 890);
  await page.waitForTimeout(600);
  const b = await pastille.boundingBox(), m = await pop().boundingBox();
  const x = Math.min(b.x, m.x) - 26, w = 470;
  await page.screenshot({ path: sortie, clip: { x, y: b.y - 13, width: w, height: Math.round(w * 836 / 990) } });
  console.log('->', sortie);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
