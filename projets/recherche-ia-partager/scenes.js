/**
 * Refonte L2 « Mode Recherche de l'IA » : passage AJOUTÉ à la fin (après le résumé sauvegardé, source 181,2 s) :
 * où la Recherche est enregistrée, la déplacer dans une collection de l'équipe, copier le lien d'un graphique, commenter.
 * Metabase 0.65.8 fr, instance dédiée (config.base, port 3001) préparée par preparer_donnees.py (mêmes métriques,
 * chronologie et noms que projets/new-in-v65-ai-research-mode).
 * La Recherche filmée est créée pendant la mise en place, par l'API de Metabase, avec un plan construit à la main
 * (équivalent de « Configuration manuelle » : 3 métriques, leurs 4 dimensions, la chronologie) : Metabase calcule
 * graphiques et scores sans fournisseur d'IA (plan « mechanical », journal du serveur) ; aucun appel d'IA.
 * Puis, toujours hors tempo : les 3 graphiques « … par Date de commande » ajoutés au résumé, texte de conclusion, « Sauvegarder »
 * (état de fin de la vidéo d'origine). t = instant dans ce passage, calé sur la voix (minutage.json).
 */
const RESUME = "Le chiffre d'affaires a bondi en janvier 2027, et tout tient à une chose : la nouvelle grille tarifaire. " +
  "Le panier moyen a pris plus de 40 %, le nombre de commandes à peine 9 %.";

const COMMENTAIRE = "La nouvelle grille tarifaire explique le bond. À valider avec l'équipe ventes.";

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  const T = require('./minutage.json');
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));

  /** chaînes non traduites ou à reprendre : nœuds texte exacts, hors zones éditables */
  const traduire = () => P().evaluate(() => {
    if (window.__trad066) return; window.__trad066 = true;
    const T = { 'Déplacé recherche': 'Recherche déplacée', 'Summary': 'Résumé', 'Ajouté à Summary': 'Ajouté au résumé', 'Ajouté à Résumé': 'Ajouté au résumé' };
    const fix = (r) => { if (!r) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const k = n.data.trim(); if (T[k] && !n.parentElement?.closest('[contenteditable=true]')) n.data = n.data.replace(k, T[k]); } };
    fix(document.body);
    // « Modifié il y a … par vous » sous le titre du tableau de bord (absent de l'original) : nœuds texte des seuls nœuds
    // ajoutés (un balayage de toutes les div à chaque mutation bloquait le rendu du flux de l'agent pendant les prises)
    const rev = (r) => { if (!r) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) if (/^Modifié il y a/.test(n.data.trim()) && n.parentElement) n.parentElement.style.visibility = 'hidden'; };
    rev(document.body);
    new MutationObserver(ms => { for (const m of ms) {
      if (m.type === 'characterData') { if (T[m.target.data.trim()]) fix(m.target.parentNode); continue; }
      for (const a of m.addedNodes) { const r = a.nodeType === 3 ? a.parentNode : a; fix(r); rev(r); } } })
      .observe(document.body, { subtree: true, childList: true, characterData: true });
  });

  /** traduction 0.65.6.3 : chaînes corrompues du dictionnaire corrigées dans le JSON servi avec la page (vidéos 072, 081) */
  async function corrigerTraduction(page) {
    const origine = new URL(M.cfg.base).origin;
    const corrige = (x) => x.replace(/^0\u00199ms$/, '0 ms').replace(/''/g, "'")
      .replace(/\u0000([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/([A-Za-zé])[\u0000\u0002\u0019]([A-Za-zé])/g, '$1’$2').replace(/[\u0000\u000f]([?!:;»])/g, ' $1')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ' ');
    await page.route((u) => u.origin === origine && !/^\/(api|app)\//.test(u.pathname), async (route) => {
      if (route.request().resourceType() !== 'document') return route.fallback();
      const rep = await route.fetch();
      const html = (await rep.text()).replace(/(<script type="application\/json" id="_metabase(?:User|Site)Localization">)([\s\S]*?)(<\/script>)/g,
        (m, a, json, c) => {
          try {
            const j = JSON.parse(json);
            for (const msgs of Object.values(j.translations || {})) for (const v of Object.values(msgs))
              if (v && Array.isArray(v.msgstr)) v.msgstr = v.msgstr.map(corrige);
            return a + JSON.stringify(j).replace(/</g, '\\u003c') + c;
          } catch (e) { return m; }
        });
      await route.fulfill({ response: rep, body: html });
    });
  }

  const api = (methode, chemin, corps) => P().evaluate(async ([m, c, b]) => {
    const r = await fetch('/api' + c, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined });
    return r.ok ? r.json().catch(() => null) : { erreur: r.status };
  }, [methode, chemin, corps]);

  /** molette en douceur au-dessus d'un point (défilement visible, comme l'original) */
  async function molette(x, y, total, duree) {
    await moveTo(x, y, 0.3);
    const n = Math.max(4, Math.round(duree * 12));
    for (let i = 0; i < n; i++) { await P().mouse.wheel(0, total / n); await sleep(duree * 1000 / n); }
  }

  const arbre = () => P().getByRole('tree');
  const groupe = (nom) => arbre().getByRole('group', { name: nom, exact: true }).first();
  /** élément « Date de commande » d'un groupe (métrique) de l'arbre ; déplie le groupe si besoin */
  async function element(nomGroupe, nom = 'Date de commande') {
    const g = groupe(nomGroupe);
    const liste = g.locator('xpath=following-sibling::*[1]');
    let it = liste.getByRole('treeitem', { name: new RegExp(' ' + nom + '$') }).first();
    if (!(await it.isVisible().catch(() => false))) { await g.click(); await sleep(400); it = liste.getByRole('treeitem', { name: new RegExp(' ' + nom + '$') }).first(); }
    return it;
  }
  /** point (cercle) d'un graphique en courbe juste après « janvier 2027 » : centre en px de la page */
  async function pointJanvier(rang = 0) {
    return P().evaluate((rang) => {
      const lab = [...document.querySelectorAll('svg text')].find(t => /janvier 2027/.test(t.textContent));
      if (!lab) return null;
      const lx = lab.getBoundingClientRect().left + lab.getBoundingClientRect().width / 2;
      const pts = [...document.querySelectorAll('svg path')].map(p => p.getBoundingClientRect())
        .filter(b => b.width > 4 && b.width < 14 && Math.abs(b.width - b.height) < 2)
        .map(b => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 })).filter(p => p.x > lx - 3).sort((a, b) => a.x - b.x);
      return pts[rang] || null;
    }, rang);
  }

  /** graphique en courbe tracé (points présents), puis une image de marge pour la capture */
  async function attendreCourbe(titre) {
    const t = Date.now(); let avant = null;
    while (Date.now() - t < 20000) {
      const okTitre = !titre || await P().locator('main').getByText(titre, { exact: true }).filter({ visible: true }).count() > 0;
      const p = okTitre ? await pointJanvier(0) : null;
      if (p && avant && Math.abs(p.x - avant.x) < 1 && Math.abs(p.y - avant.y) < 1) break;   // tracé stable (QA : axe Y qui change)
      avant = p; await sleep(200);
    }
    await peint(); await sleep(350);
  }
  /** survole le point de janvier 2027 à l'instant t et vérifie l'infobulle (sinon le point suivant) */
  async function survolJanvier(t, dur) {
    let p = await pointJanvier(0);
    if (!p) return;
    await hoverAt(t, null, { xy: p, dur });
    await sleep(250);
    const ok = await P().getByText('janvier 2027', { exact: true }).filter({ visible: true }).count();
    if (!ok) { const q = await pointJanvier(1); if (q) await moveTo(q.x, q.y, 0.2); log('infobulle : point suivant'); }
    // prise en retard sur le tempo : l'image tenue jusqu'à l'ancre suivante est celle qui suit le survol -> laisser
    // l'infobulle finir son fondu (sinon elle reste figée à moitié transparente)
    await sleep(900); anchor(t + 0.6);
  }
  /** un seul toast « Ajouté au résumé » à la fois (QA : toasts empilés) */
  const masquerToasts = () => P().evaluate(() => document.querySelectorAll('[aria-label="undo-list"] [role=status]')
    .forEach(e => { e.style.display = 'none'; }));

  async function creerRecherche() {
    // Recherches des prises précédentes supprimées (sinon elles s'empilent dans « Nos analyses »)
    for (const arch of [false, true]) {
      const r = await api('GET', '/search?models=exploration&archived=' + arch);
      for (const x of (r && r.data) || []) await api('DELETE', '/exploration/' + x.id);
    }
    const d = await api('GET', '/exploration/dimensions');
    const tous = {}; for (const g of d.dimension_groups) for (const x of g.dimensions) tous[x.id] = x;
    const blocks = d.metrics.map(m => ({ metrics: [{ card_id: m.id, dimension_mappings: m.dimension_mappings }],
      dimensions: m.dimension_ids.filter(i => tous[i]).map(i => ({ dimension_id: i, display_name: tous[i].display_name,
        effective_type: tous[i].effective_type, semantic_type: tous[i].semantic_type })) }));
    const moi = await api('GET', '/user/current');
    const tl = (await api('GET', '/timeline')).filter(x => x.name === 'Événements commerciaux').map(x => x.id);
    const e = await api('POST', '/exploration', { name: "Hausse du chiffre d'affaires en janvier 2027", prompt: null,
      timeline_ids: tl, collection_id: moi.personal_collection_id, blocks });
    if (!e || !e.id) throw new Error('Recherche non créée : ' + JSON.stringify(e));
    for (let i = 0; i < 120; i++) {
      const x = await api('GET', '/exploration/' + e.id);
      if (x.threads.every(t => t.status === 'completed')) break;
      if (x.threads.some(t => /fail|error/.test(t.status))) throw new Error('Recherche en échec');
      await sleep(500);
    }
    await api('PUT', '/document/' + e.document.id, { name: 'Résumé' });
    log('Recherche', e.id, 'document', e.document.id);
    return e.id;
  }

  return {
    async partager() {
      const page = P();
      await corrigerTraduction(page).catch(() => {});
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(M.cfg.base).origin });
      await page.goto(M.cfg.base + '/');
      const id = await creerRecherche();
      await page.goto(M.cfg.base + '/question/research/' + id);
      await traduire();
      await arbre().waitFor({ timeout: 30000 });
      // ---- mise en place (hors tempo) : 3 graphiques au résumé, conclusion, sauvegarde
      const ajout = () => page.getByRole('button', { name: 'Ajouter au résumé' });
      for (const g of ["Chiffre d'affaires", 'Nombre de commandes', 'Panier moyen']) {
        (await element(g)).click(); await sleep(600);
        await attendreCourbe(g + ' par Date de commande');
        await masquerToasts(); await ajout().click(); await sleep(900);
      }
      await masquerToasts();
      const res = arbre().getByRole('treeitem').first();
      await res.click();
      await page.locator('[contenteditable=true]').first().waitFor({ timeout: 15000 });
      await sleep(1500);
      const titre = page.getByText('Résumé', { exact: true }).last();
      const bt = await titre.boundingBox();
      await page.mouse.click(bt.x + 20, bt.y + bt.height + 34); await sleep(300);
      await page.keyboard.insertText(RESUME); await sleep(500);
      const save = page.getByRole('button', { name: 'Sauvegarder' }).first();
      if (await save.isVisible().catch(() => false)) { await save.click(); await sleep(1500); }
      await masquerToasts();
      await moveTo(1300, 640, 0.05); await sleep(800); await peint();
      M.recaler(0); anchor(0);
      await shot('depart');

      // ---- 1. où est enregistrée la Recherche : fil d'Ariane « Collection personnelle de … »
      const fil = page.getByText(/^Collection personnelle de /).first();
      await hoverAt(T.fil_survol, fil, { dur: 1.0 });
      await clickAt(T.fil_clic, fil, { dur: 0.3 });
      const ligne = page.getByText("Hausse du chiffre d'affaires en janvier 2027", { exact: true }).first().locator('xpath=ancestor::tr[1]');
      await ligne.waitFor({ timeout: 15000 }); await sleep(500); anchor(T.fil_clic + 0.3);
      await shot('collection_perso');
      await hoverAt(T.ligne, ligne.getByText("Hausse du chiffre d'affaires en janvier 2027"), { dur: 0.8 });
      // ---- 2. « … » > « Déplacer » > « Nos analyses » > « Déplacer »
      await clickAt(T.menu, ligne.getByLabel('ellipsis icon'), { dur: 0.7 });
      const deplacer = page.getByRole('menuitem', { name: 'Déplacer', exact: true });
      await clickAt(T.deplacer, deplacer, { dur: 0.6 });
      const dlg = page.getByRole('dialog').last();
      await dlg.waitFor({ timeout: 10000 }); await sleep(600); anchor(T.deplacer + 0.4);
      await shot('fenetre_deplacer');
      await clickAt(T.nos_analyses, dlg.getByText('Nos analyses', { exact: true }).first(), { dur: 0.7 });
      await sleep(400);
      const ok = dlg.getByRole('button', { name: /^Déplacer$/ });
      await clickAt(T.valider, ok, { dur: 0.7 });
      await dlg.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
      // toast de Metabase « Déplacé recherche » (ordre des mots de la traduction) -> « Recherche déplacée »
      await page.evaluate(() => document.querySelectorAll('[role=status], [aria-label="undo-list"] *').forEach(e => {
        for (const n of e.childNodes) if (n.nodeType === 3 && /Déplacé\s+recherche/.test(n.data)) n.data = n.data.replace(/Déplacé\s+recherche/, 'Recherche déplacée'); }));
      await sleep(600); anchor(T.valider + 0.5);
      await shot('deplace');
      // ---- 3. dans « Nos analyses »
      const lienNos = () => page.getByRole('navigation').getByText('Nos analyses', { exact: true }).first();
      if (!(await M.vis(lienNos()))) {
        await clickAt(T.barre, page.getByRole('button', { name: 'Afficher/masquer la barre latérale' }).first(), { dur: 0.7 });
        await lienNos().waitFor({ timeout: 10000 }); await sleep(400);
      }
      await clickAt(T.nos_lien, lienNos(), { dur: 0.7 });
      const item = page.getByText("Hausse du chiffre d'affaires en janvier 2027", { exact: true }).first();
      await item.waitFor({ timeout: 15000 }); await sleep(500); anchor(T.nos_lien + 0.3);
      await shot('nos_analyses');
      await hoverAt(T.item, item, { dur: 0.8 });
      // ---- 4. un graphique précis : « Copier le lien »
      await clickAt(T.ouvrir, item, { dur: 0.4 });
      await arbre().waitFor({ timeout: 30000 });
      // le fil d'Ariane de la Recherche garde l'ancienne collection (données en cache côté navigateur) : rechargement
      // de la page, image figée par deux ancres rapprochées (QA : « Collection personnelle » affiché après le déplacement)
      const filAJour = () => page.locator('header, [data-testid="app-bar"], nav').getByText('Nos analyses', { exact: true }).first();
      if (!(await M.vis(filAJour()))) {
        anchor(T.ouvrir + 0.08);
        await page.reload(); await arbre().waitFor({ timeout: 30000 });
        await filAJour().waitFor({ timeout: 15000 }).catch(() => log('fil d\'Ariane toujours périmé'));
      }
      await traduire(); await sleep(800); await peint(); anchor(T.ouvrir + 0.3);
      if (!(await M.vis(groupe('Panier moyen')))) {
        await clickAt(T.deplier, arbre().getByText('Analyse initiale', { exact: true }).first(), { dur: 0.6 });
        await groupe('Panier moyen').waitFor({ timeout: 10000 }); await sleep(300);
      }
      const pan = await element('Panier moyen');
      await clickAt(T.graphique, pan, { dur: 0.7 });
      await attendreCourbe('Panier moyen par Date de commande'); anchor(T.graphique + 0.2);
      await shot('graphique');
      const barre = page.getByLabel('ellipsis icon').last();
      await clickAt(T.menu_graph, barre, { dur: 0.8 });
      const copier = page.getByRole('menuitem', { name: 'Copier le lien' });
      await copier.waitFor({ timeout: 10000 });
      await clickAt(T.copier, copier, { dur: 0.5 });
      await sleep(500); await shot('copie');
      // ---- 5. commenter le graphique
      const com = page.getByRole('button', { name: /commentaire/i }).last();
      M.log('bouton commentaire visible :', await M.vis(com));
      await clickAt(T.commenter, com, { dur: 0.8 });
      const champ = page.getByRole('dialog', { name: 'Ajouter un commentaire' }).getByRole('textbox');
      await champ.waitFor({ timeout: 10000 }); await champ.focus(); await sleep(300); anchor(T.commenter + 0.3);
      await at(T.taper); anchor(T.taper);
      for (const ch of COMMENTAIRE) { await page.keyboard.type(ch); if (!M.DEBUG) await sleep(30); }
      await shot('commentaire_tape');
      await clickAt(T.envoyer, page.getByRole('dialog', { name: 'Ajouter un commentaire' }).getByRole('button').last(), { dur: 0.6 });
      await sleep(1200); await shot('commentaire');
      // pastille « 1 » du commentaire publié (icône des commentaires du graphique)
      const tous = page.getByRole('button', { name: 'Afficher tous les commentaires' }).last();
      if (await M.vis(tous)) await hoverAt(T.regard, tous, { dur: 0.8 }); else await hoverAt(T.regard, null, { xy: { x: 1100, y: 420 }, dur: 1.0 });
      await at(T.fin); anchor(T.fin);
    },
  };
};
