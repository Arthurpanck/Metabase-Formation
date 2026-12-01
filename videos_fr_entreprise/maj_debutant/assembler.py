#!/usr/bin/env python3
"""Assemblage final de la playlist Débutant après la mise à jour (voir CONSIGNE.md).

  1. carte de fin « Merci d'avoir regardé ! » (vrai logo) sur chaque vidéo gardée, fin resserrée à 1 s après la
     dernière parole (outils/montage/carte_fin/ajouter_carte_fin.py) ;
  2. nouvel ordre et nouveaux noms « NN - Titre.mp4 » (git mv), suppression des vidéos retirées (git rm) ;
  3. playlists.json : rang, fichier, titre, durée, prérequis, « À voir avant » / « Vidéo suivante conseillée »,
     et renvois « « Titre » (Débutant, n° NN) » des trois playlists.

Usage : python3 assembler.py --essai     (plan seulement)
        python3 assembler.py             (encode, renomme, met à jour playlists.json)
PLAYLISTS.md et README.md sont régénérés ensuite par generer_docs.py.
"""
import argparse, glob, json, os, re, subprocess, sys, tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '../..'))
DOS = os.path.join(RACINE, 'videos_fr_entreprise')
DEB = os.path.join(DOS, '1-debutant')
CARTE = os.path.join(RACINE, 'outils/montage/carte_fin/ajouter_carte_fin.py')

# (préfixe actuel du fichier, slug, titre YouTube, options de carte de fin, remplacements de description)
ORDRE = [
    ('01', 'metabase-en-3-minutes', 'Metabase en 3 minutes : des données au tableau de bord partagé', {}),
    ('03', 'metabase-concepts', None, {}),
    ('05', 'how-to-ask-a-question-in-the-query-builder', None, {}),
    ('06', 'how-to-filter-data', None, {}),
    ('07', 'how-to-summarize-data', None, {}),
    ('08', 'choose-the-best-chart', None, {}),
    ('09', 'creating-bar-charts', None, {}),
    ('11', 'how-to-build-a-donut-chart-in-less-than-45-seconds', None, {}),
    ('12', 'how-to-create-better-pie-charts', None, {}),
    ('13', 'pivot-tables', None, {}),
    ('14', 'kpi-cards', None, {}),
    ('15', 'how-to-create-a-dashboard', None, {}),
    ('16', 'new-in-metabase-53-save-questions-in-dashboards', None, {}),
    ('17', 'how-to-use-dashboard-filters', None, {}),
    ('19', 'new-in-metabase-51-add-time-grouping-to-your-dashboards',
     'Regroupement temporel Metabase : un filtre pour changer de période', {}),
    ('20', 'new-in-metabase-56-filters-on-dashboard-cards-and-in-headings', None, {}),
    ('21', 'how-to-download-data-from-metabase-dashboards', None, {}),
    ('23', 'whats-in-metabase-63-dashboard-subscriptions-get-pdf-attachments', None, {}),
    ('24', 'create-an-alert', None, {}),
    ('04', 'how-to-explore-data-in-metabase', None, {}),
    ('25', 'new-in-metabase-55-keyboard-shortcuts-everywhere', None, {}),
]
SUPPRIMES = ['10', '18', '22']           # 02 : déjà retiré par la session S1 (fusionné dans 01)
# renvois vers une vidéo supprimée : vers quelle vidéo gardée les rediriger (slug)
REDIRIGE = {
    'metabase-demo-see-metabase-in-action-in-5-mins': 'metabase-en-3-minutes',
    'metabase-en-2-min': 'metabase-en-3-minutes',
    'how-to-create-better-bar-charts': 'creating-bar-charts',
    'new-in-metabase-55-boolean-filters-on-dashboards': 'how-to-use-dashboard-filters',
    'share-a-public-link': 'whats-in-metabase-63-dashboard-subscriptions-get-pdf-attachments',
}
# descriptions entières fournies par les rapports (vidéos refaites) : fichier .txt dans descriptions/<slug>.txt
DESCR = os.path.join(ICI, 'descriptions')
OPTIONS_CARTE = {    # préfixe -> options pour ajouter_carte_fin.py
    '21': ['--coupe', '44.3'],   # « À bientôt ! » isolé après 1,5 s de silence : coupé, la carte de fin suit « Tout le monde est ravi. »
}


def sh(*a, **k):
    print('  $', ' '.join(a)); return subprocess.run(a, check=True, **k)


def duree(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                check=True, capture_output=True, text=True).stdout)


def mmss(s):
    s = round(s); return f'{s // 60}:{s % 60:02d}'


def nom_fichier(rang, titre):
    return f'{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


def un(pref):
    g = sorted(glob.glob(os.path.join(DEB, pref + ' - *.mp4')))
    if len(g) != 1:
        sys.exit(f'{pref} : {len(g)} fichiers trouvés')
    return g[0]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--essai', action='store_true'); o = ap.parse_args()
    pj = os.path.join(DOS, 'playlists.json')
    d = json.load(open(pj, encoding='utf-8'))
    par_slug = {v['slug']: v for v in d['videos']}
    anciens_titres = {v['titre']: v['slug'] for v in d['videos'] if v['playlist'] == 'Débutant'}

    plan = []
    for rang, (pref, slug, titre, _) in enumerate(ORDRE, 1):
        src = un(pref)
        v = par_slug.get(slug)
        if v is None:   # nouvelle vidéo (ouverture) : on part de l'ancienne 01
            v = dict(par_slug['metabase-en-2-min']); v['slug'] = slug
        titre = titre or v['titre']
        plan.append((rang, pref, src, slug, titre, v))
        print(f'{rang:02d} ← {pref}  {titre}')
    for pref in SUPPRIMES:
        print(f'supprimée : {os.path.basename(un(pref))}')
    if o.essai:
        for rang, pref, src, *_ in plan:
            subprocess.run(['python3', CARTE, src, '/dev/null', '--essai'] + OPTIONS_CARTE.get(pref, []))
        return

    # 1-2. carte de fin + renommage
    tmp = tempfile.mkdtemp(prefix='assemblage_')
    sorties = {}
    for rang, pref, src, slug, titre, v in plan:
        out = os.path.join(tmp, f'{rang:02d}.mp4')
        sh('python3', CARTE, src, out, *OPTIONS_CARTE.get(pref, []))
        sorties[rang] = out
    for pref in SUPPRIMES:
        sh('git', '-C', RACINE, 'rm', '-q', un(pref))
    # deux temps pour éviter les collisions de noms (03 → 02 alors que 02 n'existe plus, 05 → 03…)
    temp_noms = {}
    for rang, pref, src, slug, titre, v in plan:
        t = os.path.join(DEB, f'_tmp_{rang:02d}.mp4')
        sh('git', '-C', RACINE, 'mv', src, t); temp_noms[rang] = t
    for rang, pref, src, slug, titre, v in plan:
        final = os.path.join(DEB, nom_fichier(rang, titre))
        sh('git', '-C', RACINE, 'mv', temp_noms[rang], final)
        os.replace(sorties[rang], final)

    # 3. playlists.json
    nouveaux = []
    titre_de = {}            # slug -> (titre, rang)
    for rang, pref, src, slug, titre, v in plan:
        titre_de[slug] = (titre, rang)
    for ancien, cible in REDIRIGE.items():
        titre_de.setdefault(ancien, titre_de[cible])
    t2slug = dict(anciens_titres)

    def renvoi(m):
        t, n = m.group(1), m.group(2)
        s = t2slug.get(t)
        if s is None or s not in titre_de:
            return m.group(0)
        nt, nr = titre_de[s]
        return f'« {nt} » (Débutant, n° {nr:02d})'

    for rang, pref, src, slug, titre, v in plan:
        v = dict(v)
        final = os.path.join(DEB, nom_fichier(rang, titre))
        v.update(playlist='Débutant', rang=rang, fichier='1-debutant/' + os.path.basename(final), titre=titre,
                 duree_s=round(duree(final), 2), duree=mmss(duree(final)))
        f = os.path.join(DESCR, slug + '.txt')
        if os.path.exists(f):
            v['description'] = open(f, encoding='utf-8').read().strip()
        avant = [titre_de[t2slug[p]][0] for p in v.get('prerequis', []) if p in t2slug and t2slug[p] in titre_de
                 and titre_de[t2slug[p]][1] < rang]
        v['prerequis'] = list(dict.fromkeys(avant))
        if slug == 'how-to-explore-data-in-metabase':
            v['pro_enterprise'] = False
        if slug == 'metabase-en-3-minutes':
            v.update(ancien_nom='(nouvelle vidéo : fusion de « Metabase en 2 min » et « Démo de Metabase en 5 minutes »)', documentation=['https://www.metabase.com/docs/latest/getting-started/start'], prerequis=[])
        nouveaux.append(v)
    for i, v in enumerate(nouveaux):
        desc = re.sub(r'« ([^»]+) » \(Débutant, n° (\d+)\)', renvoi, v['description'])
        if v['prerequis']:
            rang_de = {t: r for t, r in titre_de.values()}
            l_avant = 'À voir avant : ' + ' ; '.join(f'« {p} » (Débutant, n° {rang_de[p]:02d})' for p in v['prerequis'])
        elif v['rang'] == 1:
            l_avant = "À voir avant : rien, c'est le point de départ du parcours."
        else:
            l_avant = 'À voir avant : ' + f'« {nouveaux[i - 1]["titre"]} » (Débutant, n° {i:02d})'
        if i + 1 < len(nouveaux):
            l_suiv = f'Vidéo suivante conseillée : « {nouveaux[i + 1]["titre"]} » (Débutant, n° {i + 2:02d})'
        else:
            l_suiv = 'Vidéo suivante conseillée : « ' + [x for x in d['videos'] if x['playlist'] == 'Intermédiaire' and x['rang'] == 1][0]['titre'] + ' » (Intermédiaire, n° 01)'
        desc = re.sub(r'^À voir avant :.*$', l_avant, desc, flags=re.M)
        desc = re.sub(r'^Vidéo suivante conseillée :.*$', l_suiv, desc, flags=re.M)
        v['description'] = desc
    autres = []
    for v in d['videos']:
        if v['playlist'] == 'Débutant':
            continue
        v = dict(v); v['description'] = re.sub(r'« ([^»]+) » \(Débutant, n° (\d+)\)', renvoi, v['description'])
        v['prerequis'] = [titre_de[t2slug[p]][0] if p in t2slug and t2slug[p] in titre_de else p for p in v.get('prerequis', [])]
        autres.append(v)
    d['videos'] = nouveaux + autres
    for p in d['playlists']:
        if p['playlist'] == 'Débutant':
            p['nombre'] = len(nouveaux)
            p['duree_s'] = round(sum(v['duree_s'] for v in nouveaux), 2)
            p['duree'] = '%d:%02d' % divmod(round(p['duree_s']), 60)
    json.dump(d, open(pj, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(pj, 'a').write('\n')
    print('playlists.json mis à jour')


if __name__ == '__main__':
    main()
