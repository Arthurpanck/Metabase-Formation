#!/usr/bin/env python3
"""Génère .ass (incrustation, style « boîte noire, texte blanc » de l'original) et .srt depuis un JSON.
Usage : python3 sous_titres.py projets/X/sous_titres_fr.json sortie.ass sortie.srt [--taille 56]
Entrée : [début, fin, texte] ; un 4ᵉ élément "haut" place ce sous-titre en haut de l'image (action filmée en bas de
l'écran, que le sous-titre masquerait).
"""
import json, sys
src, ass_path, srt_path = sys.argv[1:4]
taille = int(sys.argv[sys.argv.index('--taille') + 1]) if '--taille' in sys.argv else 56
SUBS = json.load(open(src))['sous_titres']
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
    for i, (a, b, t, *_) in enumerate(SUBS, 1): f.write(f"{i}\n{ts(a, True)} --> {ts(b, True)}\n{t}\n\n")
print('ok', len(SUBS), 'sous-titres')
