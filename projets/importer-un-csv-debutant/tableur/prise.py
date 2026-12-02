#!/usr/bin/env python3
"""Prise réelle « classeur Excel → CSV » dans LibreOffice Calc 24.2 (français), écran virtuel :98 lancé par lancer.sh.
Usage : python3 prise.py sortie.mkv          (enregistre, 30 i/s, 2560x1440 ; réduit en 1920x1080 au montage)
        python3 prise.py --debug dossier/    (sans enregistrement : une capture après chaque étape)
Instants (s, depuis le début de la prise) calés sur les mots des répliques lo1..lo6 (Whisper, travail/l2/csv/mots_clips.json) :
lo1 à 0,3 ; lo2 à 7,0 ; lo3 à 11,0 ; lo4 à 16,0 ; lo5 à 22,8 ; lo6 à 30,3. Coordonnées en pixels de l'écran 2560x1440."""
import os, subprocess, sys, time, math
os.environ['DISPLAY'] = ':98'
DEBUG = sys.argv[1] == '--debug'
OUT = sys.argv[2] if DEBUG else sys.argv[1]
P = dict(fichier=(59, 55), enreg_sous=(175, 612), type_menu=(1870, 1095), texte_csv=(1700, 1286),
         bouton_enreg=(2037, 1244), utiliser_csv=(1663, 893), charset=(1540, 521), sep=(1500, 601), ok=(1833, 989),
         titre=(1290, 16), onglet=(363, 1368), repos=(1250, 760))
pos = list(P['repos'])
def xdo(*a): subprocess.run(['xdotool', *map(str, a)], check=True)
t0 = None; n = 0
def at(t):
    if DEBUG: return
    d = t0 + t - time.time()
    if d > 0: time.sleep(d)
def capture(nom):
    global n
    if not DEBUG: return
    time.sleep(1.2); n += 1
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'x11grab', '-draw_mouse', '1', '-video_size', '2560x1440', '-i', ':98',
                    '-frames:v', '1', '-vf', 'scale=1280:720', f'{OUT}/{n:02d}_{nom}.png'])
def bouger(t, cible, dur=0.6):
    """déplacement adouci (ease in-out) qui ARRIVE à l'instant t"""
    at(t - dur)
    x0, y0 = pos; x1, y1 = P[cible] if isinstance(cible, str) else cible
    k = max(2, int(dur * 60))
    for i in range(1, k + 1):
        u = i / k; e = 0.5 - 0.5 * math.cos(math.pi * u)
        xdo('mousemove', int(x0 + (x1 - x0) * e), int(y0 + (y1 - y0) * e))
        if not DEBUG: time.sleep(dur / k * 0.8)
    pos[:] = [x1, y1]
def clic(t, cible, dur=0.6, nom=None):
    bouger(t, cible, dur); at(t); xdo('click', 1); capture(nom or (cible if isinstance(cible, str) else 'clic'))

xdo('mousemove', *P['repos'])
if DEBUG:
    os.makedirs(OUT, exist_ok=True)
else:
    rec = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'x11grab', '-draw_mouse', '1', '-framerate', '30', '-video_size', '2560x1440',
                            '-i', ':98', '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '0', OUT], stdin=subprocess.PIPE)
    time.sleep(1.0)
t0 = time.time() + 0.5
capture('depart')
clic(3.9, 'fichier', 0.9)
clic(5.9, 'enreg_sous', 0.7)
# la boîte « Enregistrer » s'ouvre plein écran : on la ramène aussitôt à 1760x1080 (1 à 2 images, retirées au montage)
W = subprocess.run(['xdotool', 'search', '--sync', '--name', '^Enregistrer$'], capture_output=True, text=True).stdout.split()[-1]
xdo('windowsize', W, 1760, 1080); xdo('windowmove', W, 400, 180)
t_boite = time.time() - (t0 or 0)
capture('boite')
clic(7.9, 'type_menu', 0.9)
at(8.3)
for i in range(14):
    xdo('click', 5); time.sleep(0.07 if not DEBUG else 0.1)
capture('defile')
clic(10.3, 'texte_csv', 0.6)
clic(11.7, 'bouton_enreg', 0.9)
clic(15.3, 'utiliser_csv', 1.0)
bouger(16.6, 'charset', 0.8); capture('charset')
bouger(19.9, 'sep', 0.6); capture('sep')
clic(21.9, 'ok', 0.8)
bouger(23.8, 'titre', 1.0); capture('titre')
bouger(28.9, 'onglet', 1.0); capture('onglet')
bouger(32.4, 'fichier', 1.0); capture('fichier_survol')
bouger(35.0, 'repos', 1.2)
at(36.8)
if not DEBUG:
    rec.communicate(b'q'); print('prise terminée', OUT, 'boîte redimensionnée à', round(t_boite, 2))
