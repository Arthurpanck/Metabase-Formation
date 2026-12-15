/* Leçon : vidéo PeerTube, chapitres, déroulé, doc, passage à la pratique. */
(function () {
  'use strict';
  const M = window.FMB;
  const { C, Etat, esc, sec, mmss, dureeMin, param, parId, duParcours, parcoursDe, modules, leconFaite, missionReussie,
    urlLecon, urlExercice, urlDoc, urlEmbed, suivante, marque, boutonMetabase, lienDoc, brancherMetabase, ICO } = M;
  const $ = (id) => document.getElementById(id);

  const l = parId[param('id')] || duParcours(Etat.get().parcours)[0] || M.lecons[0];
  if (Etat.get().parcours !== l.niveau_parcours) Etat.set({ parcours: l.niveau_parcours });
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
    const p = parcoursDe(l.niveau_parcours), ls = duParcours(l.niveau_parcours);
    const faites = ls.filter((x) => leconFaite(s, x)).length;
    const mods = modules(l.niveau_parcours);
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

  const docL = l.doc || (l.documentation && l.documentation[0]);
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
      html = '<div class="actions-sans"><a class="grand-bouton" id="lire-doc" href="' + esc(urlDoc(docL)) + '" target="doc"><span class="txt"><span class="t">Lire la documentation de la leçon</span><span class="s">' + esc(docL ? docL.titre : '') + '</span></span><span class="rond">' + ICO.fleche + '</span></a>' +
        (suiv ? '<a class="btn btn-contour" id="suivante" href="' + esc(urlLecon(suiv)) + '">Leçon suivante ' + ICO.fleche + '</a>' : '<a class="btn btn-contour" id="suivante" href="index.html">Fin du parcours : retour à l’accueil ' + ICO.fleche + '</a>') + '</div>';
    }
    $('action').innerHTML = html;
    $('sw').setAttribute('aria-checked', String(exos()));
    ['pratique', 'lire-doc', 'suivante'].forEach((id) => { const e = $(id); if (e) e.addEventListener('click', marquerVue); });
  }

  function principal() {
    const mods = modules(l.niveau_parcours), m = mods.find((x) => x.lecons.includes(l));
    const k = m.lecons.indexOf(l) + 1;
    const acquis = (l.acquis_requis || []).map((id) => parId[id]).filter(Boolean);
    $('lecon').innerHTML =
      '<div class="lecon-tete"><div class="titres"><p class="surtitre">' + esc(m.titre) + ' · leçon ' + k + ' sur ' + m.lecons.length + '</p>' +
      '<h1>' + esc(l.video.titre) + '</h1></div>' +
      '<div class="outils"><span>' + esc(dureeMin(l.video.duree)) + '</span>' +
      '<a href="' + esc(urlDoc(docL)) + '" target="doc">' + ICO.livre + 'Doc de la leçon ' + ICO.ext + '</a>' +
      '<button type="button" class="interrupteur" role="switch" id="sw" aria-checked="' + exos() + '"><span>Exercices</span><span class="rail" aria-hidden="true"></span></button></div></div>' +
      '<p class="concept">' + esc(l.concept) + '</p>' +
      '<div class="video"><iframe id="lecteur" title="Vidéo : ' + esc(l.video.titre) + '" src="' + esc(urlEmbed(l, sec(param('t') || 0))) + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>' +
      '<div class="chapitres" role="group" aria-label="Chapitres de la vidéo">' + l.chapitres.map((c, i) =>
        '<button type="button" class="chapitre" data-t="' + sec(c.t) + '" data-i="' + i + '"><span class="t">' + esc(c.t) + '</span><span class="ti">' + esc(c.titre) + '</span><span class="l">' + esc(c.lien) + '</span></button>').join('') + '</div>' +
      '<div id="action"></div>' +
      '<div class="plus">' +
      '<section aria-labelledby="t-deroule"><h2 id="t-deroule">Le déroulé de la vidéo</h2><ol class="deroule">' + (l.phases || []).filter((p) => p.type !== 'miniature' && p.type !== 'fin').map((p) =>
        '<li data-d="' + p.debut + '" data-f="' + p.fin + '"><button type="button" data-t="' + p.debut + '"><span class="t">' + mmss(p.debut) + '</span><span><span class="ti">' + esc(p.titre) + '</span><span class="ty">' + esc(TYPES[p.type] || p.type) + '</span><span class="r">' + esc(p.resume) + '</span></span></button></li>').join('') + '</ol></section>' +
      '<section aria-labelledby="t-doc"><h2 id="t-doc">La documentation de la leçon</h2><ul class="liste-doc">' + (l.documentation || []).map((d) =>
        '<li><a href="' + esc(urlDoc(d)) + '" target="doc"><span class="k">' + (d.role === 'principale' ? 'Page principale' : 'Pour aller plus loin') + '</span><span class="ti">' + esc(d.titre) + ' ' + ICO.ext + '</span></a></li>').join('') + '</ul>' +
      (acquis.length ? '<p class="acquis">À voir avant : ' + acquis.map((a) => '<a href="' + esc(urlLecon(a)) + '">' + esc(M.titreCourt(a)) + '</a>').join(', ') + '.</p>' : '') +
      '<p class="acquis"><a href="' + esc(l.video.peertube.url) + '" target="_blank" rel="noopener">Voir la vidéo sur PeerTube ' + ICO.ext + '</a></p>' +
      '</section></div>';

    $('sw').addEventListener('click', () => {
      const s2 = Etat.get();
      if (s2.aide === 'sans') Etat.set({ aide: s2.aide_avant || 'pas' }); else Etat.set({ aide: 'sans', aide_avant: s2.aide });
      entete(); nav(); action();
    });
    action();
    aMarquer = marquerVue;
    brancherLecteur();
  }

  /* ---------- lecteur PeerTube ---------- */
  let lecteur = null, pret = false;
  function surligner(pos) {
    let cur = 0;
    document.querySelectorAll('.chapitre').forEach((b, i) => { if (+b.dataset.t <= pos + 0.5) cur = i; });
    document.querySelectorAll('.chapitre').forEach((b, i) => { b.classList.toggle('on', i === cur); b.setAttribute('aria-current', i === cur ? 'true' : 'false'); });
    document.querySelectorAll('.deroule li').forEach((li) => li.classList.toggle('on', pos >= +li.dataset.d && pos < +li.dataset.f));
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
    const b = e.target.closest('.chapitre, .deroule button');
    if (b) aller(+b.dataset.t);
  });

  entete(); nav(); principal();
})();
