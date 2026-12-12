#!/usr/bin/env python3
"""Habillage commun d'une vidéo FR DÉJÀ RENDUE : miniature d'ouverture + carte de fin unique, fin ≤ 2 s.

Ce que fait l'outil, pour une vidéo :
  1. ANALYSE DE LA FIN (25 dernières secondes) :
     - dernière parole : enveloppe du son (fenêtres de 20 ms, seuil = niveau de parole − 38 dB), croisée avec Whisper
       (faster-whisper `small`, fr, mots horodatés) pour le texte des dernières répliques (contrôle) ;
     - fin existante : distance de chaque image (10 i/s, 96×54, gris) à la dernière image ; la « fin d'origine » commence
       là où l'image se met à converger vers cette dernière image (carte de fin, écran YouTube, fondu au noir, image
       figée) ; si la dernière image est du contenu (pas de carte), rien n'est retiré que le temps mort ;
     - dernière action : dernière image qui change (> 0,4 niveau de gris en moyenne d'une image à l'autre).
  2. FIN, selon le mode (`--mode` / champ "fin" du lot ; choisir en regardant la dernière image et le texte dit dessus) :
     - remplacer : la fin d'origine est une carte, un écran YouTube, un logo, un écran vide ou un fondu au noir. Coupe
       0,15 s avant son début (ou à dernière parole + 0,5 s si elle commence plus tard) ; la nouvelle carte la remplace.
     - garder : carte RÉCAPITULATIVE utile pendant la voix (« À suivre », « Voir aussi », liste de notions) : sa dernière
       image, FIXE, remplace l'animation d'entrée (fondu 0,4 s depuis le contenu), son titre (« Merci de votre attention ! »)
       effacé (`--effacer x0,y0,x1,y1`, rectangle rempli par interpolation verticale), jusqu'à dernière parole + 0,5 s.
     - contenu : la vidéo finit sur du contenu (graphique, tableau de bord) : dernière image figée jusqu'à parole + 0,5 s.
     Le son d'origine est gardé jusqu'au bout : AUCUNE réplique n'est coupée, même dite sur la fin d'origine (elle passe
     alors sur la nouvelle carte). Là où l'image est fixe (carte, image figée), les silences de plus de 1,5 s avant la
     dernière parole sont ramenés à 1 s : pas de long blanc à la fin.
  3. MONTAGE (un seul passage ffmpeg, `libx264 -preset medium -crf 17`, 30 i/s, 1920×1080, AAC 192k comme composer.py) :
     miniature plein cadre 2,5 s (silence) → fondu 0,4 s vers la 1re image (figée pendant le fondu, la vidéo démarre
     ensuite à 0) → vidéo → fondu 0,3 s vers la carte de fin officielle « Merci d'avoir regardé ! »
     (outils/montage/carte_fin/carte_fin.png : logo officiel Metabase) → fin à dernière parole + 1,7 à 2,0 s.
     Le niveau sonore n'est pas modifié (le silence ajouté ne change pas la sonie intégrée, −16 LUFS conservés).
     Sortie toujours en STÉRÉO (`-ac 2`) : une entrée mono est dupliquée sur les deux canaux à −3 dB chacun (règle de
     ffmpeg), ce qui garde la même sonie intégrée (BS.1770 somme les canaux) ; avant décembre 2026 la sortie restait mono.
     Contrôle automatique : Whisper sur les dernières secondes avant / après (même fin de texte), fin mesurée, LUFS.
  4. Exporte la miniature en PNG 1280×720 (YouTube).

Miniature : fond clair de la carte de fin, logo officiel Metabase + « Formation », pastille de playlist (Débutant /
Intermédiaire / Avancé) et niveau (1 à 3 points), titre court en Lato Black sur 2 lignes au plus (taille ajustée,
coupure équilibrée ; « \\n » force la coupure), et à droite une vignette arrondie d'une image réelle de la vidéo
(choisie automatiquement : image claire la plus riche en détails entre 25 % et 75 % de la durée ; `--vignette T` pour
imposer l'instant).

Usage :
  python3 outils/montage/habiller.py VIDEO.mp4 --titre "Trouver ses données" --playlist Débutant \\
          [--sortie OUT.mp4] [--png MINI.png] [--essai] [--mode remplacer|garder|contenu] [--effacer x0,y0,x1,y1]
          [--coupe T] [--parole T] [--vignette T] [--planche P.png]
      --essai : analyse et images de contrôle seulement (miniature PNG + planche), sans encoder la vidéo
      sans --sortie : la vidéo est remplacée EN PLACE (fichier temporaire puis renommage)
  python3 outils/montage/habiller.py --lot titres_miniatures.json [--seulement 1-debutant/04 ...] [--essai]
          [--racine videos_fr_entreprise] [--miniatures DIR] [--planches DIR] [--rapport habillage.json] [-j 2]
      titres_miniatures.json = [{"fichier": "1-debutant/04 - ….mp4", "titre_miniature": "Trouver ses données",
                                 "playlist_miniature": "Débutant", "fin": "remplacer", "effacer": [x0, y0, x1, y1]?,
                                 "vignette": 120.0?, "coupe": 300.1?, "parole": 299.6?, "habiller": true}, …]
      (ou {"videos": [...]}) ; habiller=false : ignorée. Exemple : videos_fr_entreprise/_refontes/titres_miniatures.json
      Le rapport (habillage.json) reçoit, par vidéo : durée avant / après, dernière parole, coupe, fin retirée, etc.

Garde-fou : une vidéo dont la 1re image ressemble déjà à une miniature (fond clair + pastille) n'est pas rehabillée
(sinon deux miniatures s'enchaîneraient) ; `--force` pour passer outre.
"""
import argparse, json, os, re, subprocess, sys, tempfile, threading
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ICI = os.path.dirname(os.path.abspath(__file__))
POL = os.path.join(ICI, 'polices')
W, H, FPS = 1920, 1080, 30
CARTE_FIN = os.path.join(ICI, 'carte_fin', 'carte_fin.png')   # carte officielle (logo_metabase.svg, generer_carte.js)
FOND = (221, 238, 247)          # fond de la carte officielle
MARINE = (19, 58, 102)          # couleur du texte de la carte officielle
GRIS_LOGO = (90, 96, 114)       # couleur du mot « Metabase » du logo (#5a6072)
BLEU_MB = (80, 158, 227)        # bleu Metabase #509EE3
PALE = (190, 215, 240)
BLANC = (255, 255, 255)
NIVEAU = {'Débutant': 1, 'Intermédiaire': 2, 'Avancé': 3}
DUREE_MINI, FONDU_MINI, FONDU_FIN = 2.5, 0.4, 0.3
APRES_PAROLE, FIN_MIN, FIN_MAX = 0.5, 1.7, 2.0
F = lambda nom, taille: ImageFont.truetype(os.path.join(POL, nom), taille)


def sh(*a, **k):
    return subprocess.run(a, check=True, capture_output=True, **k).stdout


def duree(p):
    return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p))


def image(p, t, l=W, h=H):
    raw = sh('ffmpeg', '-v', 'error', '-ss', f'{max(t, 0):.3f}', '-i', p, '-frames:v', '1', '-vf', f'scale={l}:{h}',
             '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-')
    return Image.fromarray(np.frombuffer(raw, np.uint8).reshape(h, l, 3))


# ---------------------------------------------------------------------------------------------- cartes
def carte_fin():
    """carte de fin unique : la carte officielle outils/montage/carte_fin/carte_fin.png (logo officiel Metabase, points
    bleus + « Metabase », puis « Merci d'avoir regardé ! »), déjà utilisée par les vidéos Débutant.
    Pour la régénérer : node outils/montage/carte_fin/generer_carte.js"""
    return Image.open(CARTE_FIN).convert('RGB').resize((W, H))


def logo_officiel(hauteur):
    """logo officiel (points + « Metabase ») découpé dans la carte officielle, sur le même fond ; hauteur en px"""
    im = carte_fin()
    a = np.asarray(im, int)
    m = np.abs(a - np.array(FOND)).sum(2) > 30
    m[540:] = False                                   # le logo est dans la moitié haute, le texte dessous
    ys, xs = np.where(m)
    logo = im.crop((xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5))
    k = hauteur / logo.height
    return logo.resize((int(logo.width * k), hauteur), Image.LANCZOS)


def couper_titre(d, titre, f, largeur):
    """2 lignes au plus : coupure forcée par \\n, sinon une ligne si elle tient, sinon coupure la plus équilibrée"""
    titre = titre.replace("'", "’")
    if '\n' in titre:
        return [l.strip() for l in titre.split('\n')]
    if d.textlength(titre, font=f) <= largeur:
        return [titre]
    m = titre.split()
    best = None
    for k in range(1, len(m)):
        a, b = ' '.join(m[:k]), ' '.join(m[k:])
        # pas de ligne qui finit sur un petit mot (de, la, à, …)
        penal = 0.15 if m[k - 1].lower() in {'de', 'la', 'le', 'les', 'à', 'au', 'un', 'une', 'du', 'des', 'et', 'en', 'd’', 'l’', 'sur', 'par', 'avec'} else 0
        w = max(d.textlength(a, font=f), d.textlength(b, font=f)) * (1 + penal)
        if best is None or w < best[0]:
            best = (w, [a, b])
    return best[1]


def choisir_vignette(video, D):
    """image claire, fixe (pas de flou de zoom), la plus riche en détails entre 25 % et 75 % de la durée"""
    best = (-1, D * 0.5)
    for k in np.arange(0.25, 0.76, 0.05):
        t = D * k
        a = np.asarray(image(video, t, 320, 180).convert('L'), float)
        if a.mean() < 170:                        # carte bleue, fond sombre, voile de fenêtre modale, noir
            continue
        b = np.asarray(image(video, t + 0.4, 320, 180).convert('L'), float)
        if np.abs(a - b).mean() > 1.5:            # image en mouvement (zoom, défilement) : floue
            continue
        det = np.abs(np.diff(a, axis=0)).mean() + np.abs(np.diff(a, axis=1)).mean()
        uni = (np.abs(a - np.median(a)) < 4).mean()
        score = det * (1.2 - uni)
        if score > best[0]:
            best = (score, t)
    return float(best[1])


def recadrer(im):
    """retire les marges unies (fond de zoom, panneau de démo) autour du contenu, en gardant le 16:9"""
    a = np.asarray(im.convert('L'), float)
    bord = np.median(np.r_[a[0], a[-1], a[:, 0], a[:, -1]])
    m = np.abs(a - bord) > 12
    lig, col = np.where(m.mean(1) > 0.01)[0], np.where(m.mean(0) > 0.01)[0]
    if len(lig) < 10 or len(col) < 10:
        return im
    x0, x1, y0, y1 = col[0], col[-1] + 1, lig[0], lig[-1] + 1
    w, h = x1 - x0, y1 - y0
    if w < im.width * 0.55 or h < im.height * 0.55 or (w > im.width * 0.97 and h > im.height * 0.97):
        return im                                     # contenu trop petit (carte) ou déjà plein cadre
    m16 = max(w / 16, h / 9) * 1.03
    w, h = 16 * m16, 9 * m16
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    x0 = min(max(cx - w / 2, 0), im.width - w); y0 = min(max(cy - h / 2, 0), im.height - h)
    return im.crop((int(x0), int(y0), int(x0 + w), int(y0 + h)))


def miniature(titre, playlist, vign):
    """miniature plein cadre 1920×1080 (PIL RGB) ; vign = image PIL 1920×1080 de la vidéo (ou None)"""
    im = Image.new('RGBA', (W, H), FOND + (255,))
    # vignette à droite (débordant du cadre), coins arrondis, ombre douce
    if vign is not None:
        PW, PH = 1040, 585
        PX, PY = 1000, (H - PH) // 2 + 40
        v = recadrer(vign.convert('RGB')).resize((PW, PH), Image.LANCZOS)
        masque = Image.new('L', (PW, PH), 0)
        ImageDraw.Draw(masque).rounded_rectangle((0, 0, PW - 1, PH - 1), radius=30, fill=255)
        om = Image.new('L', (W, H), 0)
        ImageDraw.Draw(om).rounded_rectangle((PX, PY + 14, PX + PW, PY + PH + 14), radius=30, fill=90)
        om = om.filter(ImageFilter.GaussianBlur(26))
        teinte = Image.new('RGBA', (W, H), (40, 80, 130, 255)); teinte.putalpha(om)
        im = Image.alpha_composite(im, teinte)
        im.paste(v, (PX, PY), masque)
        # liseré pâle autour de la vignette
        ImageDraw.Draw(im).rounded_rectangle((PX, PY, PX + PW, PY + PH), radius=30, outline=(200, 220, 240), width=3)
    d = ImageDraw.Draw(im)
    # en-tête : logo officiel + « Formation »
    lg = logo_officiel(96)
    im.paste(lg, (104, 112))
    xf = 104 + lg.width + 34
    d.line((xf, 128, xf, 196), fill=(170, 190, 210), width=3)
    d.text((xf + 30, 164), "Formation", font=F('Lato-Bold.ttf', 50), fill=GRIS_LOGO, anchor='lm')
    # pastille de playlist + niveau
    fp = F('Lato-Bold.ttf', 44)
    lp = d.textlength(playlist, font=fp)
    x0, y0 = 112, 300
    d.rounded_rectangle((x0, y0, x0 + lp + 64, y0 + 76), radius=38, fill=BLEU_MB)
    d.text((x0 + 32, y0 + 38), playlist, font=fp, fill=BLANC, anchor='lm')
    n = NIVEAU.get(playlist, 0)
    for k in range(3):
        cx = x0 + lp + 64 + 44 + k * 38
        d.ellipse((cx - 12, y0 + 26, cx + 12, y0 + 50), fill=BLEU_MB if k < n else PALE)
    # titre : 2 lignes au plus, la plus grande taille qui tient dans 840 px
    larg = 840
    for taille in range(132, 60, -4):
        f = F('Lato-Black.ttf', taille)
        lignes = couper_titre(d, titre, f, larg)
        if len(lignes) <= 2 and max(d.textlength(l, font=f) for l in lignes) <= larg:
            break
    pas = int(taille * 1.08)
    yh = 620 - (len(lignes) * pas) // 2 + int(taille * 0.8)
    for i, l in enumerate(lignes):
        d.text((112, yh + i * pas), l, font=f, fill=MARINE, anchor='ls')
    # filet bleu sous le titre
    yb = yh + (len(lignes) - 1) * pas + 46
    d.rounded_rectangle((114, yb, 254, yb + 10), radius=5, fill=BLEU_MB)
    return im.convert('RGB')


def ressemble_miniature(video):
    """1re image : fond clair de la miniature à gauche + pastille bleue à l'emplacement prévu"""
    a = np.asarray(image(video, 0.2), int)
    fond = np.abs(a[40:80, 40:400] - np.array(FOND)).mean()
    pastille = np.abs(a[330:346, 125:150] - np.array(BLEU_MB)).mean()
    return fond < 6 and pastille < 20


# ---------------------------------------------------------------------------------------------- analyse
_MODELE = None
_VERROU = threading.Lock()


def whisper(a16):
    with _VERROU:
        return _whisper(a16)


def _whisper(a16):
    global _MODELE
    if _MODELE is None:
        from faster_whisper import WhisperModel
        _MODELE = WhisperModel(os.environ.get('WHISPER_MODELE', 'small'), device='cpu', compute_type='int8')
    segs, _ = _MODELE.transcribe(a16, language='fr', word_timestamps=True)
    return [(float(w.start), float(w.end), w.word.strip()) for s in segs for w in s.words]


def audio16(p, t0=0.0, t1=None):
    a = ['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-i', p]
    if t1 is not None:
        a += ['-t', f'{t1 - t0:.3f}']
    raw = sh(*a, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-')
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def analyser(video, avec_whisper=True):
    D = duree(video)
    T = min(25.0, D)
    t0 = D - T
    a = audio16(video, t0)
    win = 320
    n = len(a) // win
    rms = 20 * np.log10(np.sqrt((a[:n * win].reshape(n, win) ** 2).mean(1)) + 1e-9)
    ref = np.percentile(rms, 95)
    act = np.where(rms > ref - 38)[0]
    t_parole = t0 + (act[-1] + 1) * 0.02 if len(act) else None
    # silences de plus de 1,5 s dans la fin (pour les resserrer là où l'image est fixe)
    silences, prec = [], None
    for i in act:
        if prec is not None and (i - prec) * 0.02 > 1.5:
            silences.append((round(t0 + (prec + 1) * 0.02, 2), round(t0 + i * 0.02, 2)))
        prec = i
    mots = [(round(t0 + s, 2), round(t0 + e, 2), w) for s, e, w in whisper(a)] if avec_whisper else []
    # (les horodatages Whisper ne servent pas à placer la fin : un « ! » final est souvent daté après la fin du son)
    # image
    v = np.frombuffer(sh('ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-i', video, '-vf',
                         'fps=10,scale=96:54,format=gray', '-f', 'rawvideo', '-'), np.uint8)
    v = v.reshape(-1, 54, 96).astype(float)
    tv = t0 + np.arange(len(v)) / 10
    diff = np.r_[0, np.abs(np.diff(v, axis=0)).mean((1, 2))]
    # une vidéo qui finit par un fondu au noir : la référence est la dernière image non noire (souvent la carte de fin)
    k = len(v) - 1
    while k > 0 and (v[k].mean() < 15 or v[k].mean() < v[k - 1].mean() - 3):     # noir, ou image qui s'assombrit
        k -= 1
    derniere = v[k]
    dfin = np.abs(v - derniere).mean((1, 2))
    dfin[k + 1:] = 0
    # dernière image : carte / écran vide / noir ? (peu de détails) ou contenu ?
    detail = np.abs(np.diff(derniere, axis=0)).mean() + np.abs(np.diff(derniere, axis=1)).mean()
    # début de la fin d'origine : dernier instant où l'image est loin de la dernière image, puis on remonte le fondu
    loin = np.where(dfin > 3)[0]
    if len(loin) == 0:
        i_fin = 0
    else:
        i_fin = loin[-1]
        # remonter la convergence (fondu / animation d'entrée de la carte) jusqu'à l'image la plus éloignée de la fin
        # (on recule tant que l'image s'éloigne encore de la fin dans la demi-seconde qui précède)
        while i_fin > 0 and dfin[max(i_fin - 5, 0):i_fin].max() > dfin[i_fin] + 0.5:
            i_fin -= 1
    t_fin_origine = float(tv[i_fin]) if len(loin) else float(t0)
    t_fixe = float(tv[min(loin[-1] + 1, len(tv) - 1)]) if len(loin) else float(t0)
    bouge = np.where(diff > 0.4)[0]
    t_action = float(tv[bouge[-1]]) if len(bouge) else float(t0)
    # dernière image qui diffère encore de l'image finale : un fondu d'apparition lent (puce d'une carte animée,
    # < 0,4 d'une image à l'autre) échappe à `bouge` ; sans ce garde-fou, le mode « contenu » figeait une image
    # antérieure et la fin de l'animation disparaissait (RETEX, Avancé 07 allégée)
    ecart = np.where(dfin[:k + 1] > 0.25)[0]
    t_diff = float(tv[ecart[-1]]) if len(ecart) else float(t0)
    return dict(duree=round(D, 3), parole=round(float(t_parole), 2) if t_parole else None,
                fin_origine=round(t_fin_origine, 2), fin_fixe=round(t_fixe, 2), derniere_action=round(t_action, 2),
                derniere_difference=round(t_diff, 2),
                detail_derniere_image=round(float(detail), 2), silences=silences,
                mouvements=sorted({round(float(t), 1) for t in tv[bouge]}),
                derniers_mots=' '.join(m[2] for m in mots[-14:]), mots=mots[-30:])


MARGE_CARTE = 0.15     # l'analyse est à 10 i/s : on coupe un peu avant le début repéré de la fin d'origine
SEUIL_DETAIL = 6.0     # détail de la dernière image (96×54) : en dessous, carte / écran vide / noir


def plan(an, coupe=None, parole=None, mode=None):
    """Plan de la fin. Temps « origine » = vidéo d'entrée ; `coupe` et `fin` sont donnés dans le temps du MONTAGE
    (après resserrement des silences, sans la miniature).
    mode : 'remplacer' (la fin d'origine est une carte / un écran vide : la nouvelle carte la remplace dès son début,
           même si la dernière réplique est dite dessus), 'garder' (carte récapitulative utile : son image fixe, titre
           effacé, reste pendant la voix), 'contenu' (la vidéo finit sur du contenu : dernière image figée jusqu'à
           0,5 s après la parole). Par défaut : 'remplacer' si la dernière image a peu de détails, sinon 'contenu'.
    Silences : là où l'image est fixe (après `fixe`), tout silence de plus de 1,5 s avant la dernière parole est
    ramené à 1 s (0,5 s gardée de chaque côté) : pas de long blanc à la fin."""
    D = an['duree']
    p = parole if parole is not None else an['parole']
    if mode is None:
        mode = 'remplacer' if an['detail_derniere_image'] < SEUIL_DETAIL else 'contenu'
    fo = an['fin_origine']
    if coupe is None:
        c = p + APRES_PAROLE
        if mode == 'remplacer':
            c = min(c, fo - MARGE_CARTE)
            # un mouvement qui démarre après la dernière parole annonce la sortie d'origine (dézoom, volet) : couper avant
            apres = [m for m in an.get('mouvements', []) if p + 0.05 < m < c]
            if apres:
                c = max(apres[0] - 0.1, p + 0.1)
        else:
            if an['derniere_action'] > c and an['derniere_action'] < fo:   # action qui finit juste après la parole
                c = min(an['derniere_action'] + 0.2, p + 0.8)
            if mode == 'contenu' and p < fo < c:                             # fondu de sortie après la parole
                c = fo
        c = max(c, 0.5)
    else:
        c = coupe
    c = round(c * FPS) / FPS
    # dernière image de la vidéo d'origine montrée (tv) et début de l'image fixe
    if mode == 'garder':
        tv = round((fo - MARGE_CARTE) * FPS) / FPS
    elif mode == 'contenu':
        mv = [m for m in an.get('mouvements', []) if m < c]
        # fondu lent : + 0,5 s après la dernière différence (analyse à 10 i/s, fin du fondu entre deux échantillons)
        base = max((mv[-1] if mv else an['derniere_action']) + 0.2, an.get('derniere_difference', 0) + 0.5)
        tv = min(c, round(base * FPS) / FPS)   # sans mouvement : fixe depuis le début de l'analyse
    else:
        tv = c
    tv = min(tv, D - 1 / FPS)
    retraits = []
    for a, b in an.get('silences', []):
        a = max(a, tv)
        if b <= p + 0.01 and b - a > 1.5:
            m = (a + b) / 2
            L = round((b - a - 1.0) * FPS) / FPS
            retraits.append((round(float(m - L / 2), 3), round(float(m + L / 2), 3)))
    avant = lambda t: float(sum(min(b, t) - a for a, b in retraits if a < t))
    cm, pm = c - avant(c), p - avant(p)
    fin = min(pm + FIN_MAX, max(pm + FIN_MIN, cm + FONDU_FIN + 0.9))
    fin = round(fin * FPS) / FPS
    return dict(mode=mode, parole=round(p, 2), coupe_origine=round(c, 3), image_fixe=round(tv, 3),
                retraits=retraits, silence_retire=round(avant(D + 99), 2),
                coupe=round(cm, 3), fin=round(fin, 3), fin_apres_parole=round(fin - pm, 2),
                retire=round(max(D - c, 0), 2))


def carte_recap(video, an, rect, chemin):
    """Carte récapitulative d'origine gardée (mode « garder ») : sa dernière image, FIXE, avec le rectangle
    (x0, y0, x1, y1) — son titre « Merci de votre attention ! » — effacé par interpolation verticale entre la ligne
    au-dessus et la ligne au-dessous (fond doux de la carte). Image fixe plutôt que la carte animée : un masque posé
    image par image sur l'entrée animée (volet, titre qui apparaît après) laissait des fantômes."""
    im = np.asarray(image(video, an['duree'] - 0.1), float).copy()
    if rect:
        x0, y0, x1, y1 = rect
        haut, bas = im[y0 - 1, x0:x1].copy(), im[y1, x0:x1].copy()
        for y in range(y0, y1):
            k = (y - y0) / (y1 - y0)
            im[y, x0:x1] = haut * (1 - k) + bas * k
    Image.fromarray(im.astype(np.uint8)).save(chemin)


def monter(video, sortie, mini_png, fin_png, pl, threads=0, recap=None):
    """miniature → vidéo [0, image_fixe] → (image figée ou carte récapitulative `recap`) jusqu'à la coupe → carte de fin.
    Son : vidéo d'origine moins les silences resserrés (pl['retraits']), coupé à la fin."""
    c, fin, tv = pl['coupe'], pl['fin'], pl['image_fixe']
    d_carte = fin - c                                # carte de fin (fondu compris)
    total = DUREE_MINI + fin
    gel = (c - tv) if not recap else 0.0             # image figée après tv (contenu)
    fc = (
        f"[0:v]fps={FPS},format=yuv420p,settb=AVTB,setsar=1[m];"
        f"[1:v]trim=end={tv:.4f},setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H},format=yuv420p,setsar=1,"
        f"tpad=start_duration={FONDU_MINI}:start_mode=clone:stop_duration={gel + max(FONDU_FIN, FONDU_MINI) + 0.1:.4f}:stop_mode=clone,"
        f"settb=AVTB[v];"
        f"[2:v]fps={FPS},format=yuv420p,settb=AVTB,setsar=1[f];"
        f"[m][v]xfade=transition=fade:duration={FONDU_MINI}:offset={DUREE_MINI - FONDU_MINI:.4f}[mv];"
    )
    if recap:
        fc += (f"[3:v]fps={FPS},format=yuv420p,settb=AVTB,setsar=1[r];"
               f"[mv][r]xfade=transition=fade:duration={FONDU_MINI}:offset={DUREE_MINI + tv:.4f}[mv];")
    fc += f"[mv][f]xfade=transition=fade:duration={FONDU_FIN}:offset={DUREE_MINI + c:.4f},trim=end={total:.4f}[vo];"
    # son : morceaux gardés
    bornes, t = [], 0.0
    for a, b in pl['retraits']:
        bornes.append((t, a)); t = b
    bornes.append((t, None))
    n = len(bornes)
    fc += f"[1:a]aresample=48000,apad,asplit={n}" + ''.join(f"[s{k}]" for k in range(n)) + ";" if n > 1 else "[1:a]aresample=48000,apad[s0];"
    for k, (a, b) in enumerate(bornes):
        fc += f"[s{k}]atrim=start={a:.4f}" + (f":end={b:.4f}" if b is not None else f":end={a + fin + 1:.4f}") + f",asetpts=PTS-STARTPTS[t{k}];"
    fc += ''.join(f"[t{k}]" for k in range(n)) + (f"concat=n={n}:v=0:a=1," if n > 1 else "anull,")
    fc += (f"atrim=end={fin:.4f},asetpts=PTS-STARTPTS,"
           f"afade=t=out:st={fin - 0.25:.4f}:d=0.25,adelay={int(DUREE_MINI * 1000)}:all=1,apad,atrim=end={total:.4f}[ao]")
    cmd = ['ffmpeg', '-y', '-v', 'error',
           '-loop', '1', '-framerate', str(FPS), '-t', f'{DUREE_MINI:.3f}', '-i', mini_png,
           '-i', video,
           '-loop', '1', '-framerate', str(FPS), '-t', f'{d_carte + 0.5:.3f}', '-i', fin_png]
    if recap:
        cmd += ['-loop', '1', '-framerate', str(FPS), '-t', f'{c - tv + FONDU_FIN + 0.5:.3f}', '-i', recap]
    cmd += ['-filter_complex', fc, '-map', '[vo]', '-map', '[ao]',
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', str(FPS)]
    if threads:
        cmd += ['-threads', str(threads)]
    cmd += ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', sortie]   # stéréo (mono dupliqué à −3 dB par canal : même sonie)
    subprocess.run(cmd, check=True)


def lufs(p):
    e = subprocess.run(['ffmpeg', '-v', 'info', '-i', p, '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', e)
    return float(m[-1]) if m else None


def normaliser(txt):
    import unicodedata
    t = unicodedata.normalize('NFKD', txt.lower().replace('’', "'"))
    return re.findall(r"[a-z0-9]+", ''.join(c for c in t if not unicodedata.combining(c)))


def controler(avant, apres, an, pl):
    """Aucune parole coupée : Whisper sur les dernières secondes avant et après habillage (≥ 5 s de parole + la fin),
    comparaison au niveau des lettres. Renvoie (taux de ressemblance, texte avant, texte après, fin mesurée)."""
    import difflib
    p = pl['parole']
    a0 = max(p - 6.0 - pl['silence_retire'], 0)
    ta = whisper(audio16(avant, a0, an['duree']))
    D2 = duree(apres)
    pm = DUREE_MINI + pl['fin'] - pl['fin_apres_parole']        # dernière parole dans la vidéo habillée
    b0 = max(pm - 6.0 - pl['silence_retire'], DUREE_MINI)
    tb = whisper(audio16(apres, b0, D2))
    xa = ' '.join(m[2] for m in ta); xb = ' '.join(m[2] for m in tb)
    la, lb = ''.join(normaliser(xa)), ''.join(normaliser(xb))
    # la fin du texte d'origine doit se retrouver à la fin du texte habillé
    n = min(len(la), len(lb), 60)
    r = difflib.SequenceMatcher(None, la[-n:], lb[-n:]).ratio() if n else 1.0
    fin_mesuree = round(float(D2 - (b0 + tb[-1][1])), 2) if tb else None
    return round(r, 3), xa, xb, fin_mesuree


def planche(video_avant, video_apres, pl, chemin):
    """miniature | 1re image utile | dernière image utile | carte de fin (dans la vidéo habillée)"""
    ts = [(1.0, 'miniature'), (DUREE_MINI + 0.05, '1re image utile'),
          (DUREE_MINI + pl['coupe'] - 0.05, f"dernière image utile ({pl['coupe']:.2f} s)"),
          (DUREE_MINI + pl['fin'] - 0.05, f"carte de fin (fin à +{pl['fin_apres_parole']:.2f} s de la parole)")]
    l, h = 640, 360
    M = Image.new('RGB', (4 * l + 30, h + 50), (255, 255, 255))
    d = ImageDraw.Draw(M)
    for k, (t, lab) in enumerate(ts):
        M.paste(image(video_apres, t, l, h), (k * (l + 10), 40))
        d.text((k * (l + 10) + 6, 8), lab, font=F('Lato-Bold.ttf', 22), fill=(0, 0, 0))
    M.save(chemin)


def habiller(video, titre, playlist, sortie=None, png=None, essai=False, coupe=None, parole=None, vignette=None,
             planche_png=None, force=False, threads=0, log=print, mode=None, effacer=None):
    if not force and ressemble_miniature(video):
        raise SystemExit(f"{video} : commence déjà par une miniature (--force pour rehabiller)")
    an = analyser(video)
    pl = plan(an, coupe, parole, mode)
    tv = vignette if vignette is not None else choisir_vignette(video, an['duree'])
    mini = miniature(titre, playlist, image(video, tv))
    tmp = tempfile.mkdtemp(prefix='habiller_')
    mp, fp = os.path.join(tmp, 'miniature.png'), os.path.join(tmp, 'fin.png')
    mini.save(mp)
    carte_fin().save(fp)
    recap = None
    if pl['mode'] == 'garder':
        recap = os.path.join(tmp, 'recap.png')
        carte_recap(video, an, effacer, recap)
    if png:
        os.makedirs(os.path.dirname(os.path.abspath(png)), exist_ok=True)
        mini.resize((1280, 720), Image.LANCZOS).save(png)
    res = dict(an, **{k: v for k, v in pl.items()}, vignette=round(tv, 2), titre_miniature=titre, playlist_miniature=playlist,
               effacer=effacer)
    res.pop('mots', None); res.pop('mouvements', None)
    log(f"{os.path.basename(video)} : [{pl['mode']}] détail {an['detail_derniere_image']:.1f}, parole {pl['parole']:.2f} s, "
        f"silences resserrés {pl['silence_retire']:.2f} s, coupe {pl['coupe_origine']:.2f} s (fin d'origine "
        f"{an['fin_origine']:.2f}, action {an['derniere_action']:.2f}), fin {pl['fin']:.2f} s (+{pl['fin_apres_parole']:.2f}), "
        f"retiré {pl['retire']:.2f} s ; « … {an['derniers_mots']} »")
    if essai:
        return res
    dest = sortie or video
    out = os.path.join(os.path.dirname(os.path.abspath(dest)), '.habillage_' + os.path.basename(dest))
    monter(video, out, mp, fp, pl, threads, recap)
    res['duree_avant'] = an['duree']
    res['duree_apres'] = round(duree(out), 3)
    res['lufs_avant'] = lufs(video)
    res['lufs_apres'] = lufs(out)
    r, xa, xb, fm = controler(video, out, an, pl)
    res.update(controle_ressemblance=r, controle_avant=xa, controle_apres=xb, fin_mesuree_whisper=fm)
    log(f"  contrôle Whisper : ressemblance {r:.2f}, fin {fm} s après le dernier mot ; avant « …{xa[-70:]} » / après « …{xb[-70:]} »")
    if planche_png:
        os.makedirs(os.path.dirname(os.path.abspath(planche_png)), exist_ok=True)
        planche(video, out, pl, planche_png)
    os.replace(out, dest)
    log(f"  → {dest} : {res['duree_avant']:.2f} → {res['duree_apres']:.2f} s, {res['lufs_avant']} → {res['lufs_apres']} LUFS")
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video', nargs='?')
    ap.add_argument('--titre'); ap.add_argument('--playlist')
    ap.add_argument('--sortie'); ap.add_argument('--png'); ap.add_argument('--planche')
    ap.add_argument('--essai', action='store_true'); ap.add_argument('--force', action='store_true')
    ap.add_argument('--mode', choices=['remplacer', 'garder', 'contenu'])
    ap.add_argument('--effacer', help='x0,y0,x1,y1 : rectangle de la carte d\'origine à effacer (mode garder)')
    ap.add_argument('--coupe', type=float); ap.add_argument('--parole', type=float); ap.add_argument('--vignette', type=float)
    ap.add_argument('--lot'); ap.add_argument('--seulement', nargs='*')
    ap.add_argument('--racine', default='videos_fr_entreprise')
    ap.add_argument('--miniatures', default=None); ap.add_argument('--planches', default=None)
    ap.add_argument('--rapport', default=None); ap.add_argument('-j', type=int, default=1)
    A = ap.parse_args()
    if not A.lot:
        if not (A.video and A.titre and A.playlist):
            ap.error('VIDEO, --titre et --playlist sont requis (ou --lot)')
        r = habiller(A.video, A.titre, A.playlist, A.sortie, A.png, A.essai, A.coupe, A.parole, A.vignette, A.planche, A.force,
                     mode=A.mode, effacer=[int(x) for x in A.effacer.split(',')] if A.effacer else None)
        print(json.dumps(r, ensure_ascii=False, indent=1))
        return
    lot = json.load(open(A.lot, encoding='utf-8'))
    lot = lot['videos'] if isinstance(lot, dict) else lot
    lot = [e for e in lot if e.get('habiller', True)]
    if A.seulement:
        lot = [e for e in lot if any(e['fichier'].startswith(s) for s in A.seulement)]
    rapport = {}
    if A.rapport and os.path.exists(A.rapport):
        rapport = json.load(open(A.rapport, encoding='utf-8'))

    def un(e):
        dossier, nom = e['fichier'].split('/', 1)
        nn = nom[:2]
        png = os.path.join(A.miniatures, dossier, nn + '.png') if A.miniatures else None
        pla = os.path.join(A.planches, f'{dossier}_{nn}.png') if A.planches else None
        r = habiller(os.path.join(A.racine, e['fichier']), e['titre_miniature'], e['playlist_miniature'], None, png, A.essai,
                     e.get('coupe'), e.get('parole'), e.get('vignette'), pla, A.force, threads=max(1, 4 // A.j) if A.j > 1 else 0,
                     mode=e.get('fin'), effacer=e.get('effacer'))
        r['fichier'] = e['fichier']
        return e['fichier'], r

    def sur(e):
        try:
            return un(e)
        except (Exception, SystemExit) as x:
            print(f"ÉCHEC {e['fichier']} : {x}", flush=True)
            return e['fichier'], dict(echec=str(x))

    with ThreadPoolExecutor(A.j) as ex:
        for f, r in ex.map(sur, lot):
            rapport[f] = r
            if A.rapport and not A.essai:
                json.dump(rapport, open(A.rapport, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if A.essai and A.rapport:
        json.dump(rapport, open(A.rapport, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
