#!/usr/bin/env python3
"""Planification de « Metabase en 3 minutes » : instants des répliques (script_fr.json > t) et des gestes (temps.json).

Création sans vidéo d'origine : la voix fait foi. Chaque geste est accroché à un MOT d'une réplique (« clic » au mot
« Total »…), puis repoussé si besoin pour respecter la lisibilité (≥ 1,1 s entre deux clics, temps d'affichage d'un
écran) ; chaque réplique commence quand l'écran dont elle parle est prêt (contraintes « pret »), sans chevaucher la
précédente.
Source des mots :
  --clips mots_clips.json        mots de chaque clip (Whisper sur les clips seuls) : 1re passe, avant l'assemblage
  --voix  mots_voix.json         mots de la voix assemblée (Whisper sur voix_fr.wav) : passe finale (instants réels)
  python3 planifier.py --clips travail/<slug>/mots_clips.json --durees travail/<slug>/clips_lead.json [--ecrire]
  python3 planifier.py --voix travail/<slug>/mots_voix.json [--ecrire]   (garde les t du script, recalcule temps.json)
  --ecarts ecarts.json [--marge 0.15] : durées réelles {geste: [précédent, durée]} relevées sur une prise (anchors.json)
"""
import json, os, sys, unicodedata, re
HERE = os.path.dirname(os.path.abspath(__file__))
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d


def n(s):
    s = unicodedata.normalize('NFKD', s.lower()); s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]', '', s)


# (clé, réplique, mot, n° d'occurrence, décalage) ; réplique None = geste sans mot (seulement des minimums)
# mins : liste (clé, délai) : le geste a lieu au plus tôt délai s après la clé
G = [
    ('debut', None, None, 0, 0, [('_fin1', 0.3)]),
    ('bases', 2, 'commandes', 0, 0.0, [('debut', 1.6)]),
    ('sdb', 2, 'base', 0, 0.2, [('bases', 1.3)]),
    ('orders', 3, 'orders', 0, 0.0, [('sdb', 2.4)]),
    ('total', 4, 'total', 0, 0.1, [('orders', 3.0)]),
    ('somme', 4, 'temps', 0, 0.0, [('total', 1.4)]),
    ('survol_courbe', 5, 'graphique', 0, 0.5, [('somme', 1.8)]),
    ('visu', 6, 'clic', 0, 0.0, [('survol_courbe', 3.3)]),
    ('barres', 6, 'barres', 0, 0.0, [('visu', 1.3)]),
    ('aire', 6, 'aire', 0, 0.0, [('barres', 1.15)]),
    ('courbe', 6, 'courbe', 0, 0.0, [('aire', 1.15)]),
    # QA v5 : plus de clic « Terminé » (termine_visu) : « Sauvegarder » suit directement la courbe
    ('sauver1', 7, 'enregistrons', 0, 0.3, [('courbe', 1.4), ('_fin6', 0.3)]),
    ('nom1', None, None, 0, 0, [('sauver1', 1.0)]),
    ('taper1', None, None, 0, 0, [('nom1', 0.4)]),           # début de saisie (20 lettres en 1,2 s)
    ('ou1', 8, 'dans', 0, 0.2, [('taper1', 1.6)]),
    ('acme', 8, 'boutique', 0, 0.2, [('ou1', 1.4)]),
    ('nv_tdb', 8, 'nouveau', 0, 0.0, [('acme', 1.2)]),
    ('taper_tdb', 8, 'nos', 0, -0.3, [('nv_tdb', 0.8)]),  # « Nos stats » tapé en 0,7 s
    ('creer', 9, 'cree', 0, 0.0, [('taper_tdb', 1.5)]),             # réplique 9 (QA) : « Je le crée,
    ('selection1', 9, 'selectionne', 0, 0.0, [('creer', 1.1)]),     #   je le sélectionne…
    ('ok1', 9, 'enregistre', 0, 0.0, [('selection1', 1.1)]),        #   et j'enregistre. »
    ('survol_tdb', 10, 'graphique', 0, 0.0, [('ok1', 2.2)]),
    ('sauver_tdb1', 10, 'sauvegarde', 0, 0.2, [('survol_tdb', 1.4)]),
    ('nouveau', 11, 'nouveau', 0, 0.15, [('sauver_tdb1', 2.8)]),
    ('sql', 11, 'sql', 0, 0.0, [('nouveau', 1.1)]),
    ('question', 11, 'question', 1, 0.1, [('sql', 1.1)]),
    ('sdb2', 12, 'commandes', 0, 0.0, [('question', 1.3)]),
    ('orders2', 12, 'orders', 0, 0.0, [('sdb2', 1.1)]),
    ('joindre', 12, 'joins', 0, 0.0, [('orders2', 1.4)]),
    ('sdb3', None, None, 0, 0, [('joindre', 1.3)]),                  # QA : « Sample Database » du sélecteur de jointure
    ('people', 13, 'people', 0, 0.0, [('sdb3', 1.2)]),
    ('filtre', 14, 'filtre', 0, 0.0, [('people', 1.3)]),
    ('f_total', 14, 'commandes', 0, 0.0, [('filtre', 1.2)]),
    ('f_op', 14, 'depasse', 0, 0.0, [('f_total', 1.1)]),
    ('f_sup', 15, 'superieur', 0, 0.0, [('f_op', 1.0)]),            # réplique 15 (QA) : « Supérieur à » 100…
    ('f_champ', None, None, 0, 0, [('f_sup', 1.0)]),
    ('f_ajout', 15, 'ajoute', 0, 0.0, [('f_champ', 1.6)]),          #   … et j'ajoute le filtre.
    ('fonction', 16, 'compte', 0, 0.0, [('f_ajout', 1.3)]),
    ('nb_lignes', 16, 'nombre', 0, 0.0, [('fonction', 1.1)]),
    ('grouper', 16, 'par', 0, 0.0, [('nb_lignes', 1.2)]),
    ('g_people', None, None, 0, 0, [('grouper', 1.1)]),
    ('g_state', 17, 'state', 0, 0.0, [('g_people', 1.0)]),
    ('visualiser', 18, 'visualis', 0, 0.0, [('g_state', 1.2)]),
    ('texas', 19, 'texas', 0, 0.3, [('visualiser', 3.2)]),
    ('sauver2', 20, 'enregistre', 0, 0.2, [('texas', 1.5)]),
    ('nom2', None, None, 0, 0, [('sauver2', 1.0)]),
    ('taper2', None, None, 0, 0, [('nom2', 0.4)]),          # « Commandes par État » en 1,2 s
    ('ok2', None, None, 0, 0, [('taper2', 2.0)]),
    ('redim', 21, 'agrandis', 0, -0.3, [('ok2', 2.4)]),      # deux glissements : redim … redim + 4,5 s
    ('f_bouton', 22, 'ajoute', 0, 0.0, [('redim', 5.4)]),
    ('f_date', 22, 'date', 0, 0.0, [('f_bouton', 1.05)]),
    ('f_sel', 23, 'colonne', 0, 0.0, [('f_date', 1.15)]),          # réplique 23 (QA) : « … sur la colonne
    ('f_col', 23, 'created', 0, 0.0, [('f_sel', 1.05)]),            #   Created At… »
    ('f_auto', 24, 'relie', 0, 0.0, [('f_col', 1.4)]),             # « relié aux deux graphiques » = Connexion automatique
    ('f_fini', None, None, 0, 0, [('f_auto', 1.1)]),
    ('sauver_tdb2', 25, 'sauvegarde', 0, 0.1, [('f_fini', 1.2)]),
    ('brosse', 26, 'selectionnez', 0, 0.2, [('sauver_tdb2', 2.3)]),
    ('retour1', 27, 'retour', 0, 0.1, [('brosse', 6.2)]),
    ('tx_clic', 28, 'texas', 0, 0.0, [('retour1', 2.2)]),
    ('ventiler', 28, 'vent', 0, 0.0, [('tx_clic', 1.2)]),
    ('categorie', 29, 'categorie', 0, 0.0, [('ventiler', 1.1)]),
    ('product', 29, 'produit', 0, 0.0, [('categorie', 1.1)]),
    ('category', None, None, 0, 0, [('product', 1.1)]),
    ('survol_gizmo', 30, 'gizmos', 0, 0.0, [('category', 2.2)]),
    ('gizmo', 30, 'barre', 0, 0.0, [('survol_gizmo', 1.6)]),
    ('voir', 30, 'voir', 0, 0.2, [('gizmo', 1.1)]),
    ('survol_table', 31, 'commandes', 0, 0.0, [('voir', 2.2)]),
    ('retour2', None, None, 0, 0, [('survol_table', 3.4), ('_fin31', 0.3)]),
    ('date_widget', 32, 'filtre', 0, 0.0, [('retour2', 2.4)]),
    ('date_12', 32, 'derniers', 0, 0.0, [('date_widget', 1.3)]),
    ('part', 33, 'partager', 0, 0.0, [('date_12', 4.0)]),
    ('pdf', 33, 'exporter', 0, 0.2, [('part', 1.1)]),
    ('lien', 33, 'creer', 0, 0.2, [('pdf', 1.1)]),
    ('abo', 34, 'abonnement', 0, 0.0, [('lien', 2.0)]),
    ('email', 34, 'mail', 0, 0.0, [('abo', 1.4)]),
    ('envoye', None, None, 0, 0, [('email', 1.2)]),
    ('jours', None, None, 0, 0, [('envoye', 1.1)]),
    ('fin', None, None, 0, 0, [('_fin35', 1.0)]),
]
# une réplique commence quand son écran est prêt : (réplique, [(clé, délai)])
PRET = {2: [('_fin1', 0.45)], 3: [('sdb', 0.6)], 4: [('orders', 1.0)], 5: [('somme', 0.8)], 6: [], 7: [('courbe', 0.9)],
        8: [('taper1', 1.0)], 9: [('taper_tdb', 0.6)], 10: [('ok1', 1.2)], 11: [('sauver_tdb1', 0.9)], 12: [('question', 1.2)],
        13: [('sdb3', 0.4)], 14: [('people', 0.8)], 15: [('f_op', 0.5)], 16: [('f_ajout', 0.7)], 17: [('g_people', 0.3)],
        18: [('g_state', 0.5)], 19: [('visualiser', 1.6)], 20: [], 21: [('ok2', 1.0)], 22: [('redim', 5.1)], 23: [('f_date', 0.6)],
        24: [('f_col', 0.6)], 25: [('f_fini', 0.6)], 26: [('sauver_tdb2', 0.9)], 27: [('brosse', 2.9)], 28: [('retour1', 1.5)],
        29: [('ventiler', 0.5)], 30: [('category', 1.2)], 31: [('voir', 1.3)], 32: [('retour2', 1.4)], 33: [('date_12', 1.6)],
        34: [('lien', 0.9)], 35: [('jours', 0.9)]}
ECART = 0.7            # silence minimal entre deux répliques
ECART_MAX = {}          # (réservé)


def appliquer_ecarts(fichier, marge=0.15):
    """durées réelles mesurées entre deux gestes sur une prise (anchors.json) : les minimums trop courts sont allongés"""
    E = json.load(open(fichier))
    for j, (k, rep, w, occ, off, mins) in enumerate(G):
        if k in E:
            pred, reel = E[k]
            G[j] = (k, rep, w, occ, off, [(m, max(d, round(reel + marge, 2)) if m == pred else d) for m, d in mins])


def main():
    if arg('--ecarts'): appliquer_ecarts(arg('--ecarts'), float(arg('--marge', 0.15)))
    replan = '--replanifier' in sys.argv
    script_p = os.path.join(HERE, 'script_fr.json')
    script = json.load(open(script_p))
    reps = script['repliques']
    if arg('--voix'):
        mv = json.load(open(arg('--voix')))       # liste [début, fin, mot] de toute la voix
        starts = [r['t'] for r in reps]
        mots = {}
        for i in range(len(reps)):
            a, b = starts[i] - 0.3, (starts[i + 1] - 0.2 if i + 1 < len(reps) else 1e9)
            mots[i + 1] = [(w[0], w[1], w[2]) for w in mv if a <= w[0] < b]
        fins = {i: mots[i][-1][1] for i in mots}
        glob_ = True
    else:
        mc = json.load(open(arg('--clips')))
        du = json.load(open(arg('--durees')))
        glob_ = False
    ev, starts2, fins2 = {}, {}, {}
    prev_end = -1
    def mot(i, w, occ):
        L = mots[i] if glob_ else mc[f'{i:02d}']
        hits = [x for x in L if n(w) in n(x[2])]
        if len(hits) <= occ: raise SystemExit(f'mot « {w} » ({occ}) introuvable dans la réplique {i} : {[x[2] for x in L]}')
        return hits[occ][0]
    # parcours réplique par réplique ; les gestes sans mot sont résolus dès que leurs minimums le sont
    for i in range(1, len(reps) + 1):
        if glob_ and not replan:
            s = reps[i - 1]['t']
        elif glob_:
            s0 = reps[i - 1]['t']
            s = 0.4 if i == 1 else max([prev_end + ECART] + [ev[k] + d for k, d in PRET.get(i, []) if k in ev])
            dec = s - s0
            mots[i] = [(a + dec, b + dec, w) for a, b, w in mots[i]]
        else:
            s = 0.4 if i == 1 else max([prev_end + ECART] + [ev[k] + d for k, d in PRET.get(i, []) if k in ev])
            if any(k not in ev for k, _ in PRET.get(i, [])): raise SystemExit(f'réplique {i} : contrainte non résolue {PRET[i]}')
        if glob_ and replan and i > 1:
            # recentrage : si tous les gestes accrochés à cette réplique arrivent après leur mot (la voix les devance),
            # la réplique est retardée d'autant (moins 0,15 s) : la voix colle mieux aux gestes, le silence passe avant
            for _ in range(5):
                lags = []
                for k, rep, w, occ, off, mins in G:
                    if rep == i:
                        base = mot(i, w, occ) + off
                        req = max([-1e9] + [ev[m] + d for m, d in mins if m in ev])
                        lags.append(req - base if all(m in ev for m, _ in mins) else 0)
                dec = min(lags) - 0.15 if lags else 0
                if dec < 0.05: break
                s += dec
                mots[i] = [(a + dec, b + dec, w) for a, b, w in mots[i]]
        starts2[i] = round(s, 2)
        if glob_:
            fin = mots[i][-1][1]
        else:
            fin = s - 0.06 + du[f'{i:02d}'][1]
        fins2[i] = fin; ev[f'_fin{i}'] = fin
        prev_end = fin
        changed = True
        while changed:
            changed = False
            for k, rep, w, occ, off, mins in G:
                if k in ev: continue
                if rep is not None and rep != i: continue
                if any(m not in ev for m, _ in mins): continue
                base = ((0 if glob_ else s - 0.06) + mot(i, w, occ) + off) if rep else -1e9
                ev[k] = round(max([base] + [ev[m] + d for m, d in mins]), 2)
                changed = True
    manq = [k for k, *_ in G if k not in ev]
    if manq: raise SystemExit(f'gestes non résolus : {manq}')
    T = {k: v for k, v in ev.items() if not k.startswith('_')}
    T['taper1'] = [T['taper1'], round(T['taper1'] + 1.2, 2)]
    T['taper_tdb'] = [T['taper_tdb'], round(T['taper_tdb'] + 0.7, 2)]
    T['taper2'] = [T['taper2'], round(T['taper2'] + 1.2, 2)]
    T['redim'] = [T['redim'], 0.9]
    T['brosse'] = [T['brosse'], 1.0]
    # retards des gestes sur leur mot (contrôle de lisibilité / synchronisation)
    for k, rep, w, occ, off, mins in G:
        if rep:
            base = (0 if glob_ else starts2[rep] - 0.06) + mot(rep, w, occ) + off
            v = ev[k]
            if v - base > 0.6: print(f'  {k:14s} {v - base:+.2f} s après « {w} » (réplique {rep})')
    for i in range(1, len(reps) + 1):
        trou = starts2[i] - (fins2[i - 1] if i > 1 else 0)
        print(f'{i:2d} t={starts2[i]:7.2f} fin={fins2[i]:7.2f}  silence avant {trou:5.2f}  {reps[i - 1]["texte"][:60]}')
    print('fin de la vidéo :', T['fin'])
    if '--ecrire' in sys.argv:
        if not glob_ or replan:
            for i, r in enumerate(reps, 1): r['t'] = starts2[i]
            json.dump(script, open(script_p, 'w'), ensure_ascii=False, indent=1)
        json.dump(T, open(os.path.join(HERE, 'temps.json'), 'w'), indent=1)
        print('écrit : temps.json' + ('' if glob_ and not replan else ' + script_fr.json (t)'))


if __name__ == '__main__':
    main()
