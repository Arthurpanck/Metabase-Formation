#!/usr/bin/env python3
"""Écrit storyboard.json et script_fr.json (référence de tempo AVANT toute voix) à partir de phrases.py.

Durée d'une réplique = max(texte / 14 car./s, durée mini des actions) ; 0,6 s entre répliques ; 1,0 s aux changements
de scène. 14 car./s = débit de lecture confortable d'un sous-titre et débit habituel de la voix Clémence : si le doublage
ElevenLabs est validé plus tard, outils_projet/temps.py recalera tout sur la voix réelle (même chaîne que
projets/sql-ordre-cte-decoupage)."""
import json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from phrases import PHRASES, ORAL
CPS, ENTRE, SCENE = 14.0, 0.6, 1.0
t, sc, ph, rep = 0.8, None, [], []
for i, (scene, texte, plan, mini) in enumerate(PHRASES, 1):
    if sc is not None and scene != sc: t += SCENE
    d = max(len(texte) / CPS, mini)
    ph.append({"id": i, "scene": scene, "t": round(t, 2), "fin": round(t + d, 2), "intention": texte, "plan": plan})
    rep.append({"id": i, "t": round(t, 2), "fin": round(t + d, 2), "texte": texte, **({"texte_oral": ORAL[i]} if i in ORAL else {})})
    t += d + ENTRE; sc = scene
duree = round(t + 1.5, 1)
P = os.path.dirname(ICI)
json.dump({"source": None, "creation": True,
           "_doc": "Création originale (pas de vidéo d'origine). t/fin = créneau de chaque réplique (14 car./s), référence de "
                   "tempo pour moteur.js et composer.py ; plan = ce que montre l'écran. Généré par outils_projet/storyboard.py.",
           "titre": "Les types de colonnes dans Metabase", "duree": duree, "phrases": ph},
          open(os.path.join(P, 'storyboard.json'), 'w'), indent=1, ensure_ascii=False)
json.dump({"_doc": "Texte FR (sous-titres maintenant, voix plus tard si validée). t/fin estimés (storyboard.py, 14 car./s). "
                   "Les « » marquent des libellés visibles à l'écran (glossaire.py verifier --ecran) ; à retirer du texte lu.",
           "repliques": rep}, open(os.path.join(P, 'script_fr.json'), 'w'), indent=1, ensure_ascii=False)
print(len(ph), 'répliques, durée', duree, 's,', sum(len(r['texte']) for r in rep), 'caractères')
