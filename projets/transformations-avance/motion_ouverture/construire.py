#!/usr/bin/env python3
"""Minutage de l'ouverture (anim/timeline.json) et montages (montage.json : vidéo habillée ; montage_nh.json : non habillée)
pour outils/montage/remonter.py. Entrées : voix/mots.json (voix_clips.py).
Source de la démonstration : la vidéo habillée livrée (videos_fr_entreprise/3-avance/11 - …mp4, 214,83 s) :
  0-2,10 s miniature fixe, 2,10-2,50 fondu vers la carte de titre, 2,50-18,35 ancienne ouverture (carte de titre
  bleue, répliques r1 « Une transformation, c'est… » 2,60-9,06, r2 « Une question ou un modèle… » 9,58-15,80,
  r3 « Voyons comment en créer une. » 16,44-17,90), fondu 17,90-18,35 vers l'accueil de Metabase ; « Dans le menu… »
  commence à 18,56 ; dernière parole 211,08 ; fondu vers la fin animée commune à 211,63 ; fin 214,83.
Montage : miniature identique (images 0-2,1 s de la source) + ouverture motion design + source 18,40 → fin.
Usage : python3 construire.py"""
import json, os, re, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
M = json.load(open(os.path.join(HERE, 'voix/mots.json')))
SRC = "videos_fr_entreprise/3-avance/11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4"
UT = 'travail/tm/utiles'
P = 'projets/transformations-avance/motion_ouverture'

# ---- ouverture : débuts des répliques (écart dans une étape, plus long au changement d'étape)
ordre = [('n1', 0.9), ('n2', 0.6), ('r1', 0.8), ('n3', 0.55), ('n4', 0.6), ('n5', 0.8), ('n6', 1.5), ('r3', 0.75)]
T, t = {}, None
for k, ecart in ordre:
    t = ecart if t is None else t + ecart
    T[k] = round(t, 2); t += M[k]['duree']
T['fin'] = round(t + 0.3, 2)


def norm(s):
    return unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()


def mot(k, motif, n=1):
    """instant absolu (ouverture) du n-ième mot de la réplique k qui correspond au motif"""
    vus = [w for w in M[k]['mots'] if re.search(motif, norm(w[2]))]
    assert len(vus) >= n, (k, motif, M[k]['texte'])
    return round(T[k] + max(0, vus[n - 1][0]), 2)


T.update({
    'n1_stocke': mot('n1', r'^stocke'), 'n1_affichage': mot('n1', r'^affichage'), 'n1_question': mot('n1', r'^question'),
    'n1_tableau': mot('n1', r'^tableau'), 'n1_requete': mot('n1', r'^requete'), 'n1_base': mot('n1', r'^base'),
    'n1_recalcule': mot('n1', r'^recalcul'),
    'n2_gros': mot('n2', r'^gros'), 'n2_jointure': mot('n2', r'^jointure'), 'n2_calcul': mot('n2', r'^calcul'),
    'n2_attendre': mot('n2', r'^attendre'), 'n2_chacun': mot('n2', r'^chacun'), 'n2_ouverture': mot('n2', r'^ouverture'),
    'r1_requete': mot('r1', r'^requete'), 'r1_execute': mot('r1', r'^execute'), 'r1_remplir': mot('r1', r'^remplir'),
    'r1_table': mot('r1', r'^table'),
    'n3_fois': mot('n3', r'^fois'), 'n3_demande': mot('n3', r'^demande'), 'n3_planifiee': mot('n3', r'^planifi'),
    'n4_lit': mot('n4', r'^lit'), 'n4_calculee': mot('n4', r'^calcul'), 'n4_tableaux': mot('n4', r'^tableaux'),
    'n4_vite': mot('n4', r'^vite'),
    'n5_lent': mot('n5', r'^lent'), 'n5_refaites': mot('n5', r'^refait'), 'n5_transformation': mot('n5', r'^transformation'),
    'n6_date': mot('n6', r'^date'), 'n6_derniere': mot('n6', r'^derniere'), 'n6_planification': mot('n6', r'^planification'),
    'n6_incremental': mot('n6', r'incremental'),
})
json.dump(T, open(os.path.join(HERE, 'anim/timeline.json'), 'w'), indent=1)

# ---- montages
DEBUT_SUITE = 18.40          # accueil de Metabase, net (fondu de l'ancienne carte fini à 18,35)
G_SUITE = 0.9                # image de l'accueil tenue au début (respiration après « Voyons comment en créer une. »)
FIN_NH = 211.63              # début du fondu vers la fin animée commune dans la source
# gain : répliques de l'ouverture mesurées à −16,6/−17,0 LUFS contre −16,3/−16,5 pour la voix reprise après la jonction
# (calage de remonter.py sur le RMS des fenêtres fortes, RETEX §104) : +0,4 dB
voix = [{"clip": f"{UT}/{k}.wav", "segment": "ouverture", "t": T[k], "gain": 1.05} for k, _ in ordre]
# version habillée : la 1re image de l'ouverture est tenue 0,4 s sous le fondu depuis la miniature (geler_avant) ;
# les voix, posées depuis le début du segment, sont décalées d'autant (QA : 0,4 s d'avance sinon)
voix_hab = [dict(v, t=round(v["t"] + 0.4, 2)) for v in voix]
ouverture = {"id": "ouverture", "source": f"{P}/ouverture.mp4", "debut": 0, "fin": T['fin'], "son": False}
suite = {"id": "suite", "source": SRC, "debut": DEBUT_SUITE, "son": True, "fondu": 0.5, "geler_avant": G_SUITE}
hab = {
    "_doc": "Avancé 11 habillée : miniature d'origine (images 0-2,1 s de la source, dernière tenue 0,4 s sous le fondu), ouverture "
            "motion design, puis la vidéo livrée à partir de l'accueil de Metabase (18,40 s) jusqu'au bout, fin animée "
            "commune comprise. Écrit par construire.py.",
    "sortie": f"{P}/11 - Transformations Metabase - créer, enchaîner, planifier, accélérer.mp4",
    "segments": [{"id": "miniature", "source": SRC, "debut": 0, "fin": 2.1, "geler_apres": 0.4, "son": False},
                 dict(ouverture, fondu=0.4, geler_avant=0.4),
                 dict(suite, fin=214.8)],
    "voix": voix_hab,
}
nh = {
    "_doc": "Avancé 11 non habillée : ouverture motion design + vidéo livrée de 18,40 s au début du fondu vers la fin "
            "animée (211,63 s). Écrit par construire.py.",
    "sortie": f"{P}/video_non_habillee.mp4",
    "segments": [ouverture, dict(suite, fin=FIN_NH)],
    "voix": voix,
}
json.dump(hab, open(os.path.join(HERE, 'montage.json'), 'w'), ensure_ascii=False, indent=1)
json.dump(nh, open(os.path.join(HERE, 'montage_nh.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(T, indent=0))
