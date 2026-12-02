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
- Ne pas appliquer deux fois : `--verifier` dit si la vidéo se termine déjà par le clip de fin.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path

FIN = Path(__file__).resolve().parent / "fin" / "fin_logo_metabase.mp4"
FOND = "0xECF5FA"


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
    p.add_argument("--crf", type=int, default=20)
    p.add_argument("--verifier", action="store_true", help="affiche la fin de parole et l'état, sans rien écrire")
    a = p.parse_args()

    duree, w, h = sonde(a.entree)
    parole = fin_de_parole(a.entree, duree)
    coupe = a.coupe if a.coupe is not None else min(duree, parole + a.marge)
    if a.verifier or not a.sortie:
        print(json.dumps({"fichier": a.entree, "duree": round(duree, 2), "fin_parole": round(parole, 2),
                          "coupe": round(coupe, 2), "silence_retire": round(duree - coupe, 2),
                          "deja_clip_de_fin": deja_termine(a.entree, duree)}, ensure_ascii=False))
        return
    fin_duree, _, _ = sonde(FIN)
    image = min(coupe, a.image) if a.image is not None else coupe
    offset = max(0.0, image - a.fondu)
    total = max(offset + fin_duree, coupe + 0.3)
    filtre = (
        f"[0:v]trim=0:{image:.3f},setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];"
        f"[1:v]scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color={FOND},"
        f"fps=30,format=yuv420p,setsar=1[b];"
        f"[a][b]xfade=transition=fade:duration={a.fondu}:offset={offset:.3f}[v];"
        f"[0:a]atrim=0:{coupe:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={max(0, coupe - 0.25):.3f}:d=0.25,"
        f"apad,atrim=0:{total:.3f}[au]"
    )
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", a.entree, "-i", str(FIN), "-filter_complex", filtre,
           "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-crf", str(a.crf), "-preset", "medium",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "144k", "-ar", "48000", "-ac", "1",
           "-movflags", "+faststart", a.sortie]
    subprocess.run(cmd, check=True)
    print(json.dumps({"fichier": a.sortie, "avant": round(duree, 2), "fin_parole": round(parole, 2),
                      "coupe": round(coupe, 2), "apres": round(sonde(a.sortie)[0], 2)}, ensure_ascii=False))


if __name__ == "__main__":
    sys.exit(main())
