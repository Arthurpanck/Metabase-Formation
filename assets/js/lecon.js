/* Leçon : vidéo PeerTube, déroulé minuté (une frise), doc, passage à la pratique. */
(function () {
  'use strict';
  const M = window.FMB;
  const { C, Etat, esc, sec, mmss, dureeMin, param, parId, duParcours, parcoursDe, modules, leconFaite, missionReussie,
    urlLecon, urlExercice, urlDoc, urlEmbed, suivante, marque, boutonMetabase, lienDoc, brancherMetabase, ICO } = M;
  const $ = (id) => document.getElementById(id);

  const l = parId[param('id')] || duParcours(Etat.get().parcours)[0] || M.lecons[0];
  const P = M.ajusterParcours(l);
  document.title = l.video.titre + ' · Formation Metabase';

  const TYPES = { miniature: 'Miniature', introduction: 'Introduction', concept: 'Concept', demonstration: 'Démo', recapitulatif: 'Récap', fin: 'Fin' };
  const exos = () => Etat.get().aide !== 'sans';
  const premiereMission = () => { const s = Etat.get(); const i = l.missions.findIndex((m, k) => !missionReussie(s, l, k)); return i < 0 ? 0 : i; };

  function entete() {
    const ong = exos()
      ? '<nav class="onglets" aria-label="Étapes de la leçon"><a href="' + esc(urlLecon(l)) + '" aria-current="page">1 · Regarder</a><a href="' + esc(urlExercice(l, premiereMission())) + '">2 · Pratiquer</a></nav>'
      : '';
    $('barre').innerHTML = marque(true) + ong + '<span class="espace"></span>' + lienDoc() + boutonMetabase();
    brancherMetabase($('barre'));
  }

  function nav() {
    const s = Etat.get();
    const p = parcoursDe(P), ls = duParcours(P);
    const faites = ls.filter((x) => leconFaite(s, x)).length;
    const mods = modules(P);
    $('nav').innerHTML =
      '<div class="avancee"><div class="t">' + esc(p.libelle) + ' · ' + faites + ' / ' + ls.length + ' leçons</div>' +
      '<div class="jauge" role="progressbar" aria-label="Avancement du parcours" aria-valuemin="0" aria-valuemax="' + ls.length + '" aria-valuenow="' + faites + '"><i style="width:' + Math.round(faites / ls.length * 100) + '%"></i></div></div>' +
      '<ol>' + mods.map((m, k) => {
        const cur = m.lecons.includes(l);
        const fm = m.lecons.filter((x) => leconFaite(s, x)).length;
        return '<li class="mod' + (cur ? ' cur' : '') + '"><button type="button" aria-expanded="' + cur + '" aria-controls="mod-' + k + '"><span class="n">' + esc(m.num) + '</span><span class="nm">' + esc(m.titre) + '</span><span class="c">' + fm + '/' + m.lecons.length + '</span></button>' +
          '<ol class="lecons" id="mod-' + k + '"' + (cur ? '' : ' hidden') + '>' + m.lecons.map((x) =>
            '<li class="' + (x === l ? 'cur' : (leconFaite(s, x) ? 'faite' : '')) + '"><a href="' + esc(urlLecon(x)) + '"' + (x === l ? ' aria-current="page"' : '') + '><span class="pt" aria-hidden="true"></span><span class="nm">' + esc(M.titreCourt(x)) + '</span><span class="d">' + esc(x.video.duree) + '</span>' +
            (leconFaite(s, x) ? '<span class="sr"> (terminée)</span>' : '') + '</a></li>').join('') + '</ol></li>';
      }).join('') + '</ol>';
    $('nav').querySelectorAll('.mod > button').forEach((b) => b.addEventListener('click', () => {
      const ol = document.getElementById(b.getAttribute('aria-controls'));
      const ouvert = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!ouvert)); ol.hidden = ouvert;
    }));
  }

  const marquerVue = () => Etat.modifier((st) => { st.vues[l.id] = true; });
  function action() {
    const s = Etat.get();
    const nm = l.missions.length, i0 = premiereMission();
    const mis = l.missions[i0];
    const suiv = suivante(l);
    const quiz = !l.pratique;
    let html;
    if (exos()) {
      html = '<a class="grand-bouton" id="pratique" href="' + esc(urlExercice(l, i0)) + '"><span class="txt"><span class="t">' +
        (quiz ? 'J’ai compris, je passe au quiz' : 'J’ai compris, je passe à la pratique') + '</span><span class="s">Mission ' + (i0 + 1) + ' sur ' + nm + ' · ' + esc(mis.titre) +
        (missionReussie(s, l, i0) ? ' · déjà réussie' : '') + '</span></span><span class="rond">' + ICO.fleche + '</span></a>';
    } else {
      html = suiv ? '<a class="grand-bouton" id="suivante" href="' + esc(urlLecon(suiv)) + '"><span class="txt"><span class="t">Leçon suivante</span><span class="s">' + esc(M.titreCourt(suiv)) + '</span></span><span class="rond">' + ICO.fleche + '</span></a>'
        : '<a class="grand-bouton" id="suivante" href="index.html"><span class="txt"><span class="t">Fin du parcours</span><span class="s">Retour à l’accueil</span></span><span class="rond">' + ICO.fleche + '</span></a>';
    }
    $('action').innerHTML = html;
    $('sw').setAttribute('aria-checked', String(exos()));
    ['pratique', 'suivante'].forEach((id) => { const e = $(id); if (e) e.addEventListener('click', marquerVue); });
  }

  function principal() {
    const mods = modules(P), m = mods.find((x) => x.lecons.includes(l));
    const k = m.lecons.indexOf(l) + 1;
    const acquis = (l.acquis_requis || []).map((id) => parId[id]).filter(Boolean);
    $('lecon').innerHTML =
      '<div class="lecon-tete"><div class="titres"><p class="surtitre">' + esc(m.titre) + ' · leçon ' + k + ' sur ' + m.lecons.length + ' · ' + esc(dureeMin(l.video.duree)) + '</p>' +
      '<h1 title="' + esc(l.video.titre) + '">' + esc(l.video.titre) + '</h1></div>' +
      '<div class="outils"><button type="button" class="interrupteur" role="switch" id="sw" aria-checked="' + exos() + '"><span>Exercices</span><span class="rail" aria-hidden="true"></span></button></div></div>' +
      '<div class="scene">' +
      '<div class="cadre-video"><div class="video"><iframe id="lecteur" title="Vidéo : ' + esc(l.video.titre) + '" src="' + esc(urlEmbed(l, sec(param('t') || 0))) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div></div>' +
      '<aside class="cote" aria-label="À propos de la vidéo"><div class="cote-infos">' +
      '<p class="k">L’idée clé</p><p class="concept">' + esc(l.concept) + '</p>' +
      '<p class="k">En ce moment dans la vidéo</p><p class="resume-phase" id="resume-phase" aria-live="off"></p>' +
      (acquis.length ? '<p class="acquis">À voir avant : ' + acquis.map((a) => '<a href="' + esc(urlLecon(a)) + '">' + esc(M.titreCourt(a)) + '</a>').join(', ') + '.</p>' : '') +
      '</div><div id="action"></div>' +
      '</aside></div>' +
      frise();

    $('sw').addEventListener('click', () => {
      const s2 = Etat.get();
      if (s2.aide === 'sans') Etat.set({ aide: s2.aide_avant || 'pas' }); else Etat.set({ aide: 'sans', aide_avant: s2.aide });
      entete(); nav(); action();
      document.querySelectorAll('.frise .ms').forEach((x) => { x.hidden = !exos(); });
    });
    action();
    aMarquer = marquerVue;
    brancherLecteur();
  }

  /* ---------- déroulé minuté : une frise horizontale, une case par phase de la vidéo ---------- */
  function frise() {
    const missionsDe = {};
    l.missions.forEach((m, k) => (m.phases || []).forEach((i) => { (missionsDe[i] = missionsDe[i] || []).push(k + 1); }));
    const ph = (l.phases || []).map((p, i) => Object.assign({ i }, p)).filter((p) => p.type !== 'miniature' && p.type !== 'fin');
    return '<div class="frise" role="group" aria-label="Déroulé de la vidéo : clique pour aller au passage">' + ph.map((p) => {
      const ms = missionsDe[p.i] ? '<span class="ms"' + (exos() ? '' : ' hidden') + '>Mission ' + missionsDe[p.i].join(', ') + '</span>' : '';
      return '<button type="button" data-t="' + p.debut + '" data-resume="' + esc(p.resume) + '"><span class="t">' + mmss(p.debut) + '</span>' +
        '<span class="ti">' + esc(p.titre) + '</span><span class="ty">' + esc(TYPES[p.type] || p.type) + ms + '</span></button>';
    }).join('') + '</div>';
  }
  /* ---------- lecteur PeerTube ---------- */
  let lecteur = null, pret = false;
  function surligner(pos) {
    const bs = [...document.querySelectorAll('.frise button')];
    if (!bs.length) return;
    let cur = bs[0];
    bs.forEach((b) => { if (+b.dataset.t <= pos + 0.5) cur = b; });
    bs.forEach((b) => { const on = b === cur; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    const r = document.getElementById('resume-phase');
    if (r) r.innerHTML = '<strong>' + esc(cur.querySelector('.t').textContent + ' · ' + cur.querySelector('.ti').textContent) + '</strong>' + esc(cur.dataset.resume || '');
    // la phase en cours reste visible dans la frise, sans faire défiler la page
    const f = cur.parentNode;
    if (f.scrollWidth > f.clientWidth) {
      const g = cur.offsetLeft - f.offsetLeft, d = g + cur.offsetWidth;
      if (g < f.scrollLeft || d > f.scrollLeft + f.clientWidth) f.scrollLeft = Math.max(0, g - 24);
    }
    majSuite();
  }
  // fondu à droite tant que la frise a encore des phases cachées
  function majSuite() {
    const f = document.querySelector('.frise'); if (!f) return;
    f.classList.toggle('suite', f.scrollLeft + f.clientWidth < f.scrollWidth - 4);
  }
  async function aller(t) {
    surligner(t);
    if (lecteur && pret) { try { await lecteur.seek(t); await lecteur.play(); return; } catch (e) { /* repli */ } }
    $('lecteur').src = urlEmbed(l, t, { autoplay: '1' });
    brancherLecteur();
  }
  let aMarquer = null; // marque la leçon « vue » à 90 % de la vidéo, même après un changement de passage
  function brancherLecteur() {
    surligner(sec(param('t') || 0));
    if (!window.PeerTubePlayer) return;
    try {
      lecteur = new window.PeerTubePlayer($('lecteur'));
      pret = false;
      lecteur.ready.then(() => {
        pret = true;
        const fin = sec(l.video.duree);
        lecteur.addEventListener('playbackStatusUpdate', (e) => {
          surligner(e.position);
          if (aMarquer && e.position > fin * 0.9) { aMarquer(); aMarquer = null; nav(); }
        });
      }).catch(() => { pret = false; });
    } catch (e) { lecteur = null; }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.frise button');
    if (b) aller(+b.dataset.t);
  });

  entete(); nav(); principal();
  const fr = document.querySelector('.frise');
  if (fr) { fr.addEventListener('scroll', majSuite, { passive: true }); window.addEventListener('resize', majSuite); majSuite(); }
})();
