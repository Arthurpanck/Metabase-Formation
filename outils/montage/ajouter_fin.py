#!/usr/bin/env python3
"""Remplace le silence de fin d'une vidéo par l'animation de fin commune (logo Metabase en points).

    python3 outils/montage/ajouter_fin.py entree.mp4 sortie.mp4 [--marge 0.9] [--coupe 123.4] [--fondu 0.4]

- La fin de la dernière phrase est trouvée par `silencedetect` (−40 dB, 0,5 s) : dernier silence qui va jusqu'au bout.
- La vidéo est coupée à `fin de parole + marge` (jamais après sa durée), puis fondu enchaîné vers
  `outils/montage/fin/fin_logo_metabase.mp4` (3,2 s : fond uni #ECF5FA, puis logo en points ; tiré de la vidéo
  « Paramètres SQL », 7:10,6 → 7:13,8).
- `--image` arrête l'image avant le son (la dernière phrase se termine sur le fond uni du clip de fin).
- `--coupe` impose l'instant de coupe (secondes) au lieu de la détection, par exemple quand l'image bouge encore
  après la voix. Le clip de fin est mis à l'échelle de la vidéo (fond uni autour si le format diffère).
- `--depuis-carte` : la vidéo se termine sur la carte officielle « Merci d'avoir regardé ! »
  (`outils/montage/carte_fin/carte_fin.png`, posée par `habiller.py`). Le début du fondu vers la carte est détecté
  à l'image ; l'image est coupée là, la dernière image de contenu est tenue pendant le fondu vers le clip de fin
  (rien n'est raccourci), le son est coupé au même instant (la parole est finie avant le fondu, `controles.py`).
- Le son garde son nombre de canaux (stéréo reste stéréo ; avant décembre 2026 la sortie était forcée en mono).
- Ne pas appliquer deux fois : `--verifier` dit si la vidéo se termine déjà par le clip de fin.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path

FIN = Path(__file__).resolve().parent / "fin" / "fin_logo_metabase.mp4"
FOND = "0xECF5FA"
CARTE = Path(__file__).resolve().parent / "carte_fin" / "carte_fin.png"


def canaux(chemin):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels",
                        "-of", "csv=p=0", str(chemin)], capture_output=True, text=True)
    return int(r.stdout.strip() or 1)


def debut_carte(chemin, duree, fenetre=6.0):
    """Instant (s) où commence le fondu vers la carte officielle de fin, et instant où elle est pleine.
    Images à 30 i/s des `fenetre` dernières secondes, 96×54 gris, écart moyen à carte_fin.png :
    carte pleine = début de la dernière série d'images à moins de (écart final + 0,5) niveau ; début du fondu = en
    remontant depuis la carte pleine, première image où l'écart cesse de croître (le fondu de habiller.py est linéaire :
    l'écart y décroît à chaque image ; robuste à un contenu qui bouge ou s'assombrit juste avant)."""
    import numpy as np
    from PIL import Image
    ref = np.asarray(Image.open(CARTE).convert("L").resize((96, 54), Image.BILINEAR), float)
    t0 = max(0.0, duree - fenetre)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-i", str(chemin), "-vf",
                          "fps=30,scale=96:54,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (96 * 54)
    im = np.frombuffer(raw[:n * 96 * 54], np.uint8).reshape(n, 54, 96).astype(float)
    d = np.abs(im - ref).mean(axis=(1, 2))
    if n == 0 or d[-1] >= 3:
        return None
    k = n - 1
    while k > 0 and d[k - 1] < d[-1] + 0.5:
        k -= 1
    pleine = k
    j = pleine
    while j > 0 and d[j - 1] > d[j] + 0.05:
        j -= 1
    return round(t0 + j / 30.0, 3), round(t0 + pleine / 30.0, 3)


def sonde(chemin):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height",
                        "-of", "json", str(chemin)], capture_output=True, text=True, check=True)
    d = json.loads(r.stdout)
    v = next(s for s in d["streams"] if s["codec_type"] == "video")
    return float(d["format"]["duration"]), v["width"], v["height"]


def fin_de_parole(chemin, duree, seuil="-40dB", mini=0.5):
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", str(chemin), "-vn", "-af",
                        f"silencedetect=n={seuil}:d={mini}", "-f", "null", "-"], capture_output=True, text=True)
    debuts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    fins = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    if not debuts:
        return duree
    dernier = debuts[-1]
    # silence ouvert jusqu'au bout (pas de silence_end correspondant, ou silence_end ≈ durée)
    if len(fins) < len(debuts) or fins[-1] >= duree - 0.1:
        return dernier
    return duree


def deja_termine(chemin, duree):
    """Vrai si les 2 dernières secondes ressemblent au clip de fin (fond #ECF5FA, logo centré)."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(max(0, duree - 0.3)), "-i", str(chemin), "-frames:v", "1",
                        "-vf", "scale=64:36", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
    px = r.stdout
    if len(px) < 64 * 36 * 3:
        return False
    coin = px[0:3]
    return abs(coin[0] - 0xEC) < 6 and abs(coin[1] - 0xF5) < 6 and abs(coin[2] - 0xFA) < 6 and \
        abs(px[-3] - 0xEC) < 6


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("entree")
    p.add_argument("sortie", nargs="?")
    p.add_argument("--marge", type=float, default=0.9, help="secondes gardées après la dernière parole")
    p.add_argument("--coupe", type=float, help="instant de coupe imposé (s)")
    p.add_argument("--image", type=float, help="arrêter l'image plus tôt que le son (ancienne carte de fin sous la dernière phrase) : la voix finit sur le fond du clip de fin")
    p.add_argument("--fondu", type=float, default=0.4)
    p.add_argument("--depuis-carte", action="store_true",
                   help="remplacer la carte officielle « Merci d'avoir regardé ! » (détectée à l'image) par le clip de fin")
    p.add_argument("--crf", type=int, default=20)
    p.add_argument("--verifier", action="store_true", help="affiche la fin de parole et l'état, sans rien écrire")
    a = p.parse_args()

    duree, w, h = sonde(a.entree)
    parole = fin_de_parole(a.entree, duree)
    coupe = a.coupe if a.coupe is not None else min(duree, parole + a.marge)
    tenir = 0.0
    carte = None
    if a.depuis_carte:
        carte = debut_carte(a.entree, duree)
        if carte is None:
            sys.exit(f"{a.entree} : carte officielle de fin introuvable sur la dernière image")
        coupe, tenir = carte[0], a.fondu
        # voix qui finissait sur l'ancienne fin : l'image est tenue jusqu'à fin de parole + 0,25 s avant le fondu
        tenir = max(tenir, round(parole + 0.25 + a.fondu - coupe, 3))
    if a.verifier or not a.sortie:
        print(json.dumps({"fichier": a.entree, "duree": round(duree, 2), "fin_parole": round(parole, 2), "carte": carte,
                          "coupe": round(coupe, 2), "silence_retire": round(duree - coupe, 2),
                          "deja_clip_de_fin": deja_termine(a.entree, duree)}, ensure_ascii=False))
        return
    fin_duree, _, _ = sonde(FIN)
    image = min(coupe, a.image) if a.image is not None else coupe
    if tenir:
        coupe = min(duree, coupe + tenir)   # son gardé pendant l'image tenue (silence d'origine) : fondu après la parole
    offset = max(0.0, image + tenir - a.fondu)
    total = max(offset + fin_duree, coupe + 0.3)
    tpad = f",tpad=stop_mode=clone:stop_duration={tenir:.3f}" if tenir else ""
    filtre = (
        f"[0:v]trim=0:{image:.3f},setpts=PTS-STARTPTS,fps=30{tpad},format=yuv420p,setsar=1[a];"
        f"[1:v]scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color={FOND},"
        f"fps=30,format=yuv420p,setsar=1[b];"
        f"[a][b]xfade=transition=fade:duration={a.fondu}:offset={offset:.3f}[v];"
        f"[0:a]atrim=0:{coupe:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0, coupe - 0.25):.3f}:d=0.25,"
        f"apad,atrim=0:{total:.3f}[au]"
    )
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", a.entree, "-i", str(FIN), "-filter_complex", filtre,
           "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-crf", str(a.crf), "-preset", "medium",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k" if canaux(a.entree) > 1 else "144k", "-ar", "48000",
           "-ac", str(canaux(a.entree)),
           "-movflags", "+faststart", a.sortie]
    subprocess.run(cmd, check=True)
    print(json.dumps({"fichier": a.sortie, "avant": round(duree, 2), "fin_parole": round(parole, 2),
                      "coupe": round(coupe, 2), "carte": carte, "apres": round(sonde(a.sortie)[0], 2)}, ensure_ascii=False))


if __name__ == "__main__":
    sys.exit(main())
