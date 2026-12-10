#!/usr/bin/env python3
"""Remontage de « Tableaux de bord interactifs » (476,7 s, livraison A1 non habillée) en deux vidéos.

  python3 monter.py extraire            # clips de voix découpés dans la vidéo livrée (dans les silences) -> travail/en_deux/clips/
  python3 monter.py specs               # montage_1.json, montage_2.json (outils/montage/remonter.py), d'après les durées réelles
  python3 monter.py rendre [1|2]        # remonter.py sur chaque spec

Source : travail/en_deux/livree.mp4 = `git show 8205e4c^:videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/video.mp4`
Instants ci-dessous = instants de cette source (relevés : Whisper medium mot à mot, silencedetect −45 dB, bornes des
diapositives d'origine mesurées image par image : fin du fondu de sortie ≈ bascule + 0,3 s, début du fondu d'entrée ≈ bascule − 0,2 s).
Nouvelles répliques : en_deux/voix/<id>.mp3 (script_nouveau.json) ; image d'ouverture de la vidéo 2 = image 291,0 s de la source.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../../..'))
TRAV = os.path.join(RACINE, 'travail/en_deux')
SRC = 'travail/en_deux/livree.mp4'
CLIPS = os.path.join(TRAV, 'clips')
DIA = 'projets/interactive-dashboards-in-depth/en_deux/diapos'
BON = 'projets/interactive-dashboards-in-depth/cartes'

# ------------------------------------------------------------------ voix reprise (début, fin) dans la source
EXTRAITS = {
    'p1':      (22.95, 35.10),   # « Première fonction, sans réglage : explorer un graphique… droit de créer des requêtes. »
    'bon1':    (35.20, 40.75),   # « Bon à savoir : sur une question SQL, l'exploration est plus limitée. »
    'p2':      (105.45, 118.70), # « Deuxième fonction : le filtrage croisé… Le filtre doit déjà exister. »
    'bon2':    (118.70, 123.65), # « Bon à savoir : une même carte peut mettre à jour plusieurs filtres à la fois. »
    'p3':      (194.40, 206.40), # « Troisième fonction : les filtres liés… combinaisons vides. »
    'bon3':    (206.40, 212.00), # « Bon à savoir : cela ne fonctionne pas avec une colonne personnalisée ou un résumé. »
    'e1':      (273.90, 284.40), # « la destination personnalisée. Le clic ouvre un autre contenu. Parfait pour… filtres en cours. »
    'bon4':    (284.40, 290.35), # « Bon à savoir : une URL externe s'ouvre dans un nouvel onglet du navigateur. »
    'e2':      (362.65, 373.25), # « les cartes de lien, posées sur la page… Mais sans transmettre de filtre. »
    'bon5':    (373.25, 378.20), # « Bon à savoir : une carte de lien peut aussi pointer vers une adresse web. »
    'b6':      (416.25, 420.90), # « L'application des filtres. Par défaut, chaque choix relance tout. »
    'b6q':     (420.90, 427.40), # « Sur un gros tableau de bord, désactivez-la : … un clic sur « Appliquer ». »
    'bon6':    (427.45, 431.90), # « Bon à savoir : ce réglage ne concerne que ce tableau de bord. »
    'res1':    (459.40, 466.75), # « En résumé : l'exploration, le filtrage croisé et les filtres liés, pour comprendre et piloter la page… »
    'res2':    (469.95, 472.70), # « …et « Appliquer » pour les gros tableaux de bord. »
    'fin':     (472.70, 476.45), # « À vous de jouer : rendez vos tableaux de bord interactifs ! »
    'voici':   (41.00, 42.95),   # « Voici « Pilotage commercial ». » (ouverture de la vidéo 2, voir COUPE_V2)
}
# vidéo 2 : la réplique nouvelle d'ouverture prononce mal le « P » de « Pilotage » (Whisper entend « Quillottage » même
# isolé, alors que le mot de la voix d'origine isolé est reconnu) : sa 1re phrase est remplacée par « Voici « Pilotage
# commercial ». » (voix d'origine) et la réplique nouvelle reprise à partir de « Comment ouvrir… » (COUPE_V2 s du clip détouré)
COUPE_V2 = 3.05
# instants d'apparition des panneaux d'origine (règle de cartes.py : À quoi = début voix + 2,2 ; Quand = 2e phrase + 0,2 ;
# Où = Quand + 2,8), en temps de la source
PANNEAUX = {
    'p1': (25.40, 29.14, 31.94), 'p2': (107.94, 112.14, 114.94), 'p3': (196.62, 200.54, 203.34),
    'e1': (276.30, 278.94, 281.74), 'e2': (364.80, 367.44, 370.24), 'b6': (418.40, 421.44, 424.24),
}
# démonstrations : (début image, fin image, son_avant)
DEMOS = {
    'd1': (41.25, 104.70, 0.35), 'd2': (124.15, 186.45, 0.35),   # son_avant 0,35 : QA A3 (« Voici », « Ce réglage »)
    'd2etats': (187.00, 189.10, 0), 'd2etats_b': (189.95, 193.60, 0),   # coupé en deux : saut de curseur de la source (QA A1)
    'texas': (241.70, 248.90, 0),   # vidéo 2 : clic sur le Texas, montré à l'ouverture (QA A4)
    'd3': (212.55, 271.60, 0.30), 'd4': (290.95, 360.35, 0.30), 'd5': (378.75, 414.00, 0.30),
    'd6': (432.35, 458.70, 0.25),
}


def sh(*a): return subprocess.run(a, check=True, capture_output=True).stdout


def duree(p): return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p))


def utile(p):
    """(début, fin) de la parole dans un clip : fenêtres de 10 ms au-dessus de −50 dB, en ignorant les bruits isolés de
    moins de 40 ms (claquement dans les derniers échantillons de deux clips ElevenLabs : QA A2 ; silencedetect le
    prenait pour de la parole et gardait le clip jusqu'au bout)"""
    import numpy as np
    x = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'), np.float32)
    n = 480; k = len(x) // n
    e = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9) > -50
    runs, i0 = [], None
    for i, v in enumerate(list(e) + [False]):
        if v and i0 is None: i0 = i
        if not v and i0 is not None:
            if i - i0 >= 4: runs.append((i0, i))
            i0 = None
    return runs[0][0] * 0.01, runs[-1][1] * 0.01


def extraire():
    os.makedirs(CLIPS, exist_ok=True)
    for k, (a, b) in EXTRAITS.items():
        dst = os.path.join(CLIPS, f'{k}.wav')
        sh('ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-i', os.path.join(RACINE, SRC), '-t', f'{b - a:.3f}', '-vn',
           '-ac', '1', '-ar', '48000', '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.02,areverse', dst)
        print(k, f'{b - a:.2f} s')
    # nouvelles répliques : silences de bord retirés (même seuil que assembler_voix.py)
    nd = os.path.join(HERE, 'voix')          # les 8 répliques nouvelles (ElevenLabs), versionnées
    for f in sorted(os.listdir(nd)) if os.path.isdir(nd) else []:
        if not f.endswith('.mp3'): continue
        src = os.path.join(nd, f); a, b = utile(src)
        dst = os.path.join(CLIPS, 'n_' + f[:-4] + '.wav')
        # fin à + 0,04 s (pas + 0,08) avec fondu de 20 ms : clic audible dans les derniers échantillons (QA A2)
        sh('ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, a - 0.03):.3f}', '-i', src, '-t', f'{b - a + 0.04:.3f}', '-ac', '1', '-ar', '48000',
           '-af', 'areverse,afade=t=in:d=0.02,areverse', dst)
        print('nouvelle', f, f'{b - a:.2f} s')
    if os.path.exists(os.path.join(CLIPS, 'n_v2_ouverture.wav')):
        sh('ffmpeg', '-v', 'error', '-y', '-ss', f'{COUPE_V2:.3f}', '-i', os.path.join(CLIPS, 'n_v2_ouverture.wav'),
           '-af', 'afade=t=in:d=0.02', os.path.join(CLIPS, 'n_v2_ouverture_b.wav'))


def clip(k): return f'travail/en_deux/clips/{k}.wav'


def d(k): return duree(os.path.join(RACINE, clip(k)))


class Montage:
    def __init__(self, sortie):
        self.S = {'sortie': sortie, 'fin_apres_voix': 0.5, 'segments': [], 'voix': [], 'superpositions': []}
        self.n = 0

    def _id(self, p):
        self.n += 1; return f'{p}{self.n:02d}'

    def images(self, etapes, fin, fondu_entree=0.4, fondu=0.3):
        """etapes = [(image, instant_local)] (0 pour la 1re) ; fin = durée totale du bloc ; renvoie l'id du 1er segment.
        Images cumulatives enchaînées en fondu : la k-ième commence (fondu compris) à son instant."""
        ids = []
        for i, (img, t) in enumerate(etapes):
            t_suiv = etapes[i + 1][1] if i + 1 < len(etapes) else fin
            fo_suiv = fondu if i + 1 < len(etapes) else 0
            sid = self._id('img')
            self.S['segments'].append({'id': sid, 'image': f'{DIA}/{img}', 'duree': round(t_suiv - t + fo_suiv, 3),
                                       'fondu': fondu_entree if i == 0 else fondu})
            ids.append(sid)
        return ids[0]

    def voix(self, seg, k, t):
        self.S['voix'].append({'clip': clip(k), 'segment': seg, 't': round(t, 3)})

    def demo(self, k, fondu=0.4, bon=None, gel=0.0, muet=None, voix_bon_apres=0.35, son=True):
        a, b, av = DEMOS[k]
        sid = self._id(k)
        s = {'id': sid, 'source': SRC, 'debut': a, 'fin': b, 'son': son, 'fondu': fondu}
        if av: s['son_avant'] = av
        if muet: s['muet'] = muet
        D = b - a
        if bon:
            db = d(bon)
            s['geler_apres'] = round(voix_bon_apres + db + 0.9, 3)
            self.S['superpositions'].append({'image': f'{BON}/p{bon[3:]}_bon.png',
                                             'segment': sid, 'debut': round(D + 0.05, 3), 'fin': round(D + s['geler_apres'] - 0.05, 3),
                                             'fondu': 0.3})
        elif gel:
            s['geler_apres'] = gel
        self.S['segments'].append(s)
        if bon: self.voix(sid, bon, D + voix_bon_apres)
        return sid

    def ecrire(self, chemin):
        json.dump(self.S, open(chemin, 'w'), ensure_ascii=False, indent=1)
        print('->', chemin)


def bloc_partie(M, prefixe, cle, nom_img, nouvelle_avant=None, panneaux=True, ou=True):
    """diapositive de partie : [nouvelle réplique] + extrait `cle` ; images tête, À quoi, Quand, Où calées sur la voix"""
    t0 = 0.65                                    # la voix commence 0,65 s après le début du fondu d'entrée
    dn = d(nouvelle_avant) + 0.25 if nouvelle_avant else 0.0
    a_src = EXTRAITS[cle][0]
    loc = lambda ts: t0 + dn + (ts - a_src)      # instant source -> instant local du bloc
    fin = t0 + dn + d(cle) + 1.3                 # respiration avant la démo (fondu 0,4 et son_avant compris)
    et = [(f'{nom_img}_tete.png', 0)]
    if panneaux:
        pa, pq, po = PANNEAUX[cle]
        et += [(f'{nom_img}_aquoi.png', loc(pa)), (f'{nom_img}_quand.png', loc(pq))]
        if ou: et.append((f'{nom_img}_ou.png', loc(po)))
    sid = M.images(et, fin)
    if nouvelle_avant: M.voix(sid, nouvelle_avant, t0)
    M.voix(sid, cle, t0 + dn)
    return sid


def specs():
    # ================================================================ vidéo 1 : Explorer et filtrer
    M = Montage('projets/interactive-dashboards-in-depth/en_deux/video_1.mp4')
    # ouverture : plan, puces qui apparaissent quand la voix les nomme (mots relevés dans le clip, voir RAPPORT)
    dv = d('n_v1_ouverture'); T = json.load(open(os.path.join(HERE, 'mots_nouveaux.json'))) if os.path.exists(os.path.join(HERE, 'mots_nouveaux.json')) else {}
    m = T.get('v1_ouverture', {})
    t0 = 0.6
    et = [('v1_plan_0.png', 0)] + [(f'v1_plan_{i}.png', t0 + m.get(w, dv * f) - 0.15)
                                    for i, (w, f) in enumerate((('Exploration', 0.4), ('filtrage', 0.5), ('filtre', 0.62), ('bonus', 0.74)), 1)]
    sid = M.images(et, t0 + dv + 0.9, fondu_entree=0)
    M.voix(sid, 'n_v1_ouverture', t0)
    # fonction 1
    bloc_partie(M, None, 'p1', 'v1_p1')
    M.demo('d1', bon='bon1')
    # fonction 2
    bloc_partie(M, None, 'p2', 'v1_p2')
    M.demo('d2', bon='bon2')
    s = M.demo('d2etats', fondu=0.3, son=False, gel=0.5)
    M.demo('d2etats_b', fondu=0, son=False, gel=max(0, 0.4 + d('n_v1_etats') + 0.9 - (2.1 + 0.5 + 3.65)))
    M.voix(s, 'n_v1_etats', 0.4)
    # fonction 3
    bloc_partie(M, None, 'p3', 'v1_p3')
    M.demo('d3', bon='bon3')
    # bonus : « Pour finir, un bonus : » + « L'application des filtres… » + « Sur un gros tableau de bord… »
    t0 = 0.65; dn = d('n_v1_bonus') + 0.25; dq = d('b6') + 0.3
    fin = t0 + dn + dq + d('b6q') + 1.3
    a_src = EXTRAITS['b6'][0]
    sid = M.images([('v1_bonus_tete.png', 0), ('v1_bonus_aquoi.png', t0 + dn + (PANNEAUX['b6'][0] - a_src)),
                    ('v1_bonus_quand.png', t0 + dn + dq + 0.2)], fin)
    M.voix(sid, 'n_v1_bonus', t0); M.voix(sid, 'b6', t0 + dn); M.voix(sid, 'b6q', t0 + dn + dq)
    M.demo('d6', bon='bon6')
    # résumé : res1 (3 lignes au fil des mots), res2 (ligne bonus), « À suivre », fin
    t0 = 0.5; r1 = d('res1'); r2 = d('res2'); f = d('fin')
    a1 = EXTRAITS['res1'][0]
    et = [('v1_resume_0.png', 0), ('v1_resume_1.png', t0 + 460.74 - a1 - 0.15), ('v1_resume_2.png', t0 + 462.18 - a1 - 0.15),
          ('v1_resume_3.png', t0 + 463.46 - a1 - 0.15), ('v1_resume_4.png', t0 + r1 + 0.3 + 0.35),
          ('v1_resume_suite.png', t0 + r1 + 0.3 + r2 + 0.5)]
    fin = t0 + r1 + 0.3 + r2 + 0.6 + f + 0.6
    sid = M.images(et, fin)
    M.voix(sid, 'res1', t0); M.voix(sid, 'res2', t0 + r1 + 0.3); M.voix(sid, 'fin', t0 + r1 + 0.3 + r2 + 0.6)
    M.ecrire(os.path.join(HERE, 'montage_1.json'))

    # ================================================================ vidéo 2 : Naviguer entre tableaux de bord
    M = Montage('projets/interactive-dashboards-in-depth/en_deux/video_2.mp4')
    m = {k: v - COUPE_V2 for k, v in T.get('v2_ouverture', {}).items()}
    t0 = 0.6; tb = t0 + d('voici') + 0.45; dv = d('n_v2_ouverture_b')
    # « Voici « Pilotage commercial ». » sur la 1re image du passage 241,7-248,9 (QA A4 : le choix du Texas est MONTRÉ,
    # avec sa voix d'origine « Je descends jusqu'à la carte et clique sur le Texas. Le filtre État passe au Texas. »),
    # puis la question sur sa dernière image (« Meilleurs produits » filtré sur TX), puis le plan dès « Deux étapes »
    ga = round(t0 + d('voici') + 0.5, 2)
    a_t, b_t, _ = DEMOS['texas']; Dt = b_t - a_t
    tq = ga + Dt + 0.5                                   # début de la question (local au segment)
    gp = round(0.5 + m.get('Deux', dv * 0.42) - 0.35 + 0.4, 2)
    sid0 = M._id('texas')
    M.S['segments'].append({'id': sid0, 'source': SRC, 'debut': a_t, 'fin': b_t, 'son': True, 'fondu': 0,
                            'geler_avant': ga, 'geler_apres': gp})
    M.voix(sid0, 'voici', t0); M.voix(sid0, 'n_v2_ouverture_b', tq)
    t_plan = ga + Dt + gp - 0.4                          # début du fondu vers le plan
    sid = M.images([('v2_plan_0.png', 0), ('v2_plan_1.png', tq + m.get('destination', dv * 0.6) - t_plan - 0.15),
                    ('v2_plan_2.png', tq + m.get('carte', dv * 0.8) - t_plan - 0.15)],
                   tq + dv - t_plan + 0.9, fondu_entree=0.4)
    # étape 1
    bloc_partie(M, None, 'e1', 'v2_e1', nouvelle_avant='n_v2_etape1')
    M.demo('d4', bon='bon4')
    # étape 2 ; la réplique « Un clic, et Claire retrouve… » (399,82-403,90) remplacée
    bloc_partie(M, None, 'e2', 'v2_e2', nouvelle_avant='n_v2_etape2')
    a5 = DEMOS['d5'][0]
    s = M.demo('d5', bon='bon5', muet=[[399.55 - a5, 404.20 - a5]])
    M.voix(s, 'n_v2_retour', 399.82 - a5)
    # résumé
    t0 = 0.5; rr = d('n_v2_resume'); f = d('fin'); m = T.get('v2_resume', {})
    et = [('v2_resume_0.png', 0), ('v2_resume_1.png', t0 + m.get('destination', rr * 0.2) - 0.15),
          ('v2_resume_2.png', t0 + m.get('carte', rr * 0.62) - 0.15)]
    sid = M.images(et, t0 + rr + 0.6 + f + 0.6)
    M.voix(sid, 'n_v2_resume', t0); M.voix(sid, 'fin', t0 + rr + 0.6)
    M.ecrire(os.path.join(HERE, 'montage_2.json'))


if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'extraire': extraire()
    elif c == 'specs': specs()
    elif c == 'rendre':
        for n in sys.argv[2:] or ['1', '2']:
            subprocess.run([sys.executable, os.path.join(RACINE, 'outils/montage/remonter.py'), os.path.join(HERE, f'montage_{n}.json')]
                           + sys.argv[3:], check=True, cwd=RACINE)
