#!/usr/bin/env python3
"""Régénère, depuis playlists.json, ce qui dépend de la playlist Débutant dans PLAYLISTS.md et README.md :
tableau récapitulatif, section « ## Débutant » (tableau), section « ## Descriptions YouTube » (toutes les playlists,
puisque les renvois « (Débutant, n° NN) » des autres playlists ont changé)."""
import json, os, re
from urllib.parse import quote

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
d = json.load(open(os.path.join(DOS, 'playlists.json'), encoding='utf-8'))

POURQUOI = {
    'metabase-en-3-minutes': "Point de départ : tout le parcours en 3 minutes, d'une table au tableau de bord partagé.",
    'metabase-concepts': "Pose le vocabulaire dont toutes les vidéos suivantes se servent.",
    'how-to-ask-a-question-in-the-query-builder': "Première question : les blocs de l'éditeur, filtrer et résumer en bref.",
    'how-to-filter-data': "Approfondit le bloc Filtre vu juste avant.",
    'how-to-summarize-data': "Approfondit le bloc Résumer ; premiers graphiques automatiques.",
    'choose-the-best-chart': "Théorie avant la pratique des graphiques : quand prendre barres, courbe, camembert…",
    'creating-bar-charts': "Premier graphique réglé pas à pas, après Résumer.",
    'how-to-build-a-donut-chart-in-less-than-45-seconds': "Camembert le plus simple, avant les astuces de lisibilité.",
    'how-to-create-better-pie-charts': "Astuces de lisibilité sur le camembert vu juste avant.",
    'pivot-tables': "Usage métier très courant (habitudes Excel) ; ne demande que Résumer.",
    'kpi-cards': "Les chiffres clés en tête de tableau de bord ; la vidéo renvoie elle-même à « Créer un tableau de bord ».",
    'how-to-create-a-dashboard': "Assemble les questions et graphiques vus avant.",
    'new-in-metabase-53-save-questions-in-dashboards': "Où ranger ses questions, dès qu'on construit des tableaux de bord.",
    'how-to-use-dashboard-filters': "Base de tous les filtres de tableau de bord qui suivent.",
    'new-in-metabase-51-add-time-grouping-to-your-dashboards': "Après les filtres : changer la période de tout le tableau de bord, sans colonne calculée.",
    'new-in-metabase-56-filters-on-dashboard-cards-and-in-headings': "Filtres de tableau de bord regroupés : placer un filtre ailleurs qu'en haut.",
    'how-to-download-data-from-metabase-dashboards': "Sortir les données d'un tableau de bord fini (y compris un tableau croisé).",
    'whats-in-metabase-63-dashboard-subscriptions-get-pdf-attachments': "Recevoir un tableau de bord à date fixe.",
    'create-an-alert': "Après les abonnements, auxquels la vidéo se compare ; s'appuie sur la ligne d'objectif.",
    'how-to-explore-data-in-metabase': "Une fois questions et tableaux de bord créés : les retrouver (palette, recherche, collections).",
    'new-in-metabase-55-keyboard-shortcuts-everywhere': "Bonus de fin : les raccourcis portent sur tout ce qui a été vu ; prolonge la palette de commandes.",
}


def lien(v):
    return quote(v['fichier'], safe="/'(),")


pl = {p['playlist']: p for p in d['playlists']}
deb = sorted([v for v in d['videos'] if v['playlist'] == 'Débutant'], key=lambda v: v['rang'])
total = sum(p['duree_s'] for p in d['playlists'])
nb = sum(p['nombre'] for p in d['playlists'])
hms = lambda s: '%d:%02d' % divmod(round(s), 60)

p = os.path.join(DOS, 'PLAYLISTS.md')
md = open(p, encoding='utf-8').read()
md = re.sub(r'Les \d+ vidéos de ce dossier', f'Les {nb} vidéos de ce dossier', md)
md = re.sub(r'\| \[Débutant\]\(#debutant\) \| \d+ \| [\d:]+ \|',
            f"| [Débutant](#debutant) | {pl['Débutant']['nombre']} | {pl['Débutant']['duree']} |", md)
md = re.sub(r'\| \*\*Total\*\* \| \d+ \| [\d:]+ \|', f'| **Total** | {nb} | {hms(total)} |', md)

lignes = [f"| {v['rang']:02d} | [{v['titre']}]({lien(v)}) | {v['duree']} | "
          f"{re.sub(r' - FR \(doublage Clémence\)\.mp4$', '', v.get('ancien_nom', ''))} | {POURQUOI[v['slug']]} |" for v in deb]
debut = md.index('## Débutant')
fin = md.index('## Intermédiaire')
sec = md[debut:fin]
sec = re.sub(r'\d+ vidéos, [\d:]+\.', f"{pl['Débutant']['nombre']} vidéos, {pl['Débutant']['duree']}.", sec)
t0 = sec.index('| N° |')
t1 = sec.index('\n\n', t0)
entete = '\n'.join(sec[t0:t1].split('\n')[:2])
sec = sec[:t0] + entete + '\n' + '\n'.join(lignes) + sec[t1:]
md = md[:debut] + sec + md[fin:]

blocs = []
for nom in ('Débutant', 'Intermédiaire', 'Avancé'):
    for v in sorted([x for x in d['videos'] if x['playlist'] == nom], key=lambda x: x['rang']):
        blocs.append(f"### {nom} {v['rang']:02d} - {v['titre']}\n\n```text\n{v['description']}\n```\n")
i = md.index('## Descriptions YouTube')
j = md.index('### ', i)
md = md[:j] + '\n'.join(blocs)
open(p, 'w', encoding='utf-8').write(md.rstrip() + '\n')

r = os.path.join(DOS, 'README.md')
rd = open(r, encoding='utf-8').read()
rd = re.sub(r'Les \d+ vidéos sont rangées', f'Les {nb} vidéos sont rangées', rd)
rd = re.sub(r'\| \[1-debutant/\]\(1-debutant/\) \| Débutant \| \d+ \| [\d:]+ \|',
            f"| [1-debutant/](1-debutant/) | Débutant | {pl['Débutant']['nombre']} | {pl['Débutant']['duree']} |", rd)
open(r, 'w', encoding='utf-8').write(rd)
print('PLAYLISTS.md et README.md régénérés :', nb, 'vidéos,', hms(total))
