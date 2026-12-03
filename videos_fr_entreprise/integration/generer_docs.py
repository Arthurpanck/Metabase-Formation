#!/usr/bin/env python3
"""Régénère PLAYLISTS.md (en entier) et les parties chiffrées de README.md depuis playlists.json, et corrige les liens
vers les vidéos renommées ou supprimées (integration/renommages.json) dans les documents de videos_fr_entreprise/.

Usage : python3 videos_fr_entreprise/integration/generer_docs.py
"""
import glob, json, os, re
from urllib.parse import quote, unquote

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
d = json.load(open(os.path.join(DOS, 'playlists.json'), encoding='utf-8'))
POURQUOI = json.load(open(os.path.join(ICI, 'pourquoi.json'), encoding='utf-8'))
REN = json.load(open(os.path.join(ICI, 'renommages.json'), encoding='utf-8'))
ANCRE = {'Débutant': 'debutant', 'Intermédiaire': 'intermediaire', 'Avancé': 'avance'}
hms = lambda s: '%d:%02d' % divmod(round(s), 60)


def lien(chemin):
    return quote(chemin, safe="/'(),")


nb = sum(p['nombre'] for p in d['playlists'])
total = sum(p['duree_s'] for p in d['playlists'])

# ------------------------------------------------------------------------------------------------ PLAYLISTS.md
L = ['# Playlists YouTube « formation en entreprise »', '',
     f"Les {nb} vidéos de ce dossier, rangées en trois playlists dans l'ordre d'apprentissage : chaque vidéo ne suppose que",
     "ce qui a été vu avant elle, dans sa playlist ou dans les précédentes. Les fichiers sont dans `1-debutant/`,",
     "`2-intermediaire/` et `3-avance/`, nommés `NN - Titre.mp4` (NN = rang dans la playlist ; « : » du titre YouTube",
     "devient « - » dans le nom de fichier). Les mêmes données, descriptions comprises, sont dans",
     "[playlists.json](playlists.json). Miniatures YouTube (PNG 1280×720) : `miniatures/<dossier>/<NN>.png`.", '',
     "Titres : 70 caractères au plus, mot-clé au début, « Metabase » dedans, sans version. Descriptions : accroche, puces,",
     "prérequis et vidéo suivante, ligne Pro / Enterprise quand la vidéo montre une telle fonction, lien vers la",
     "documentation Metabase (anglaise : il n'en existe pas de version française), hashtags. Pas de chapitres horodatés.", '',
     "Chaque vidéo s'ouvre sur sa miniature (2,5 s, pastille de sa playlist) et se termine sur la même animation du",
     "logo Metabase (3,2 s, `outils/montage/fin/fin_logo_metabase.mp4`), en fondu juste après la dernière parole.", '',
     '| Playlist | Vidéos | Durée totale |', '| --- | --- | --- |']
for p in d['playlists']:
    L.append(f"| [{p['playlist']}](#{ANCRE[p['playlist']]}) | {p['nombre']} | {p['duree']} |")
L += [f'| **Total** | {nb} | {hms(total)} |', '']
for p in d['playlists']:
    vs = sorted([v for v in d['videos'] if v['playlist'] == p['playlist']], key=lambda v: v['rang'])
    L += [f"## {p['playlist']}", '', f"**Description de la playlist** : {p['description']}", '',
          f"{p['nombre']} vidéos, {p['duree']}.", '',
          '| N° | Titre YouTube | Durée | Ancien nom de fichier | Pourquoi ici |', '| --- | --- | --- | --- | --- |']
    for v in vs:
        anc = re.sub(r' - FR \(doublage Clémence\)\.mp4$', '', v.get('ancien_nom', ''))
        L.append(f"| {v['rang']:02d} | [{v['titre']}]({lien(v['fichier'])}) | {v['duree']} | {anc} | {POURQUOI[v['slug']]} |")
    L.append('')
L += ['## Descriptions YouTube', '', "Prêtes à coller, dans l'ordre des playlists.", '']
for p in d['playlists']:
    for v in sorted([x for x in d['videos'] if x['playlist'] == p['playlist']], key=lambda x: x['rang']):
        L += [f"### {p['playlist']} {v['rang']:02d} - {v['titre']}", '', '```text', v['description'], '```', '']
open(os.path.join(DOS, 'PLAYLISTS.md'), 'w', encoding='utf-8').write('\n'.join(L).rstrip() + '\n')

# ------------------------------------------------------------------------------------------------ README.md
r = os.path.join(DOS, 'README.md')
rd = open(r, encoding='utf-8').read()
rd = re.sub(r'Les \d+ vidéos sont rangées', f'Les {nb} vidéos sont rangées', rd)
for p in d['playlists']:
    rd = re.sub(r'(\| \[%s/\]\(%s/\) \| %s \|) \d+ \| [\d:]+ \|' % (p['dossier'], p['dossier'], p['playlist']),
                lambda m: f"{m.group(1)} {p['nombre']} | {p['duree']} |", rd)
open(r, 'w', encoding='utf-8').write(rd)


# ------------------------------------------------------------------------------------------------ liens
def corriger_liens(chemin):
    """liens Markdown vers un .mp4 renommé (renommages.json) : nouvelle cible ; supprimé : laissé, signalé"""
    base = os.path.dirname(chemin)
    txt = open(chemin, encoding='utf-8').read()
    n = 0

    def rep(m):
        nonlocal n
        cible = unquote(m.group(2))
        absol = os.path.normpath(os.path.join(base, cible))
        rel = os.path.relpath(absol, DOS)
        if rel in REN and REN[rel]:
            n += 1
            nouv = os.path.relpath(os.path.join(DOS, REN[rel]), base)
            texte = m.group(1)
            if texte[1:-1] == os.path.basename(rel)[:-4]:      # texte du lien = ancien nom : nouveau nom
                texte = '[' + os.path.basename(REN[rel])[:-4] + ']'
            return f'{texte}({lien(nouv)})'
        return m.group(0)
    txt2 = re.sub(r'(\[[^\]]*\])\(([^)\s]+\.mp4)\)', rep, txt)
    if txt2 != txt:
        open(chemin, 'w', encoding='utf-8').write(txt2)
    return n


for f in [os.path.join(DOS, x) for x in ('README.md', 'RETOUCHES.md', 'REFONTE_2026-12.md')]:
    print(os.path.basename(f), corriger_liens(f), 'lien(s) corrigé(s)')
print('PLAYLISTS.md et README.md régénérés :', nb, 'vidéos,', hms(total))
