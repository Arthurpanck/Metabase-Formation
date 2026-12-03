#!/usr/bin/env python3
"""Intégration de la refonte de décembre 2026 (videos_fr_entreprise/_refontes/PLAN_INTEGRATION.md).

Étapes (depuis la racine du dépôt), dans cet ordre :
  python3 videos_fr_entreprise/integration/integrer.py plan        # ordre final, sources, noms (rien n'est écrit)
  python3 videos_fr_entreprise/integration/integrer.py habiller [-j 2] [--seulement Intermédiaire/03 …]
        # les 16 livraisons _refontes/<dossier>/video.mp4 → travail/integration/habilles/<dossier>/<NN>.mp4,
        # miniature PNG 1280×720 → travail/integration/mini/<dossier>/<NN>.png, planche → travail/integration/planches/
        # (outils/montage/habiller.py, pastille = playlist de DESTINATION, titre_miniature de fiche.json)
  python3 videos_fr_entreprise/integration/integrer.py stereo      # vidéos déjà habillées : son mono → stéréo
        # (image copiée, AAC 192k 48 kHz 2 canaux, même sonie) → travail/integration/stereo/<dossier>/<NN>.mp4
  python3 videos_fr_entreprise/integration/integrer.py appliquer   # git rm / git mv / copie des vidéos et miniatures,
        # playlists.json (rangs, fichiers, titres, durées ffprobe, prérequis, « À voir avant » / « Vidéo suivante »)
Ensuite : generer_docs.py (PLAYLISTS.md, README.md), controles.py.
"""
import argparse, glob, json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from ordre import PLAYLISTS, SUPPRIMES, REMPLACE, REDIRIGE, MODES, REPRIS_PAR  # noqa: E402

RACINE = os.path.abspath(os.path.join(ICI, '../..'))
DOS = os.path.join(RACINE, 'videos_fr_entreprise')
TRAV = os.path.join(RACINE, 'travail/integration')
sys.path.insert(0, os.path.join(RACINE, 'outils/montage'))


def sh(*a, **k):
    print('  $', ' '.join(a)); return subprocess.run(a, check=True, **k)


def duree(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                check=True, capture_output=True, text=True).stdout)


def canaux(p):
    return int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=channels',
                               '-of', 'csv=p=0', p], check=True, capture_output=True, text=True).stdout.strip())


def lufs(p):
    e = subprocess.run(['ffmpeg', '-v', 'info', '-i', p, '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', e)
    return float(m[-1]) if m else None


def mmss(s):
    s = round(s); return f'{s // 60}:{s % 60:02d}'


def nom_fichier(rang, titre):
    return f'{rang:02d} - {titre.replace(" : ", " - ").replace(":", " -")}.mp4'


def fichier_actuel(src):
    """'2-intermediaire/12' -> chemin du fichier actuel « 12 - … .mp4 »"""
    d, nn = src.split('/')
    g = sorted(glob.glob(os.path.join(DOS, d, nn + ' - *.mp4')))
    if len(g) != 1:
        sys.exit(f'{src} : {len(g)} fichiers')
    return g[0]


def charger():
    """plan complet : une entrée par vidéo finale"""
    pj = json.load(open(os.path.join(DOS, 'playlists.json'), encoding='utf-8'))
    par_slug = {v['slug']: v for v in pj['videos']}
    plan = []
    for nom, dossier, liste in PLAYLISTS:
        for rang, (src, slug) in enumerate(liste, 1):
            e = dict(playlist=nom, dossier=dossier, rang=rang, src=src, slug=slug)
            if src.startswith('_refontes/'):
                f = json.load(open(os.path.join(DOS, src, 'fiche.json'), encoding='utf-8'))
                e.update(fiche=f, titre=f['titre'], titre_miniature=f['titre_miniature'],
                         video_src=os.path.join(DOS, src, 'video.mp4'))
                anc = [k for k, v in REMPLACE.items() if v == src]
                e['ancien'] = fichier_actuel(anc[0]) if anc else None
            else:
                v = par_slug[slug]
                e.update(json=v, titre=v['titre'], video_src=fichier_actuel(src), ancien=fichier_actuel(src))
            e['nom'] = nom_fichier(rang, e['titre'])
            e['final'] = os.path.join(DOS, dossier, e['nom'])
            e['cle'] = f'{dossier}/{rang:02d}'
            plan.append(e)
    return pj, plan


def cmd_plan(A):
    pj, plan = charger()
    for e in plan:
        a = os.path.relpath(e['ancien'], DOS) if e['ancien'] else '—'
        print(f"{e['playlist'][:3]} {e['rang']:02d} ← {e['src']:<70} {len(e['titre']):2d} car. {e['nom']}\n"
              f"          historique git : {a}")
    for s in SUPPRIMES:
        print('supprimée :', os.path.relpath(fichier_actuel(s), DOS))
    noms = [e['final'] for e in plan]
    assert len(set(noms)) == len(noms), 'doublon de nom'
    assert all(len(e['titre']) <= 70 for e in plan), 'titre > 70'
    print(len(plan), 'vidéos :', ', '.join(f"{n} {len(l)}" for n, _, l in PLAYLISTS))


def cmd_habiller(A):
    import habiller as H
    pj, plan = charger()
    todo = [e for e in plan if e['src'].startswith('_refontes/')]
    if A.seulement:
        todo = [e for e in todo if f"{e['playlist']}/{e['rang']:02d}" in A.seulement or e['src'] in A.seulement]
    rap_p = os.path.join(TRAV, 'habillage_refontes.json')
    rapport = json.load(open(rap_p)) if os.path.exists(rap_p) else {}

    def un(e):
        out = os.path.join(TRAV, 'habilles', e['dossier'], f"{e['rang']:02d}.mp4")
        png = os.path.join(TRAV, 'mini', e['dossier'], f"{e['rang']:02d}.png")
        pla = os.path.join(TRAV, 'planches', f"{e['dossier']}_{e['rang']:02d}.png")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        m = MODES.get(e['src'], {})
        try:
            r = H.habiller(e['video_src'], e['titre_miniature'], e['playlist'], out, png, False, m.get('coupe'),
                           m.get('parole'), m.get('vignette'), pla, False, threads=2 if A.j > 1 else 0,
                           log=lambda s: print(f"[{e['cle']}] {s}", flush=True), mode=m.get('fin', 'contenu'),
                           effacer=m.get('effacer'))
        except (Exception, SystemExit) as x:
            print(f"ÉCHEC {e['cle']} : {x}", flush=True)
            return e, dict(echec=str(x))
        r.update(source=e['src'], fichier=f"{e['dossier']}/{e['nom']}")
        return e, r

    with ThreadPoolExecutor(A.j) as ex:
        for e, r in ex.map(un, todo):
            rapport[e['cle']] = r
            json.dump(rapport, open(rap_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('terminé')


def cmd_stereo(A):
    pj, plan = charger()
    rap_p = os.path.join(TRAV, 'stereo.json')
    rapport = json.load(open(rap_p)) if os.path.exists(rap_p) else {}
    for e in plan:
        if e['src'].startswith('_refontes/'):
            continue
        out = os.path.join(TRAV, 'stereo', e['dossier'], f"{e['rang']:02d}.mp4")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        src = e['video_src']
        nc = canaux(src)
        if os.path.exists(out) and e['cle'] in rapport:
            continue
        if nc == 2:
            shutil.copyfile(src, out)
        else:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:v', '-map', '0:a', '-c:v', 'copy',
                            '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out],
                           check=True)
        rapport[e['cle']] = dict(source=os.path.relpath(src, DOS), canaux_avant=nc, canaux_apres=canaux(out),
                                 lufs_avant=lufs(src), lufs_apres=lufs(out), duree_s=round(duree(out), 2))
        print(e['cle'], rapport[e['cle']], flush=True)
        json.dump(rapport, open(rap_p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('terminé')


# ---------------------------------------------------------------------------------------------- appliquer
def git(*a):
    return sh('git', '-C', RACINE, *a)


def cmd_appliquer(A):
    pj, plan = charger()
    # 0. toutes les vidéos préparées existent
    prep = {}
    for e in plan:
        sous = 'habilles' if e['src'].startswith('_refontes/') else 'stereo'
        p = os.path.join(TRAV, sous, e['dossier'], f"{e['rang']:02d}.mp4")
        if not os.path.exists(p):
            sys.exit(f'manque {p}')
        prep[e['cle']] = p
    mini_prep = {}
    anciennes_mini = {}
    for e in plan:
        if e['src'].startswith('_refontes/'):
            mini_prep[e['cle']] = os.path.join(TRAV, 'mini', e['dossier'], f"{e['rang']:02d}.png")
        else:
            d, nn = e['src'].split('/')
            anciennes_mini[e['cle']] = os.path.join(DOS, 'miniatures', d, nn + '.png')
    for p in list(mini_prep.values()) + list(anciennes_mini.values()):
        if not os.path.exists(p):
            sys.exit(f'manque miniature {p}')

    # 1. suppressions
    fichier_actuel_avant = {s: fichier_actuel(s) for s in SUPPRIMES}
    for s in SUPPRIMES:
        git('rm', '-q', fichier_actuel(s))
    # 2. renommages en deux temps (git mv : l'historique suit l'ancien fichier, puis le contenu est remplacé)
    tmp = {}
    for e in plan:
        if e['ancien']:
            t = os.path.join(DOS, e['dossier'], f"_tmp_{e['rang']:02d}.mp4")
            git('mv', e['ancien'], t); tmp[e['cle']] = t
    for e in plan:
        if e['cle'] in tmp:
            git('mv', tmp[e['cle']], e['final'])
        shutil.copyfile(prep[e['cle']], e['final'])
    git('add', *[e['final'] for e in plan])
    # 3. les mp4 des livraisons ne restent pas en double dans _refontes/
    for e in plan:
        if e['src'].startswith('_refontes/'):
            git('rm', '-q', e['video_src'])
    # 4. miniatures renumérotées
    tmpm = {}
    for e in plan:
        if e['cle'] in anciennes_mini:
            t = os.path.join(DOS, 'miniatures', e['dossier'], f"_tmp_{e['rang']:02d}.png")
            os.makedirs(os.path.dirname(t), exist_ok=True)
            git('mv', anciennes_mini[e['cle']], t); tmpm[e['cle']] = t
    for e in plan:
        dest = os.path.join(DOS, 'miniatures', e['dossier'], f"{e['rang']:02d}.png")
        if e['cle'] in tmpm:
            git('mv', tmpm[e['cle']], dest)
        else:
            shutil.copyfile(mini_prep[e['cle']], dest); git('add', dest)
    # 5. table des renommages (ancien fichier -> nouveau, None = supprimé), pour corriger les liens des documents
    par_src = {e['src']: e for e in plan}
    ren = {os.path.relpath(fichier_actuel_avant[s], DOS): os.path.relpath(par_src[REPRIS_PAR[s]]['final'], DOS)
           for s in SUPPRIMES}
    for e in plan:
        if e['ancien']:
            ren[os.path.relpath(e['ancien'], DOS)] = os.path.relpath(e['final'], DOS)
        if e['src'].startswith('_refontes/'):
            ren[os.path.relpath(e['video_src'], DOS)] = os.path.relpath(e['final'], DOS)
    json.dump(ren, open(os.path.join(ICI, 'renommages.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # 6. playlists.json
    maj_json(pj, plan)
    git('add', os.path.join(DOS, 'playlists.json'))
    print('appliqué')


def maj_json(pj, plan, sortie=None):
    anciens = {v['slug']: v for v in pj['videos']}
    final = {e['slug']: e for e in plan}
    # titre (ancien ou de fiche) -> slug final
    t2s = {}
    for v in pj['videos']:
        t2s[v['titre']] = REDIRIGE.get(v['slug'], v['slug'])
    for e in plan:
        t2s[e['titre']] = e['slug']
        if 'fiche' in e:
            for anc in e['fiche'].get('remplace', []):
                pass
    ordre_global = {e['slug']: i for i, e in enumerate(plan)}

    def ref(slug):
        e = final[slug]
        return f"« {e['titre']} » ({e['playlist']}, n° {e['rang']:02d})"

    def resoudre(titre):
        s = t2s.get(titre)
        s = REDIRIGE.get(s, s)
        return s if s in final else None

    videos = []
    for i, e in enumerate(plan):
        if 'fiche' in e:
            f = e['fiche']
            v = dict(description=f['description'], hashtags=f.get('hashtags', []),
                     documentation=f.get('documentation', []), prerequis=f.get('prerequis', []),
                     pro_enterprise=bool(f.get('pro_enterprise', False)))
            anc = [k for k, x in REMPLACE.items() if x == e['src']]
            olds = [o for o in anciens.values() if REDIRIGE.get(o['slug']) == e['slug']]
            if anc and e['slug'] in anciens:
                v['ancien_nom'] = anciens[e['slug']]['ancien_nom']
            elif olds:
                v['ancien_nom'] = '(refonte de ' + ' + '.join(
                    '« ' + re.sub(r' - FR \(doublage Clémence\)\.mp4$', '', o['ancien_nom']) + ' »' for o in olds) + ')'
            else:
                v['ancien_nom'] = '(nouvelle vidéo)'
            v['refonte'] = e['src'] + '/'
        else:
            v = dict(e['json'])
        # prérequis : existants, placés avant, dédoublonnés
        pre = []
        for p in v.get('prerequis', []):
            s = resoudre(p)
            if s and ordre_global[s] < i and s not in pre:
                pre.append(s)
        d = duree(e['final']) if os.path.exists(e['final']) else None
        v.update(playlist=e['playlist'], rang=e['rang'], fichier=f"{e['dossier']}/{e['nom']}", titre=e['titre'],
                 slug=e['slug'], prerequis=[final[s]['titre'] for s in pre])
        if d is not None:
            v.update(duree_s=round(d, 2), duree=mmss(d))
        elif 'duree_s' not in v:                       # essai à blanc, avant appliquer
            v.update(duree_s=e['fiche']['duree_s'], duree=mmss(e['fiche']['duree_s']))
        v['_pre'] = pre
        videos.append(v)
    for i, v in enumerate(videos):
        desc = v['description']
        # renvois « Titre » (Playlist, n° NN) dans le texte : titre et place actuels
        def renvoi(m):
            s = resoudre(m.group(1))
            return ref(s) if s else m.group(0)
        desc = re.sub(r'« ([^»]+) » \((?:Débutant|Intermédiaire|Avancé)(?:, n° \d+)?\)', renvoi, desc)
        if v['_pre']:
            avant = 'À voir avant : ' + ' ; '.join(ref(s) for s in v['_pre'])
        elif i == 0:
            avant = "À voir avant : rien, c'est le point de départ du parcours."
        else:
            avant = 'À voir avant : ' + ref(videos[i - 1]['slug'])
        suiv = ('Vidéo suivante conseillée : ' + ref(videos[i + 1]['slug'])) if i + 1 < len(videos) \
            else 'Dernière vidéo du parcours.'
        lignes = desc.split('\n')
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
                  'slug', 'documentation', 'prerequis', 'pro_enterprise', 'refonte']
    pj['videos'] = [{k: v[k] for k in ordre_cles if k in v} | {k: x for k, x in v.items() if k not in ordre_cles}
                    for v in videos]
    for p in pj['playlists']:
        vs = [v for v in pj['videos'] if v['playlist'] == p['playlist']]
        p['nombre'] = len(vs)
        p['duree_s'] = round(sum(v['duree_s'] for v in vs), 2)
        p['duree'] = '%d:%02d' % divmod(round(p['duree_s']), 60)
    with open(sortie or os.path.join(DOS, 'playlists.json'), 'w', encoding='utf-8') as f:
        json.dump(pj, f, ensure_ascii=False, indent=1); f.write('\n')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('etape', choices=['plan', 'habiller', 'stereo', 'appliquer', 'json'])
    ap.add_argument('-j', type=int, default=2)
    ap.add_argument('--seulement', nargs='*')
    A = ap.parse_args()
    if A.etape == 'json':          # recalcul de playlists.json seul (après appliquer)
        pj, plan = charger_apres()
        maj_json(pj, plan); return
    {'plan': cmd_plan, 'habiller': cmd_habiller, 'stereo': cmd_stereo, 'appliquer': cmd_appliquer}[A.etape](A)


def charger_apres():
    raise SystemExit('étape json : à n\'utiliser qu\'avant appliquer (les sources ont changé de nom ensuite)')


if __name__ == '__main__':
    main()
