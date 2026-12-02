#!/usr/bin/env python3
"""Écrit storyboard.json (référence de tempo AVANT la voix) à partir de phrases.py : durée estimée = max(texte / 14,5 car./s,
durée mini des actions) ; 0,5 s entre phrases ; 0,8 s aux changements de scène. Après la voix, temps.py écrit temps.json."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from phrases import PHRASES
t, sc, ph = 0.6, None, []
for i, (scene, texte, plan, mini) in enumerate(PHRASES, 1):
    if sc is not None and scene != sc: t += 0.8
    d = max(len(texte) / 14.5, mini)
    ph.append({"id": i, "scene": scene, "t": round(t, 2), "fin": round(t + d, 2), "intention": texte, "plan": plan})
    t += d + 0.5; sc = scene
sb = {"source": None, "creation": True,
      "_doc": "Création originale (pas de vidéo d'origine). t/fin = créneau ESTIMÉ de chaque réplique avant la voix (référence de tempo "
              "pour le test à vide) ; « intention » = ce que la réplique doit dire (brouillon oral) ; plan = ce que montre l'écran. Après la voix, "
              "temps.json (outils_projet/temps.py) donne les vrais instants et les mots horodatés : scenes.js cale chaque geste sur un mot.",
      "titre": "Comprendre une requête SQL : ordre des clauses, CTE, découpage", "duree": round(t + 3, 1), "phrases": ph}
json.dump(sb, open(os.path.join(os.path.dirname(__file__), '..', 'storyboard.json'), 'w'), indent=1, ensure_ascii=False)
print(len(ph), 'phrases, durée estimée', round(t, 1), 's')
