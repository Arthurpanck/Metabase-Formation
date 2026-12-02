"""Met à jour duree_s / duree des vidéos Débutant (et le total de la playlist) dans playlists.json d'après les fichiers."""
import json, os, subprocess
DOS = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
p = os.path.join(DOS, 'playlists.json'); d = json.load(open(p, encoding='utf-8'))
mmss = lambda s: '%d:%02d' % divmod(round(s), 60)
tot = 0
for v in d['videos']:
    if v['playlist'] != 'Débutant': continue
    s = round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                                    os.path.join(DOS, v['fichier'])], capture_output=True, text=True, check=True).stdout), 2)
    if s != v['duree_s']: print(f"{v['rang']:02d} {v['duree_s']} → {s}")
    v['duree_s'], v['duree'] = s, mmss(s); tot += s
for pl in d['playlists']:
    if pl['playlist'] == 'Débutant':
        print('playlist', pl['duree_s'], '→', round(tot, 2)); pl['duree_s'], pl['duree'] = round(tot, 2), mmss(tot)
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(p, 'a').write('\n')
