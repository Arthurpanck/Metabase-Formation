/* Accueil : choix du parcours et du niveau d'aide, gardés dans le navigateur. */
(function () {
  'use strict';
  const { C, Etat, esc, duree, dureeParcours, duParcours, parcoursDe, aideDe, urlLecon, leconFaite, leconCommencee, groupeRadio, majRadios, marque, lienDoc, ICO } = window.FMB;
  const $ = (id) => document.getElementById(id);

  $('barre').innerHTML = marque(false) + '<span class="espace"></span>' + lienDoc();
  $('surtitre').textContent = C.accueil.surtitre;
  $('titre').textContent = C.accueil.titre;
  $('presentation').textContent = C.accueil.presentation;
  $('deux-ecrans-titre').textContent = C.accueil.deux_ecrans_titre;
  $('deux-ecrans-texte').textContent = C.accueil.deux_ecrans_texte;
  $('fl').outerHTML = ICO.fleche;

  const MINI = {
    pas: '<span class="mini" aria-hidden="true"><span class="ligne"><span class="pt"></span><i class="n" style="width:62%"></i></span><i style="width:80%;margin-left:15px"></i><i style="width:70%;margin-left:15px"></i><i class="v" style="width:52%;margin-left:15px"></i></span>',
    indices: '<span class="mini" aria-hidden="true"><span class="ligne"><span class="pt"></span><i class="n" style="width:55%"></i><span class="pil"></span></span><span class="ligne"><span class="pt"></span><i class="n" style="width:40%"></i><span class="pil"></span></span><span class="ligne"><span class="pt"></span><i class="n" style="width:62%"></i><span class="pil"></span></span></span>',
    auto: '<span class="mini" aria-hidden="true"><i class="n" style="width:92%"></i><i style="width:70%"></i><span class="pil r" style="margin-left:0"></span></span>',
    sans: '<span class="mini video" aria-hidden="true"><span class="play"></span><span style="flex:1;display:grid;gap:5px"><i style="width:60%"></i><i style="width:90%"></i><i style="width:75%"></i></span></span>'
  };

  $('parcours').innerHTML = C.parcours.map((p) =>
    '<button type="button" class="carte-radio" role="radio" data-val="' + esc(p.id) + '">' +
    '<span class="t">' + esc(p.titre) + ' <span class="d">· ' + duParcours(p.id).length + ' vidéos · ' + esc(duree(dureeParcours(p.id))) + '</span></span>' +
    '<span class="s">' + esc(p.description) + '</span></button>').join('');
  $('aides').innerHTML = C.aides.map((a) =>
    '<button type="button" class="carte-radio" role="radio" data-val="' + esc(a.id) + '">' +
    '<span class="t">' + esc(a.titre) + '</span><span class="s">' + esc(a.description) + '</span>' + (MINI[a.id] || '') + '</button>').join('');

  function maj() {
    const s = Etat.get();
    const p = parcoursDe(s.parcours), a = aideDe(s.aide);
    majRadios($('parcours'), p.id);
    C.parcours.forEach((x) => {
      const b = $('parcours').querySelector('[data-val="' + x.id + '"]'); if (!b) return;
      const ls = duParcours(x.id), n = ls.filter((l) => leconFaite(s, l)).length;
      let el = b.querySelector('.avance'); if (!el) { el = document.createElement('span'); el.className = 'avance'; b.querySelector('.t').appendChild(el); }
      el.hidden = !n; el.textContent = n === ls.length ? 'Terminé ✓' : n + ' / ' + ls.length + ' faites';
      el.classList.toggle('fini', n === ls.length);
    });
    majRadios($('aides'), a.id);
    $('recap').innerHTML = esc(p.libelle) + ' · ' + esc(duree(dureeParcours(p.id))) + ' de vidéo <span class="aide">· ' + esc(a.libelle) + '</span>';
    const ls = duParcours(p.id);
    const faites = ls.filter((l) => leconFaite(s, l)).length;
    const r = $('reprendre'), cmd = $('commencer');
    cmd.onclick = null;
    if (faites === ls.length) {
      // parcours terminé : on propose le suivant
      const i = C.parcours.findIndex((x) => x.id === p.id), suiv = C.parcours[i + 1];
      const texte = (suiv ? C.messages.accueil_fini : C.messages.accueil_tout_fini).replace('{parcours}', p.libelle.toLowerCase()).replace('{n}', ls.length);
      r.hidden = false; r.textContent = texte;
      if (suiv) {
        cmd.href = urlLecon(duParcours(suiv.id).find((x) => !leconFaite(s, x)) || duParcours(suiv.id)[0]);
        cmd.firstChild.textContent = 'Passer au ' + suiv.libelle.toLowerCase() + ' ';
        cmd.onclick = () => { Etat.set({ parcours: suiv.id }); };
      } else {
        cmd.href = urlLecon(ls[0]);
        cmd.firstChild.textContent = 'Revoir la formation ';
      }
      return;
    }
    const reprise = ls.find((l) => leconCommencee(s, l) && !leconFaite(s, l)) || ls.find((l) => !leconFaite(s, l)) || ls[0];
    const entame = faites || ls.some((l) => leconCommencee(s, l));
    cmd.href = urlLecon(reprise);
    cmd.firstChild.textContent = entame ? 'Reprendre la formation ' : 'Commencer la formation ';
    if (entame) {
      r.hidden = false;
      r.textContent = faites + ' leçon' + (faites > 1 ? 's' : '') + ' terminée' + (faites > 1 ? 's' : '') + ' sur ' + ls.length + '. Tu reprends à « ' + reprise.video.titre + ' ».';
    } else r.hidden = true;
  }
  groupeRadio($('parcours'), (v) => { Etat.set({ parcours: v }); maj(); });
  groupeRadio($('aides'), (v) => { Etat.set({ aide: v }); maj(); });
  maj();
})();
