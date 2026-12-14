#!/usr/bin/env python3
"""Mini-ajustements du 14 décembre 2026 : renvois vers d'autres vidéos retirés en fin de vidéo, sans crédit ElevenLabs.

Pour chaque fin coupée (instants de la vidéo livrée, miniature d'ouverture comprise) :
  - `fin_mot` : fin réelle du dernier mot gardé (enveloppe RMS 10 ms + silencedetect ; la transcription ne donne
    qu'une approximation) ;
  - `muet` : la voix est coupée à partir de cet instant (fondu de 20 ms, dans le silence qui suit le mot) ;
  - `image` (facultatif) : dernière image propre, tenue jusqu'à la coupe (une carte « À suivre / Vidéo suivante »
    apparaît juste après le mot gardé) ;
  - coupe à `fin_mot + 1,0 s` (Avancé 08 : 1,1 s), puis fin animée commune : `outils/montage/ajouter_fin.py --coupe`.
Les coupes au milieu d'une vidéo (image fixe) passent par `outils/montage/retoucher.py` (`intervalles`).

    python3 videos_fr_entreprise/integration/mini_ajustements_2026-12-14.py [cle ...]
Sorties dans travail/mini14/ ; la copie dans videos_fr_entreprise/ est faite à la main après contrôle.
"""
import json, subprocess, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
VFE = RACINE / "videos_fr_entreprise"
TRAVAIL = RACINE / "travail" / "mini14"
MARGE = 1.0

FINS = {
    # clé : (fichier, fin_mot, muet, image tenue ou None, phrase retirée)
    "avance01": ("3-avance/01", 422.44, 422.50, None, "À bientôt !"),
    "avance02": ("3-avance/02", 74.53, 74.55, 74.65, "La suite. Les briques du SQL."),
    "avance03": ("3-avance/03", 216.27, 216.38, 216.95,
                 "Vidéo suivante, Requêtes SQL dans Metabase. L'ordre d'exécution des clauses et le découpage d'une longue requête."),
    # le bloc « À SUIVRE / Vidéo suivante » du résumé apparaît à 493,90 s, pendant « on prend un paramètre simple » :
    # image tenue à 493,86 s (résumé fixe), la phrase est gardée (intonation finale, F0 200 → 140 Hz)
    "avance05": ("3-avance/05", 495.29, 495.45, 493.86,
                 "C'est la vidéo suivante. Puis on relie ces variables à un filtre de tableau de bord."),
    "avance06": ("3-avance/06", 464.87, 464.95, None,
                 "Dans la vidéo suivante, on relie ces questions SQL à un filtre de tableau de bord."),
    "avance07": ("3-avance/07", 311.46, 311.60, None, "Prochaine vidéo, les extraits SQL. À bientôt !"),
    "debutant26": ("1-debutant/26", 159.74, 159.78, None, "Et pour le SQL, rendez-vous dans la playlist avancée."),
    # 3e passe (instants de la vidéo livrée après la 2e passe) ; le zoom arrière de « À suivre » commence à 102,93 s
    "debutant15": ("1-debutant/15", 101.66, 101.72, None, "À suivre. Notre vidéo « Créer un tableau de bord »."),
}


# Coupes au milieu (image fixe : image + son, `retoucher.py` « intervalles ») ; `muet` : voix seule retirée (image en
# mouvement), avant les coupes.
MILIEUX = {
    "inter17": ("2-intermediaire/17", [[262.80, 264.36]], [], "C'est la vidéo suivante."),
    "debutant16": ("1-debutant/16", [[85.30, 90.00]], [], "Pour créer une question, voyez notre vidéo dédiée."),
    # « J'ai tout réuni dans ce tableau de bord, téléchargeable en PDF. » : image fixe après 23,30 s (survol fini) ;
    # « Téléchargez le PDF, et à vos graphiques ! » : le curseur va au bouton de 280,30 à 281,63 s -> voix retirée là,
    # image + son coupés avant (279,95-280,27) et après (281,70-282,18, survol fixe) ; « à » commence à 282,22 s.
    "debutant08": ("1-debutant/08", [[23.32, 24.90], [279.95, 280.27], [281.70, 282.18]], [[280.27, 281.70]],
                   "« , téléchargeable en PDF » ; « Téléchargez le PDF, et »"),
    # 3e passe (instants de la vidéo livrée après la 1re passe)
    # « Notre vidéo Camembert lisible… » : fenêtre « Enregistrer » qui se ferme jusqu'à 415,67 s (voix seule), puis
    # camembert fixe jusqu'à 420,13 s (image + son)
    "debutant12": ("1-debutant/12", [[415.70, 420.10]], [[414.76, 415.70]],
                   "Notre vidéo Camembert lisible dans Metabase détaille ses réglages."),
    "debutant16_b": ("1-debutant/16", [[220.58, 223.13]], [], "Nous en reparlerons dans une autre vidéo."),
}
# Coupes au milieu entre deux plans différents : dernière image tenue `tenue` s, fondu `fondu` s vers l'image d'après.
FONDUS = {
    # « Par exemple, » + 3,7 s de silence sur la requête d'entonnoir (plan qui ne sert qu'à cet exemple) : la diapositive
    # Filtres de champ / Paramètres SQL simples passe directement à la requête en cours de saisie
    # « C'est l'objet de la vidéo Métadonnées d'un modèle Metabase. » et la pastille « ▶ Intermédiaire : « Métadonnées
    # d'un modèle Metabase… » » de la diapositive (apparaît à 351,33 s) : diapositive sans pastille tenue, fondu vers le
    # résumé (transition d'origine 355,93-356,53 s, « En résumé » à 356,41 s)
    "avance04": ("3-avance/04", 351.30, 356.38, 0.8, 0.3, "C'est l'objet de la vidéo Métadonnées d'un modèle Metabase."),
    "avance07_b": ("3-avance/07", 122.90, 126.90, 0.5, 0.3, "Par exemple,"),
}
# Avancé 03 : carte « Pour le principe des jointures… Playlist Intermédiaire » (136,44-141,02 s, phrase « Tout est
# détaillé dans la vidéo sur les jointures, playlist intermédiaire. ») retirée ; diapositive JOIN tenue 0,6 s puis
# fondu de 0,3 s vers l'éditeur SQL (la carte était encadrée de deux fondus) ; pause de 0,6 s entre les deux phrases.
CARTE_A03 = (136.44, 141.02, 0.6, 0.3)


# Pastilles de renvoi effacées (2e passe, même jour) : zone (x0, y0, x1, y1, 1920×1080) recouverte par la même zone
# prise sur une image d'avant la pastille (fond fixe), de `debut` à la fin du contenu. La pastille restant à l'image
# jusque dans le fondu vers la fin animée, la fin est refaite : contenu jusqu'à D − 3,25 s, dernière image tenue
# 0,45 s, puis `ajouter_fin.py --coupe` (même durée qu'avant).
PASTILLES = {
    # « À suivre : naviguer entre tableaux de bord » (résumé, apparaît à 258,3 s)
    "inter17_pastille": ("2-intermediaire/17", 257.0, 257.5, (608, 640, 1311, 727)),
    # « Voir aussi : Abonnements aux tableaux de bord » (résumé ; storyboard de projets/create-an-alert : « Renvoi vers
    # la vidéo « Abonnements aux tableaux de bord » ») ; apparaît à 73,17 s ; « voyez les abonnements » (la fonction) reste
    "debutant23_pastille": ("1-debutant/23", 73.0, 72.9, (892, 824, 1547, 935)),
}


def fichier(rang):
    d, n = rang.split("/")
    return next((VFE / d).glob(f"{n} - *.mp4"))


def sh(*a):
    return subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True).stdout


def fin(cle):
    rang, fin_mot, muet, image, _ = FINS[cle]
    src = fichier(rang)
    coupe = round(fin_mot + MARGE, 3)
    inter = TRAVAIL / f"{cle}_muet.mkv"
    # image : jusqu'à `image` puis tenue jusqu'à la coupe (ou telle quelle) ; son : coupé à `muet`, silence ensuite
    tv = image if image is not None else coupe
    vf = f"trim=0:{tv:.3f},setpts=PTS-STARTPTS" + (f",tpad=stop_mode=clone:stop_duration={coupe - tv + 0.5:.3f}"
                                                    if image is not None else "")
    af = f"atrim=0:{muet + 0.02:.3f},afade=t=out:st={muet:.3f}:d=0.02,apad,atrim=0:{coupe + 0.5:.3f}"
    if cle == "avance03":     # carte Jointures retirée en plus (milieu de la vidéo), dans la même passe
        a, b, tenue, fondu = CARTE_A03
        d = (b - a) - (tenue - fondu)          # durée retirée
        fc = (f"[0:v]split[v1][v2];[v1]trim=0:{a:.3f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={tenue}[va];"
              f"[v2]trim={b:.3f}:{tv:.3f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={coupe - tv + 0.5:.3f}[vb];"
              f"[va][vb]xfade=transition=fade:duration={fondu}:offset={a + tenue - fondu:.3f}[v];"
              f"[0:a]asplit[a1][a2];[a1]atrim=0:{a:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={a - 0.012:.3f}:d=0.012,"
              f"apad=pad_dur={tenue - fondu:.3f}[aa];"
              f"[a2]atrim={b:.3f}:{muet + 0.02:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,"
              f"afade=t=out:st={muet - b:.3f}:d=0.02,apad[ab];[aa][ab]concat=n=2:v=0:a=1,atrim=0:{coupe - d + 0.5:.3f}[a]")
        coupe = round(coupe - d, 3)
        print(f"avance03 : carte {a}-{b} retirée ({d:.2f} s), coupe de fin {coupe} (sortie)")
    else:
        fc = f"[0:v]{vf}[v];[0:a]{af}[a]"
    sh("ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
       "-t", f"{coupe + 0.5:.3f}", "-c:v", "libx264", "-crf", "10", "-preset", "fast",
       "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "pcm_s16le", "-ar", "48000", inter)
    sortie = TRAVAIL / f"{cle}.mp4"
    r = sh("python3", RACINE / "outils/montage/ajouter_fin.py", inter, sortie, "--coupe", coupe)
    print(cle, src.name, "coupe", coupe, r.strip())


def pastille(cle):
    rang, t_ref, debut, (x0, y0, x1, y1) = PASTILLES[cle]
    src = fichier(rang)
    d = float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src))
    fin_contenu = round(d - 3.25, 3)            # avant le fondu vers le clip de fin (D − 3,2 s)
    coupe = round(fin_contenu + 0.45, 3)
    patch = TRAVAIL / f"{cle}.png"
    sh("ffmpeg", "-v", "error", "-y", "-ss", f"{t_ref}", "-i", src, "-frames:v", "1",
       "-vf", f"crop={x1 - x0}:{y1 - y0}:{x0}:{y0}", patch)
    inter = TRAVAIL / f"{cle}.mkv"
    fc = (f"[0:v]trim=0:{fin_contenu},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=0.95[c];"
          f"[1:v]loop=loop=-1:size=1,setpts=N/30/TB[p];"
          f"[c][p]overlay={x0}:{y0}:shortest=1:enable='gte(t,{debut})'[v];"
          f"[0:a]atrim=0:{coupe + 0.5},asetpts=PTS-STARTPTS[a]")
    sh("ffmpeg", "-v", "error", "-y", "-i", src, "-i", patch, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
       "-t", f"{coupe + 0.5:.3f}", "-c:v", "libx264", "-crf", "10", "-preset", "fast", "-pix_fmt", "yuv420p", "-r", "30",
       "-c:a", "pcm_s16le", "-ar", "48000", inter)
    sortie = TRAVAIL / f"{cle}.mp4"
    print(cle, d, sh("python3", RACINE / "outils/montage/ajouter_fin.py", inter, sortie, "--coupe", coupe).strip())


def fondu(cle):
    rang, a, b, tenue, fondu_d, _ = FONDUS[cle]
    src = fichier(rang)
    fc = (f"[0:v]split[v1][v2];[v1]trim=0:{a:.3f},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={tenue}[va];"
          f"[v2]trim=start={b:.3f},setpts=PTS-STARTPTS[vb];"
          f"[va][vb]xfade=transition=fade:duration={fondu_d}:offset={a + tenue - fondu_d:.3f},format=yuv420p[v];"
          f"[0:a]asplit[a1][a2];[a1]atrim=0:{a:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={a - 0.012:.3f}:d=0.012,"
          f"apad=pad_dur={tenue - fondu_d:.3f}[aa];[a2]atrim=start={b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012[ab];"
          f"[aa][ab]concat=n=2:v=0:a=1[a]")
    sortie = TRAVAIL / f"{cle}.mp4"
    sh("ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
       "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30",
       "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", sortie)
    print(cle, f"{a}-{b} retiré, fondu {fondu_d} s après {tenue} s d'image tenue")


def milieu(cle):
    rang, coupes, muets, _ = MILIEUX[cle]
    src = fichier(rang)
    entree = src
    if muets:     # voix retirée là où l'image bouge (vidéo copiée telle quelle)
        entree = TRAVAIL / f"{cle}_muet.mkv"
        af = ",".join(f"volume=enable='between(t,{a:.3f},{b:.3f})':volume=0" for a, b in muets)
        sh("ffmpeg", "-v", "error", "-y", "-i", src, "-c:v", "copy", "-af", af, "-c:a", "pcm_s16le", entree)
    spec = TRAVAIL / f"{cle}.json"
    spec.write_text(json.dumps({"entree": str(entree), "sortie": str(TRAVAIL / f"{cle}.mp4"), "intervalles": coupes},
                               ensure_ascii=False, indent=1))
    print(sh("python3", RACINE / "outils/montage/retoucher.py", spec))


if __name__ == "__main__":
    TRAVAIL.mkdir(parents=True, exist_ok=True)
    for c in sys.argv[1:] or list(FINS) + list(MILIEUX) + list(FONDUS):
        (fin if c in FINS else pastille if c in PASTILLES else fondu if c in FONDUS else milieu)(c)
        sys.stdout.flush()
