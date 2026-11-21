/**
 * Illustration de la Bibliothèque (fonction Metabase Pro, absente de l'édition libre filmée).
 * Injecté dans la page filmée (Metabase 0.65 FR, thème sombre). Chaque écran Pro est recomposé à partir de VRAIS
 * composants Metabase capturés sur d'autres pages de la même instance (arborescence de « Extraits SQL », sélecteur de
 * données, boutons, icônes), avec les libellés officiels de la traduction française (i18n 0.65.6.3).
 * Règle : on n'enlève jamais un nœud géré par React ; on le masque et on ajoute nos nœuds (classe .ill) à côté.
 * Un badge « Illustration · Metabase Pro » accompagne chaque écran recomposé.
 */
(() => {
  if (window.ILL) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // CSP de Metabase : « style-src 'nonce-…' » et « style-src-attr 'self' » -> les attributs style d'un HTML inséré sont
  // ignorés : on les réapplique par le CSSOM (autorisé) ; les <style> ajoutés reçoivent le nonce de la page
  const restyler = (r) => { [r, ...r.querySelectorAll('[style]')].forEach(e => { const s = e.getAttribute && e.getAttribute('style'); if (s) e.style.cssText = s; }); return r; };
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return restyler(t.content.firstElementChild); };
  const nonce = () => { const e = [...document.querySelectorAll('script, style')].find(x => x.nonce); return e ? e.nonce : ''; };
  const texte = (el, re) => $$('*', el).find(e => re.test(e.textContent.trim()) && ![...e.children].some(c => re.test(c.textContent.trim())));
  let TPL = null;
  const masques = new Set();
  const masquer = (el) => { if (el && !masques.has(el)) { el.dataset.illDisplay = el.style.display; el.style.display = 'none'; masques.add(el); } };
  const ico = (n, taille = 16) => {
    taille = parseFloat(taille); if (!isFinite(taille) || taille < 8) taille = 16;
    const s = h(TPL.icons[n] || TPL.icons.table || '<svg></svg>'); s.setAttribute('width', taille); s.setAttribute('height', taille);
    s.style.flexShrink = '0'; s.style.width = taille + 'px'; s.style.height = taille + 'px'; return s;
  };

  const CSS = `
  .ill-badge{display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 8px;border-radius:999px;font-size:12px;
    font-weight:700;color:var(--mb-color-brand,#509ee3);background:color-mix(in srgb,var(--mb-color-brand,#509ee3) 14%,transparent);
    border:1px solid color-mix(in srgb,var(--mb-color-brand,#509ee3) 35%,transparent);white-space:nowrap;line-height:18px}
  .ill-badge svg{color:var(--mb-color-brand,#509ee3)}
  .ill-toast{position:fixed;left:24px;bottom:24px;z-index:400;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;
    border-radius:8px;background:var(--mb-color-background-inverse,#f9fbfc);color:var(--mb-color-text-primary-inverse,#0b1722);
    font-size:14px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.35);transform:translateY(24px);opacity:0;
    transition:transform .25s ease-out,opacity .25s ease-out}
  .ill-toast.on{transform:none;opacity:1}
  .ill-toast .x{opacity:.55;font-weight:400;font-size:16px;line-height:14px}
  .ill-graphe{position:relative;border:1px solid var(--mb-color-border,#2a3744);border-radius:8px;margin-top:16px;height:300px;
    background-color:var(--mb-color-background-secondary,#0a1722);overflow:hidden;
    background-image:radial-gradient(color-mix(in srgb,var(--mb-color-text-secondary,#8c9aa8) 45%,transparent) 1px,transparent 1.2px);
    background-size:18px 18px;transition:height .35s ease}
  .ill-graphe.reduit{height:170px}
  .ill-noeud{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:180px;padding:12px 14px;border-radius:8px;
    border:1px solid var(--mb-color-border,#2a3744);background:var(--mb-color-background-primary,#07141f);font-size:13px;
    transition:border-color .2s}
  .ill-noeud.actif{border-color:var(--mb-color-brand,#509ee3)}
  .ill-noeud .typ{display:flex;align-items:center;gap:6px;color:var(--mb-color-brand,#509ee3);font-size:11px;font-weight:700}
  .ill-noeud .nom{font-weight:700;font-size:14px;margin:4px 0 10px;color:var(--mb-color-text-primary,#eef2f6)}
  .ill-noeud .ut{color:var(--mb-color-text-secondary,#8c9aa8);font-size:11px;margin-bottom:5px}
  .ill-pilule{display:inline-block;padding:2px 8px;border-radius:4px;font-size:12px;font-weight:700;cursor:pointer;
    background:color-mix(in srgb,var(--mb-color-brand,#509ee3) 22%,transparent);color:var(--mb-color-brand,#509ee3)}
  .ill-pilule.actif{background:var(--mb-color-brand,#509ee3);color:#fff}
  .ill-zoomctl{position:absolute;left:10px;bottom:10px;display:flex;flex-direction:column;gap:2px}
  .ill-zoomctl span{width:20px;height:20px;border:1px solid var(--mb-color-border,#2a3744);border-radius:4px;display:flex;
    align-items:center;justify-content:center;font-size:13px;color:var(--mb-color-text-secondary,#8c9aa8);background:var(--mb-color-background-primary,#07141f)}
  .ill-badge-coin{position:absolute;right:10px;top:10px}
  .ill-liste{margin-top:12px;border:1px solid var(--mb-color-border,#2a3744);border-radius:8px;overflow:hidden;
    opacity:0;transform:translateY(8px);transition:opacity .3s,transform .3s;background:var(--mb-color-background-primary,#07141f)}
  .ill-liste.on{opacity:1;transform:none}
  .ill-liste h4{margin:0;padding:14px 16px 10px;font-size:15px;color:var(--mb-color-text-primary,#eef2f6)}
  .ill-liste .rech{margin:0 16px 8px;padding:7px 10px;border:1px solid var(--mb-color-border,#2a3744);border-radius:6px;
    color:var(--mb-color-text-secondary,#8c9aa8);font-size:13px;display:flex;gap:8px;align-items:center}
  .ill-liste .q{display:flex;gap:10px;padding:9px 16px;border-top:1px solid var(--mb-color-border,#2a3744);align-items:flex-start;cursor:pointer}
  .ill-liste .q:hover{background:var(--mb-color-background-hover,#0e2030)}
  .ill-liste .q svg{color:var(--mb-color-brand,#509ee3);margin-top:2px}
  .ill-liste .q b{display:block;font-size:13px;font-weight:700;color:var(--mb-color-text-primary,#eef2f6)}
  .ill-liste .q i{font-style:normal;font-size:12px;color:var(--mb-color-text-secondary,#8c9aa8)}
  .ill-liste .q .ext{margin-left:auto;opacity:0;color:var(--mb-color-text-secondary,#8c9aa8)}
  .ill-liste .q:hover .ext{opacity:1}
  .ill-row-hover:hover{background:var(--mb-color-background-hover,#0e2030)}
  .ill-lien{color:var(--mb-color-brand,#509ee3);cursor:pointer}
  .ill-parc [data-testid=item-picker-level-0] [data-index]:not(.ill) .mb-mantine-NavLink-root{background:transparent !important}
  .ill-lien:hover{text-decoration:underline}
  `;

  const ILL = {
    init(tpl) {
      TPL = tpl;
      // feuilles de style des pages d'où viennent les modèles (chargées à la demande par Metabase)
      const ont = new Set($$('link[rel=stylesheet]').map(l => l.getAttribute('href')));
      for (const l of tpl.links || []) if (!ont.has(l)) { const k = document.createElement('link'); k.rel = 'stylesheet'; k.href = l; k.className = 'ill-tpl-style'; document.head.appendChild(k); }
      if (!$('#ill-styles')) {
        const n = nonce();
        for (const s of tpl.styles || []) { const st = document.createElement('style'); st.nonce = n; st.className = 'ill-tpl-style'; st.textContent = s; document.head.appendChild(st); }
        const st = document.createElement('style'); st.nonce = n; st.id = 'ill-styles'; st.textContent = CSS; document.head.appendChild(st);
      }
    },
    aller(url) { window.history.pushState({}, '', url); window.dispatchEvent(new PopStateEvent('popstate')); },
    /** retire toutes les illustrations et réaffiche ce qui a été masqué */
    effacer(saufToast = false) {
      $$('.ill').forEach(e => { if (!(saufToast && e.classList.contains('ill-toast'))) e.remove(); });
      for (const el of masques) { if (el.isConnected) { el.style.display = el.dataset.illDisplay || ''; el.style.visibility = ''; } }
      masques.clear();
    },
    /** navigation vers une page réelle sans laisser voir la page Pro masquée : on cache nos nœuds (les masques restent) ;
     *  effacer() est appelé une fois la nouvelle page affichée (QA v1 : image de « Passer à Pro » à 38,57) */
    quitter(url) {
      $$('.ill').forEach(e => { if (!e.classList.contains('ill-toast')) e.style.display = 'none'; });
      // React réutilise le conteneur masqué pour la page suivante : display rétabli, mais invisible jusqu'à effacer()
      for (const el of masques) if (el.isConnected) { el.style.display = el.dataset.illDisplay || ''; el.style.visibility = 'hidden'; }
      ILL.aller(url);
    },
    badge(texteBadge = 'Illustration · Metabase Pro') {
      const b = h(`<span class="ill ill-badge"></span>`); b.appendChild(ico('gem', 13)); b.append(texteBadge); return b;
    },

    // ---------------------------------------------------------------- Bibliothèque (page « Couche sémantique »)
    /** zone de contenu de la page (à droite de la barre latérale du Studio) qui contient el */
    zoneDe(el) {
      let e = el; while (e && e.parentElement && e.parentElement.getBoundingClientRect().width < window.innerWidth - 2) e = e.parentElement;
      return e;
    },
    bibliotheque(publiee) {
      const pro = texte(document.body, /^Mettez plus d.ordre dans vos analyses$/);
      const ancien = $('.ill-biblio');
      let zone;
      if (ancien) { zone = ancien.parentElement; ancien.remove(); }
      else {
        if (!pro) return 'page Pro absente';
        const z = ILL.zoneDe(pro); zone = z.parentElement;
        masquer(z);
      }
      const c = h(TPL.snipContenu); c.classList.add('ill', 'ill-biblio');
      // fil d'Ariane : « Extraits SQL » -> « Couche sémantique » + badge
      const ariane = texte(c, /^Extraits SQL$/);
      if (ariane) { ariane.textContent = 'Couche sémantique'; const b = ILL.badge(); b.style.marginLeft = '12px'; ariane.style.display = 'inline-flex'; ariane.after(b); const par = ariane.parentElement; if (getComputedStyle(par).display.includes('flex')) par.style.alignItems = 'center'; }
      const grille = $('[role=treegrid]', c);
      // pas de cases à cocher dans la Bibliothèque
      $$('[role=row], .jY94o > div, [role=columnheader]', grille);
      const entete = $('[role=columnheader]', grille).parentElement;
      if (entete.firstElementChild && !entete.firstElementChild.getAttribute('role')) entete.firstElementChild.style.display = 'none';
      const ligneTpl = $('[role=row]', grille);
      const porteur = ligneTpl.closest('[data-index]');
      const virt = porteur.parentElement;
      const texteTpl = $('[data-testid=empty-state-row] > :first-child', ligneTpl);
      const lienTpl = $('[data-testid=empty-state-row] a', ligneTpl);
      // date de publication au format de Metabase 0.65 FR (« novembre 21, 2026, 8:38 AM »)
      const D = new Date(), MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
      const date = `${MOIS[D.getMonth()]} ${D.getDate()}, ${D.getFullYear()}, ${(D.getHours() % 12) || 12}:${String(D.getMinutes()).padStart(2, '0')} ${D.getHours() < 12 ? 'AM' : 'PM'}`;
      const lignes = [
        ['section', 'Données', 'table'],
        publiee ? ['item', 'Products', 'table', date, 'products'] : ['vide', 'Sources de données nettoyées et pré-transformées, prêtes à être explorées', 'Publier une table', 'publier'],
        ['section', 'Métriques', 'metric'],
        ['vide', 'Calculs standardisés avec des dimensions connues', 'Nouvelle métrique', 'metrique'],
        ['section', 'Extraits SQL', 'snippet'],
        ['vide', 'Des morceaux de code réutilisables qui vous font gagner du temps', 'Nouvel extrait de code', 'extrait'],
      ];
      virt.innerHTML = '';
      const H = 44;
      virt.style.height = (lignes.length * H) + 'px';
      lignes.forEach((l, i) => {
        const p = porteur.cloneNode(true); p.dataset.index = i; p.style.transform = `translateY(${i * H}px)`;
        const r = $('[role=row]', p); r.classList.add('ill-row-hover'); r.dataset.ill = 'ligne-' + (l[4] || l[1]);
        const cel = $$('[role=gridcell]', r); const coche = r.firstElementChild;
        if (coche && !coche.getAttribute('role')) coche.style.display = 'none';
        const nom = cel[0]; nom.innerHTML = '';
        const f = document.createElement('div'); f.style.cssText = 'display:flex;align-items:center;gap:8px;min-width:0';
        const t = texteTpl.cloneNode(true); t.style.color = ''; t.style.removeProperty('color');
        if (l[0] === 'section') {
          nom.style.paddingLeft = '14px';
          const ch = ico('chevron', 12); ch.style.color = 'var(--mb-color-text-secondary)'; f.appendChild(ch);
          const ic = ico(l[2]); ic.style.color = 'var(--mb-color-brand)'; f.appendChild(ic); t.textContent = l[1]; f.appendChild(t);
          if (l[1] === 'Extraits SQL') { cel[2].appendChild(h('<span style="color:var(--mb-color-text-secondary);letter-spacing:1px">···</span>')); }
        } else if (l[0] === 'vide') {
          nom.style.paddingLeft = '54px';
          t.textContent = l[1]; t.style.color = 'var(--mb-color-text-secondary)'; f.appendChild(t);
          const a = lienTpl.cloneNode(true); a.removeAttribute('href'); a.textContent = l[2]; a.dataset.ill = l[3]; a.classList.add('ill-lien'); f.appendChild(a);
        } else {
          nom.style.paddingLeft = '54px'; r.style.cursor = 'pointer';
          const ic = ico(l[2]); ic.style.color = 'var(--mb-color-brand)'; f.appendChild(ic); t.textContent = l[1]; f.appendChild(t);
          const d = texteTpl.cloneNode(true); d.textContent = l[3]; d.style.color = 'var(--mb-color-text-primary)'; cel[1].appendChild(d);
        }
        nom.appendChild(f);
        virt.appendChild(p);
      });
      zone.appendChild(c);
      return 'ok';
    },

    // ---------------------------------------------------------------- fenêtre « Sélectionnez une table à publier »
    modalPublier(etape) {
      let m = $('.ill-modal-publier');
      if (etape === 'fermer') { if (m) m.remove(); return; }
      if (!m) {
        m = h(TPL.picker); m.classList.add('ill', 'ill-modal-publier');
        const titre = $('h2', m); titre.textContent = 'Sélectionnez une table à publier';
        titre.style.display = 'flex'; titre.style.alignItems = 'center'; titre.style.gap = '12px'; titre.appendChild(ILL.badge());
        const col = (n) => $(`[data-testid=item-picker-level-${n}]`, m);
        $$('[data-testid=picker-item]', col(0)).forEach(it => { if (!/Bases de données/.test(it.textContent)) it.parentElement.style.display = 'none'; else it.parentElement.style.transform = 'translateY(0)'; });
        // la 1re colonne garde « Bases de données » en haut
        const items0 = $$('[data-index]', col(0)); const bdd = items0.find(x => /Bases de données/.test(x.textContent));
        if (bdd) { bdd.parentElement.prepend(bdd); }
        $$('[data-testid=picker-item] a', col(2)).forEach(a => { a.dataset.ill = 'table-' + a.textContent.trim(); });
        $('[data-testid=picker-item] a', col(1)).dataset.ill = 'sample';
        const sec = $('[data-modal-content]', m) || $('section', m);
        const pied = h(`<div class="ill-pied" style="display:flex;justify-content:flex-end;gap:12px;padding:16px 24px;border-top:1px solid var(--mb-color-border);width:100%;box-sizing:border-box;align-self:stretch"></div>`);
        const annuler = h(TPL.btnContour); annuler.dataset.ill = 'annuler'; ILL.libelle(annuler, 'Annuler');
        $$('.mb-mantine-Button-section', annuler).forEach(x => { x.style.display = 'none'; });
        const publier = h(TPL.btnPlein); publier.dataset.ill = 'publier-ok'; ILL.libelle(publier, 'Publier');
        pied.append(annuler, publier); sec.appendChild(pied);
        $$('a[href]', m).forEach(a => a.removeAttribute('href'));
        const fermer = $('button[aria-label]', $('header', m)); if (fermer) fermer.dataset.ill = 'fermer';
        document.body.appendChild(m);
      }
      const col = (n) => $(`[data-testid=item-picker-level-${n}]`, m);
      const sample = $('[data-ill=sample]', m), c2 = col(2), ok = $('[data-ill=publier-ok]', m);
      const actif = (a, on, prim) => { if (on) { a.setAttribute('data-active', 'true'); a.dataset.variant = prim ? 'primary' : 'secondary'; } else { a.removeAttribute('data-active'); a.dataset.variant = 'secondary'; } $$('[data-active]', a).forEach(x => on ? x.setAttribute('data-active', 'true') : x.removeAttribute('data-active')); };
      if (etape === 0) { actif(sample, false); c2.style.visibility = 'hidden'; $$('[data-ill^=table-]', m).forEach(a => actif(a, false)); ok.disabled = true; ok.setAttribute('data-disabled', 'true'); ok.style.opacity = '.45'; }
      if (etape === 1) { actif(sample, true, true); c2.style.visibility = 'visible'; }
      if (etape === 2) { actif(sample, true, false); actif($('[data-ill="table-Products"]', m), true, true); ok.disabled = false; ok.removeAttribute('data-disabled'); ok.style.opacity = ''; }
      return 'ok';
    },
    libelle(btn, t) { const l = $('.mb-mantine-Button-label', btn) || btn; l.textContent = t; },

    // ---------------------------------------------------------------- notification en bas à gauche
    toast(t) {
      $$('.ill-toast').forEach(e => e.remove());
      const e = h(`<div class="ill ill-toast"><span></span><span class="x">×</span></div>`);
      const ok = ico('check', 14); ok.style.color = 'var(--mb-color-success,#84bb4c)'; e.prepend(ok);
      e.children[1].textContent = t; document.body.appendChild(e);
      requestAnimationFrame(() => requestAnimationFrame(() => e.classList.add('on')));
    },
    toastOff() { $$('.ill-toast').forEach(e => { e.classList.remove('on'); setTimeout(() => e.remove(), 300); }); },

    // ---------------------------------------------------------------- onglet « Dépendances » du panneau de la table
    ongletDependances() {
      if ($('[data-ill=onglet-dep]')) return 'deja';
      const liste = $('[role=tablist]'); if (!liste) return 'pas de tablist';
      const tabs = $$('[role=tab]', liste); const der = tabs[tabs.length - 1];
      const t = der.cloneNode(true); t.classList.add('ill'); t.dataset.ill = 'onglet-dep'; t.removeAttribute('id');
      t.removeAttribute('aria-controls'); t.setAttribute('aria-selected', 'false'); t.removeAttribute('data-active'); t.tabIndex = -1;
      const lab = $$('*', t).reverse().find(x => x.children.length === 0 && x.textContent.trim()) || t; lab.textContent = 'Dépendances';
      der.after(t); return 'ok';
    },
    dependances() {
      const liste = $('[role=tablist]'); const tabs = $$('[role=tab]', liste);
      tabs.forEach(t => { const on = t.dataset.ill === 'onglet-dep'; t.setAttribute('aria-selected', on ? 'true' : 'false'); on ? t.setAttribute('data-active', 'true') : t.removeAttribute('data-active'); });
      const panneau = $$('[role=tabpanel]').find(p => p.offsetParent);
      if (panneau) masquer(panneau);
      const g = h(`<div class="ill ill-dep">
        <div class="ill-graphe"><div class="ill-noeud"><div class="typ"></div><div class="nom">Products</div><div class="ut">Utilisé par</div>
        <span class="ill-pilule" data-ill="q13">13 questions</span></div>
        <div class="ill-zoomctl"><span>+</span><span>−</span><span>⤢</span></div></div></div>`);
      const typ = $('.typ', g); typ.appendChild(ico('table', 12)); typ.append('Table');
      const coin = ILL.badge(); coin.classList.add('ill-badge-coin'); $('.ill-graphe', g).appendChild(coin);
      (panneau || liste).after(g);
      return 'ok';
    },
    questions(lst) {
      const g = $('.ill-dep'); if (!g) return 'pas de graphe';
      $('.ill-noeud', g).classList.add('actif'); $('.ill-pilule', g).classList.add('actif'); $('.ill-graphe', g).classList.add('reduit');
      const l = h(`<div class="ill-liste"><h4>Questions qui utilisent Products</h4><div class="rech"></div></div>`);
      const r = $('.rech', l); r.appendChild(ico('search', 14)); r.append('Rechercher');
      for (const [nom, ic] of lst) {
        const q = h(`<div class="q" data-ill="question"><div><b></b><i>Exemples</i></div></div>`);
        $('b', q).textContent = nom; q.prepend(ico(ic, 14)); const e = ico('external', 14); e.classList.add('ext'); q.appendChild(e);
        l.appendChild(q);
      }
      g.appendChild(l); requestAnimationFrame(() => requestAnimationFrame(() => l.classList.add('on')));
      return 'ok';
    },

    // ---------------------------------------------------------------- menu « Plus d'actions » : « Dépublier »
    menuDepublier() {
      const menu = $$('[role=menu]').find(m => m.offsetParent); if (!menu) return 'pas de menu';
      const items = $$('[role=menuitem]', menu); const der = items[items.length - 1];
      const sep = h(`<div class="ill" style="height:1px;margin:4px 0;background:var(--mb-color-border)"></div>`);
      const it = der.cloneNode(true); it.classList.add('ill'); it.dataset.ill = 'depublier'; it.removeAttribute('id');
      const sv = $('svg', it); if (sv) sv.replaceWith(ico('library', 16));
      const lab = $$('*', it).reverse().find(x => x.children.length === 0 && x.textContent.trim()); if (lab) lab.textContent = 'Dépublier';
      der.parentElement.append(sep, it); return 'ok';
    },
    modalDepublier(etape) {
      let m = $('.ill-modal-dep');
      if (etape === 'fermer') { if (m) m.remove(); return; }
      if (!m) {
        m = h(TPL.picker); m.classList.add('ill', 'ill-modal-dep');
        const sec = $('[data-modal-content]', m) || $('section', m);
        sec.style.setProperty('height', 'auto', 'important'); sec.style.setProperty('min-height', '0', 'important'); sec.style.maxHeight = 'none'; $$('.mb-mantine-Modal-body', sec).forEach(x => { x.style.setProperty('height', 'auto', 'important'); x.style.flex = '0 0 auto'; }); sec.style.width = '540px'; sec.style.flex = '0 0 auto';
        const titre = $('h2', m); titre.textContent = 'Dépublier Products ?';
        const corps = $('.mb-mantine-Modal-body', m);
        corps.innerHTML = ''; corps.style.cssText = 'padding:0 24px 24px';
        const p = h(`<div style="font-size:14px;color:var(--mb-color-text-primary);margin-bottom:28px">Cela supprimera ce tableau de la Bibliothèque.</div>`);
        const pied = h(`<div style="display:flex;justify-content:flex-end;align-items:center;gap:20px"></div>`);
        const ann = h(`<span class="ill-lien" style="font-weight:700;font-size:14px">Annuler</span>`);
        const rouge = h(TPL.btnPlein); ILL.libelle(rouge, 'Dépublier cette table'); rouge.dataset.ill = 'depublier-ok';
        rouge.style.setProperty('--button-bg', 'var(--mb-color-error,#ed6e6e)'); rouge.style.setProperty('--button-hover', 'var(--mb-color-error,#ed6e6e)');
        rouge.style.background = 'var(--mb-color-error,#ed6e6e)'; rouge.style.borderColor = 'var(--mb-color-error,#ed6e6e)';
        pied.append(ann, rouge); corps.append(p, pied);
        const fermer = $('button[aria-label]', $('header', m)); if (fermer) fermer.dataset.ill = 'fermer-dep';
        // fenêtre centrée verticalement
        const inner = sec.parentElement; inner.style.alignItems = 'center';
        document.body.appendChild(m);
      }
      if (etape === 'envoi') { const r = $('[data-ill=depublier-ok]', m); r.style.opacity = '.6'; r.setAttribute('data-loading', 'true'); }
      return 'ok';
    },

    // ---------------------------------------------------------------- appli principale : section « Bibliothèque »
    navBibliotheque() {
      if ($('.ill-nav')) return 'deja';
      const nav = $('nav'); if (!nav) return 'pas de nav';
      const donnees = $('[role=section][aria-label="Données"]', nav); const colls = $('[role=section][aria-label="Collections"]', nav);
      if (!donnees || !colls) return 'sections absentes';
      const s = donnees.cloneNode(true); s.classList.add('ill', 'ill-nav'); s.setAttribute('aria-label', 'Bibliothèque');
      const h4 = $('h4', s); h4.textContent = 'Bibliothèque';
      $$('button[aria-label]', s).forEach(b => { b.style.visibility = 'hidden'; });
      const lis = $$('li', s); lis.slice(1).forEach(l => l.remove());
      const li = lis[0]; li.setAttribute('aria-label', 'Données'); li.dataset.ill = 'nav-donnees'; li.setAttribute('aria-selected', 'false');
      const lab = $$('*', li).reverse().find(x => x.children.length === 0 && x.textContent.trim()); if (lab) lab.textContent = 'Données';
      const sv = $('svg', li); if (sv) { const n = ico('libdata', 16); n.setAttribute('class', sv.getAttribute('class') || ''); sv.replaceWith(n); }
      $$('a[href]', s).forEach(a => a.removeAttribute('href'));
      colls.parentElement.insertBefore(s, colls);
      ILL.cacherCollectionDonnees();
      return 'ok';
    },
    cacherCollectionDonnees() {
      const arbre = $('[aria-label=collection-tree]'); if (!arbre) return;
      $$('[role=treeitem]', arbre).forEach(t => { if (t.textContent.trim() === 'Données') masquer(t); });
    },
    navSelection(on) {
      const li = $('[data-ill=nav-donnees]'); if (!li) return;
      const sel = $('nav li[aria-selected=true]:not([data-ill])'), non = $('nav li[aria-selected=false]:not([data-ill])');
      if (on && sel) { li.className = sel.className; li.setAttribute('aria-selected', 'true'); if (!li.dataset.illSel) { li.dataset.illSel = 1; masques.add(li); } $$('nav li[aria-selected=true]:not([data-ill])').forEach(x => { x.dataset.illCls = x.className; x.className = non ? non.className : x.className; }); }
    },
    iconeTableLigne(nom) {
      const main = $('main'); const cel = $$('a, td, div', main).find(e => e.children.length === 0 && e.textContent.trim() === nom);
      if (!cel) return 'absent';
      const ligne = cel.closest('tr') || cel.parentElement.parentElement; const sv = $('svg', ligne);
      if (sv && !sv.dataset.ill) { const n = ico('table', +(sv.getAttribute('width') || 16)); n.setAttribute('class', sv.getAttribute('class') || ''); n.dataset.ill = 1; n.style.color = 'var(--mb-color-brand)'; sv.replaceWith(n); }
      return 'ok';
    },

    // ---------------------------------------------------------------- « Choisissez vos données de départ »
    /** liste courte (menu sous « Données ») : la Bibliothèque passe en premier -> « Products », puis « Parcourir tout » */
    miniSelecteur() {
      const parc = $$('[role=menu] *, [role=dialog] *, .mb-mantine-Popover-dropdown *, .mb-mantine-Menu-dropdown *')
        .find(e => e.children.length === 0 && e.textContent.trim() === 'Parcourir tout');
      if (!parc) return 'pas de liste';
      const dd = parc.closest('.mb-mantine-Popover-dropdown, .mb-mantine-Menu-dropdown, [role=menu], [role=dialog]');
      if ($('.ill-mini', dd)) return 'deja';
      const items = $$('[role=menuitem], button, a, [role=option]', dd).filter(x => x.offsetParent);
      const sample = items.find(x => /Sample Database/.test(x.textContent) && !x.querySelector('[role=menuitem],button,a'));
      if (!sample) return 'pas de Sample Database';
      const p = sample.cloneNode(true); p.classList.add('ill', 'ill-mini'); p.dataset.ill = 'mini-products'; p.removeAttribute('id');
      const lab = $$('*', p).reverse().find(x => x.children.length === 0 && /Sample Database/.test(x.textContent)); if (lab) lab.textContent = 'Products';
      const svs = $$('svg', p); if (svs[0]) { const n = ico('table', 16); n.setAttribute('class', svs[0].getAttribute('class') || ''); svs[0].replaceWith(n); }
      if (svs.length > 1) svs[svs.length - 1].style.visibility = 'hidden';
      sample.before(p);
      items.filter(x => x !== sample && /Sample Database|Nos analyses/.test(x.textContent) && !x.querySelector('[role=menuitem],button,a')).forEach(masquer);
      masquer(sample);
      return 'ok';
    },
    /** fenêtre « Parcourir tout » : Bibliothèque > Données > Products */
    parcourirTout() {
      const m = $$('[role=dialog]').find(d => d.offsetParent && /Choisissez vos données de départ/.test(d.textContent));
      if (!m) return 'pas de fenêtre';
      const col = (n) => $(`[data-testid=item-picker-level-${n}]`, m);
      const c0 = col(0), c1 = col(1); if (!c0 || !c1) return 'colonnes absentes';
      m.classList.add('ill-parc');
      const items0 = $$('[data-index]', c0);
      const actif0 = items0.find(x => $('a[data-active]', x)) || items0[1];
      const modele = items0.find(x => /Bases de données/.test(x.textContent)) || items0[0];
      const nouvel = (src, txt, ic, on, prim) => {
        const n = src.cloneNode(true); n.classList.add('ill'); n.style.transform = ''; n.style.display = '';
        const a = $('a', n); a.removeAttribute('href');
        if (on) { a.setAttribute('data-active', 'true'); a.dataset.variant = prim ? 'primary' : 'secondary'; $$('[data-active]', a).forEach(x => x.setAttribute('data-active', 'true')); }
        else { a.removeAttribute('data-active'); a.dataset.variant = 'secondary'; $$('[data-active]', a).forEach(x => x.removeAttribute('data-active')); }
        const lab = $$('*', n).reverse().find(x => x.children.length === 0 && x.textContent.trim()); if (lab) lab.textContent = txt;
        const sv = $('svg', n); if (sv) { const k = ico(ic, +(sv.getAttribute('width') || 16)); k.setAttribute('class', sv.getAttribute('class') || ''); sv.replaceWith(k); }
        return n;
      };
      // colonne 1 : « Bibliothèque » en tête, sélectionnée
      const lib = nouvel(modele, 'Bibliothèque', 'library', true, false);
      items0[0].parentElement.prepend(lib);
      if (actif0) { const a = $('a', actif0); $$('svg', a).forEach(s => { s.style.color = 'var(--mantine-color-core-brand-text)'; }); a.removeAttribute('data-active'); a.dataset.variant = 'secondary'; $$('[data-active]', a).forEach(x => x.removeAttribute('data-active')); }
      // les éléments de la liste virtuelle sont positionnés : on les remet dans le flux
      $$('[data-index]', c0).forEach(x => { x.style.position = 'relative'; x.style.transform = 'none'; x.style.top = '0'; });
      // colonne 2 : « Données » ; colonne 3 : « Products »
      const it1 = $$('[data-index]', c1); const m1 = it1[0];
      it1.forEach(masquer);
      const don = nouvel(m1, 'Données', 'libdata', true, false); don.style.position = 'relative'; m1.parentElement.prepend(don);
      let c2 = col(2);
      if (!c2) { c2 = c1.cloneNode(true); c2.classList.add('ill'); c2.dataset.testid = 'item-picker-level-2'; $$('[data-index]', c2).forEach(x => x.remove()); c1.after(c2); }
      else $$('[data-index]', c2).forEach(masquer);
      const cont2 = $('[data-testid=scroll-container] > div > div', c2) || c2;
      const pr = nouvel(m1, 'Products', 'table', false); pr.style.position = 'relative'; $$('[data-position=right]', pr).forEach(x => { x.style.visibility = 'hidden'; }); pr.style.display = ''; cont2.prepend(pr);
      c2.style.display = ''; c2.style.visibility = 'visible';
      return 'ok';
    },

    // ---------------------------------------------------------------- application automatique (avant la peinture)
    /** drapeaux : { biblio: null|'vide'|'publiee', nav, ongletDep, mini, parcourir, redirStudio, iconeCollection } ;
     *  un MutationObserver réapplique l'illustration dès que la page réelle correspondante apparaît */
    auto(drapeaux) {
      window.ILL_AUTO = Object.assign(window.ILL_AUTO || {}, drapeaux);
      if (window.__illObs) return;
      let occupe = false;
      const tour = () => {
        if (occupe) return; occupe = true;
        try {
          const A = window.ILL_AUTO, p = location.pathname;
          if (A.redirStudio && /^\/data-studio\/?(guide)?$/.test(p)) { ILL.aller('/data-studio/data'); }
          if (A.biblio && p === '/data-studio/library' && !$('.ill-biblio') && texte(document.body, /^Mettez plus d.ordre dans vos analyses$/)) ILL.bibliotheque(A.biblio === 'publiee');
          if (A.ongletDep && /\/data-studio\/data\/.*\/table\//.test(p) && $('[role=tablist]') && !$('[data-ill=onglet-dep]')) ILL.ongletDependances();
          if (!p.startsWith('/data-studio')) ILL.cacherCollectionDonnees();
          if (A.nav && !p.startsWith('/data-studio') && $('nav [role=section][aria-label="Données"]')) { if (!$('.ill-nav')) ILL.navBibliotheque(); ILL.cacherCollectionDonnees(); }
          if (A.iconeCollection && p.startsWith('/collection/')) ILL.iconeTableLigne('Products');
          if (A.mini && !$('.ill-mini')) ILL.miniSelecteur();
          if (A.parcourir && !$('[role=dialog] .ill')) ILL.parcourirTout();
        } catch (e) { console.log('ILL.auto', e); }
        occupe = false;
      };
      window.__illObs = new MutationObserver(tour);
      window.__illObs.observe(document.body, { childList: true, subtree: true });
      tour();
    },
  };
  window.ILL = ILL;
})();
