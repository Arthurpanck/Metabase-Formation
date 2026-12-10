#!/usr/bin/env python3
"""Prise réelle dans LibreOffice Calc 24.2 (français) : le classeur « tel qu'on le reçoit » est préparé puis enregistré en CSV
(répliques 19 à 29). Écran virtuel :98 (2400x1350 = viewport 1440x810 x 1,6667, comme la capture Metabase), lancé par lancer.sh.

  bash tableur/lancer.sh                                  # LibreOffice neuf, classeur recopié depuis donnees/
  python3 tableur/prise.py --debug dossier/               # sans enregistrement : une capture après chaque geste
  python3 tableur/prise.py travail/<slug>/tableur.mkv     # enregistrement : écrit .mkv, .mkv.t0 et tableur/montage/anchors.json

Instants = instants de la VIDÉO FINALE (temps.json : mots de la voix ; avant la voix, estimation sur storyboard.json) : chaque
geste est calé sur un mot, comme scenes.js. Les ancres [instant vidéo, instant réel] servent à composer.py (projet
tableur/montage/, même cadre que la prise Metabase) ; le rendu est posé dans la vidéo par plans_originaux (config.json).
Coordonnées en pixels de l'écran 2400x1350 (relevées sur captures, colonne F élargie à 18 dans le classeur)."""
import json, math, os, re, subprocess, sys, threading, time, unicodedata
ICI = os.path.dirname(os.path.abspath(__file__)); PROJET = os.path.dirname(ICI)
os.environ['DISPLAY'] = ':98'
os.environ['LC_ALL'] = 'fr_FR.UTF-8'          # xdotool type : « € » et accents
DEBUG = sys.argv[1] == '--debug'
OUT = sys.argv[2] if DEBUG else sys.argv[1]

# ---------------------------------------------------------------- temps (comme scenes.js)
def lire(f):
    try: return json.load(open(os.path.join(PROJET, f)))
    except Exception: return None
TEMPS, SB, SCRIPT = lire('temps.json'), lire('storyboard.json'), lire('script_fr.json')
def ph(i): return (TEMPS or {}).get('phrases', {}).get(str(i)) or SB['phrases'][i - 1]
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
def T(i, o=0): return round(ph(i)['t'] + o, 3)
def F(i, o=0): return round(ph(i)['fin'] + o, 3)
def W(i, motif, k=0, o=0):
    p = ph(i)
    if 'mots' in p:
        m = [w for w in p['mots'] if re.search(norm(motif), norm(w['m']), re.I)]
        if len(m) > k: return round(m[k]['d'] + o, 3)
        print('MOT INTROUVABLE', i, motif); return T(i, o)
    r = next(x for x in SCRIPT['repliques'] if x['id'] == str(i)); txt = norm(r.get('texte_oral') or r['texte'])
    pos = [mm.start() for mm in re.finditer(norm(motif).replace('^', r'\b').replace('$', r'\b'), txt)]
    if len(pos) <= k: print('(estimation) mot absent', i, motif); return T(i, o)
    return round(p['t'] + (p['fin'] - p['t']) * pos[k] / len(txt) + o, 3)

TAU0 = T(19, -1.4)                 # début de la prise (la vidéo passe sur LibreOffice à T(19) - 0,4)
TAU1 = T(30, 0.4)                  # fin (après la coupe vers Metabase à T(30) - 0,5 et son fondu)

# ---------------------------------------------------------------- coordonnées (écran 2400x1350)
P = dict(repos=(1250, 760), l1=(34, 380), l2=(34, 424), suppr_haut=(226, 656), l_total=(34, 1178), suppr_bas=(226, 734),
         col_b=(400, 340), col_f=(1338, 340), col_g=(1556, 340), code=(1080, 1114), ok_format=(1790, 1266),
         tout_remplacer=(2016, 586), fermer_resultats=(1488, 1060), fermer_rr=(2140, 1136), f1=(1338, 378),
         fichier=(60, 53), enreg_sous=(172, 610), type_menu=(1760, 1034), texte_csv=(1608, 1264), nom=(1250, 244),
         bouton_enreg=(1926, 1184), utiliser_csv=(1582, 848), charset=(1440, 478), sep=(1420, 556), case_affiche=(602, 706),
         ok_export=(1754, 944), titre=(1200, 14), onglet=(330, 1278))
pos = list(P['repos'])
ancres = []
T_REF = None
n_cap = 0


def xdo(*a): subprocess.run(['xdotool', *map(str, a)], check=True)
def at(tau):
    if DEBUG: return
    d = T_REF + (tau - TAU0) - time.time()
    if d > 0: time.sleep(d)
def ancre(tau):
    if not DEBUG: ancres.append([round(tau, 3), round(time.time() - T_REF, 3)])
def capture(nom):
    global n_cap
    if not DEBUG: return
    time.sleep(1.0); n_cap += 1
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'x11grab', '-draw_mouse', '1', '-video_size', '2400x1350', '-i', ':98',
                    '-frames:v', '1', '-vf', 'scale=1200:-1', f'{OUT}/{n_cap:02d}_{nom}.png'])
def bouger(tau, cible, dur=0.6):
    """déplacement adouci (ease in-out) qui ARRIVE à l'instant tau"""
    at(tau - dur)
    x0, y0 = pos; x1, y1 = P[cible] if isinstance(cible, str) else cible
    k = max(2, int(dur * 50)); st = time.time()
    for i in range(1, k + 1):
        u = i / k; e = 0.5 - 0.5 * math.cos(math.pi * u)
        xdo('mousemove', int(x0 + (x1 - x0) * e), int(y0 + (y1 - y0) * e))
        if not DEBUG:
            w = st + dur * i / k - time.time()
            if w > 0: time.sleep(w)
    pos[:] = [x1, y1]
    ancre(tau)
def clic(tau, cible, dur=0.6, nom=None, bouton=1, n=1, maj=False):
    bouger(tau, cible, dur); at(tau)
    if maj: xdo('keydown', 'shift')
    xdo('click', '--repeat', n, '--delay', 60, bouton)
    if maj: xdo('keyup', 'shift')
    capture(nom or (cible if isinstance(cible, str) else 'clic'))
def touche(tau, *k, nom=None):
    at(tau); ancre(tau)
    for x in k: xdo('key', x)
    if nom: capture(nom)
    elif DEBUG: time.sleep(1.0)          # boîte qui s'ouvre (en prise réelle, les instants laissent le temps)
def taper(tau, txt, par=0.11, nom=None):
    at(tau); ancre(tau)
    # « € » : xdotool le perd sous 100 ms entre les touches (remappage d'une touche libre) -> 110 ms au moins
    xdo('type', '--delay', int(max(par, 0.11) * 1000) if ('€' in txt or not DEBUG) else 40, txt)
    ancre(tau + len(txt) * par)
    if nom: capture(nom)


def premiere_image(proc, etat):
    for ligne in proc.stdout:
        m = re.match(rb'out_time_us=(\d+)', ligne)
        if m and int(m.group(1)) > 0 and 't' not in etat:
            etat['t'] = time.time() - int(m.group(1)) / 1e6


xdo('mousemove', *P['repos'])
if DEBUG:
    os.makedirs(OUT, exist_ok=True)
    T_REF = time.time()
else:
    rec = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-use_wallclock_as_timestamps', '1', '-f', 'x11grab', '-draw_mouse', '1',
                            '-framerate', '30', '-video_size', '2400x1350', '-i', ':98', '-fps_mode', 'passthrough', '-c:v', 'libx264',
                            '-preset', 'ultrafast', '-crf', '12', '-pix_fmt', 'yuv420p', '-progress', 'pipe:1', '-stats_period', '0.1', OUT],
                           stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    etat = {}; threading.Thread(target=premiere_image, args=(rec, etat), daemon=True).start()
    for _ in range(200):
        if 't' in etat: break
        time.sleep(0.05)
    time.sleep(1.0)
    T_REF = time.time()
    open(OUT + '.t0', 'w').write(str(round(T_REF - etat.get('t', T_REF - 1.0), 4)))
ancre(TAU0)
capture('depart')

# ---- 19 : deux premières lignes supprimées
t = W(19, 'selectionne', 0, 0.1)
clic(t, 'l1', 0.9)
clic(t + 0.7, 'l2', 0.4, maj=True)
t2 = max(W(19, 'Supprimer', 0, -0.7), t + 1.4)
clic(t2, 'l2', 0.3, bouton=3, nom='menu_haut')
clic(max(W(19, 'Supprimer', 0, 0.5), t2 + 0.9), 'suppr_haut', 0.6)
# ---- 20 : ligne de total
touche(T(20, 0.2), 'ctrl+End', nom='fin')
t = W(20, 'total', 0, 0.0)
clic(t, 'l_total', 0.8)
clic(t + 0.5, 'l_total', 0.2, bouton=3, nom='menu_bas')
clic(t + 1.3, 'suppr_bas', 0.6)
touche(F(20, -0.3), 'ctrl+Home', nom='debut')
# ---- 21 : dates en AAAA-MM-JJ
t = W(21, 'selectionne', 0, 0.1)
clic(t, 'col_b', 0.8)
touche(max(W(21, 'contr', 0, 0.2), t + 0.6), 'ctrl+1', nom='formatage')
t = max(W(21, 'code', 0, -0.2), t + 1.8)
clic(t, 'code', 0.7, n=3)
taper(t + 0.4, 'AAAA-MM-JJ', 0.12, nom='code_date')
clic(max(T(22, 0.2), t + 2.3), 'ok_format', 0.7, nom='dates')
bouger(T(22, 1.0), (980, 820), 1.0)
# ---- 23 : montants en 0,00
t = W(23, 'montants', 0, 0.1)
clic(t, 'col_f', 0.9)
touche(t + 0.6, 'ctrl+1')
t = max(W(23, 'code', 0, -0.1), t + 1.6)
clic(t, 'code', 0.7, n=3)
taper(t + 0.4, '0,00', 0.14, nom='code_montant')
clic(max(W(23, 'symbole', 0, -0.5), t + 1.4), 'ok_format', 0.7, nom='montants')
# ---- 24 : remise en 0,00
t = W(24, 'remise', 0, 0.1)
clic(t, 'col_g', 0.8)
touche(t + 0.5, 'ctrl+1')
clic(t + 1.5, 'code', 0.6, n=3)
taper(t + 1.9, '0,00', 0.12)
clic(t + 3.0, 'ok_format', 0.7, nom='remises')
# ---- 25 : N/A remplacés par rien (sélection : colonne G)
t = W(25, 'rechercher', 0, 0.0)
touche(t, 'ctrl+h', nom='rechercher_remplacer')
taper(max(W(25, 'cherche', 1, 0.2), t + 1.2), 'N/A', 0.15)
t = max(W(25, 'tout', 0, 0.2), t + 2.4)
clic(t, 'tout_remplacer', 0.9, nom='resultats')
clic(t + 1.4, 'fermer_resultats', 0.8)
clic(max(F(25, -0.2), t + 2.3), 'fermer_rr', 0.7, nom='na_remplaces')
# ---- 26 : l'euro dans l'en-tête
t = W(26, 'symbole', 0, 0.0)
clic(t, 'f1', 0.9)
taper(t + 0.5, 'Montant (€)', 0.1)
touche(t + 1.8, 'Return', nom='entete')
# ---- 27 : Enregistrer sous, Texte CSV, confirmation
t = W(27, 'enregistrer', 1, -0.6)   # 2e « enregistrer » : « Enregistrer sous » (le 1er : « Reste à enregistrer »)
clic(t, 'fichier', 1.0, nom='menu_fichier')
clic(t + 0.8, 'enreg_sous', 0.6)
# la boîte « Enregistrer » s'ouvre plein écran : ramenée aussitôt à 1700x1040 (1 à 2 images, couvertes au montage)
W_ = subprocess.run(['xdotool', 'search', '--sync', '--name', '^Enregistrer$'], capture_output=True, text=True).stdout.split()[-1]
xdo('windowsize', W_, 1700, 1040); xdo('windowmove', W_, 350, 160)
ancre(t + 0.9)
print('boîte Enregistrer redimensionnée à', round(time.time() - T_REF + TAU0, 2) if not DEBUG else '-')
capture('boite_enregistrer')
t = max(W(27, 'type', 0, 0.1), t + 1.6)
clic(t, 'type_menu', 0.8)
at(t + 0.3)
for i in range(8):
    xdo('click', 5); time.sleep(0.07 if not DEBUG else 0.1)
capture('liste_types')
clic(t + 1.4, 'texte_csv', 0.5)
clic(t + 1.9, 'nom', 0.5)
touche(t + 2.05, 'ctrl+a')
taper(t + 2.15, 'Ventes-2024.csv', 0.05, nom='nom_csv')
clic(t + 3.1, 'bouton_enreg', 0.6, nom='confirmer')   # « Confirmer le format » sur « on confirme ce format »
clic(max(W(27, 'confirme', 0, 0.4), t + 4.0), 'utiliser_csv', 0.8, nom='export')
# ---- 28 : options d'export
bouger(W(28, 'Unicode', 0, 0.1), 'charset', 0.8)
t = max(W(28, 'point', 0, 0.0), T(28, 1.0))
clic(t, 'sep', 0.7, n=3)
taper(t + 0.4, ';', 0.1, nom='separateur')
bouger(W(28, 'case', 0, 0.0), 'case_affiche', 0.9); capture('case')
clic(max(F(28, -0.1), W(28, 'case', 0, 2.5)), 'ok_export', 0.9, nom='enregistre')
# ---- 29 : le fichier CSV (titre), une feuille = un fichier
bouger(W(29, 'Excel', 0, 0.2), 'titre', 1.0)
bouger(W(29, 'feuille', 0, 0.0), 'onglet', 1.1); capture('onglet')
bouger(F(29, -0.2), 'repos', 1.0)
at(TAU1); ancre(TAU1)
if not DEBUG:
    rec.communicate(b'q', timeout=30)
    json.dump(ancres, open(os.path.join(ICI, 'montage', 'anchors.json'), 'w'))
    print('prise terminée', OUT, len(ancres), 'ancres ; TAU0', TAU0, 'TAU1', TAU1)
else:
    print('debug terminé', OUT)
