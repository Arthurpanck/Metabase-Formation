#!/usr/bin/env python3
"""Source unique du texte : écrit storyboard.json (tempo brouillon, ids stables) et script_fr.json.
t/fin = créneau brouillon (secondes) : pour une phrase de démonstration, voix_temps.py réserve 85 % de ce créneau
aux gestes. « » = libellés visibles à l'écran (contrôle glossaire.py), retirés à la synthèse.
Budget ElevenLabs de la session : 600 crédits -> texte court (≈ 550 caractères)."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
# (id, partie, type, durée brouillon, texte, texte_oral éventuel)
L = [
 (1, 0, 'demo', 7.0, "Dans un tableau de bord, « Visualiser autrement » change l'affichage d'une carte sans toucher à sa question."),
 (2, 0, 'demo', 4.0, "Ici, les commandes par mois et par catégorie."),
 (3, 1, 'demo', 3.5, "Je passe en mode édition."),
 (4, 1, 'demo', 5.0, "Je survole la carte : « Visualiser autrement »."),
 (5, 1, 'demo', 3.5, "En bas, les types de graphique."),
 (6, 2, 'demo', 6.0, "J'essaie « Aire », puis « Courbe »."),
 (7, 2, 'demo', 6.0, "Autre usage : retirer une dimension, ici la date…"),
 (8, 2, 'demo', 5.0, "…et « Camembert » : la part de chaque catégorie."),
 (9, 3, 'demo', 7.0, "Je la renomme, puis « Sauvegarder »."),
 (10, 3, 'demo', 4.0, "Et j'enregistre le tableau de bord."),
 (11, 4, 'demo', 7.0, "Seule la carte a changé : la question reste en barres."),
 (12, 4, 'demo', 5.0, "Une question, plusieurs vues, sans en créer d'autre."),
]
t = 0.3
ph, rep = [], []
for e in L:
    i, part, typ, d, txt = e[:5]
    ph.append({"id": i, "partie": part, "t": round(t, 2), "fin": round(t + d, 2), "image": typ, "texte_fr": txt})
    r = {"id": i, "t": round(t, 2), "texte": txt}
    if len(e) > 5: r["texte_oral"] = e[5]
    rep.append(r)
    t += d + 0.5
json.dump({"_doc": "création originale sans vidéo d'origine : tempo brouillon (voix_temps.py recale sur la voix)", "phrases": ph},
          open(os.path.join(HERE, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({"_doc": "Débutant « Une question, plusieurs vues » : « Visualiser autrement » sur une carte de tableau de bord. "
                   "Texte écrit en voyant l'écran FR 0.65.9.2 ; « » = libellés visibles (glossaire.py), retirés à la synthèse.",
           "repliques": rep}, open(os.path.join(HERE, 'script_fr.json'), 'w'), ensure_ascii=False, indent=1)
lu = sum(len(e[-1].replace('«', '').replace('»', '').replace('  ', ' ')) for e in L)
print(len(L), 'répliques, brouillon', round(t, 1), 's,', lu, 'caractères lus')
