#!/usr/bin/env node
/**
 * Banc d'essai de illus.js, sans tempo : ouvre une page, applique une illustration, enregistre une capture et des mesures.
 * Prérequis : une passe --debug du moteur (écrit travail/new-in-metabase-59-library/modeles.json).
 *   node tester_illus.js biblio|publiee|publier0|publier2|dep|nav|mini|parcourir|depublier  [sortie.png]
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../..');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json')));
const ids = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json')));
const T = JSON.parse(fs.readFileSync(path.join(R, 'travail/new-in-metabase-59-library/modeles.json')));
const cas = process.argv[2], sortie = process.argv[3] || `/tmp/ill_${cas}.png`;
const URL_TABLE = `/data-studio/data/database/${ids.db}/schema/${ids.db}:${ids.schema}/table/${ids.tables.products}`;
(async () => {
  const S = fs.readFileSync(path.join(R, 'outils/metabase/session.txt'), 'utf8').trim();
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: cfg.viewport.w, height: cfg.viewport.h }, locale: 'fr-FR', colorScheme: 'dark' });
  await ctx.addCookies([{ name: 'metabase.SESSION', value: S, domain: 'localhost', path: '/' }]);
  const p = await ctx.newPage();
  const go = async (u) => { await p.goto('http://localhost:3000' + u); await p.waitForTimeout(2500); await p.evaluate(fs.readFileSync(path.join(__dirname, 'illus.js'), 'utf8')); await p.evaluate(t => window.ILL.init(t), T); };
  const E = (f, a) => p.evaluate(f, a);
  let r;
  if (cas === 'biblio' || cas === 'publiee') { await go('/data-studio/library'); r = await E((x) => window.ILL.bibliotheque(x), cas === 'publiee'); }
  if (cas.startsWith('publier')) { await go('/data-studio/library'); await E(() => window.ILL.bibliotheque(false)); r = await E((n) => { window.ILL.modalPublier(0); if (n > 0) window.ILL.modalPublier(1); if (n > 1) window.ILL.modalPublier(2); return 'ok'; }, +cas.slice(-1)); }
  if (cas === 'dep') { await go(URL_TABLE); r = await E(() => { window.ILL.ongletDependances(); window.ILL.dependances(); return window.ILL.questions([['Commandes par catégorie de produit', 'line'], ['Produits les plus vendus', 'list']]); }); }
  if (cas === 'nav') { await go('/collection/' + ids.collection_donnees); r = await E(() => { const a = window.ILL.navBibliotheque(); window.ILL.navSelection(true); window.ILL.iconeTableLigne('Products'); return a; }); }
  if (cas === 'mini') { await go('/question/notebook'); r = await E(() => window.ILL.miniSelecteur()); }
  if (cas === 'parcourir') { await go('/question/notebook'); await p.getByText('Parcourir tout').first().click(); await p.waitForTimeout(1200); r = await E(() => window.ILL.parcourirTout()); }
  if (cas === 'depublier') { await go(URL_TABLE); await p.getByRole('button', { name: /Plus d.actions/ }).click(); await p.waitForTimeout(500); await E(() => window.ILL.menuDepublier()); await p.screenshot({ path: sortie.replace('.png', '_menu.png') }); await p.keyboard.press('Escape'); r = await E(() => window.ILL.modalDepublier(0)); }
  await p.waitForTimeout(600);
  console.log(cas, r, await E(() => [!!document.querySelector('#ill-styles'), document.querySelectorAll('.ill-tpl-style').length, (document.querySelector('.ill-graphe,.ill-biblio')||document.body).getBoundingClientRect().width, getComputedStyle(document.querySelector('.ill-graphe')||document.body).height]));
  console.log(JSON.stringify(await E(() => [...document.querySelectorAll('.ill')].slice(0, 6).map(e => { const b = e.getBoundingClientRect(); return [e.className.toString().slice(0, 40), Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; }))));
  await p.screenshot({ path: sortie });
  await b.close();
})();
