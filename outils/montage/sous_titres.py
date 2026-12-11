#!/usr/bin/env python3
"""Génère .ass (incrustation, style « boîte noire, texte blanc » de l'original) et .srt depuis un JSON.
Usage : python3 sous_titres.py projets/X/sous_titres_fr.json sortie.ass sortie.srt [--taille 56]
Entrée : [début, fin, texte] ; un 4ᵉ élément "haut" place ce sous-titre en haut de l'image (action filmée en bas de
l'écran, que le sous-titre masquerait).
Coupes (montage.coupes du config.json voisin, voir coupes.py) : les instants du JSON sont ceux de l'ORIGINAL et sont
convertis sur la timeline finale ; un sous-titre entièrement dans une coupe est retiré.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coupes import lire_projet, vers_final
src, ass_path, srt_path = sys.argv[1:4]
taille = int(sys.argv[sys.argv.index('--taille') + 1]) if '--taille' in sys.argv else 56
SUBS = json.load(open(src))['sous_titres']
COUPES = lire_projet(os.path.dirname(os.path.abspath(src)))
if COUPES:
    SUBS = [[vers_final(a, COUPES), vers_final(b, COUPES), t, *o] for a, b, t, *o in SUBS]
    SUBS = [s_ for s_ in SUBS if s_[1] - s_[0] > 0.05]
def ts(t, srt=False):
    h, m, s = int(t // 3600), int(t % 3600 // 60), t % 60
    return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}" if srt else f"{h}:{m:02d}:{s:05.2f}"
head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,Open Sans Medium,{taille},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,3,11,0,2,60,60,30,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
with open(ass_path, 'w') as f:
    f.write(head)
    for a, b, t, *o in SUBS: f.write(f"Dialogue: 0,{ts(a)},{ts(b)},Sub,,0,0,0,,{'{\\an8}' if 'haut' in o else ''}{t}\n")
with open(srt_path, 'w') as f:
    for i, (a, b, t, *_) in enumerate(SUBS, 1): f.write(f"{i}\n{ts(a, True)} --> {ts(b, True)}\n{t.replace(chr(92) + 'N', chr(10))}\n\n")   # \N (saut de ligne ASS) -> vrai saut de ligne en SRT
print('ok', len(SUBS), 'sous-titres')
