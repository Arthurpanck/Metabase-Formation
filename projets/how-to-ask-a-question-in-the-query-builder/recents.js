#!/usr/bin/env node
/**
 * Avant une prise (APRÈS nouvel_utilisateur.py) : ouvre, avec le compte neuf, les tables que l'original montre dans
 * ses éléments récents (accueil « Reprenez là où vous vous êtes arrêté », onglet « Éléments récents » du sélecteur),
 * dans l'ordre inverse de l'affichage : Accounts, Invoices, Analytic Events, Feedback, puis Products en dernier.
 * Usage : node projets/<slug>/recents.js [--capture dossier]
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json')));
const user = fs.readFileSync(path.join(__dirname, 'fresh_user.txt'), 'utf8').trim();
const TABLES = ['Accounts', 'Invoices', 'Analytic Events', 'Feedback', 'Products'];
const cap = process.argv.includes('--capture') ? process.argv[process.argv.indexOf('--capture') + 1] : null;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, locale: 'fr-FR' });
  const r = await ctx.request.post(cfg.base + '/api/session', { data: { username: user, password: cfg.password } });
  if (!r.ok()) throw new Error('connexion impossible');
  const p = await ctx.newPage();
  for (const t of TABLES) {
    await p.goto(cfg.base + '/question/notebook');
    await p.getByText('Sample Database', { exact: true }).first().click();
    await p.getByText(t, { exact: true }).first().click();
    await p.getByText('Ajoutez des filtres pour affiner votre réponse').waitFor({ timeout: 20000 });
    await p.getByRole('button', { name: 'Visualiser' }).click();
    await p.locator('[data-testid="cell-data"]').first().waitFor({ timeout: 30000 });
    await p.waitForTimeout(500);
  }
  if (cap) {
    fs.mkdirSync(cap, { recursive: true });
    await p.goto(cfg.base + '/'); await p.waitForTimeout(3000); await p.screenshot({ path: cap + '/accueil.png' });
    await p.getByRole('button', { name: 'Nouveau' }).first().click(); await p.getByRole('menuitem', { name: 'Question' }).click();
    await p.waitForTimeout(1000); await p.screenshot({ path: cap + '/picker.png' });
    await p.getByText('Parcourir tout', { exact: true }).click().catch(() => {}); await p.waitForTimeout(1000); await p.screenshot({ path: cap + '/modale.png' });
  }
  await b.close(); console.log('récents ok');
})().catch(e => { console.error(e); process.exit(1); });
