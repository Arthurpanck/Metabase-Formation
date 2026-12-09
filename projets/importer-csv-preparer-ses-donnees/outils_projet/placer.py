#!/usr/bin/env python3
"""Place la nouvelle vidéo « Importer un fichier Excel ou CSV » en Débutant n° 06, juste avant « Choisir le bon graphique ».

- l'ancienne « 25 - Importer un fichier Excel ou CSV dans Metabase, pas à pas.mp4 » et sa miniature sont retirées ;
- les vidéos Débutant 06 à 24 passent en 07 à 25 (git mv, l'historique suit ; miniatures aussi) ; 26 ne bouge pas ;
- playlists.json : rangs, fichiers, renvois « Titre » (Playlist, n° NN) de toutes les descriptions, lignes « Vidéo
  suivante conseillée », description de la playlist, durées ;
- integration/pourquoi.json et integration/renommages.json mis à jour, puis integration/generer_docs.py (PLAYLISTS.md,
  README.md, liens).

Usage (racine du dépôt) : python3 projets/importer-csv-preparer-ses-donnees/outils_projet/placer.py VIDEO.mp4 MINI.png
"""
import glob, json, os, re, shutil, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.dirname(ICI)
RACINE = os.path.abspath(os.path.join(PROJ, '../..'))
DOS = os.path.join(RACINE, 'videos_fr_entreprise')
DEB = os.path.join(DOS, '1-debutant')
MINI = os.path.join(DOS, 'miniatures', '1-debutant')
RANG = 6
ANCIEN_SLUG = 'importer-un-fichier-csv'
FICHE = json.load(open(os.path.join(PROJ, 'fiche.json'), encoding='utf-8'))


def git(*a):
    print('  $ git', ' '.join(a)); subprocess.run(['git', '-C', RACINE, *a], check=True)


def duree(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of',
                                          'csv=p=0', p]).decode())


def mmss(s):
    return '%d:%02d' % divmod(round(s), 60)


def nom_fichier(rang, titre):
    return f'{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


def un(nn):
    g = glob.glob(os.path.join(DEB, f'{nn:02d} - *.mp4'))
    assert len(g) == 1, (nn, g)
    return g[0]


def main():
    video, mini = sys.argv[1], sys.argv[2]
    pj = json.load(open(os.path.join(DOS, 'playlists.json'), encoding='utf-8'))
    ancien = next(v for v in pj['videos'] if v['slug'] == ANCIEN_SLUG)
    a_rang = ancien['rang']
    assert ancien['playlist'] == 'Débutant' and a_rang > RANG
    ren = {}
    # 1. fichiers
    anc_f = un(a_rang)
    git('rm', '-q', anc_f, os.path.join(MINI, f'{a_rang:02d}.png'))
    nouveau_nom = nom_fichier(RANG, FICHE['titre'])
    ren[os.path.relpath(anc_f, DOS)] = '1-debutant/' + nouveau_nom
    for nn in range(a_rang - 1, RANG - 1, -1):
        f = un(nn)
        nf = os.path.join(DEB, f'{nn + 1:02d}' + os.path.basename(f)[2:])
        git('mv', f, nf)
        git('mv', os.path.join(MINI, f'{nn:02d}.png'), os.path.join(MINI, f'{nn + 1:02d}.png'))
        ren[os.path.relpath(f, DOS)] = os.path.relpath(nf, DOS)
    dest = os.path.join(DEB, nouveau_nom)
    shutil.copyfile(video, dest)
    shutil.copyfile(mini, os.path.join(MINI, f'{RANG:02d}.png'))
    git('add', dest, os.path.join(MINI, f'{RANG:02d}.png'))

    # 2. playlists.json
    vids = [v for v in pj['videos'] if v['slug'] != ANCIEN_SLUG]
    for v in vids:
        if v['playlist'] == 'Débutant' and RANG <= v['rang'] < a_rang:
            v['rang'] += 1
            v['fichier'] = '1-debutant/' + f"{v['rang']:02d}" + v['fichier'].split('/', 1)[1][2:]
    d = duree(dest)
    nv = {'playlist': 'Débutant', 'rang': RANG, 'fichier': '1-debutant/' + nouveau_nom, 'titre': FICHE['titre'],
          'description': FICHE['description'], 'hashtags': FICHE['hashtags'], 'duree_s': round(d, 2),
          'duree': mmss(d), 'ancien_nom': '(refonte de « %s »)' % ancien['titre'], 'slug': FICHE['slug'],
          'documentation': FICHE['documentation'], 'prerequis': FICHE['prerequis'], 'pro_enterprise': False,
          'refonte': 'projets/importer-csv-preparer-ses-donnees/'}
    vids.append(nv)
    ordre_pl = [p['playlist'] for p in pj['playlists']]
    vids.sort(key=lambda v: (ordre_pl.index(v['playlist']), v['rang']))
    place = {v['titre']: v for v in vids}
    place[ancien['titre']] = nv                               # renvois vers l'ancienne vidéo -> la nouvelle

    def ref(v):
        return f"« {v['titre']} » ({v['playlist']}, n° {v['rang']:02d})"

    for i, v in enumerate(vids):
        v['prerequis'] = [nv['titre'] if p == ancien['titre'] else p for p in v.get('prerequis', [])]
        desc = re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé)(?:, n° \d+)?\)',
                      lambda m: ref(place[m.group(1)]) if m.group(1) in place else m.group(0), v['description'])
        suiv = ('Vidéo suivante conseillée : ' + ref(vids[i + 1])) if i + 1 < len(vids) else 'Dernière vidéo du parcours.'
        desc = re.sub(r'^(Vidéo suivante conseillée :.*|Dernière vidéo du parcours\.?)$', suiv, desc, flags=re.M)
        if 'Vidéo suivante conseillée' not in desc and 'Dernière vidéo' not in desc:
            desc = re.sub(r'^(À voir avant :.*)$', lambda m: m.group(1) + '\n' + suiv, desc, count=1, flags=re.M)
        v['description'] = desc
    pj['videos'] = vids
    p = pj['playlists'][0]
    p['description'] = FICHE['description_playlist']
    for p in pj['playlists']:
        vs = [v for v in vids if v['playlist'] == p['playlist']]
        p['nombre'] = len(vs)
        p['duree_s'] = round(sum(v['duree_s'] for v in vs), 2)
        p['duree'] = mmss(p['duree_s'])
    with open(os.path.join(DOS, 'playlists.json'), 'w', encoding='utf-8') as f:
        json.dump(pj, f, ensure_ascii=False, indent=1); f.write('\n')

    # 3. pourquoi.json, renommages.json (les anciennes cibles renommées suivent)
    pq_p = os.path.join(DOS, 'integration', 'pourquoi.json')
    pq = json.load(open(pq_p, encoding='utf-8'))
    pq = {(FICHE['slug'] if k == ANCIEN_SLUG else k): (FICHE['pourquoi'] if k == ANCIEN_SLUG else x)
          for k, x in pq.items()}
    json.dump(pq, open(pq_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    rn_p = os.path.join(DOS, 'integration', 'renommages.json')
    rn = json.load(open(rn_p, encoding='utf-8'))
    rn = {k: ren.get(x, x) for k, x in rn.items()}
    rn.update(ren)
    json.dump(rn, open(rn_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    subprocess.run([sys.executable, os.path.join(DOS, 'integration', 'generer_docs.py')], check=True)
    print('placée :', nouveau_nom, mmss(d))


if __name__ == '__main__':
    main()
