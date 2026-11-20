#!/usr/bin/env python3
"""Écrit config.json > montage.zooms : paliers plein cadre du schéma animé (segments « schema » du storyboard)
+ zooms des passages Metabase (zooms_mb.json, écrits par le sous-agent scénario), triés par début.
Plein cadre : la fenêtre 1518×844 (posée en (201, 118), centrée) est agrandie ×1080/844 autour de son centre (759, 422) CSS ;
11 px du cadre sont rognés à gauche et à droite."""
import json, math, os
H = os.path.dirname(os.path.abspath(__file__))
sb = json.load(open(os.path.join(H, 'storyboard.json')))
cfg = json.load(open(os.path.join(H, 'config.json')))
f = 1080 / 844          # fenêtre 1518×844 en (201, 118), centrée sur le cadre : zoom ×1,2796 autour de son centre

zooms = []
for s in sb['segments']:
    if s['type'] == 'schema':
        a, b = s['debut'], s['fin']
        zooms.append([a, a, b, b, 759, 422, round(f, 4)])
mb = os.path.join(H, 'zooms_mb.json')
if os.path.exists(mb):
    zooms += json.load(open(mb))
coupes = [s['debut'] for s in sb['segments']] + [s['fin'] for s in sb['segments']]
grille = lambda t: (math.ceil(t * 30 - 1e-6) - 1) / 30 + 0.01     # entre la dernière image avant la coupe et la 1re après
for z in zooms:   # une borne posée sur une coupe passe juste avant la 1re image du nouveau plan (sinon cette image garde l'ancien cadrage)
    if any(abs(z[0] - c) < 1e-6 for c in coupes) and z[0] == z[1]: z[0] = z[1] = round(grille(z[0]), 4)
    if any(abs(z[3] - c) < 1e-6 for c in coupes) and z[2] == z[3]: z[2] = z[3] = round(grille(z[3]), 4)
zooms.sort(key=lambda z: z[0])
cfg['montage']['zooms'] = zooms
# fin : l'original montre une carte YouTube « Subscribe » (consigne : pas d'appel à s'abonner) -> logo Metabase animé
# sur le fond clair de la carte, entrée au même instant (430,0) ; pas de fondu de fin de la fenêtre avant
cfg['montage']['fondu_fin'] = [440.5, 441.0]
cfg['montage']['fin_logo'] = {"debut": 430.0, "fondu": 0.4, "fond": "#E4F2FD", "pas": 35, "rayon": 12, "logo_retard": 0.2,
    "animation": "assemblage", "anim_duree": 0.9, "motif": ["..o..", "xooox", "xxoxx", "xoxox", "xooox", "..o.."]}
json.dump(cfg, open(os.path.join(H, 'config.json'), 'w'), ensure_ascii=False, indent=2)
print(len(zooms), 'zooms ;', zooms[:3])
