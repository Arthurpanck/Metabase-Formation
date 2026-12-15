/* Formation Metabase — fonctions communes (aucun contenu de formation ici : tout vient de donnees/*.js). */
(function () {
  'use strict';
  const F = window.FORMATION, C = window.CONFIG;
  const CLE = 'formation-metabase';

  /* ---------- état gardé dans le navigateur ---------- */
  const defaut = () => ({ parcours: 'debutant', aide: 'pas', vues: {}, reussies: {}, etapes: {}, metabase_url: '' });
  function lire() {
    try { return Object.assign(defaut(), JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) { return defaut(); }
  }
  const Etat = {
    get: lire,
    set(maj) { const s = Object.assign(lire(), maj); try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} return s; },
    modifier(fn) { const s = lire(); fn(s); try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} return s; },
    cle: CLE
  };

  /* ---------- outils ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sec = (t) => { if (typeof t === 'number') return t; const p = String(t).split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + (p[1] || 0); };
  const mmss = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const duree = (s) => { const m = Math.round(s / 60); const h = Math.floor(m / 60); return h ? h + ' h ' + String(m % 60).padStart(2, '0') : m + ' min'; };
  const dureeMin = (t) => { const s = sec(t); return Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0'); };
  const param = (k) => new URLSearchParams(location.search).get(k);

  /* ---------- données ---------- */
  const lecons = F.lecons;
  const parId = Object.fromEntries(lecons.map((l) => [l.id, l]));
  // Parcours cumulatifs : débutant ⊂ intermédiaire ⊂ avancé, toujours dans l'ordre de la formation.
  const RANG = { debutant: 1, intermediaire: 2, avance: 3 };
  const duParcours = (p) => lecons.filter((l) => RANG[l.niveau_parcours] <= (RANG[p] || 1));
  // le parcours choisi s'il contient la leçon, sinon le plus petit parcours qui la contient
  const parcoursPour = (l) => { const p = Etat.get().parcours; return RANG[l.niveau_parcours] <= (RANG[p] || 0) ? p : l.niveau_parcours; };
  const ajusterParcours = (l) => { const p = parcoursPour(l); if (Etat.get().parcours !== p) Etat.set({ parcours: p }); return p; };
  const parcoursDe = (id) => C.parcours.find((p) => p.id === id) || C.parcours[0];
  const aideDe = (id) => C.aides.find((a) => a.id === id) || C.aides[0];
  const dureeParcours = (p) => duParcours(p).reduce((a, l) => a + sec(l.video.duree), 0);
  function modules(p) {
    const out = [];
    duParcours(p).forEach((l) => {
      let m = out[out.length - 1];
      if (!m || m.nom !== l.module) { m = { nom: l.module, num: l.module.split('·')[0].trim(), titre: l.module.split('·').slice(1).join('·').trim(), lecons: [] }; out.push(m); }
      m.lecons.push(l);
    });
    return out;
  }
  const titreCourt = (l) => l.video.titre.split(' : ')[0].replace(/ dans (un tableau de bord )?Metabase/, (m0, tdb) => tdb ? ' dans un tableau de bord' : '').trim();
  const cleMission = (l, i) => l.id + '#' + i;
  const missionReussie = (s, l, i) => !!s.reussies[cleMission(l, i)];
  const leconFaite = (s, l) => !!s.vues[l.id] && (s.aide === 'sans' || l.missions.every((m, i) => missionReussie(s, l, i)));
  const leconCommencee = (s, l) => !!s.vues[l.id] || l.missions.some((m, i) => missionReussie(s, l, i));
  const exercicesActifs = () => Etat.get().aide !== 'sans';

  /* ---------- liens ---------- */
  const urlLecon = (l) => 'lecon.html?id=' + encodeURIComponent(l.id);
  const urlExercice = (l, i) => 'exercice.html?id=' + encodeURIComponent(l.id) + '&m=' + (i + 1);
  function urlDoc(d) {
    if (!d || !d.chemin) return C.doc_racine + 'index.html';
    return C.doc_racine + d.chemin.replace(/^doc_fr\//, '') + (d.ancre ? '#' + d.ancre : '');
  }
  function urlEmbed(l, debut, extra) {
    const p = l.video.peertube;
    const q = new URLSearchParams(Object.assign({ api: '1', title: '0', warningTitle: '0', peertubeLink: '0', p2p: '0' }, extra || {}));
    if (debut) q.set('start', String(Math.floor(debut)));
    return p.embed + '?' + q.toString();
  }
  function suivante(l) { const ls = duParcours(parcoursPour(l)); const i = ls.indexOf(l); return ls[i + 1] || null; }
  function precedente(l) { const ls = duParcours(parcoursPour(l)); const i = ls.indexOf(l); return i > 0 ? ls[i - 1] : null; }

  /* ---------- Metabase : toujours le même onglet nommé ---------- */
  function adresseMetabase(demander) {
    const s = Etat.get();
    let url = s.metabase_url || C.metabase_url || '';
    if (!url && demander) {
      url = (window.prompt('Adresse de ton Metabase (par exemple https://metabase.mon-service.fr) :', '') || '').trim();
      if (url) Etat.set({ metabase_url: url });
    }
    return url;
  }
  function ouvrirMetabase(ev) {
    const url = adresseMetabase(true);
    if (!url) { if (ev) ev.preventDefault(); return; }
    if (ev && ev.currentTarget && ev.currentTarget.tagName === 'A') { ev.currentTarget.href = url; return; }
    window.open(url, 'metabase');
  }
  function brancherMetabase(racine) {
    (racine || document).querySelectorAll('[data-metabase]').forEach((a) => {
      const url = adresseMetabase(false);
      if (url) a.href = url;
      a.target = 'metabase';
      a.rel = 'noopener';
      a.addEventListener('click', ouvrirMetabase);
    });
  }

  /* ---------- en-tête commun ---------- */
  const ICO = {
    livre: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/></svg>',
    fleche: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    gauche: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    ext: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    loupe: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    flottant: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><rect x="12" y="12" width="6" height="5" rx="1" fill="currentColor"/></svg>'
  };
  function marque(condense) {
    return '<a class="marque" href="index.html" aria-label="Accueil de la formation">' +
      '<img class="logo-mdl" src="assets/img/metropole-de-lyon.png" alt="Métropole de Lyon">' +
      '<span class="sep" aria-hidden="true"></span>' +
      '<img class="logo-mb" src="assets/img/metabase.svg" alt="">' +
      '<span class="nom' + (condense ? ' cond' : '') + '">Formation Metabase</span></a>';
  }
  const boutonMetabase = () => '<a class="btn btn-mb" data-metabase href="#">Ouvrir Metabase ' + ICO.ext + '</a>';
  const lienDoc = () => '<a class="lien-doc" href="' + esc(C.doc_racine) + 'index.html" target="doc">' + ICO.livre + 'Documentation</a>';

  /* ---------- texte avec code : les lignes de SQL deviennent un bloc à copier ---------- */
  const ligneProse = (x) => /^[A-ZÀÂÇÉÈÊÎÔÛ][a-zàâçéèêëîïôûùüÿœ’']/.test(x.trim()) && !/^--/.test(x.trim());
  function texteAvecCode(s) {
    const lignes = String(s || '').split('\n');
    if (lignes.length < 2) return esc(s);
    let html = '', code = [];
    const vider = () => {
      if (!code.length) return;
      html += '<span class="bloc-code"><pre tabindex="0" aria-label="Code à recopier"><code>' + esc(code.join('\n')) + '</code></pre>' +
        '<button type="button" class="btn-copier" data-copier>Copier</button></span>';
      code = [];
    };
    lignes.forEach((x, i) => {
      if (i === 0 || (ligneProse(x) && x.trim())) { vider(); html += (i ? ' ' : '') + esc(x.trim()); }
      else if (x.trim()) code.push(x.replace(/\s+$/, ''));
    });
    vider();
    return html;
  }

  /* ---------- recherche dans la doc (donnees/recherche.js) ---------- */
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ');
  let index = null;
  function chercher(q, n) {
    const R = window.RECHERCHE; if (!R) return [];
    if (!index) index = R.entrees.map((e) => ({ e, t: norm(e[1]), s: norm(e[2]), x: norm(e[4]) }));
    const mots = norm(q).split(/[^a-z0-9]+/).filter((m) => m.length > 1);
    if (!mots.length) return [];
    const res = [];
    for (const it of index) {
      let score = 0, ok = true;
      for (const m of mots) {
        const inS = it.s.includes(m), inT = it.t.includes(m), inX = it.x.includes(m);
        if (!inS && !inT && !inX) { ok = false; break; }
        score += (inS ? 6 : 0) + (inT ? 4 : 0) + (inX ? 1 : 0);
      }
      if (ok) res.push([score + (it.e[3] ? 0 : 1) - R.pages[it.e[0]].split('/').length * 0.1, it.e]);
    }
    res.sort((a, b) => b[0] - a[0]);
    return res.slice(0, n || 8).map((r) => ({ chemin: 'doc_fr/' + R.pages[r[1][0]], titre: r[1][1], section: r[1][2], ancre: r[1][3], extrait: r[1][4] }));
  }
  function brancherRecherche(input, liste) {
    let minuterie = null;
    const afficher = () => {
      const q = input.value.trim();
      if (q.length < 2) { liste.hidden = true; liste.innerHTML = ''; return; }
      const r = chercher(q, 8);
      liste.innerHTML = r.length ? r.map((d) => '<li><a href="' + esc(urlDoc(d)) + '" target="doc"><span class="p">' + esc(d.titre) + '</span><span class="s">' + esc(d.section || d.titre) + '</span>' + (d.extrait ? '<span class="x">' + esc(d.extrait.slice(0, 110)) + (d.extrait.length > 110 ? '…' : '') + '</span>' : '') + '</a></li>').join('')
        : '<li class="rien">Rien trouvé. Essaie un autre mot, ou ouvre la documentation complète.</li>';
      liste.hidden = false;
    };
    input.addEventListener('input', () => { clearTimeout(minuterie); minuterie = setTimeout(afficher, 120); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { const a = liste.querySelector('a'); if (a) { e.preventDefault(); a.focus(); } }
      if (e.key === 'Escape') { input.value = ''; afficher(); }
    });
    liste.addEventListener('keydown', (e) => {
      const as = [...liste.querySelectorAll('a')], i = as.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && i < as.length - 1) { e.preventDefault(); as[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? as[i - 1] : input).focus(); }
      if (e.key === 'Escape') { input.focus(); }
    });
  }

  /* ---------- groupe de boutons radio accessible (flèches du clavier) ---------- */
  function groupeRadio(groupe, onChoix) {
    const items = () => [...groupe.querySelectorAll('[role="radio"]')];
    groupe.addEventListener('click', (e) => { const b = e.target.closest('[role="radio"]'); if (b) onChoix(b.dataset.val); });
    groupe.addEventListener('keydown', (e) => {
      const its = items(), i = its.indexOf(document.activeElement);
      if (i < 0) return;
      let j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % its.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + its.length) % its.length;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onChoix(its[i].dataset.val); return; }
      if (j != null) { e.preventDefault(); onChoix(its[j].dataset.val); const n = items()[j]; if (n) n.focus(); }
    });
  }
  function majRadios(groupe, val) {
    groupe.querySelectorAll('[role="radio"]').forEach((b) => {
      const on = b.dataset.val === val;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }

  window.FMB = {
    F, C, Etat, esc, sec, mmss, duree, dureeMin, param, lecons, parId, duParcours, parcoursPour, ajusterParcours, parcoursDe, aideDe, dureeParcours, modules,
    titreCourt, cleMission, missionReussie, leconFaite, leconCommencee, exercicesActifs, urlLecon, urlExercice, urlDoc, urlEmbed,
    suivante, precedente, ouvrirMetabase, brancherMetabase, adresseMetabase, ICO, marque, boutonMetabase, lienDoc,
    chercher, brancherRecherche, groupeRadio, majRadios, texteAvecCode
  };
})();
