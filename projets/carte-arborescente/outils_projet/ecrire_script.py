#!/usr/bin/env python3
"""Écrit, depuis phrases.py : storyboard.json (créneaux ESTIMÉS, tempo d'une future voix), script_fr.json (texte de la
voix à venir) et sous_titres_fr.json (sous-titres du prototype, calés sur ces créneaux).
Créneau = max(texte oral / 14,5 car./s, durée mini des gestes) ; 0,5 s entre phrases ; 0,9 s aux changements de scène.
Quand la voix existera, ses instants réels remplaceront ces estimations (méthode « voix d'abord », docs/RETEX.md §83, §89)."""
import json, os, re, sys, textwrap
ICI = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(ICI)
sys.path.insert(0, ICI)
from phrases import PHRASES
CPS, ECART, ECART_SCENE, DEBUT = 14.5, 0.5, 0.9, 1.0
t, sc, ph, rep, st = DEBUT, None, [], [], []
TP = json.load(open(os.path.join(P, 'temps.json'))) if os.path.exists(os.path.join(P, 'temps.json')) else None
DECALAGE = 2.5 if TP else 0.0   # miniature d'ouverture ajoutée par habiller.py (mesurée : 1re parole 1,03 s -> 3,53 s)
for (i, scene, texte, oral, plan, mini) in PHRASES:
    if sc is not None and scene != sc: t += ECART_SCENE - ECART
    lu = (oral or texte).replace('«', '').replace('»', '')
    parole = len(lu) / CPS
    d = max(parole, mini)
    ph.append({"id": i, "scene": scene, "t": round(t, 2), "fin": round(t + d, 2), "fin_parole": round(t + parole, 2),
               "texte": texte, "plan": plan})
    r = {"id": i, "t": round(t, 2), "texte": texte}
    if oral: r["texte_oral"] = oral
    rep.append(r)
    u = t
    # sous-titres : coupés aux ponctuations en blocs de <= 2 lignes de 42 car., au prorata des caractères sur [t, t + d]
    morceaux, cur = [], ''
    for m in re.split(r'(?<=[.:?!;…])\s+', texte):
        if cur and len(cur) + 1 + len(m) > 84: morceaux.append(cur); cur = m
        else: cur = (cur + ' ' + m).strip()
    if cur: morceaux.append(cur)
    tot = sum(len(m) for m in morceaux)
    fin_st = t + max(d, parole + 0.3)
    if TP and str(i) in TP:   # voix réelle : sous-titres sur [début, début + durée du clip]
        r['t'] = u = TP[str(i)]; fin_st = TP[str(i)] + TP['_voix'][str(i)] + 0.15
    for m in morceaux:
        dd = (fin_st - (TP[str(i)] if TP and str(i) in TP else t)) * len(m) / tot
        # pas de coupure de ligne dans un libellé cité : espaces insécables entre « et », rendues normales après la coupe
        insec = re.sub(r'«[^»]*»', lambda g: g.group(0).replace(' ', '\u00a0'), m)
        insec = re.sub(r' ([:;?!])', '\u00a0\\1', insec)   # typographie : pas de « : » seul en début de ligne
        st.append([round(u + DECALAGE, 2), round(u + dd + DECALAGE, 2), '\\N'.join(textwrap.wrap(insec, 42)).replace('\u00a0', ' ')])
        u += dd
    t += d + ECART; sc = scene
duree = round(t + 1.5, 2)
json.dump({"source": None, "creation": True, "titre": "La carte arborescente dans Metabase",
           "_doc": "Création originale (pas de vidéo d'origine), prototype sans voix. t/fin = créneau ESTIMÉ de chaque réplique "
                   "(14,5 car./s ou durée mini des gestes) ; plan = ce que montre l'écran. scenes.js cale chaque geste sur ces créneaux "
                   "(T, W). Écrit par outils_projet/ecrire_script.py depuis phrases.py.",
           "duree": duree, "phrases": ph}, open(os.path.join(P, 'storyboard.json'), 'w'), indent=1, ensure_ascii=False)
json.dump({"_doc": ("Voix Clémence (eleven_v4), une réplique par génération. " if TP else "Texte de la future voix (prototype sous-titré). ") +
                   "« » = libellés visibles à l'écran (Metabase 0.65.9.2 FR) ; texte_oral = ce qui est lu. " +
                   ("t = début réel de la réplique (temps.json, outils_projet/temps.py)." if TP else "t = créneaux estimés (storyboard.json)."),
           "repliques": rep}, open(os.path.join(P, 'script_fr.json'), 'w'), indent=1, ensure_ascii=False)
json.dump({"_doc": "[debut, fin, texte] en secondes " + ("sur la vidéo finale habillée (miniature d'ouverture de 2,5 s comprise) ; calés sur la voix réelle (temps.json). Fournis, non incrustés. " if TP else "sur le prototype ; calés sur les créneaux estimés. ") +
                   "Mêmes mots que script_fr.json (outils_projet/ecrire_script.py).",
           "sous_titres": st}, open(os.path.join(P, 'sous_titres_fr.json'), 'w'), indent=1, ensure_ascii=False)
print(len(ph), 'phrases ;', len(st), 'sous-titres ; durée estimée', duree, 's ;',
      sum(len((r.get('texte_oral') or r['texte'])) for r in rep), 'caractères ; ligne max',
      max(len(l) for s in st for l in s[2].split('\\N')))
