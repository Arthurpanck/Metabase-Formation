/* Exercice : une mission, trois niveaux d'aide, la doc et le passage vidéo de l'étape, la fenêtre flottante. */
(function () {
  'use strict';
  const M = window.FMB;
  const { C, Etat, esc, sec, mmss, param, parId, lecons, duParcours, cleMission, missionReussie, urlLecon, urlExercice, urlDoc,
    urlEmbed, suivante, marque, boutonMetabase, brancherMetabase, adresseMetabase, ouvrirMetabase, brancherRecherche, groupeRadio, majRadios, ICO } = M;
  const $ = (id) => document.getElementById(id);
  const zone = $('mission'); // suivi même quand la mission est déplacée dans la fenêtre flottante

  const l = parId[param('id')] || lecons[0];
  const nM = l.missions.length;
  const iM = Math.min(Math.max(parseInt(param('m') || '1', 10) - 1, 0), nM - 1);
  const m = l.missions[iM];
  const CLE = cleMission(l, iM);
  const compacte = param('vue') === 'compacte';
  const estQuiz = Array.isArray(m.reponse) || !m.etapes.length;
  const N = m.etapes.length;
  const titreCourt = M.titreCourt(l);
  document.title = m.titre + ' · ' + titreCourt + ' · Formation Metabase';
  const P = M.ajusterParcours(l);

  const NIVEAUX = C.aides.filter((a) => a.id !== 'sans');
  const niveau = () => { const a = Etat.get().aide; return NIVEAUX.some((n) => n.id === a) ? a : (Etat.get().aide_avant || 'pas'); };

  /* ---------- état de la mission (partagé avec la pop-up via localStorage) ---------- */
  const local = { reponse: '', choix: {}, verdict: null, msg: '', parQ: {} };
  const etatM = () => Object.assign({ etape: 0, indices: 0, ouvert: false }, Etat.get().etapes[CLE] || {});
  const majM = (maj) => Etat.modifier((s) => { s.etapes[CLE] = Object.assign(etatM(), maj); });

  /* ---------- en-tête ---------- */
  function entete() {
    if (compacte) { $('entete').remove(); return; }
    $('entete').classList.add('entete-exo');
    $('barre').innerHTML = marque(false) + '<span class="sep" aria-hidden="true"></span>' +
      '<a class="retour" href="' + esc(urlLecon(l)) + '">' + ICO.gauche + '<span>Leçon : ' + esc(titreCourt) + '</span></a><span class="espace"></span>' +
      (estQuiz ? '' : '<div class="niveaux" role="radiogroup" aria-label="Niveau d’aide" id="niveaux">' + NIVEAUX.map((n) => '<button type="button" role="radio" data-val="' + n.id + '">' + esc(n.titre) + '</button>').join('') + '</div>') +
      '<button type="button" class="btn btn-contour" id="flotter">' + ICO.flottant + '<span class="lib">Fenêtre flottante</span></button>' + boutonMetabase();
    brancherMetabase($('barre'));
    if ($('niveaux')) groupeRadio($('niveaux'), choisirNiveau);
    $('flotter').addEventListener('click', detacher);
  }
  function choisirNiveau(v) { Etat.set({ aide: v }); majM({ ouvert: false, indices: 0 }); rendre(); }

  /* ---------- doc et vidéo de l'étape ---------- */
  function docMission() {
    const d = l.doc || (l.documentation && l.documentation[0]) || {};
    return { titre: d.titre, extrait: d.extrait, chemin: d.chemin, ancre: d.ancre, t: sec(m.video_t), lbl: 'toute la mission' };
  }
  function docEtape(i, lbl) {
    const e = m.etapes[i]; if (!e) return docMission();
    const d = e.doc || (m.documentation && m.documentation[0]) || {};
    return { titre: d.titre, extrait: d.extrait, chemin: d.chemin, ancre: d.ancre, t: e.t != null ? e.t : sec(m.video_t), phase: e.phase, lbl: lbl };
  }
  function docCourante() {
    const st = etatM(), nv = niveau();
    if (estQuiz) return docMission();
    if (nv === 'auto') return st.indices > 0 ? docEtape(st.indices - 1, 'indice ' + st.indices) : docMission();
    return st.etape < N ? docEtape(st.etape, 'étape ' + (st.etape + 1)) : docMission();
  }
  const titrePassage = (t, phase) => {
    const ph = l.phases || [];
    const p = (phase != null && ph[phase]) || ph.find((x) => t >= x.debut && t < x.fin);
    return mmss(t) + (p ? ' · ' + p.titre : '');
  };

  let lecteur = null, pret = false, tCourant = null;
  function majPanneau() {
    if (compacte) return;
    const d = docCourante();
    $('doc-etape').innerHTML = '<p class="k">La doc · ' + esc(d.lbl) + '</p>' +
      '<h2>' + esc(d.titre || 'Documentation de la leçon') + '</h2>' +
      (d.extrait ? '<p class="ext">' + esc(d.extrait) + '</p>' : '') +
      '<a class="lire" href="' + esc(urlDoc(d)) + '" target="doc">Lire la page complète ' + ICO.ext + '</a>';
    $('video-k').textContent = 'Revoir dans la vidéo · ' + d.lbl;
    $('legende').textContent = titrePassage(d.t, d.phase);
    if (tCourant === d.t) return;
    tCourant = d.t;
    if (lecteur && pret) { lecteur.seek(d.t).catch(() => {}); return; }
    $('mini').src = urlEmbed(l, d.t);
    brancherLecteur();
  }
  function brancherLecteur() {
    if (!window.PeerTubePlayer || lecteur) return;
    try { lecteur = new window.PeerTubePlayer($('mini')); lecteur.ready.then(() => { pret = true; }).catch(() => { pret = false; }); } catch (e) { lecteur = null; }
  }

  /* ---------- vérification ---------- */
  // Lit un nombre écrit à la française (1 510 621,68) ou à l'anglaise (1,510,621.68), avec ou sans symbole.
  function nombre(a) {
    let x = String(a).trim().replace(/[\s\u00a0\u202f€$%]/g, '');
    if (!/^-?[\d.,]+$/.test(x)) return null;
    const v = x.lastIndexOf(','), p = x.lastIndexOf('.');
    if (v >= 0 && p >= 0) {                                   // les deux : le dernier est le séparateur décimal
      const dec = v > p ? ',' : '.', mil = dec === ',' ? '.' : ',';
      x = x.split(mil).join('').replace(dec, '.');
    } else if (v >= 0 || p >= 0) {
      const sep = v >= 0 ? ',' : '.', n = x.split(sep).length - 1;
      if (n > 1 || /^-?\d{1,3}[.,]\d{3}$/.test(x)) x = x.split(sep).join(''); // séparateur de milliers
      else x = x.replace(sep, '.');                                          // virgule ou point décimal
    }
    return /^-?\d+(\.\d+)?$/.test(x) ? parseFloat(x) : null;
  }
  const egal = (x, y) => Math.abs(x - y) < 1e-6;
  function evalNombre(r, err, saisie) {
    const a = String(saisie || '').trim();
    if (!a) return null;
    const x = nombre(a), att = nombre(r.attendu);
    if (x != null && att != null ? egal(x, att) : a.toLowerCase() === String(r.attendu).toLowerCase()) return { ok: true };
    const k = Object.keys(err || {}).find((cle) => { const y = nombre(cle); return x != null && y != null ? egal(x, y) : cle.toLowerCase() === a.toLowerCase(); });
    if (k) return { ok: false, msg: err[k] };
    if (x != null && att != null && !Number.isInteger(x) && Math.abs(x - att) < 1) return { ok: false, msg: C.messages.erreur_decimales };
    return { ok: false, msg: C.messages.erreur_generique };
  }
  function evalChoix(r, err, pick) {
    if (pick == null) return null;
    return pick === r.attendu ? { ok: true } : { ok: false, msg: (err || {})[String(pick)] || C.messages.erreur_choix };
  }
  function verifier() {
    if (Array.isArray(m.reponse)) {
      let tout = true, unAuMoins = false;
      local.parQ = {};
      m.reponse.forEach((q, k) => {
        const v = evalChoix(q, (m.erreurs || [])[k], local.choix[k]);
        local.parQ[k] = v; if (!v || !v.ok) tout = false; if (v) unAuMoins = true;
      });
      if (!unAuMoins) return;
      local.verdict = tout ? 'ok' : 'ko';
      local.msg = tout ? '' : 'Certaines réponses ne sont pas justes : relis les remarques sous les questions.';
    } else {
      const v = m.reponse.type === 'choix' ? evalChoix(m.reponse, m.erreurs, local.choix[0]) : evalNombre(m.reponse, m.erreurs, local.reponse);
      if (!v) return;
      local.verdict = v.ok ? 'ok' : 'ko'; local.msg = v.msg || '';
    }
    if (local.verdict === 'ok') Etat.modifier((s) => { s.reussies[CLE] = true; s.vues[l.id] = true; });
    rendre();
    const z = zone.querySelector('.ok .btn, .ko');
    if (z && local.verdict === 'ok') z.focus();
  }

  const parcoursFini = () => { const st = Etat.get(); return duParcours(P).every((x) => M.leconFaite(st, x)); };

  /* ---------- rendu de la mission ---------- */
  function blocQuestion(q, k, multi) {
    const v = multi ? local.parQ[k] : null;
    if (q.type === 'choix') {
      return '<fieldset class="options"><legend>' + esc(q.question) + '</legend>' + q.options.map((o, i) => {
        const cl = v && local.choix[k] === i ? (v.ok ? ' juste' : ' faux') : '';
        return '<label class="option' + cl + '"><input type="radio" name="q' + k + '" data-q="' + k + '" value="' + i + '"' + (local.choix[k] === i ? ' checked' : '') + '> ' + esc(o) + '</label>';
      }).join('') + (v && !v.ok ? '<p class="ko verdict-q">' + esc(v.msg) + '</p>' : '') + '</fieldset>';
    }
    return '<label class="q" for="rep">' + esc(q.question) + '</label><div class="saisie"><input id="rep" type="text" inputmode="decimal" autocomplete="off" placeholder="Ta réponse" value="' + esc(local.reponse) + '"><button type="button" class="btn btn-rouge" data-verifier>Vérifier</button></div>';
  }
  function carteVerif() {
    const qs = Array.isArray(m.reponse) ? m.reponse : [m.reponse];
    const multi = Array.isArray(m.reponse);
    const avecBouton = multi || m.reponse.type === 'choix';
    const s = suivante(l);
    const apres = iM < nM - 1 ? { href: urlExercice(l, iM + 1), t: 'Mission suivante' } : (s ? { href: urlLecon(s), t: 'Leçon suivante' } : { href: 'index.html', t: 'Retour à l’accueil', fin: true });
    return '<div class="carte-verif"><p class="k">' + (multi ? 'Le quiz' : 'Vérifie ton résultat') + '</p>' +
      qs.map((q, k) => blocQuestion(q, k, multi)).join('') +
      (avecBouton ? '<div class="boutons-etape"><button type="button" class="btn btn-rouge" data-verifier>Vérifier</button></div>' : '') +
      (local.verdict === 'ko' && local.msg ? '<p class="ko" tabindex="-1" role="alert" style="margin-top:12px">' + esc(local.msg) + '</p>' : '') +
      (local.verdict === 'ok' ? '<div class="ok" role="status"><span>' + esc(apres.fin && parcoursFini() ? C.messages.parcours_fini.replace("{parcours}", M.parcoursDe(P).libelle.toLowerCase()) : C.messages.bravo) + '</span><span class="espace"></span><a class="btn btn-rouge" data-nav href="' + esc(compacte && iM < nM - 1 ? apres.href + '&vue=compacte' : apres.href) + '"' + (compacte && iM >= nM - 1 ? ' target="formation"' : '') + '>' + esc(apres.t) + ' ' + ICO.fleche + '</a></div>' : '') +
      '</div>';
  }
  function detailEtape(e) {
    // pas à pas : une action par ligne, numérotée (champ « gestes ») ; repli sur le paragraphe « clics »
    const clics = Array.isArray(e.gestes) && e.gestes.length
      ? '<ol class="gestes">' + e.gestes.map((g) => '<li>' + M.texteAvecCode(g) + '</li>').join('') + '</ol>'
      : '<div class="clics">' + M.texteAvecCode(e.clics) + '</div>';
    return clics +
      '<p class="voir"><strong>Tu dois voir :</strong> ' + M.texteAvecCode(e.voir) + '</p>' +
      (e.piege ? '<p class="piege"><strong>Piège :</strong> ' + M.texteAvecCode(e.piege) + '</p>' : '');
  }
  function rendre() {
    const st = etatM(), nv = niveau(), s = Etat.get();
    const etape = Math.min(st.etape, N);
    const puces = nM > 1 ? '<span class="puces-missions" aria-label="Missions de la leçon">' + l.missions.map((x, i) =>
      '<a href="' + esc(urlExercice(l, i)) + (compacte ? '&vue=compacte' : '') + '" class="' + (missionReussie(s, l, i) ? 'reussie' : '') + '"' + (i === iM ? ' aria-current="page"' : '') + ' aria-label="Mission ' + (i + 1) + (missionReussie(s, l, i) ? ', réussie' : '') + '">' + (i + 1) + '</a>').join('') + '</span>' : '';
    let h = '';
    if (compacte || pip) {
      h += '<div class="compact-seul compact-tete">' + (estQuiz ? '' : '<div class="niveaux" role="radiogroup" aria-label="Niveau d’aide" id="niveaux-c">' + NIVEAUX.map((n) => '<button type="button" role="radio" data-val="' + n.id + '">' + esc(n.titre) + '</button>').join('') + '</div>') + '</div>';
    }
    h += '<p class="exo-surtitre"><span>Mission ' + (iM + 1) + ' sur ' + nM + ' · ' + esc(titreCourt) + '</span>' + puces + '</p>' +
      '<h1>' + esc(m.titre) + '</h1><p class="obj">' + esc(m.objectif) + '</p>' +
      (m.pourquoi ? '<p class="pq">' + esc(m.pourquoi) + '</p>' : '') +
      (m.depart ? '<p class="dep"><b>Point de départ :</b> ' + esc(m.depart) + '</p>' : '');

    if (estQuiz) {
      h += carteVerif();
    } else if (nv === 'auto') {
      h += (st.indices ? '<ol class="indices">' + m.etapes.slice(0, st.indices).map((e, i) => '<li><span class="k">Indice ' + (i + 1) + '</span>' + esc(e.texte) + '</li>').join('') + '</ol>' : '') +
        '<button type="button" class="btn btn-contour btn-indice" data-indice' + (st.indices >= N ? ' disabled' : '') + '>' + (st.indices >= N ? 'Plus d’indice' : 'Un indice (' + (st.indices + 1) + '/' + N + ')') + '</button>' +
        carteVerif();
    } else {
      h += '<div class="progression" aria-hidden="true">' + m.etapes.map((e, i) => '<i class="' + (i < etape ? 'f' : i === etape ? 'c' : '') + '"></i>').join('') +
        '<span class="lbl">' + (etape < N ? 'Étape ' + (etape + 1) + ' sur ' + N : 'Étapes terminées') + '</span></div>' +
        '<p class="sr">' + (etape < N ? 'Étape ' + (etape + 1) + ' sur ' + N : 'Toutes les étapes sont faites') + '</p>';
      if (etape > 0) h += '<ol class="etapes-faites" aria-label="Étapes faites">' + m.etapes.slice(0, etape).map((e, i) => '<li><button type="button" data-aller="' + i + '" title="Revenir à cette étape"><span class="coche" aria-hidden="true"></span><span>' + esc(e.texte) + '<span class="sr"> (faite)</span></span></button></li>').join('') + '</ol>';
      if (etape < N) {
        const e = m.etapes[etape];
        const montrer = nv === 'pas' || st.ouvert;
        h += '<div class="carte-etape"><p class="k">Étape ' + (etape + 1) + ' sur ' + N + '</p><h2 tabindex="-1" id="titre-etape">' + esc(e.texte) + '</h2>' +
          (nv === 'indices' ? '<button type="button" class="btn btn-contour montre" data-montre aria-expanded="' + !!st.ouvert + '">' + (st.ouvert ? 'Masquer les clics' : 'Montre-moi') + '</button>' : '') +
          (montrer ? '<div' + (nv === 'indices' ? ' style="margin-top:12px"' : '') + '>' + detailEtape(e) + '</div>' : '') +
          '<div class="boutons-etape"><button type="button" class="btn btn-contour" data-prec' + (etape === 0 ? ' disabled' : '') + '>' + ICO.gauche + 'Précédente</button>' +
          '<button type="button" class="btn btn-rouge" data-suiv>' + (etape === N - 1 ? 'C’est fait, je vérifie' : 'C’est fait, étape suivante') + ' ' + ICO.fleche + '</button></div></div>';
        if (etape < N - 1) h += '<ol class="etapes-avenir" aria-label="Étapes à venir">' + m.etapes.slice(etape + 1).map((x, i) => '<li><span class="rond-num" aria-hidden="true">' + (etape + i + 2) + '</span>' + esc(x.texte) + '</li>').join('') + '</ol>';
      } else {
        h += carteVerif();
      }
    }
    if (compacte || pip) {
      const d = docCourante();
      h += '<div class="compact-seul compact-liens"><a href="' + esc(urlDoc(d)) + '" target="doc">Doc de l’' + (d.lbl.startsWith('étape') ? d.lbl : 'exercice') + ' ' + ICO.ext + '</a>' +
        '<a data-metabase href="#" target="metabase">Ouvrir Metabase ' + ICO.ext + '</a>' +
        (pip ? '<button type="button" class="btn btn-contour" data-ramener>Ramener dans la page</button>' : '') + '</div>';
    }
    zone.innerHTML = h;
    zone.querySelectorAll('.niveaux').forEach((g) => majRadios(g, nv));
    if ($('niveaux')) majRadios($('niveaux'), nv);
    zone.querySelectorAll('[data-metabase]').forEach((a) => { const u = adresseMetabase(false); if (u) a.href = u; a.addEventListener('click', ouvrirMetabase); });
    majPanneau();
  }

  /* ---------- copier un bloc de code (marche aussi dans la fenêtre flottante) ---------- */
  function copier(b) {
    const texte = b.parentNode.querySelector('code').textContent, doc = b.ownerDocument;
    const fini = (ok) => { b.textContent = ok ? 'Copié ✓' : 'Sélectionne et copie (Ctrl + C)'; setTimeout(() => { b.textContent = 'Copier'; }, 2500); };
    const repli = () => {
      const sel = doc.getSelection(), r = doc.createRange(); r.selectNodeContents(b.parentNode.querySelector('code'));
      sel.removeAllRanges(); sel.addRange(r);
      let ok = false; try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      fini(ok);
    };
    const nav = doc.defaultView && doc.defaultView.navigator;
    if (nav && nav.clipboard && nav.clipboard.writeText) nav.clipboard.writeText(texte).then(() => fini(true), repli); else repli();
  }

  /* ---------- interactions (délégation : marche aussi dans la fenêtre flottante) ---------- */
  let focusApres = null;
  zone.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[data-nav]');
    if (a && pip) { ev.preventDefault(); const href = a.getAttribute('href'); pip.close(); location.href = href; return; }
    const b = ev.target.closest('button'); if (!b || b.disabled) return;
    if (b.hasAttribute('data-copier')) { copier(b); return; }
    const st = etatM();
    if (b.hasAttribute('data-suiv')) { majM({ etape: Math.min(st.etape + 1, N), ouvert: false }); focusApres = st.etape + 1 < N ? '#titre-etape' : '.carte-verif input, .carte-verif [data-verifier]'; }
    else if (b.hasAttribute('data-prec')) { majM({ etape: Math.max(st.etape - 1, 0), ouvert: false }); focusApres = '#titre-etape'; }
    else if (b.dataset.aller != null) { majM({ etape: +b.dataset.aller, ouvert: false }); focusApres = '#titre-etape'; }
    else if (b.hasAttribute('data-montre')) { majM({ ouvert: !st.ouvert }); focusApres = '[data-montre]'; }
    else if (b.hasAttribute('data-indice')) { majM({ indices: Math.min(st.indices + 1, N) }); focusApres = '[data-indice]:not([disabled]), .indices li:last-child'; }
    else if (b.hasAttribute('data-verifier')) { verifier(); return; }
    else if (b.hasAttribute('data-ramener')) { if (pip) pip.close(); return; }
    else if (b.getAttribute('role') === 'radio') { choisirNiveau(b.dataset.val); focusApres = '.niveaux [aria-checked="true"]'; }
    else return;
    rendre();
    if (focusApres) { const f = zone.querySelector(focusApres); if (f) f.focus(); focusApres = null; }
  });
  zone.addEventListener('input', (ev) => {
    if (ev.target.id === 'rep') { local.reponse = ev.target.value; local.verdict = null; }
  });
  zone.addEventListener('change', (ev) => {
    if (ev.target.dataset.q != null) { local.choix[+ev.target.dataset.q] = +ev.target.value; local.verdict = null; local.parQ = {}; rendre(); const r = zone.querySelector('input[name="q' + ev.target.dataset.q + '"]:checked'); if (r) r.focus(); }
  });
  zone.addEventListener('keydown', (ev) => {
    if (ev.target.id === 'rep' && ev.key === 'Enter') { ev.preventDefault(); verifier(); }
    if (ev.key === 'Escape') ev.stopPropagation();
  });
  /* la pop-up et la page restent synchrones */
  window.addEventListener('storage', (ev) => { if (ev.key === Etat.cle) rendre(); });

  /* ---------- fenêtre flottante (Document Picture-in-Picture, repli en pop-up) ---------- */
  let pip = null;
  const dansCadre = (() => { try { return window.top !== window; } catch (e) { return true; } })();
  function info(txt, html) { const p = $('info-fenetre'); p.hidden = !txt; if (html) p.innerHTML = txt; else p.textContent = txt || ''; }
  async function detacher() {
    if (pip) { pip.focus(); return; }
    if ('documentPictureInPicture' in window && !dansCadre) {
      try {
        pip = await window.documentPictureInPicture.requestWindow({ width: 420, height: 680 });
        document.querySelectorAll('style, link[rel=stylesheet]').forEach((n) => {
          const c = n.cloneNode(true);
          if (c.href) c.href = n.href; /* URL absolue : la fenêtre n'a pas d'adresse de base */
          pip.document.head.append(c);
        });
        const base = pip.document.createElement('base'); base.href = location.href; pip.document.head.prepend(base);
        pip.document.title = 'Mission · Formation Metabase';
        pip.document.body.classList.add('vue-compacte');
        pip.document.body.append(zone);
        $('vide-pip').hidden = false; info('');
        rendre();
        const f = zone.querySelector('#titre-etape, h1'); if (f) f.focus();
        pip.addEventListener('pagehide', () => {
          $('emplacement').prepend(zone);
          $('vide-pip').hidden = true; pip = null; rendre();
          const fl = $('flotter'); if (fl) fl.focus();
        });
        return;
      } catch (e) { pip = null; info('La fenêtre flottante a été refusée par le navigateur : la mission s’ouvre dans une petite fenêtre à part.'); }
    }
    if (dansCadre) {
      info('La formation est affichée dans un cadre : la fenêtre flottante n’y est pas permise. <a href="' + esc(location.href) + '" target="_blank" rel="noopener">Ouvrir la formation dans un onglet ' + ICO.ext + '</a>', true);
    }
    const w = 440, hgt = Math.min(screen.availHeight || 900, 900);
    const url = urlExercice(l, iM) + '&vue=compacte';
    const pop = window.open(url, 'formation-mission', 'popup,width=' + w + ',height=' + hgt + ',left=' + Math.max(0, (screen.availWidth || w) - w) + ',top=0');
    if (!pop) {
      info('Le navigateur a bloqué la fenêtre. Autorise les fenêtres pop-up pour ce site (icône à droite de la barre d’adresse), ou place cet onglet et celui de Metabase côte à côte : Windows + ← sur l’un, Windows + → sur l’autre.');
    } else if (!('documentPictureInPicture' in window)) {
      info('Ton navigateur ne garde pas cette fenêtre au premier plan. Astuce : Windows + ← sur Metabase, Windows + → sur la mission.');
    }
  }
  $('ramener').addEventListener('click', () => { if (pip) pip.close(); });

  /* ---------- démarrage ---------- */
  if (compacte) {
    document.body.classList.add('vue-compacte');
    $('page').replaceWith(zone); zone.setAttribute('role', 'main');
    window.name = window.name || 'formation-mission';
  } else {
    $('loupe').outerHTML = ICO.loupe;
    brancherRecherche($('q'), $('resultats'));
    $('note-video').textContent = C.messages.note_video;
  }
  entete();
  if (!estQuiz) Etat.modifier((s) => { s.vues[l.id] = true; });
  rendre();
})();
