#!/usr/bin/env python3
"""Affine les ralentis d'une spec monter.py (audit A2) : chaque trajet relevé à 10 i/s est re-mesuré à 30 i/s sur la
vidéo d'ENTRÉE de la spec (outils/analyse/vitesse_curseur.py), ses bornes sont recalées sur le trajet réel et le facteur
est calculé pour viser ≤ 900 px/s de moyenne et ≥ 0,6 s par trajet de 400 px ou plus (≥ 0,35 s en dessous), facteur
entre 1,25 et 4 (au-delà de 4 le mouvement redessiné reste fluide mais la page attend trop).
Usage : python3 affiner.py spec.json [spec_sortie.json]"""
import json, os, subprocess, sys, tempfile
FPS = 30
ICI = os.path.dirname(os.path.abspath(__file__))
VC = os.path.join(ICI, '../../../outils/analyse/vitesse_curseur.py')
p = sys.argv[1]; dst = sys.argv[2] if len(sys.argv) > 2 else p
sp = json.load(open(p)); base = os.path.dirname(os.path.abspath(p))
src = sp['entree'] if os.path.isabs(sp['entree']) else os.path.join(base, sp['entree'])
gels = {round(g['t'] * FPS) for g in sp.get('gels', [])}
nouv = []
for r in sp['ralentis']:
    if r.get('fixe'):
        nouv.append(r); continue
    js = tempfile.mktemp(suffix='.json')
    subprocess.run(['python3', VC, src, '--fps', '30', '--debut', f"{r['debut'] - 0.4:.2f}", '--fin', f"{r['fin'] + 0.4:.2f}", '--json', js],
                   capture_output=True)
    tr = json.load(open(js))['trajets']
    tr = [x for x in tr if x['fin'] > r['debut'] - 0.05 and x['debut'] < r['fin'] + 0.05 and x['dist'] >= 60]
    if not tr:
        print(f"{r['debut']}: aucun trajet à 30 i/s, gardé tel quel"); nouv.append(r); continue
    # trajets contigus (écart ≤ 2 images) fusionnés
    grp = [dict(tr[0])]
    for x in tr[1:]:
        if x['debut'] - grp[-1]['fin'] <= 2 / FPS + 1e-6:
            g = grp[-1]; g['fin'] = x['fin']; g['dist'] += x['dist']
        else:
            grp.append(dict(x))
    g = max(grp, key=lambda x: x['dist'])
    a, b = g['debut'] - 1 / FPS, g['fin']
    du = b - a; dist = g['dist']
    k = max(dist / (900 * du), (0.6 if dist >= 400 else 0.35) / du)
    k = round(min(4.0, k), 2)
    if k < 1.25:
        print(f"{r['debut']}: {dist} px en {du:.2f} s ({dist / du:.0f} px/s), lisible : retiré"); continue
    a, b = round(a, 3), round(b, 3)
    if round(b * FPS) in gels: pass
    n = {"debut": a, "fin": b, "facteur": k, "_": f"{r['_']} | 30 i/s : {dist} px en {du:.2f} s ({dist / du:.0f} px/s)"}
    print(f"{r['debut']:7.2f}-{r['fin']:7.2f} ×{r['facteur']} -> {a:7.3f}-{b:7.3f} ×{k}  ({dist} px en {du:.2f} s)")
    nouv.append(n)
# pas de chevauchement
nouv.sort(key=lambda x: x['debut'])
for i in range(1, len(nouv)):
    if nouv[i]['debut'] <= nouv[i - 1]['fin']:
        nouv[i]['debut'] = round(nouv[i - 1]['fin'] + 1 / FPS, 3)
sp['ralentis'] = [x for x in nouv if x['fin'] > x['debut']]
json.dump(sp, open(dst, 'w'), ensure_ascii=False, indent=1)
print(len(sp['ralentis']), 'ralentis ->', dst)
