#!/usr/bin/env python3
"""Fusion (3 décembre 2026) des deux branches qui avaient refait les playlists en parallèle :
- base : la refonte de décembre (`claude/clever-brahmagupta-epk2hx`, 62 vidéos auditées et passées en QA) ;
- apports de la session « Édition » (`claude/bold-curie-xuhtul`, partie de main du 24 novembre) : Avancé 01 refondu,
  vidéo SQL (ordre des clauses, CTE), Metabot et SQL (fusion des anciennes Metabot + Générer du SQL), Transformations
  (fusion des deux anciennes), Metabot en version Débutant ; suppression de Connecter une base, Groupes et
  autorisations, Studio de données et Bibliothèque. Power BI reste en bonus à la fin de l'Avancé (demande de la refonte).

Les 5 vidéos apportées sont d'abord habillées et terminées comme les autres (miniature d'ouverture,
`ajouter_fin.py --depuis-carte`) puis posées dans travail/fusion/<cle>.mp4 et travail/fusion/<cle>.png.

Usage (racine du dépôt) :
  python3 videos_fr_entreprise/integration/fusion_edition.py plan        # ordre final, rien n'est écrit
  python3 videos_fr_entreprise/integration/fusion_edition.py appliquer   # git mv / git rm / copie, playlists.json,
                                                                         # pourquoi.json, renommages.json
Ensuite : maj_durees.py, generer_docs.py, controles.py.
"""
import glob, json, os, re, shutil, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from ordre import REDIRIGE as REDIRIGE_REFONTE  # noqa: E402

RACINE = os.path.abspath(os.path.join(ICI, '../..'))
DOS = os.path.join(RACINE, 'videos_fr_entreprise')
TRAV = os.path.join(RACINE, 'travail/fusion')
BRANCHE_EDITION = 'origin/claude/bold-curie-xuhtul'

# vidéos apportées : clé de travail/fusion -> slug (entrée de playlists.json de la branche Édition)
NOUVELLES = {
    'a01': 'how-metabase-works-with-your-database',
    'a03': 'sql-ordre-cte-decoupage',
    'a10': 'metabot-sql-avance',
    'a11': 'transformations-avance',
    'd_metabot': 'metabot-debutant',
}

# ordre final : ('<dossier>/<NN>', slug) = vidéo actuelle ; ('+<cle>', slug) = vidéo apportée
DEBUTANT = [(f'1-debutant/{n:02d}', None) for n in range(1, 23)] + [('+d_metabot', 'metabot-debutant')] + \
           [(f'1-debutant/{n:02d}', None) for n in range(23, 26)]
INTERMEDIAIRE = [(f'2-intermediaire/{n:02d}', None) for n in range(1, 21)]
AVANCE = [('+a01', 'how-metabase-works-with-your-database'), ('3-avance/02', None), ('+a03', 'sql-ordre-cte-decoupage')] + \
         [(f'3-avance/{n:02d}', None) for n in range(3, 9)] + \
         [('+a10', 'metabot-sql-avance'), ('+a11', 'transformations-avance'), ('3-avance/17', None)]
PLAYLISTS = [('Débutant', '1-debutant', DEBUTANT), ('Intermédiaire', '2-intermediaire', INTERMEDIAIRE),
             ('Avancé', '3-avance', AVANCE)]

# vidéos actuelles retirées -> vidéo qui reprend leur contenu (None : supprimée à la demande, sans remplaçante)
RETIREES = {
    '3-avance/01': 'how-metabase-works-with-your-database',      # remplacée par la version refondue
    '3-avance/09': 'metabot-sql-avance',
    '3-avance/10': 'metabot-sql-avance',
    '3-avance/11': None,                                          # Connecter une base de données
    '3-avance/12': None,                                          # Groupes et autorisations
    '3-avance/13': None,                                          # Studio de données
    '3-avance/14': 'transformations-avance',
    '3-avance/15': 'transformations-avance',
    '3-avance/16': None,                                          # Bibliothèque
}
REDIRIGE = dict(REDIRIGE_REFONTE) | {
    'metabot-meet-your-new-ai-data-assistant': 'metabot-sql-avance',
    'new-in-metabase-59-ai-sql-generation-in-oss': 'metabot-sql-avance',
    'new-in-metabase-59-transforms': 'transformations-avance',
    'new-in-metabase-64-transform-indexes-lookback-windows-and-more': 'transformations-avance',
}
POURQUOI_NOUVEAU = {
    'metabot-debutant': "Après le mode Recherche, l'autre usage de l'IA : Metabot prend le relais dès qu'on bloque "
                        "(question, filtre, regroupement, colonne, graphique), puis montre ses étapes dans l'éditeur.",
    'how-metabase-works-with-your-database': "Fondations : SQL boîte noire, synchro, cache, et la différence entre modèle "
                                             "(vue dans Metabase) et transformation (vraie table dans la base).",
    'sql-ordre-cte-decoupage': "Après la première requête : comprendre l'ordre d'exécution, les CTE et la méthode pour "
                               "découper une requête, avant les variables.",
    'metabot-sql-avance': "Après tout le bloc SQL : Metabot génère, modifie, explique et corrige les requêtes (fusion des "
                          "anciennes « Metabot » et « Générer du SQL avec l'IA »).",
    'transformations-avance': "Écrire de vraies tables dans la base, les enchaîner, les planifier et les accélérer "
                              "(fusion des deux anciennes vidéos), avant le bonus Power BI.",
}


def mmss(s):
    s = round(s); return f'{s // 60}:{s % 60:02d}'


def duree(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                check=True, capture_output=True, text=True).stdout)


def nom_fichier(rang, titre):
    return f'{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


def fichier_actuel(src):
    d, nn = src.split('/')
    g = sorted(glob.glob(os.path.join(DOS, d, nn + ' - *.mp4')))
    if len(g) != 1:
        sys.exit(f'{src} : {len(g)} fichiers')
    return g[0]


def git(*a):
    subprocess.run(['git', *a], check=True, cwd=RACINE)


def charger():
    pj = json.load(open(os.path.join(DOS, 'playlists.json'), encoding='utf-8'))
    edition = json.loads(subprocess.run(['git', 'show', f'{BRANCHE_EDITION}:videos_fr_entreprise/playlists.json'],
                                        cwd=RACINE, check=True, capture_output=True).stdout)
    par_fichier = {v['fichier']: v for v in pj['videos']}
    ed = {v['slug']: v for v in edition['videos']}
    plan = []
    for nom, dossier, liste in PLAYLISTS:
        for rang, (src, slug) in enumerate(liste, 1):
            e = dict(playlist=nom, dossier=dossier, rang=rang, src=src)
            if src.startswith('+'):
                cle = src[1:]
                e.update(json=dict(ed[slug]), slug=slug, video_src=os.path.join(TRAV, cle + '.mp4'),
                         png_src=os.path.join(TRAV, cle + '.png'), nouvelle=True)
            else:
                f = fichier_actuel(src)
                v = par_fichier[os.path.relpath(f, DOS)]
                e.update(json=dict(v), slug=v['slug'], video_src=f, nouvelle=False,
                         png_src=os.path.join(DOS, 'miniatures', dossier, src.split('/')[1] + '.png'))
            e['titre'] = e['json']['titre']
            e['nom'] = nom_fichier(rang, e['titre'])
            e['final'] = os.path.join(DOS, dossier, e['nom'])
            e['png'] = os.path.join(DOS, 'miniatures', dossier, f'{rang:02d}.png')
            plan.append(e)
    # titres des vidéos retirées -> slug de la remplaçante (None : supprimée), lus avant tout git rm
    retirees = {}
    for k, rempl in RETIREES.items():
        f = glob.glob(os.path.join(DOS, k.split('/')[0], k.split('/')[1] + ' - *.mp4'))
        if f:
            retirees[par_fichier[os.path.relpath(f[0], DOS)]['titre']] = rempl
    pj['_retirees'] = retirees
    return pj, edition, plan


def cmd_plan():
    pj, _, plan = charger()
    for e in plan:
        marque = 'NOUVELLE' if e['nouvelle'] else e['src']
        print(f"{e['playlist'][:3]} {e['rang']:02d}  {e['titre'][:80]:80s}  <- {marque}")
    print('retirées :', ', '.join(f"{k} → {v or 'supprimée'}" for k, v in RETIREES.items()))
    manquent = [e['video_src'] for e in plan if not os.path.exists(e['video_src'])]
    if manquent:
        print('MANQUENT :', *manquent, sep='\n  ')


def maj_json(pj, edition, plan):
    """playlists.json : nouvel ordre, durées, prérequis existants et placés avant, « À voir avant » / « Vidéo suivante
    conseillée » recalculés, renvois « Titre » (Playlist, n° NN) remis à jour, renvois vers une vidéo supprimée retirés"""
    final = {e['slug']: e for e in plan}
    ordre = {e['slug']: i for i, e in enumerate(plan)}
    t2s = {}
    for v in edition['videos'] + pj['videos']:
        t2s.setdefault(v['titre'], REDIRIGE.get(v['slug'], v['slug']))
    for titre, v in pj.pop('_retirees').items():
        t2s[titre] = v
    for e in plan:
        t2s[e['titre']] = e['slug']

    def ref(slug):
        e = final[slug]
        return f"« {e['titre']} » ({e['playlist']}, n° {e['rang']:02d})"

    def resoudre(titre):
        s = t2s.get(titre)
        s = REDIRIGE.get(s, s)
        return s if s in final else None

    videos, retires = [], []
    for i, e in enumerate(plan):
        v = e['json']
        pre = []
        for p in v.get('prerequis', []):
            s = resoudre(p)
            if s and ordre[s] < i and s not in pre:
                pre.append(s)
        d = duree(e['final'])
        v.update(playlist=e['playlist'], rang=e['rang'], fichier=f"{e['dossier']}/{e['nom']}", titre=e['titre'],
                 slug=e['slug'], prerequis=[final[s]['titre'] for s in pre], duree_s=round(d, 2), duree=mmss(d))
        if e['nouvelle']:
            v['fusion'] = 'apportée par la session « Édition » (claude/bold-curie-xuhtul)'
        v['_pre'] = pre
        videos.append(v)
    for i, v in enumerate(videos):
        lignes = []
        for l in v['description'].split('\n'):
            # ligne qui renvoie à une vidéo supprimée sans remplaçante : retirée
            cites = re.findall(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé)(?:, n° \d+)?\)', l)
            if cites and any(resoudre(c) is None for c in cites) and not l.startswith(('À voir avant', 'Vidéo suivante')):
                retires.append((v['titre'], l)); continue
            lignes.append(re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé)(?:, n° \d+)?\)',
                                 lambda m: ref(resoudre(m.group(1))) if resoudre(m.group(1)) else m.group(0), l))
        if v['_pre']:
            avant = 'À voir avant : ' + ' ; '.join(ref(s) for s in v['_pre'])
        elif i == 0:
            avant = "À voir avant : rien, c'est le point de départ du parcours."
        else:
            avant = 'À voir avant : ' + ref(videos[i - 1]['slug'])
        suiv = ('Vidéo suivante conseillée : ' + ref(videos[i + 1]['slug'])) if i + 1 < len(videos) \
            else 'Dernière vidéo du parcours.'
        lignes = [l for l in lignes if not re.match(r'^(Vidéo suivante conseillée :|Dernière vidéo du parcours)', l)]
        k = next((j for j, l in enumerate(lignes) if l.startswith('À voir avant :')), None)
        if k is None:
            k = next(j for j, l in enumerate(lignes) if l.startswith('Documentation Metabase'))
            lignes[k:k] = [avant, suiv, '']
        else:
            lignes[k:k + 1] = [avant, suiv]
        v['description'] = '\n'.join(lignes)
        v.pop('_pre')
    ordre_cles = ['playlist', 'rang', 'fichier', 'titre', 'description', 'hashtags', 'duree_s', 'duree', 'ancien_nom',
                  'slug', 'documentation', 'prerequis', 'pro_enterprise', 'refonte', 'fusion']
    pj['videos'] = [{k: v[k] for k in ordre_cles if k in v} | {k: x for k, x in v.items() if k not in ordre_cles}
                    for v in videos]
    for p in pj['playlists']:
        vs = [v for v in pj['videos'] if v['playlist'] == p['playlist']]
        p['nombre'] = len(vs)
        p['duree_s'] = round(sum(v['duree_s'] for v in vs), 2)
        p['duree'] = mmss(p['duree_s'])
    with open(os.path.join(DOS, 'playlists.json'), 'w', encoding='utf-8') as f:
        json.dump(pj, f, ensure_ascii=False, indent=1); f.write('\n')
    return retires


def cmd_appliquer():
    pj, edition, plan = charger()
    if any(not os.path.exists(e['video_src']) or not os.path.exists(e['png_src']) for e in plan):
        sys.exit('sources manquantes : lancer « plan »')
    ren = json.load(open(os.path.join(ICI, 'renommages.json'), encoding='utf-8'))
    # 1. retirées : git rm (vidéo + miniature) ; liens des documents vers la remplaçante
    rm = {}
    for k, rempl in RETIREES.items():
        f = fichier_actuel(k)
        rm[os.path.relpath(f, DOS)] = rempl
        git('rm', '-q', f, os.path.join(DOS, 'miniatures', k.split('/')[0], k.split('/')[1] + '.png'))
    # 2. vidéos gardées : vers un nom temporaire puis le nom final (pas de collision entre rangs)
    tmp = []
    for e in plan:
        if e['nouvelle']:
            continue
        t, tp = e['final'] + '.fusion_tmp', e['png'] + '.fusion_tmp'
        git('mv', e['video_src'], t); git('mv', e['png_src'], tp)
        tmp.append((t, e['final'], tp, e['png']))
        avant = os.path.relpath(e['video_src'], DOS)
        if avant != os.path.relpath(e['final'], DOS):
            ren[avant] = os.path.relpath(e['final'], DOS)
    for t, f, tp, p in tmp:
        git('mv', t, f); git('mv', tp, p)
    # 3. vidéos apportées
    for e in plan:
        if e['nouvelle']:
            shutil.copyfile(e['video_src'], e['final']); shutil.copyfile(e['png_src'], e['png'])
            git('add', e['final'], e['png'])
    for anc, rempl in rm.items():
        if rempl:
            ren[anc] = next(os.path.relpath(e['final'], DOS) for e in plan if e['slug'] == rempl)
    json.dump(ren, open(os.path.join(ICI, 'renommages.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    pq = json.load(open(os.path.join(ICI, 'pourquoi.json'), encoding='utf-8'))
    pq.update(POURQUOI_NOUVEAU)
    pq['from-power-bi-to-metabase'] = pq.get('from-power-bi-to-metabase', '')
    json.dump(pq, open(os.path.join(ICI, 'pourquoi.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    retires = maj_json(pj, edition, plan)
    for t, l in retires:
        print(f'renvoi retiré ({t}) : {l}')
    print('supprimées sans remplaçante :', [k for k, v in rm.items() if not v])


if __name__ == '__main__':
    {'plan': cmd_plan, 'appliquer': cmd_appliquer}[sys.argv[1] if len(sys.argv) > 1 else 'plan']()
