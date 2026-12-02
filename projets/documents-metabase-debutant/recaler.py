#!/usr/bin/env python3
"""Recale instants.json (gestes de scenes.js et cartes de cartes.py) sur les mots réellement prononcés.

Entrées : script_fr.json (t de chaque réplique), transcription Whisper de voix_fr.wav avec horodatage par mot
(outils/analyse/transcrire.py --modele medium). Chaque instant est défini par (réplique, mot, décalage) : le mot est cherché
dans la fenêtre de la réplique [t_i, t_i+1) ; « ^ » = début de la réplique, « $ » = fin de son dernier mot.
Usage : python3 recaler.py travail/documents-metabase-debutant/voix_fr_mots.json   (réécrit instants.json, affiche le contrôle)
"""
import json, os, re, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(HERE, 'script_fr.json')))['repliques']
TR = json.load(open(sys.argv[1]))
MOTS = [(w[0], w[1], w[2]) for s in TR['segments'] for w in s['words']]
TS = [r['t'] for r in S] + [1e9]


def n(s):
    s = unicodedata.normalize('NFKD', s.lower().replace('’', "'"))
    return re.sub(r"[^a-z0-9' ]", '', ''.join(c for c in s if not unicodedata.combining(c))).strip()


def mots(i):  # mots de la réplique i (1-based)
    a, b = TS[i - 1] - 0.3, TS[i] - 0.15
    return [m for m in MOTS if a <= m[0] < b]


def q(i, mot='^', d=0.0, occ=1):
    ws = mots(i)
    if not ws: raise SystemExit(f'réplique {i} : aucun mot')
    if mot == '^': return round(ws[0][0] + d, 2)
    if mot == '$': return round(ws[-1][1] + d, 2)
    k = 0
    for w in ws:
        if n(w[2]).startswith(n(mot)) or n(mot) in n(w[2]) or (len(n(mot)) > 6 and n(w[2])[:6] == n(mot)[:6]):   # homophones (« imprimez » / « imprimer »)
            k += 1
            if k == occ: return round(w[0] + d, 2)
    raise SystemExit(f'réplique {i} : mot « {mot} » ({occ}) introuvable dans {[w[2] for w in ws]}')


LAT = 0.4   # l'image suit le clic de ~0,5 s (QA v1) : les clics sont avancés d'autant sur leur mot
I = {}
# ----- cartes
I['cartes'] = c = {}
c['plan_p'] = [q(2, 'quoi', -0.1), q(2, 'créer', -0.1), q(2, 'enrichir', -0.1), q(2, 'partager', -0.1)]
c['sec1'] = q(3, '^', 0.05); c['sec1_fin'] = q(4, '^', -0.25)
c['comp'] = q(7, '^', 0.1); c['comp_tab'] = q(7, 'tableau', 0.1); c['comp_doc'] = q(8, 'document', 0.1)
c['sec2'] = q(9, '^', 0.1); c['comp_fin'] = c['sec2']; c['sec2_fin'] = q(10, '^', -0.25)
c['sec3'] = q(16, '^', 0.05); c['sec3_fin'] = q(17, '^', -0.25)
c['sec4'] = q(24, '^', 0.05); c['sec4_fin'] = q(25, '^', -0.25)
c['badge'] = q(31, '^', 0.1); c['badge_fin'] = q(32, '^', -0.35)
c['abo'] = q(32, '^', 0.1); c['abo_non'] = q(32, 'abonne', -0.1, occ=2)
c['abo_a1'] = q(32, 'abonnement', -0.1, occ=2); c['abo_a2'] = q(32, 'alerte', -0.1)
c['recap'] = q(33, '^', 0.0); c['abo_fin'] = c['recap']
c['recap_l'] = [q(33, 'raconte', -0.3), q(33, 'créer', -0.3), q(33, 'enrichir', -0.3), q(33, 'partager', -0.3)]
c['fin'] = q(33, '$', 0.5)
# ----- partie 1 : rapport (fenêtre découverte à sec1_fin)
I['r_survol'] = c['sec1_fin'] + 0.6
d1 = q(4, 'titres', -0.2); I['r_def1'] = [d1, d1 + 3.0]
I['r_barre'] = max(q(4, 'montrent', -0.6), d1 + 3.9)
d2 = q(5, '^', 0.2); I['r_def2'] = [d2, d2 + 3.2]
d3 = q(6, 'analyse', 0.0); I['r_def3'] = [d3, d3 + 3.2]
I['r_fin'] = c['comp'] - 0.6
# ----- partie 2 : créer
I['c_accueil'] = c['comp'] + 1.5
I['c_nouveau'] = q(10, 'nouveau', 0.15 - LAT); I['c_document'] = q(10, 'document', 0.2 - LAT)
I['c_titre'] = max(q(11, 'titre', 0.35), I['c_document'] + 1.4)
I['c_texte'] = q(12, 'écrivez', 0.0)
I['c_slash'] = q(13, 'barre', 0.0); I['c_graphique'] = max(q(13, 'graphique', -LAT, occ=2), I['c_slash'] + 0.8)
I['c_recherche'] = q(13, 'cherchez', 0.0); I['c_inserer'] = max(q(13, '$', 0.2), I['c_recherche'] + 1.2)
I['c_barre'] = max(q(14, 'copié', 0.0), I['c_inserer'] + 1.7)
I['c_sauver'] = q(15, 'sauvegarder', 0.2 - LAT); I['c_collection'] = q(15, 'comportement', 0.1 - LAT)
I['c_selectionner'] = q(15, '$', 0.3); I['c_fin'] = c['sec3'] - 0.4
# ----- partie 3 : enrichir
I['e_debut'] = c['sec3'] + 0.4
I['e_ligne'] = q(17, '^', 0.0); I['e_slash1'] = max(q(17, 'menu', 0.0), I['e_ligne'] + 0.8); I['e_titre1'] = q(17, 'titre', -LAT)
I['e_slash2'] = max(q(18, '^', 0.4), I['e_titre1'] + 2.7)
I['e_graphique'] = I['e_slash2'] + 0.6; I['e_nouveau'] = max(q(18, 'nouveau', -LAT), I['e_graphique'] + 0.6)
I['e_question'] = max(q(18, 'nouvelle', -LAT), I['e_nouveau'] + 0.6)
I['e_donnees'] = I['e_question'] + 0.8
I['e_moyenne'] = max(q(19, '^', -0.2 - LAT), I['e_donnees'] + 1.75)
I['e_par'] = max(q(19, 'paiement', -0.5 - LAT), I['e_moyenne'] + 1.5); I['e_utiliser'] = max(q(19, 'enregistrer', 0.2 - LAT), I['e_par'] + 1.2)
I['e_defil'] = [q(20, '^', 0.1), q(20, '^', 1.3)]; I['e_barre'] = q(20, 'document', 0.0)
I['e_menu'] = q(21, 'menu', -LAT); I['e_m_visu'] = q(21, 'modifier', 0.0); I['e_m_requete'] = I['e_m_visu'] + 0.7
I['e_m_telecharger'] = q(21, 'télécharger', 0.0)
I['e_texte'] = q(22, 'ajout', 0.3 - LAT); I['e_saisie'] = I['e_texte'] + 0.9
I['e_haut'] = [I['e_saisie'] + 2.9, I['e_saisie'] + 3.8]
I['e_sauver'] = max(q(23, 'sauvegarder', 0.2 - LAT), I['e_haut'][1] + 0.9); I['e_fin'] = c['sec4'] - 0.4
# ----- partie 4 : partager et utiliser
I['p_debut'] = c['sec4'] + 0.4
I['p_fil'] = q(25, 'collection', -LAT); I['p_ligne'] = q(25, 'collègues', 0.0); I['p_ouvrir'] = q(25, 'ouvrir', 0.2 - LAT - 0.5)
I['p_defil'] = [q(26, '^', -0.2), q(26, '^', 1.1)]; I['p_comm'] = q(26, 'commentaire', 0.2 - LAT)
I['p_champ'] = q(27, '^', 0.0); I['p_mention'] = q(27, 'mentionner', 0.3); I['p_envoyer'] = q(27, 'envoyer', 0.1 - LAT)
I['p_fermer'] = q(27, '$', 0.0)
I['p_haut'] = [I['p_fermer'] + 0.4, I['p_fermer'] + 1.2]
I['p_plus1'] = max(q(28, 'trois', 0.3 - LAT), I['p_haut'][1] + 0.8); I['p_imprimer'] = max(q(28, 'imprimer', 0.2 - LAT), I['p_plus1'] + 0.9)
I['p_echap'] = q(29, '$', 0.4)
I['p_plus2'] = max(q(30, '^', 0.3), I['p_echap'] + 1.2); I['p_lien'] = max(q(30, 'créer', 0.2 - LAT), I['p_plus2'] + 0.8); I['p_copier'] = q(30, 'copier', 0.2 - LAT)
I['p_public'] = q(31, '^', 0.0)
I['p_pdefil'] = [q(31, 'compte', 0.0), q(31, 'compte', 2.6)]
I['p_fin'] = c['abo'] - 0.3; I['fin'] = c['fin']

I = {k: (round(v, 2) if isinstance(v, float) else v) for k, v in I.items()}
I['_doc'] = "instants cibles (s) lus par scenes.js et cartes.py ; écrits par recaler.py depuis les mots de la voix (Whisper medium)"
json.dump(I, open(os.path.join(HERE, 'instants.json'), 'w'), ensure_ascii=False, indent=1)
# contrôle : ordre des gestes
ordre = [k for k in I if k[:2] in ('r_', 'c_', 'e_', 'p_')]
plat = []
for k in ordre:
    v = I[k]; plat += [(k, x) for x in v] if isinstance(v, list) else [(k, v)]
prob = [(a, b) for a, b in zip(plat, plat[1:]) if b[1] < a[1] + 0.25]
for a, b in prob: print(f'ATTENTION {a[0]} {a[1]} -> {b[0]} {b[1]} (écart {b[1] - a[1]:.2f} s)')
print('instants.json écrit ;', len(prob), 'écart(s) serré(s)')

# ----- zooms ×1,4 à point fixe (px CSS ; "auto" = position du curseur), dans config.json > montage.zooms
Z = lambda a, b, c_, d_, cx, cy, f=1.4: [round(a, 2), round(b, 2), round(c_, 2), round(d_, 2), cx, cy, f]
zooms = [
    Z(I['c_nouveau'] - 1.0, I['c_nouveau'] - 0.45, I['c_document'] + 0.5, I['c_document'] + 1.0, 1200, 250),   # menu « Nouveau »
    Z(I['c_slash'] - 0.6, I['c_slash'] - 0.05, I['c_inserer'] + 0.4, I['c_inserer'] + 0.95, 400, 330),          # menu « / » et recherche
    Z(I['e_slash1'] - 0.55, I['e_slash1'] - 0.05, I['e_titre1'] + 1.2, I['e_titre1'] + 1.7, 400, 470),          # menu « / » -> « Titre 1 »
    Z(I['e_slash2'] - 0.55, I['e_slash2'] - 0.05, I['e_question'] + 0.25, I['e_question'] + 0.75, 400, 500),    # « Nouveau graphique » -> « Nouvelle Question »
    Z(I['e_menu'] - 0.45, I['e_menu'] + 0.05, I['e_texte'] + 0.15, I['e_texte'] + 0.65, 1200, 330),          # menu « … » du graphique
    Z(I['p_champ'] - 0.7, I['p_champ'] - 0.15, I['p_envoyer'] + 0.7, I['p_envoyer'] + 1.2, 1200, 250),          # commentaire
    Z(I['p_imprimer'] + 0.6, I['p_imprimer'] + 1.15, I['p_echap'] - 0.55, I['p_echap'] - 0.05, 800, 185, 1.55), # boîte d'impression
    Z(I['p_lien'] + 0.2, I['p_lien'] + 0.7, I['p_copier'] + 0.9, I['p_copier'] + 1.4, 1200, 330),               # « Partage public »
]
cfg_p = os.path.join(HERE, 'config.json'); cfg = json.load(open(cfg_p, encoding='utf-8'))
cfg['montage']['zooms'] = zooms
cfg['montage']['_zooms'] = "écrits par recaler.py : ×1,4 à point fixe ; menu « Nouveau », menu « / », menu « … » du graphique (curseur), commentaire, boîte d'impression, « Partage public » (curseur)"
cfg['montage']['duree'] = round(I['fin'] + 0.0, 2)
json.dump(cfg, open(cfg_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('zooms', len(zooms), 'durée', cfg['montage']['duree'])
