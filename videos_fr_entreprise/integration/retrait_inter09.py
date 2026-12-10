#!/usr/bin/env python3
"""Retrait du 10 décembre 2026 : la vidéo Intermédiaire 09 « Plusieurs regroupements par date dans Metabase : année, mois,
heure » est supprimée de la playlist (annonce de nouveauté de Metabase 51 vidée de sa nouveauté, démonstration trop
rapide, « métrique » employé au sens d'agrégation juste après la vidéo Métriques, aucun renvoi depuis une autre vidéo).
Les Intermédiaire 10 → 20 deviennent 09 → 19 (vidéos, miniatures), et playlists.json, renommages.json, pourquoi.json
sont mis à jour. La traduction d'origine reste dans videos_fr/ et le projet dans projets/new-in-metabase-51-multiple-time-breakouts/.
Ensuite : python3 integration/maj_durees.py ; python3 integration/generer_docs.py ; python3 integration/controles.py.

Usage : python3 integration/retrait_inter09.py [--appliquer]    (sans option : affiche le plan, ne touche à rien)
"""
import json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
APPLIQUER = '--appliquer' in sys.argv
PJ = os.path.join(DOS, 'playlists.json')
d = json.load(open(PJ, encoding='utf-8'))
PL, DOSSIER, RANG = 'Intermédiaire', '2-intermediaire', 9
inter = sorted([v for v in d['videos'] if v['playlist'] == PL], key=lambda v: v['rang'])
retiree = next(v for v in inter if v['rang'] == RANG)
assert retiree['slug'] == 'new-in-metabase-51-multiple-time-breakouts', retiree['slug']
avant = next(v for v in inter if v['rang'] == RANG - 1)
apres = next(v for v in inter if v['rang'] == RANG + 1)


def git(*a):
    print('  git', *a)
    if APPLIQUER:
        subprocess.run(['git', *a], cwd=DOS, check=True)


# ---------------------------------------------------------------- fichiers : 09 supprimée, 10..20 -> 09..19
ren = {retiree['fichier']: None}                               # ancien chemin -> nouveau (None = supprimé)
git('rm', '-q', retiree['fichier'], f"miniatures/{DOSSIER}/{RANG:02d}.png")
for v in inter:
    if v['rang'] <= RANG:
        continue
    n = v['rang'] - 1
    nouveau = re.sub(rf'^{DOSSIER}/\d\d - ', f'{DOSSIER}/{n:02d} - ', v['fichier'])
    git('mv', v['fichier'], nouveau)
    git('mv', f"miniatures/{DOSSIER}/{v['rang']:02d}.png", f"miniatures/{DOSSIER}/{n:02d}.png")
    ren[v['fichier']] = nouveau

# ---------------------------------------------------------------- playlists.json
def renum(txt):
    """« (Intermédiaire, n° N) » : N > 9 -> N - 1"""
    return re.sub(r'\(Intermédiaire, n° (\d+)\)',
                  lambda m: f"(Intermédiaire, n° {int(m.group(1)) - 1 if int(m.group(1)) > RANG else int(m.group(1)):02d})", txt)


ancien = f"Vidéo suivante conseillée : « {retiree['titre']} » (Intermédiaire, n° {RANG:02d})"
assert ancien in avant['description'], avant['description']
avant['description'] = avant['description'].replace(
    ancien, f"Vidéo suivante conseillée : « {apres['titre']} » (Intermédiaire, n° {apres['rang']:02d})")
d['videos'] = [v for v in d['videos'] if v is not retiree]
for v in d['videos']:
    v['description'] = renum(v['description'])
    if 'prerequis' in v:
        v['prerequis'] = [p for p in v['prerequis'] if p != retiree['titre']]
    if v['playlist'] == PL and v['rang'] > RANG:
        v['rang'] -= 1
        v['fichier'] = ren[v['fichier']]
assert not any(retiree['titre'] in v['description'] for v in d['videos'])
pl = next(p for p in d['playlists'] if p['playlist'] == PL)
pl['nombre'] -= 1                                              # durées : maj_durees.py

# ---------------------------------------------------------------- renommages.json (anciens liens -> fichier actuel)
RJ = os.path.join(ICI, 'renommages.json')
R = json.load(open(RJ, encoding='utf-8'))
R = {k: (ren.get(val, val) if val else val) for k, val in R.items()}
R.update(ren)
for nouveau in ren.values():
    if nouveau:
        R[nouveau] = nouveau
# ---------------------------------------------------------------- pourquoi.json
PQ = os.path.join(ICI, 'pourquoi.json')
Q = json.load(open(PQ, encoding='utf-8'))
Q.pop(retiree['slug'], None)

print(f"supprimée : {retiree['fichier']}\n{len(ren) - 1} vidéos renumérotées\n"
      f"{avant['rang']:02d} « {avant['titre']} » : vidéo suivante -> « {apres['titre']} »")
if APPLIQUER:
    for chemin, obj in ((PJ, d), (RJ, R), (PQ, Q)):
        json.dump(obj, open(chemin, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(chemin, 'a', encoding='utf-8').write('\n')
    print('appliqué')
