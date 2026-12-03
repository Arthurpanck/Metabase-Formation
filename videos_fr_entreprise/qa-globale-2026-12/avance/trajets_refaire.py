"""Refait, sur la vidéo FINALE, les trajets de curseur recomposés par A5 / A6 avec l'option "sprite": "curseur" de
figer_ralentir.py : seule la forme du curseur (gabarit flèche / main) glisse, plus aucun bout d'icône, de texte, de bordure
ou de bouton survolé emporté avec lui (défaut trouvé par la QA globale Avancé). Les instants ne changent pas : chaque
trajet occupe exactement les mêmes images qu'avant (première image du trajet = nouvelle image t0, première image après
le trajet = nouvelle image t1, durée = t1 − t0, facteur 1), donc ni la durée ni la voix ne bougent (la piste son d'origine est recopiée telle quelle). "fond" d'origine gardé.
Usage : python3 trajets_refaire.py NN entree.mp4 sortie.mp4 [--sauf i,j] [--seulement i,j] [--forcer i,j] [--recaler] [--seuil-a 0.6] [--essai]
  (i = rang du trajet, ordre des specs ; --forcer : trajet gardé même si le curseur n'est pas retrouvé en b, p. ex. zoom à l'arrivée)"""
import sys, json, math, os, subprocess
sys.path.insert(0, '/home/user/Metabase-Formation/outils/montage'); from figer_ralentir import Carte
sys.path.insert(0, '/home/user/Metabase-Formation/videos_fr_entreprise/qa-globale-2026-12/avance'); from passages import SP, A
n, E, S = sys.argv[1:4]
opt = lambda k: {int(x) for x in sys.argv[sys.argv.index(k) + 1].split(',')} if k in sys.argv else set()
sauf, seulement, forcer = opt('--sauf'), opt('--seulement'), opt('--forcer')   # forcer : sans le contrôle de b (zoom à l'arrivée)
js = [json.load(open(f'{A}/{s}')) for s in SP[n]]
cs = [Carte(j.get('gels', []), j.get('ralentis', []), 10000, j.get('trajets', [])) for j in js]
tr, i = [], 0
for k, j in enumerate(js):
    for t in j.get('trajets', []):
        b, e = cs[k].M(t['t0']), cs[k].M(t['t0']) + t['duree']
        for c in cs[k + 1:]: b, e = c.M(b), c.M(e)
        n0, n1 = math.ceil(b * 30 - 0.5 - 1e-6), math.ceil(e * 30 - 0.5 - 1e-6)
        if i not in sauf and (not seulement or i in seulement):
            T = {'t0': round(n0 / 30, 4), 't1': round(n1 / 30, 4), 'duree': round((n1 - n0) / 30, 4), 'a': t['a'], 'b': t['b'],
                 'sprite': 'curseur', '_rang': i}
            if t.get('fond'): T['fond'] = t['fond']
            tr.append(T)
        i += 1
# contrôle : le curseur doit être en a sur l'image t0 et en b sur l'image t1 (sinon les instants sont décalés : trajet laissé)
import numpy as np
sys.path.insert(0, '/home/user/Metabase-Formation/outils/analyse'); import vitesse_curseur as vc
G = vc.gabarits(list(np.geomspace(0.6, 3.4, 20)))
def gris(t):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, t - 1):.4f}', '-i', E, '-ss', f'{min(1, t):.4f}', '-frames:v', '1',
                        '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return np.frombuffer(r, np.uint8).reshape(1080, 1920)
def score(t, p):
    v, r = vc.chercher(gris(t + 0.001), G, [(max(0, p[0] - 40), max(0, p[1] - 40), min(1920, p[0] + 80), min(1080, p[1] + 90))])
    return v, (r[0] - p[0], r[1] - p[1]) if r else None
ok = []
for T in tr:
    va, da = score(T['t0'], T['a']); vb, db = score(T['t1'], T['b'])
    # a : le gabarit doit y trouver le curseur (c'est lui qui sera découpé) ; b : contrôle de l'alignement des instants,
    # plus souple (à l'arrivée le curseur peut changer de forme ou survoler un élément qui change)
    bon = (va >= 0.70 and abs(da[0]) <= 20 and abs(da[1]) <= 20 and
           ((vb >= 0.60 and abs(db[0]) <= 40 and abs(db[1]) <= 40) or vb >= 0.80))
    print(f"  trajet {T['_rang']:2d} {T['t0']:.3f}-{T['t1']:.3f} : a {va:.2f} {da}  b {vb:.2f} {db} {'' if bon else 'LAISSÉ (curseur introuvable en a ou b)'}")
    sa = float(sys.argv[sys.argv.index('--seuil-a') + 1]) if '--seuil-a' in sys.argv else 0.70
    if not bon and '--recaler' in sys.argv and va >= sa and da and abs(da[0]) <= 80 and abs(da[1]) <= 80:
        # le curseur est bien sur l'image t0 mais à côté de a (spec relevée à l'image près) : a recalé sur lui ;
        # l'arrivée n'est pas contrôlée (zoom, survol qui change la forme du curseur)
        T['a'] = [int(round(T['a'][0] + da[0])), int(round(T['a'][1] + da[1]))]; bon = True
        print(f"    -> a recalé en {T['a']}")
    if bon or (T['_rang'] in forcer and va >= sa): ok.append(T)
tr = ok
spec = {'entree': E, 'sortie': S, 'trajets': sorted(tr, key=lambda x: x['t0'])}
p = S.rsplit('.', 1)[0] + '_trajets.json'; json.dump(spec, open(p, 'w'), indent=1, ensure_ascii=False)
print(f'{n} : {len(tr)} trajets refaits sur {i} -> {p}')
if '--essai' not in sys.argv:
    tmp = S + '.tmp.mp4'; spec['sortie'] = tmp; json.dump(spec, open(p, 'w'), indent=1, ensure_ascii=False)
    subprocess.run(['python3', '/home/user/Metabase-Formation/outils/montage/figer_ralentir.py', p], check=True)
    # les instants ne changent pas : on garde la piste son d'ORIGINE, copiée telle quelle (figer_ralentir la redécoupe et
    # peut décaler un morceau de quelques ms)
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', tmp, '-i', E, '-map', '0:v', '-map', '1:a', '-c', 'copy',
                    '-movflags', '+faststart', S], check=True)
    os.remove(tmp)
