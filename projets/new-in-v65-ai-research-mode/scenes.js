/**
 * Scénario de « New in v65: AI Research mode » (066), rejoué dans Metabase 0.65.6.3 en français avec la VRAIE Recherche
 * (fournisseur Anthropic, modèle Haiku 5.5, configuré par preparer_donnees.py hors caméra ; la page d'administration de l'IA
 * n'est jamais filmée). Chaque temps = instant de l'action dans la vidéo d'origine (storyboard.json, relevés à 4 i/s).
 *
 * L'original : « Why did lost sales spike last week? » sur un jeu « citrouilles » (métriques Lost sales…, chronologie Hub
 * events). Transposé sur Sample Database, où le chiffre d'affaires bondit réellement en janvier 2027 (panier moyen +42 %,
 * commandes +9 %) : métriques « Chiffre d'affaires », « Nombre de commandes », « Panier moyen », « Remises accordées »,
 * chronologie « Événements commerciaux » (dont « Nouvelle grille tarifaire » le 1er janvier 2027).
 * Consigne FIGÉE (collée d'un coup, comme l'original) : CONSIGNE ci-dessous. Elle cite « panier moyen » pour que le plan
 * retienne cette métrique (sans elle, Haiku ne garde que le chiffre d'affaires).
 *
 * Écarts de version : « Past research projects » absent pour un compte neuf (encadré d'aide à la place) ; « Start research »
 * visible (l'original coupe) ; pas de panneau « Findings » : on superpose la chronologie à la place (« Sélectionner une
 * timeline »), ce qui montre l'événement « Nouvelle grille tarifaire » sur le saut ; le document « Summary » (nom créé en
 * anglais par le serveur) est renommé « Résumé » par l'API dès la création de la Recherche.
 *
 * Variables : SANS_IA=1 -> s'arrête avant « Créer le plan » (aucun appel d'IA) ; RECHERCHE=<id> -> saute la création et
 * rejoue les scènes de résultats sur une Recherche existante (mise au point sans IA).
 * 0-34,4 s et 181,25 s -> fin : motion design de l'original refait en cartes (cartes.py, montage.cartes).
 */
const CONSIGNE = "Pourquoi le chiffre d'affaires a-t-il bondi en janvier 2027 ? Plus de commandes ou un panier moyen plus élevé ?";
const RESUME = "Le chiffre d'affaires a bondi en janvier 2027, et tout tient à une chose : la nouvelle grille tarifaire. " +
  "Le panier moyen a pris plus de 40 %, le nombre de commandes à peine 9 %.";

module.exports = (M) => {
  const { clickAt, hoverAt, at, anchor, shot, moveTo, sleep, log } = M;
  const P = () => M.page;
  const ids = require('./ids.json');
  const peint = () => P().evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 80)))));
  let rechercheId = process.env.RECHERCHE ? +process.env.RECHERCHE : null;

  /** chaînes non traduites ou à reprendre : nœuds texte exacts, hors zones éditables */
  const traduire = () => P().evaluate(() => {
    if (window.__trad066) return; window.__trad066 = true;
    const T = { 'Summary': 'Résumé', 'Ajouté à Summary': 'Ajouté au résumé', 'Ajouté à Résumé': 'Ajouté au résumé' };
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
  /** zone de tracé du graphique affiché (sous son titre « … par … ») */
  async function zoneGraphique(fx = 0.5, fy = 0.5) {
    const h = P().locator('main').getByText(/ par /).filter({ visible: true }).last();
    const b = await h.boundingBox();
    const W = 1600 - b.x - 40, Hh = 560;
    return { x: b.x + W * fx, y: b.y + 60 + Hh * fy };
  }

  return {
    async depart() {
      const page = P();
      await corrigerTraduction(page);
      await page.goto(M.cfg.base + '/dashboard/' + ids.tableau);
      await page.getByText('Chiffre d\'affaires par semaine').first().waitFor({ timeout: 30000 });
      await page.waitForLoadState('networkidle'); await traduire(); await sleep(1500);
      await moveTo(1180, 760, 0.05);   // marge du tableau de bord, hors des cartes
      M.recaler(0); anchor(0); await shot('depart');
    },

    async nouveau() {
      const page = P();
      if (rechercheId) return;
      const btn = page.getByRole('button', { name: 'Nouveau' }).first();
      await clickAt(34.9, btn, { dur: 0.5 });
      const ia = page.getByRole('menuitem', { name: /Exploration IA/ });
      await hoverAt(35.5, ia, { dur: 0.4 });
      await clickAt(36.1, ia, { dur: 0.3 });
      await page.getByRole('link', { name: /Recherche/ }).first().waitFor({ timeout: 15000 });   // titre d'accueil aléatoire
      await traduire(); await peint(); anchor(36.25); await shot('exploration');
      const rech = page.getByRole('link', { name: /Recherche/ }).first();
      await hoverAt(36.9, rech, { dur: 0.5 });
      await clickAt(38.0, rech, { dur: 0.2 });
      await page.getByText('Que voulez-vous rechercher').first().waitFor({ timeout: 15000 });
      await traduire(); await peint(); anchor(38.25); await shot('recherche');
    },

    async question() {
      const page = P();
      if (rechercheId) return;
      const champ = page.getByRole('textbox').first();
      await hoverAt(39.5, champ, { dur: 0.8, oy: 0.4 });
      await clickAt(40.4, champ, { dur: 0.3, oy: 0.4 });
      await at(40.9); anchor(40.9); await page.keyboard.insertText(CONSIGNE); await peint(); await sleep(400); anchor(41.0);
      await shot('consigne');
      const creer = page.getByRole('button', { name: 'Créer le plan' });
      await hoverAt(44.25, creer, { dur: 0.9 });
      if (process.env.SANS_IA) { log('SANS_IA : arrêt avant « Créer le plan »'); await at(45); return; }
      page.on('requestfailed', r => log('requête échouée : ' + r.method() + ' ' + r.url().slice(0, 90) + ' ' + (r.failure() || {}).errorText));
      page.on('response', r => { if (/\/api\/(metabot|exploration|agent)/.test(r.url())) log('réponse ' + r.status() + ' ' + r.url().slice(0, 90)); });
      await clickAt(44.45, creer, { dur: 0.15 });
      await page.waitForURL(/research\/plan/, { timeout: 20000 });
      await page.getByText('Plan de recherche').first().waitFor({ timeout: 20000 });
      await traduire(); await peint(); anchor(45.0); await shot('plan_attente');
      await moveTo(900, 560, 1.2);   // le curseur quitte le bouton pendant la réflexion
      // plan prêt : au moins une carte de métrique (bouton « Développer ») et le texte de l'IA terminé, stables 1,5 s
      // (fin de la réponse de l'IA : boutons de retour sous le message, ou « S'en est brièvement occupé / A travaillé… »)
      // Le panneau du plan reste parfois vide alors que le plan existe côté serveur (prise 2) : rechargement de la page
      // après 8 s de réponse terminée sans carte de métrique (hors des ancres : l'attente est absorbée au montage)
      const t = Date.now(); let n0 = -1, stable = 0, tFini = null, recharge = 0, ancre58 = false;
      const finie = async () => (await page.getByText(/brièvement|A travaillé|A réfléchi/).count()) > 0 ||
        (await page.getByRole('button', { name: /thumbs_up|copy icon/ }).count()) > 0;
      while (Date.now() - t < 180000) {
        const n = await page.getByRole('button', { name: 'Développer' }).count();
        const fini = await finie();
        if (fini && tFini === null) tFini = Date.now();
        if (n > 0 && !ancre58) { await peint(); anchor(58.0); ancre58 = true; }   // QA : ancre à l'apparition du plan
        if (n > 0 && fini && n === n0) { if (++stable >= 6) break; } else stable = 0;
        if (n === 0 && tFini && Date.now() - tFini > 8000 && recharge < 2) {
          log('plan vide après la réponse : rechargement'); recharge++; tFini = null;
          await page.reload(); await page.getByText('Plan de recherche').first().waitFor({ timeout: 20000 }); await traduire();
        }
        n0 = n; await sleep(250);
      }
      if (n0 <= 0) throw new Error('plan de recherche vide');
      if (process.env.ARRET_PLAN) { await shot('plan_arret'); throw new Error('ARRET_PLAN'); }
      await traduire(); await peint(); await shot('plan');
      log('métriques du plan : ' + n0);
    },

    async lecturePlan() {
      const page = P();
      if (rechercheId || process.env.SANS_IA) return;
      // 63,25-64,5 : défilement du chat (colonne de gauche) ; 64,75-69,25 : chip de la chronologie (zoom 2) ;
      // 69,5-77 : défilement vers la liste des métriques
      await at(62.9);
      await molette(300, 520, 160, 1.2);
      await hoverAt(64.75, page.getByRole('button', { name: /Événements commerciaux/ }).first(), { dur: 0.5 });
      await shot('chip_chronologie');
      await at(69.5);
      await molette(300, 520, 260, 2.4);
      await at(74.5); await molette(300, 520, 120, 1.5);
      await shot('liste');
    },

    async dimensions() {
      const page = P();
      if (rechercheId || process.env.SANS_IA) return;
      // 78,5 : sur la 1re carte de métrique ; 79,5 : la déplier (choix des dimensions)
      const dev = page.getByRole('button', { name: 'Développer' }).first();
      await hoverAt(78.5, dev, { dur: 0.8, dx: -300 });
      await clickAt(79.5, dev, { dur: 0.4 });
      await sleep(600); await peint(); anchor(79.75); await shot('deplie');
      // 87,75-90 : cocher les dimensions pas encore retenues par l'IA (boutons « pressed » = déjà cochées ; 4 dimensions
      // préparées : Date de commande, Catégorie, Source, État -> en général une seule reste à cocher)
      const libres = page.getByRole('button', { pressed: false }).filter({ hasText: /^(Catégorie|Source|État)$/ });
      let k = 0;
      for (const t of [88.5, 89.9]) {
        const chip = libres.first();
        if (!(await chip.isVisible().catch(() => false))) break;
        const nom = (await chip.innerText()).trim();
        if (k === 0) await hoverAt(87.75, chip, { dur: 0.6 });
        await clickAt(t, chip, { dur: k === 0 ? 0.2 : 0.5 });
        k++; await sleep(300); await peint(); await shot('dim_' + nom);
      }
      log('dimensions ajoutées : ' + k);
      // 91-93,6 : défilement du plan vers le bas, puis « Démarrer la recherche »
      await at(91.0); await molette(1050, 520, 500, 2.2);
      const go = page.getByRole('button', { name: 'Démarrer la recherche' });
      await clickAt(93.7, go, { dur: 0.5 });
      await page.waitForURL(/research\/\d+/, { timeout: 30000 });
      rechercheId = +page.url().match(/research\/(\d+)/)[1];
      const ex = await api('GET', '/exploration/' + rechercheId);
      if (ex && ex.document) await api('PUT', '/document/' + ex.document.id, { name: 'Résumé' });
    },

    async resultats() {
      const page = P();
      if (process.env.SANS_IA && !rechercheId) return;
      if (process.env.RECHERCHE) {   // mise au point : la Recherche réutilisée s'ouvre sur le Résumé, arbre replié
        await page.goto(M.cfg.base + '/question/research/' + rechercheId); await traduire();
        await arbre().getByText('Analyse initiale').click(); await sleep(500);
        await arbre().getByText("Chiffre d'affaires", { exact: true }).click(); await sleep(500);
        await arbre().getByRole('treeitem').filter({ visible: true }).nth(1).click(); await sleep(1500);
      }
      // résultats prêts : tous les éléments de l'arbre « Prêt » et l'ordre stable 3 s (classement par l'IA)
      await page.getByRole('treeitem').nth(2).waitFor({ timeout: 120000 });
      const t = Date.now(); let avant = '', stable = 0;
      while (Date.now() - t < 120000) {
        const s = (await arbre().innerText().catch(() => '')).replace(/\d+\s*min|maintenant/g, '');
        const enCours = await arbre().getByRole('treeitem').filter({ hasNot: page.getByRole('img', { name: 'Prêt' }) }).count();
        if (s === avant && enCours === 0) { if (++stable >= 12) break; } else stable = 0;
        avant = s; await sleep(250);
      }
      await traduire(); await peint();
      const graph = page.locator('main svg').last();
      await graph.waitFor({ timeout: 30000 });
      anchor(94.0); await shot('resultats');
      await moveTo(1130, 260, 0.6);
      // 101,75 : sur le graphique ; 107,9 : l'arbre ; 112 : retour sur le graphique (zoom 3)
      await hoverAt(101.75, null, { xy: await zoneGraphique(0.5, 0.45), dur: 0.8 });
      await hoverAt(107.9, groupe('Chiffre d\'affaires'), { dur: 0.9 });
      await hoverAt(112.0, null, { xy: await zoneGraphique(0.42, 0.5), dur: 0.9 });
      // 115,9 : « Date de commande » du chiffre d'affaires -> le saut de janvier 2027
      const caDate = await element('Chiffre d\'affaires');
      await clickAt(115.9, caDate, { dur: 0.5 });
      await attendreCourbe("Chiffre d'affaires par Date de commande"); anchor(116.0); await shot('ca_date');
      await survolJanvier(117.6, 0.6); await shot('ca_janvier');
      // 120,6 : superposer la chronologie « Événements commerciaux » ; 124,5 : survol des événements de janvier
      const tl = page.getByRole('button', { name: 'Sélectionner une timeline' });
      await clickAt(120.6, tl, { dur: 0.6 });
      const ev = page.getByText('Événements commerciaux', { exact: true }).last();
      await clickAt(121.6, ev, { dur: 0.4 });
      await sleep(800); await peint(); await shot('chronologie');
      const marque = page.getByRole('button').filter({ hasText: /^\d$/ }).first();
      if (await marque.isVisible().catch(() => false)) { await hoverAt(123.3, marque, { dur: 0.7 }); await sleep(900); anchor(123.9); await shot('evenements'); }
      await at(126.1);
      // 126,8 : nombre de commandes par date (presque plat) ; 129,5 : janvier 2027
      const cmd = await element('Nombre de commandes');
      await clickAt(126.8, cmd, { dur: 0.6 });
      await attendreCourbe('Nombre de commandes par Date de commande'); anchor(127.0); await shot('commandes_date');
      await survolJanvier(129.5, 0.8);
      // 130,75-134,3 : panier moyen par date -> la marche de janvier 2027 ; 136,4 : infobulle (zoom 4)
      await hoverAt(130.75, groupe('Panier moyen'), { dur: 0.7 });
      const pan = await element('Panier moyen');
      await hoverAt(132.0, pan, { dur: 0.6 });
      await clickAt(134.3, pan, { dur: 0.3 });
      await attendreCourbe('Panier moyen par Date de commande'); anchor(134.5); await shot('panier_date');
      await survolJanvier(136.4, 0.9); await shot('panier_janvier');
    },

    async resume() {
      const page = P();
      if (process.env.SANS_IA && !rechercheId) return;
      const ajout = () => page.getByRole('button', { name: 'Ajouter au résumé' });
      const etoile = page.getByRole('button', { name: 'Étoile' });
      // 147,6 : chiffre d'affaires par date ; 150,6 étoile ; 152,1 ajout au résumé
      await clickAt(147.6, await element('Chiffre d\'affaires'), { dur: 0.7 });
      await attendreCourbe("Chiffre d'affaires par Date de commande"); anchor(147.75);
      await hoverAt(148.75, etoile, { dur: 0.8 });
      await clickAt(150.6, etoile, { dur: 0.2 });
      await hoverAt(151.25, ajout(), { dur: 0.4 });
      await clickAt(152.1, ajout(), { dur: 0.2 });
      await sleep(500); await traduire(); await shot('ajout_1');
      // 153,1 : nombre de commandes par date ; 156,3 : ajout
      await clickAt(153.1, await element('Nombre de commandes'), { dur: 0.6 });
      await attendreCourbe('Nombre de commandes par Date de commande'); anchor(153.25);
      await hoverAt(155.25, ajout(), { dur: 0.8 });
      await masquerToasts(); await clickAt(156.3, ajout(), { dur: 0.2 });
      // 158,3 : panier moyen par date ; 163,4 : ajout
      await clickAt(158.3, await element('Panier moyen'), { dur: 0.7 });
      await attendreCourbe('Panier moyen par Date de commande'); anchor(158.5);
      await hoverAt(163.0, ajout(), { dur: 0.8 });
      await masquerToasts(); await clickAt(163.4, ajout(), { dur: 0.2 });
      await sleep(400); await shot('ajout_3');
      // 164,9 : « Résumé » ; 166 : les 3 graphiques ; 166,5-169 : défilement
      const res = arbre().getByRole('treeitem').first();
      await hoverAt(164.5, res, { dur: 0.6 });
      await clickAt(164.9, res, { dur: 0.2 });
      await page.locator('[contenteditable=true]').first().waitFor({ timeout: 15000 });
      await sleep(1200); await traduire(); await peint(); anchor(166.0); await shot('resume');
      await at(166.5); await molette(1000, 600, 500, 1.2); await sleep(400); await molette(1000, 600, -500, 1.0);
      // 169,25 : clic sous le titre ; 169,9 : texte collé (zoom 5) ; 177,35 : Enregistrer
      const editeur = page.locator('[contenteditable=true]').first();
      const titre = page.getByText('Résumé', { exact: true }).last();
      const bt = await titre.boundingBox();
      await clickAt(169.25, null, { xy: { x: bt.x + 20, y: bt.y + bt.height + 34 }, dur: 0.6 });
      await at(169.9); anchor(169.9); await page.keyboard.insertText(RESUME); await peint();
      await moveTo(1300, 420, 0.4); await sleep(500); anchor(170.0);   // curseur hors du texte avant le zoom 5
      await shot('texte');
      const save = page.getByRole('button', { name: 'Sauvegarder' }).first();
      await hoverAt(177.2, save, { dur: 0.8 });
      await clickAt(177.35, save, { dur: 0.1 });
      await sleep(800); await shot('enregistre');
      await moveTo(1300, 700, 1.0);
      await at(187.2);
    },
  };
};
