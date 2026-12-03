#!/usr/bin/env python3
"""Met à jour duree_s / duree de chaque vidéo et le total de chaque playlist dans playlists.json, d'après les fichiers
(ffprobe). Usage : python3 videos_fr_entreprise/integration/maj_durees.py"""
import json, os, subprocess
DOS = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
p = os.path.join(DOS, 'playlists.json'); d = json.load(open(p, encoding='utf-8'))
mmss = lambda s: '%d:%02d' % divmod(round(s), 60)
tot = {}
for v in d['videos']:
    s = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                                    os.path.join(DOS, v['fichier'])], capture_output=True, text=True, check=True).stdout), 2)
    if abs(s - v['duree_s']) > 0.005: print(f"{v['playlist']} {v['rang']:02d} {v['duree_s']} → {s}")
    v['duree_s'], v['duree'] = s, mmss(s); tot[v['playlist']] = tot.get(v['playlist'], 0) + s
for pl in d['playlists']:
    t = round(tot[pl['playlist']], 2)
    if abs(t - pl['duree_s']) > 0.005: print('playlist', pl['playlist'], pl['duree_s'], '→', t)
    pl['duree_s'], pl['duree'] = t, mmss(t)
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(p, 'a').write('\n')
