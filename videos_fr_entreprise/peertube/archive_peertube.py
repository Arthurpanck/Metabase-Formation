#!/usr/bin/env python3
"""Fabrique une archive d'import PeerTube (Mon compte > Import/Export > Importer) à partir de playlists.json.

Format : celui de l'export utilisateur PeerTube (>= 6.1, vérifié sur les types @peertube/peertube-types 9.0.0
et le code de server/core/lib/user-import-export/importers) :
  peertube/videos.json            -> {"videos": [...]}, fichiers en ../files/videos/...
  peertube/video-playlists.json   -> {"videoPlaylists": [...]} (étape 2, après l'import des vidéos)

Étape 1 (vidéos) :
  python3 peertube/archive_peertube.py videos --sortie /chemin/metabase_videos.zip [--playlist Débutant]
Étape 2 (playlists, une fois les vidéos importées et les 3 playlists vides supprimées) :
  python3 peertube/archive_peertube.py playlists --sortie /chemin/metabase_playlists.zip

Les playlists sont appariées par nom à l'import : une playlist qui existe déjà est ignorée (« doublon »), sans
ajout de vidéos. D'où l'étape 2 séparée : elle relit les URL des vidéos importées sur l'instance (API publique)
et recrée les playlists avec leur miniature et leur description actuelles.
"""
import argparse
import json
import pathlib
import re
import sys
import urllib.parse
import urllib.request
import zipfile

ICI = pathlib.Path(__file__).resolve().parent
RACINE = ICI.parent  # videos_fr_entreprise/
INSTANCE = "https://videos.grandlyon.com"
CHAINE = "formation__interne"
PLAYLISTS = {  # nom dans playlists.json -> playlist PeerTube créée à la main (id, nom)
    "Débutant": (113, "Tutoriel Metabase - Debutant"),
    "Intermédiaire": (114, "Tutoriel Metabase - Intermédiaire"),
    "Avancé": (115, "Tutoriel Metabase - Avancé"),
}

# Valeurs des énumérations PeerTube 9.0
PUBLIC = 1
LICENCE_CC_BY_NC_SA = 5
IA_GENEREE = 4           # VideoAIUsage.AI_GENERATED
SANS_CONTENU_COMMERCIAL = 1  # VideoCommercialContent.NONE
COMMENTAIRES_ACTIFS = 1
RECOMMANDATION_TOUT = 1
EMBED_TOUT_AUTORISE = 1
PLAYLIST_REGULIERE = 1


def tags(hashtags):
    out = []
    for h in hashtags:
        t = h.lstrip("#").strip()
        if 2 <= len(t) <= 30 and t not in out:
            out.append(t)
    return out[:5]


def charger(filtre):
    d = json.loads((RACINE / "playlists.json").read_text(encoding="utf-8"))
    vids = [v for v in d["videos"] if not filtre or v["playlist"] == filtre]
    return d, sorted(vids, key=lambda v: (list(PLAYLISTS).index(v["playlist"]), v["rang"]))


def archive_videos(sortie, filtre, rangs=None):
    d, vids = charger(filtre)
    if rangs:
        vids = [v for v in vids if rangs[0] <= v["rang"] <= rangs[1]]
    dossiers = {p["playlist"]: p["dossier"] for p in d["playlists"]}
    entrees, fichiers = [], []
    for v in vids:
        video = RACINE / v["fichier"]
        mini = RACINE / "miniatures" / dossiers[v["playlist"]] / f"{v['rang']:02d}.png"
        assert video.is_file(), video
        assert mini.is_file(), mini
        assert 3 <= len(v["titre"]) <= 120, v["titre"]
        assert len(v["description"]) <= 10000, v["titre"]
        cle = f"{dossiers[v['playlist']]}-{v['rang']:02d}"
        av, am = f"files/videos/{cle}.mp4", f"files/videos/{cle}.png"
        fichiers += [(video, av), (mini, am)]
        entrees.append({
            "name": v["titre"],
            "duration": round(v["duree_s"]),
            "channel": {"name": CHAINE},
            "privacy": PUBLIC,
            "category": None,
            "licence": LICENCE_CC_BY_NC_SA,
            "language": "fr",
            "tags": tags(v.get("hashtags", [])),
            "description": v["description"],
            "support": None,
            "nsfw": False,
            "isLive": False,
            "commentsPolicy": COMMENTAIRES_ACTIFS,
            "recommendationScope": RECOMMANDATION_TOUT,
            "aiUsage": IA_GENEREE,
            "commercialContent": SANS_CONTENU_COMMERCIAL,
            "downloadEnabled": True,
            "waitTranscoding": True,
            "captions": [],
            "chapters": [],
            "passwords": [],
            "videoEmbedPrivacy": {"policy": EMBED_TOUT_AUTORISE, "domains": []},
            "source": {"inputFilename": pathlib.Path(v["fichier"]).name},
            "archiveFiles": {"videoFile": "../" + av, "thumbnail": "../" + am, "captions": {}},
        })
    with zipfile.ZipFile(sortie, "w", zipfile.ZIP_STORED) as z:
        z.writestr("peertube/videos.json", json.dumps({"videos": entrees}, ensure_ascii=False, indent=1))
        for src, arc in fichiers:
            z.write(src, arc)
    print(f"{sortie} : {len(entrees)} vidéos")


def api(chemin):
    with urllib.request.urlopen(INSTANCE + chemin, timeout=60) as r:
        return json.loads(r.read())


def videos_de_la_chaine():
    par_nom, start = {}, 0
    while True:
        page = api(f"/api/v1/video-channels/{CHAINE}/videos?count=100&start={start}&sort=-publishedAt")
        for v in page["data"]:
            par_nom.setdefault(v["name"], []).append(v)
        start += 100
        if start >= page["total"]:
            return par_nom


def archive_playlists(sortie):
    d, vids = charger(None)
    par_nom = videos_de_la_chaine()
    manque = [v["titre"] for v in vids if v["titre"] not in par_nom]
    if manque:
        sys.exit("Vidéos pas encore visibles sur la chaîne (import pas fini ?) :\n" + "\n".join(manque))
    listes, fichiers = [], []
    for p in d["playlists"]:
        _, nom = PLAYLISTS[p["playlist"]]
        # Description et miniature (1920x1080) des playlists créées à la main, sauvegardées avant leur suppression
        # (playlist_<dossier>.txt / .png, relevés le 2026-12-14 sur l'API publique de l'instance).
        txt, png = ICI / f"playlist_{p['dossier']}.txt", ICI / f"playlist_{p['dossier']}.png"
        description = txt.read_text(encoding="utf-8").strip() if txt.is_file() else p["description"]
        vignette = png.read_bytes() if png.is_file() else None
        elements = [{"videoUrl": par_nom[v["titre"]][0]["url"]} for v in vids if v["playlist"] == p["playlist"]]
        arc = f"files/video-playlists/{p['dossier']}.png" if vignette else None
        if vignette:
            fichiers.append((vignette, arc))
        listes.append({
            "displayName": nom,
            "description": description,
            "privacy": PUBLIC,
            "type": PLAYLIST_REGULIERE,
            "channel": {"name": CHAINE},
            "elements": elements,
            "archiveFiles": {"thumbnail": "../" + arc if arc else None},
        })
    with zipfile.ZipFile(sortie, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("peertube/video-playlists.json",
                   json.dumps({"videoPlaylists": listes}, ensure_ascii=False, indent=1))
        for data, arc in fichiers:
            z.writestr(arc, data)
    print(f"{sortie} : " + ", ".join(f"{l['displayName']} ({len(l['elements'])})" for l in listes))


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("etape", choices=["videos", "playlists"])
    a.add_argument("--sortie", required=True)
    a.add_argument("--playlist", choices=list(PLAYLISTS))
    a.add_argument("--rangs", type=int, nargs=2, metavar=("DE", "A"), help="limite aux rangs DE..A (archives < 400 Mo)")
    o = a.parse_args()
    archive_videos(o.sortie, o.playlist, o.rangs) if o.etape == "videos" else archive_playlists(o.sortie)
