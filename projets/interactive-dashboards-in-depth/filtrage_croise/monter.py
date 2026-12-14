#!/usr/bin/env python3
"""« Filtrage croisé et filtres liés dans un tableau de bord Metabase » : recentrage de l'Intermédiaire 17 (décembre 2026).

Remonté directement depuis la SOURCE de ../en_deux (vidéo livrée A1 non habillée, 476,76 s) : même plages de démo que
../en_deux/monter.py (DEMOS), moins l'exploration (d1, son « Bon à savoir », diapositives de la fonction 1, plan et
réplique d'ouverture), plus une ouverture en motion design (anim/) et des greffes de voix d'origine pour renuméroter.

  python3 monter.py extraire     # clips de voix (source + répliques nouvelles rognées) -> travail/filtrage/clips/
  python3 monter.py mots         # mots horodatés des répliques nouvelles rognées (Whisper medium) -> voix/mots.json
  python3 monter.py timeline     # anim/timeline.json (instants des répliques et des mots-clés dans l'ouverture)
  node anim/rendu.js anim/timeline.json ../../../travail/filtrage/ouverture.mp4
  python3 monter.py specs        # montage.json (outils/montage/remonter.py)
  python3 monter.py rendre       # remonter.py -> video_non_habillee_brute.mp4 (puis gain -16 LUFS, voir RAPPORT.md)

Source : travail/en_deux/livree.mp4 = `git show 8205e4c^:videos_fr_entreprise/_refontes/interactive-dashboards-in-depth/video.mp4`.
Instants = instants de cette source (Whisper medium mot à mot, ../en_deux/RAPPORT.md).
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '../../..'))
TRAV = os.path.join(RACINE, 'travail/filtrage')
SRC = 'travail/en_deux/livree.mp4'
CLIPS = os.path.join(TRAV, 'clips')
REL = 'projets/interactive-dashboards-in-depth/filtrage_croise'
DIA = f'{REL}/diapos'
BON = 'projets/interactive-dashboards-in-depth/cartes'
OUV = 'travail/filtrage/ouverture.mp4'

# ------------------------------------------------------------------ voix reprise (début, fin) dans la source
# bornes des coupes nouvelles recalées au minimum d'énergie à ± 0,12 s (`caler`), voir extraire()
EXTRAITS = {
    'f1num':   (23.00, 24.23),   # « Première fonction, » (tête de l'ancienne fonction 1, pause de 0,34 s après ; 0 numérique avant 23,00 : QA M1)
    'p2q':     (106.74, 118.70), # « le filtrage croisé. Un clic sur un graphique… Le filtre doit déjà exister. »
    'bon2':    (118.70, 123.65), # « Bon à savoir : une même carte peut mettre à jour plusieurs filtres à la fois. »
    'f2num':   (105.45, 106.74), # « Deuxième fonction, » (tête de l'ancienne fonction 2, pause de 0,40 s après)
    'p3q':     (195.78, 206.40), # « les filtres liés. Un filtre limite les choix… combinaisons vides. »
    'bon3':    (206.40, 212.00), # « Bon à savoir : cela ne fonctionne pas avec une colonne personnalisée ou un résumé. »
    'b6':      (416.25, 420.90), # « L'application des filtres. Par défaut, chaque choix relance tout. »
    'b6q':     (420.90, 427.40), # « Sur un gros tableau de bord, désactivez-la : … un clic sur « Appliquer ». »
    'bon6':    (427.45, 431.90), # « Bon à savoir : ce réglage ne concerne que ce tableau de bord. »
    'res1a':   (459.40, 460.70), # « En résumé. »
    'res1b1':  (461.81, 464.665), # « le filtrage croisé et les filtres liés, pour » (sans « L'exploration, »)
    'res1b2':  (465.475, 466.75), # « piloter la page. » (sans « comprendre et », QA C1 : coupes dans les occlusions /k/ et /p/, −55 dB)
    'res2':    (469.95, 472.70), # « …et « Appliquer » pour les gros tableaux de bord. »
    'fin':     (472.70, 476.45), # « À vous de jouer : rendez vos tableaux de bord interactifs ! »
}
A_CALER = {'f1num': (False, True), 'p2q': (True, False), 'f2num': (False, True), 'p3q': (True, False),
           'res1a': (False, True), 'res1b1': (True, False)}
# réplique nouvelle de ../en_deux réutilisée telle quelle (aucune génération)
REPRISES = {'v1_etats': '../en_deux/voix/v1_etats.mp3', 'v1_bonus': '../en_deux/voix/v1_bonus.mp3'}
NOUVELLES = ['o1', 'o2', 'o3', 'o4', 'suite']
# « …d'un coup » : « coup » 15-20 dB sous la phrase dans la génération ; +9 dB dès l'occlusion du /k/ (5,395 s du clip rogné)
REHAUSSE = {'o4': (5.395, 9)}
# apparition des panneaux d'origine (temps de la source), cf. ../en_deux/monter.py
PANNEAUX = {'p2q': (107.94, 112.14, 114.94), 'p3q': (196.62, 200.54, 203.34), 'b6': (418.40, 421.44, 424.24)}
# démonstrations : (début image, fin image, son_avant) — identiques à ../en_deux/monter.py
DEMOS = {
    'd2': (124.15, 186.45, 0.35),
    'd2etats': (187.00, 189.10, 0), 'd2etats_b': (189.95, 193.60, 0),
    'd3': (212.55, 271.60, 0.30), 'd6': (432.35, 458.70, 0.25),
}
# ouverture : 1re réplique à 0,9 s ; respiration entre répliques ; fin de l'animation après la dernière parole
OUV_T0, OUV_GAP, OUV_FIN = 0.9, 0.6, 1.25
GAIN_NOUV = 1.06         # mesuré : répliques nouvelles 0,3-0,6 LU sous la voix reprise (RETEX §104), voir RAPPORT.md


def sh(*a): return subprocess.run(a, check=True, capture_output=True).stdout


def duree(p): return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p))


def pcm(p, sr=48000):
    import numpy as np
    return np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'), np.float32)


def utile(p):
    """(début, fin) de la parole : fenêtres de 10 ms > −50 dB, bruits isolés < 40 ms ignorés (claquements, RETEX §97)"""
    import numpy as np
    x = pcm(p); n = 480; k = len(x) // n
    e = 20 * np.log10(np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(1)) + 1e-9) > -50
    runs, i0 = [], None
    for i, v in enumerate(list(e) + [False]):
        if v and i0 is None: i0 = i
        if not v and i0 is not None:
            if i - i0 >= 4: runs.append((i0, i))
            i0 = None
    return runs[0][0] * 0.01, runs[-1][1] * 0.01


_SRC = None


def caler(t, w=0.12):
    """instant de la source au minimum d'énergie (fenêtres de 10 ms) dans [t − w, t + w]"""
    import numpy as np
    global _SRC
    if _SRC is None: _SRC = pcm(os.path.join(RACINE, SRC))
    a = int((t - w) * 48000); b = int((t + w) * 48000); x = _SRC[a:b]; n = 480; k = len(x) // n
    e = (x[:k * n].reshape(k, n) ** 2).mean(1)
    return round(t - w + (int(np.argmin(e)) + 0.5) * 0.01, 3)


def bornes(k):
    a, b = EXTRAITS[k]; ca, cb = A_CALER.get(k, (False, False))
    return (caler(a) if ca else a), (caler(b) if cb else b)


def extraire():
    os.makedirs(CLIPS, exist_ok=True)
    B = {}
    for k in EXTRAITS:
        a, b = bornes(k); B[k] = (a, b)
        # -t AVANT -i (option d'entrée) : sinon areverse porte sur toute la fin du fichier et le fondu de sortie tombe hors
        # du clip (QA C2)
        sh('ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-t', f'{b - a:.3f}', '-i', os.path.join(RACINE, SRC), '-vn',
           '-ac', '1', '-ar', '48000', '-af', 'afade=t=in:d=0.02,areverse,afade=t=in:d=0.02,areverse', os.path.join(CLIPS, f'{k}.wav'))
        print(f'{k:6} {a:8.3f} → {b:8.3f}  {b - a:.2f} s')
    json.dump(B, open(os.path.join(TRAV, 'bornes.json'), 'w'), indent=1)
    srcs = {n: os.path.join(HERE, 'voix', f'{n}.mp3') for n in NOUVELLES}
    srcs.update({n: os.path.join(HERE, p) for n, p in REPRISES.items()})
    for n, src in srcs.items():
        a, b = utile(src)
        # fin de parole + 0,025 s, fondu de sortie 20 ms DANS le clip (-t avant -i, QA C2 : claquement de fin de fichier
        # ElevenLabs, RETEX §97) ; REHAUSSE : syllabe finale étouffée relevée à partir d'un silence d'occlusion (QA M2)
        af = 'afade=t=in:d=0.01,areverse,afade=t=in:d=0.02,areverse'
        if n in REHAUSSE: t_r, g_r = REHAUSSE[n]; af = f"volume=enable='gte(t,{t_r})':volume={g_r}dB," + af
        sh('ffmpeg', '-v', 'error', '-y', '-ss', f'{max(0, a - 0.03):.3f}', '-t', f'{b - a + 0.055:.3f}', '-i', src, '-ac', '1',
           '-ar', '48000', '-af', af, os.path.join(CLIPS, f'n_{n}.wav'))
        print(f'nouvelle {n:8} {b - a:.2f} s')


def clip(k): return f'travail/filtrage/clips/{k}.wav'


def d(k): return duree(os.path.join(RACINE, clip(k)))


def mots():
    """mots horodatés des répliques nouvelles rognées (1 s de silence devant, Whisper medium)"""
    import numpy as np
    from faster_whisper import WhisperModel
    m = WhisperModel('medium', device='cpu', compute_type='int8'); R = {}
    for n in NOUVELLES:
        x = np.concatenate([np.zeros(16000, np.float32), pcm(os.path.join(RACINE, clip('n_' + n)), 16000)])
        segs, _ = m.transcribe(x, language='fr', word_timestamps=True, beam_size=5)
        R[n] = [[round(w.start - 1, 2), round(w.end - 1, 2), w.word.strip()] for s in segs for w in s.words]
        print(n, ' '.join(w[2] for w in R[n]))
    json.dump(R, open(os.path.join(HERE, 'voix', 'mots.json'), 'w'), ensure_ascii=False, indent=0)


def mot(M, n, debut, defaut):
    """instant (dans le clip n) du premier mot qui commence par `debut`"""
    for a, b, w in M[n]:
        if w.lower().strip('.,:;!?«» ').startswith(debut.lower()): return a
    return defaut


def timeline():
    M = json.load(open(os.path.join(HERE, 'voix', 'mots.json')))
    T, t = {}, OUV_T0
    for n in ['o1', 'o2', 'o3', 'o4']:
        T[n] = round(t, 2); t += d('n_' + n) + OUV_GAP
    T['fin_voix'] = round(T['o4'] + d('n_o4'), 2)
    T['fin'] = round(T['fin_voix'] + OUV_FIN, 2)
    K = {'o1': ['sélecteur', 'barre', 'état', 'filtre', 'chercher'], 'o2': ['cohérents', 'villes', 'interminable', 'combinaison'],
         'o3': ['édition', 'construit', 'consultent'], 'o4': ['plusieurs', 'appliqu', 'coup']}
    T['mots'] = {}
    for n, ks in K.items():
        for k in ks:
            T['mots'][f'{n}_{k}'] = round(T[n] + mot(M, n, k, d('n_' + n) / 2), 2)
    json.dump(T, open(os.path.join(HERE, 'anim', 'timeline.json'), 'w'), ensure_ascii=False, indent=1)
    print(json.dumps(T, ensure_ascii=False))


class Montage:
    def __init__(self, sortie):
        self.S = {'sortie': sortie, 'fin_apres_voix': 0.5, 'segments': [], 'voix': [], 'superpositions': []}
        self.n = 0

    def _id(self, p):
        self.n += 1; return f'{p}{self.n:02d}'

    def images(self, etapes, fin, fondu_entree=0.4, fondu=0.3):
        """images cumulatives enchaînées en fondu ; etapes = [(image, instant local)], fin = durée du bloc"""
        ids = []
        for i, (img, t) in enumerate(etapes):
            t_suiv = etapes[i + 1][1] if i + 1 < len(etapes) else fin
            fo_suiv = fondu if i + 1 < len(etapes) else 0
            sid = self._id('img')
            self.S['segments'].append({'id': sid, 'image': f'{DIA}/{img}', 'duree': round(t_suiv - t + fo_suiv, 3),
                                       'fondu': fondu_entree if i == 0 else fondu})
            ids.append(sid)
        return ids[0]

    def voix(self, seg, k, t, gain=1.0):
        v = {'clip': clip(k), 'segment': seg, 't': round(t, 3)}
        if gain != 1.0: v['gain'] = gain
        self.S['voix'].append(v)

    def demo(self, k, fondu=0.4, bon=None, gel=0.0, voix_bon_apres=0.35, son=True):
        a, b, av = DEMOS[k]
        sid = self._id(k)
        s = {'id': sid, 'source': SRC, 'debut': a, 'fin': b, 'son': son, 'fondu': fondu}
        if av: s['son_avant'] = av
        D = b - a
        if bon:
            db = d(bon)
            s['geler_apres'] = round(voix_bon_apres + db + 0.9, 3)
            self.S['superpositions'].append({'image': f'{BON}/p{bon[3:]}_bon.png', 'segment': sid, 'debut': round(D + 0.05, 3),
                                             'fin': round(D + s['geler_apres'] - 0.05, 3), 'fondu': 0.3})
        elif gel:
            s['geler_apres'] = gel
        self.S['segments'].append(s)
        if bon: self.voix(sid, bon, D + voix_bon_apres)
        return sid

    def ecrire(self, chemin):
        json.dump(self.S, open(chemin, 'w'), ensure_ascii=False, indent=1)
        print('->', chemin)


def bloc_partie(M, cle, nom_img, avant, B, ou=True, gap=0.03):
    """diapositive de fonction : greffe `avant` (« Première fonction, ») + extrait `cle` ; panneaux calés sur la voix"""
    t0 = 0.65
    dn = d(avant) + gap
    a_src = B[cle][0]
    loc = lambda ts: t0 + dn + (ts - a_src)
    fin = t0 + dn + d(cle) + 1.3                 # respiration avant la démo (fondu 0,4 et son_avant compris)
    pa, pq, po = PANNEAUX[cle]
    et = [(f'{nom_img}_tete.png', 0), (f'{nom_img}_aquoi.png', loc(pa)), (f'{nom_img}_quand.png', loc(pq))]
    if ou: et.append((f'{nom_img}_ou.png', loc(po)))
    sid = M.images(et, fin)
    M.voix(sid, avant, t0); M.voix(sid, cle, t0 + dn)
    return sid


def specs():
    B = {k: tuple(v) for k, v in json.load(open(os.path.join(TRAV, 'bornes.json'))).items()}
    T = json.load(open(os.path.join(HERE, 'anim', 'timeline.json')))
    M = Montage(f'{REL}/video_non_habillee_brute.mp4')
    # ---- ouverture en motion design (muette), voix o1-o4 posées aux instants de timeline.json
    sid = M._id('ouv')
    M.S['segments'].append({'id': sid, 'source': OUV, 'debut': 0, 'fin': T['fin'], 'son': False, 'fondu': 0})
    for n in ['o1', 'o2', 'o3', 'o4']: M.voix(sid, 'n_' + n, T[n], GAIN_NOUV)
    # ---- fonction 1 : filtrage croisé
    bloc_partie(M, 'p2q', 'f_p1', 'f1num', B)
    M.demo('d2', bon='bon2', voix_bon_apres=0.6)       # QA M3 : respiration de 0,65 s seulement avant le « Bon à savoir »
    s = M.demo('d2etats', fondu=0.3, son=False, gel=0.5)
    M.demo('d2etats_b', fondu=0, son=False, gel=max(0, 0.4 + d('n_v1_etats') + 0.9 - (2.1 + 0.5 + 3.65)))
    M.voix(s, 'n_v1_etats', 0.4)
    # ---- fonction 2 : filtres liés
    bloc_partie(M, 'p3q', 'f_p2', 'f2num', B)
    M.demo('d3', bon='bon3')
    # ---- bonus : « Pour finir, un bonus : » + « L'application des filtres… » + « Sur un gros tableau de bord… »
    t0 = 0.65; dn = d('n_v1_bonus') + 0.25; dq = d('b6') + 0.3
    fin = t0 + dn + dq + d('b6q') + 1.3
    a_src = EXTRAITS['b6'][0]
    sid = M.images([('f_bonus_tete.png', 0), ('f_bonus_aquoi.png', t0 + dn + (PANNEAUX['b6'][0] - a_src)),
                    ('f_bonus_quand.png', t0 + dn + dq + 0.2),
                    ('f_bonus_ou.png', t0 + dn + dq + (PANNEAUX['b6'][2] - EXTRAITS['b6q'][0]))], fin)   # QA M7 : « Où » hors mode édition
    M.voix(sid, 'n_v1_bonus', t0); M.voix(sid, 'b6', t0 + dn); M.voix(sid, 'b6q', t0 + dn + dq)
    M.demo('d6', bon='bon6')
    # ---- résumé : « En résumé : » + « le filtrage croisé et les filtres liés… » + « …et Appliquer… » + suite + fin
    t0 = 0.45; ra = d('res1a'); rb1 = d('res1b1'); rb = rb1 + d('res1b2'); r2 = d('res2'); su = d('n_suite'); f = d('fin')
    tb = t0 + ra + 0.12                      # pause « En résumé. » / « le filtrage… » ≈ 0,4 s (0,28 s dans la source)
    b0 = B['res1b1'][0]
    t2 = tb + rb + 0.3; ts = t2 + r2 + 0.6; tf = ts + su + 0.6
    et = [('f_resume_0.png', 0), ('f_resume_1.png', tb + 462.22 - b0 - 0.15), ('f_resume_2.png', tb + 463.22 - b0 - 0.15),
          ('f_resume_3.png', t2 + 0.35), ('f_resume_suite.png', ts - 0.1)]
    sid = M.images(et, tf + f + 0.6)
    M.voix(sid, 'res1a', t0); M.voix(sid, 'res1b1', tb); M.voix(sid, 'res1b2', tb + rb1); M.voix(sid, 'res2', t2)
    M.voix(sid, 'n_suite', ts, GAIN_NOUV); M.voix(sid, 'fin', tf)
    M.ecrire(os.path.join(HERE, 'montage.json'))


if __name__ == '__main__':
    c = sys.argv[1]
    if c == 'extraire': extraire()
    elif c == 'mots': mots()
    elif c == 'timeline': timeline()
    elif c == 'specs': specs()
    elif c == 'rendre':
        subprocess.run([sys.executable, os.path.join(RACINE, 'outils/montage/remonter.py'), os.path.join(HERE, 'montage.json')]
                       + sys.argv[2:], check=True, cwd=RACINE)
