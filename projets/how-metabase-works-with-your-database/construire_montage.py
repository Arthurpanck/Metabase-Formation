#!/usr/bin/env python3
"""Écrit config.json > montage.zooms : paliers plein cadre du schéma animé (segments « schema » du storyboard)
+ zooms des passages Metabase (zooms_mb.json, écrits par le sous-agent scénario), triés par début.
Plein cadre : la fenêtre 1610×933 (posée en (155, 97) sur le cadre) est agrandie ×1920/1610 autour du point fixe
P tel que son centre vienne au centre du cadre : Px = 960, Py = (540 − f·563,5)/(1 − f) → CSS (805, 588,6)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
sb = json.load(open(os.path.join(H, 'storyboard.json')))
cfg = json.load(open(os.path.join(H, 'config.json')))
f = 1920 / 1610
py = (540 - f * (97 + 933 / 2)) / (1 - f)
zooms = []
for s in sb['segments']:
    if s['type'] == 'schema':
        a, b = s['debut'], s['fin']
        zooms.append([a, a, b, b, 805, round(py - 97, 1), round(f, 4)])
mb = os.path.join(H, 'zooms_mb.json')
if os.path.exists(mb):
    zooms += json.load(open(mb))
zooms.sort(key=lambda z: z[0])
cfg['montage']['zooms'] = zooms
# fin : l'original montre une carte YouTube « Subscribe » (consigne : pas d'appel à s'abonner) -> logo Metabase animé
# sur le fond clair de la carte, entrée au même instant (430,0) ; pas de fondu de fin de la fenêtre avant
cfg['montage']['fondu_fin'] = [440.5, 441.0]
cfg['montage']['fin_logo'] = {"debut": 430.0, "fondu": 0.4, "fond": "#E4F2FD", "pas": 35, "rayon": 12, "logo_retard": 0.2,
    "animation": "assemblage", "anim_duree": 0.9, "motif": ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]}
json.dump(cfg, open(os.path.join(H, 'config.json'), 'w'), ensure_ascii=False, indent=2)
print(len(zooms), 'zooms ;', zooms[:3])
