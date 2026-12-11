#!/usr/bin/env python3
"""Minutage de l'ouverture (anim/timeline.json) et montage (montage.json pour outils/montage/remonter.py).
Entrées : voix/mots.json (voix_clips.py). Source de la démonstration : la vidéo habillée livrée (videos_fr/…), dont le
contenu commence à 2,50 s (RETEX §93) : un instant « nh » de la version non habillée = nh + 2,50 dans la source.
Usage : python3 construire.py"""
import json, os, re, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(HERE, 'voix/mots.json')))
SRC = "videos_fr/Répartition et total sur un même graphique Metabase, sans SQL - FR (doublage Clémence).mp4"
NH = 2.50                       # début du contenu dans la vidéo habillée
UT = 'travail/graphique-complexe/utiles'

# ---- ouverture : débuts des répliques (écart 0,5 s dans une étape, 0,65 s au changement d'étape)
ordre = [('o1', 0.8), ('o2', 0.5), ('o3', 0.65), ('o4', 0.6), ('o5', 0.55), ('o6', 0.65)]
T, t = {}, None
for k, ecart in ordre:
    t = ecart if t is None else t + ecart
    T[k] = round(t, 2); t += M[k]['duree']
T['fin'] = round(t + 0.9, 2)


def norm(s):
    return unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()


def mot(k, motif, n=1):
    """instant absolu du n-ième mot de la réplique k qui correspond au motif"""
    vus = [w for w in M[k]['mots'] if re.search(motif, norm(w[2]))]
    assert len(vus) >= n, (k, motif, M[k]['texte'])
    return round(T[k] + vus[n - 1][0], 2)


T.update({
    'o1_decoup': mot('o1', r'^decoup'), 'o1_facon': mot('o1', r'^facon'),
    'o2_barres': mot('o2', r'^bar'), 'o2_courbe': mot('o2', r'^courbe'), 'o2_reglage': mot('o2', r'^reglage'),
    'o3_reparti': mot('o3', r'^reparti'), 'o3_globale': mot('o3', r'^globale'),
    'o4_or': mot('o4', r'^or'), 'o4_regroupement': mot('o4', r'^regroupement'), 'o4_metriques': mot('o4', r'^metriques'),
    'o5_client': mot('o5', r'^client'), 'o5_deuxfois': mot('o5', r'^deux', 2),
    'o6_reunir': mot('o6', r'^reunir'), 'o6_sumif': mot('o6', r'^sum'),
})
json.dump(T, open(os.path.join(HERE, 'anim/timeline.json'), 'w'), indent=1)

# ---- montage
G1 = 1.9                                    # image du tableau de bord tenue pendant « Voyons-le dans Metabase. »
R5 = 22.54                                  # début de la réplique 5 (« Dans l'« Éditeur »… »), nh
S2 = 19.4                                   # reprise sur le tableau de bord (curseur immobile 16,0-19,6 s) juste avant le clic sur le titre
montage = {
    "_doc": "Graphique complexe (Intermédiaire 16) : ouverture motion design + démonstration reprise de la vidéo habillée "
            "livrée (contenu à partir de 2,50 s). Écrit par construire.py.",
    "sortie": "travail/graphique-complexe/remontee.mp4",
    "segments": [
        {"id": "ouverture", "source": "projets/combiner-series-sans-sql/complexe/ouverture.mp4", "debut": 0, "fin": T['fin'], "son": False},
        # répliques 1-2 (tableau de bord), nh 0 -> 10,6 (« …confondues. » finit à 10,52 ; « J'aimerais… » commence à
        # 10,76 : QA B1) ; image tenue au début pour la transition t1
        {"id": "tdb", "source": SRC, "debut": NH + 0.0, "fin": NH + 10.6, "son": True, "fondu": 0.5, "geler_avant": G1},
        # répliques 3-4 retirées (redites de l'ouverture) ; coupe franche (un fondu montrait deux curseurs, QA C3) ;
        # reprise juste avant le clic sur le titre, son d'origine
        # coupé jusqu'à la réplique 5 ; réplique 7 gardée jusqu'à « …toutes les métriques. » (nh 36,5) : image arrêtée
        # à 36,2 s (curseur sur la pastille « Produit → Catégorie »), tenue 0,4 s pendant la fin du mot
        {"id": "editeur", "source": SRC, "debut": NH + S2, "fin": NH + 36.2, "son": True,
         "muet": [[0, round(R5 - 0.2 - S2, 2)]], "geler_apres": 0.4, "son_gel": True},
        # fin de la réplique 7 retirée (« Les clients seraient comptés par catégorie… compté deux fois. », redite de o5) ;
        # reprise à 42,2 s, curseur sur la même pastille : coupe sans saut ; puis toute la suite jusqu'à la fin
        # (silence d'origine de 4,26 s pendant le renommage des séries, nh 103,9-108,1 : 0,8 s retirées sur l'image
        #  parfaitement fixe de nh 104,84-107,82, coupe franche entre deux images identiques -> 3,46 s)
        {"id": "suite", "source": SRC, "debut": NH + 42.2, "fin": NH + 53.8, "son": True, "muet": [[0, 0.6]]},
        # « Voici deux façons de s'en passer. » (nh 54,02-55,60, redite de o6) retirée : image fixe de 53,8 à 55,85 s
        # (2 pixels d'écart), coupe franche
        {"id": "suite1b", "source": SRC, "debut": NH + 55.85, "fin": NH + 105.34, "son": True},
        {"id": "suite2", "source": SRC, "debut": NH + 106.14, "fin": NH + 240.5, "son": True},
    ],
    "voix": [{"clip": f"{UT}/{k}.wav", "segment": "ouverture", "t": T[k]} for k, _ in ordre]
            + [{"clip": f"{UT}/t1.wav", "segment": "tdb", "t": 0.25},
               {"clip": f"{UT}/n4.wav", "segment": "editeur", "t": 0.15}],
}
json.dump(montage, open(os.path.join(HERE, 'montage.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(T, indent=0)); print('S2 =', S2)
