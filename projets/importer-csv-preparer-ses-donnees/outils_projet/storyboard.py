#!/usr/bin/env python3
"""Écrit storyboard.json (tempo ESTIMÉ avant la voix) et script_fr.json (texte) à partir de phrases.py.
Durée estimée = max(texte oral / 14,5 car./s, durée mini des actions) ; 0,5 s entre phrases ; 0,8 s aux changements de scène.
Les instants t de script_fr.json déjà écrits par temps.py (voix réelle) sont gardés si le texte n'a pas changé."""
import json, os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); PROJET = os.path.dirname(ICI)
sys.path.insert(0, ICI)
from phrases import PHRASES
t, sc, ph, rep = 0.6, None, [], []
ancien = {}
sp = os.path.join(PROJET, 'script_fr.json')
if os.path.exists(sp):
    ancien = {r['id']: r for r in json.load(open(sp))['repliques']}
for i, (scene, texte, oral, plan, mini) in enumerate(PHRASES, 1):
    if sc is not None and scene != sc: t += 0.8
    d = max(len(oral or texte) / 14.5, mini)
    ph.append({"id": i, "scene": scene, "t": round(t, 2), "fin": round(t + d, 2), "intention": texte, "plan": plan})
    r = {"id": str(i), "scene": scene, "t": round(t, 2), "texte": texte}
    if oral: r["texte_oral"] = oral
    a = ancien.get(str(i))
    if a and a.get('texte') == texte and a.get('texte_oral') == oral: r['t'] = a['t']
    rep.append(r)
    t += d + 0.5; sc = scene
sb = {"source": None, "creation": True,
      "_doc": "Création originale (pas de vidéo d'origine). t/fin = créneau ESTIMÉ de chaque réplique avant la voix ; plan = ce que "
              "montre l'écran. Après la voix, temps.json (outils_projet/temps.py) donne les vrais instants et les mots horodatés.",
      "titre": "Importer un fichier Excel ou CSV dans Metabase : préparer ses données", "duree": round(t + 3, 1), "phrases": ph}
json.dump(sb, open(os.path.join(PROJET, 'storyboard.json'), 'w'), indent=1, ensure_ascii=False)
json.dump({"_doc": "Voix Clémence (eleven_v4). « » = libellés visibles à l'écran (Metabase 0.65.9.1 FR, LibreOffice Calc 24.2 FR, Excel FR) ; "
                   "texte_oral = ce qui est lu. t = instants réels (temps.py).", "repliques": rep},
          open(sp, 'w'), indent=1, ensure_ascii=False)
print(len(ph), 'phrases, durée estimée', round(t, 1), 's ;', sum(len(r.get('texte_oral') or r['texte']) for r in rep), 'caractères')
