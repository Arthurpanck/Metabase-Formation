#!/usr/bin/env python3
"""Coupes dans l'original : passages de la vidéo d'origine RETIRÉS de la vidéo finale (démo jugée inutile, etc.).

config.json > montage.coupes = [[a, b], ...]  (secondes de la vidéo d'ORIGINE, intervalles disjoints)

Tous les instants du projet restent ceux de l'original : scenes.js (clickAt…), anchors, zooms, cartes, intro, fondu_fin,
montage.duree (= durée de l'original), script_fr.json et sous_titres_fr.json. Les outils appliquent la coupe :
- moteur.js : le tempo saute la coupe (at(t) attend l'instant FINAL de t) ; aucun geste ne doit être à cheval sur une coupe ;
- composer.py / rendu_parallele.py : l'image finale à l'instant T montre l'instant d'origine vers_origine(T) ; la vidéo
  dure duree_finale ; --debut/--fin, --audio et --ass sont sur la timeline FINALE ;
- assembler_voix.py et sous_titres.py : t d'origine -> t final (une réplique posée dans une coupe tombe au point de coupe) ;
- comparer.py --projet : l'original est lu privé de ses coupes (planches alignées sur la vidéo finale).
Usage en ligne de commande (contrôle) : python3 coupes.py projets/X [t ...]   -> durée finale et conversion de quelques instants
"""
import json, os, sys


def lire(mt):
    """liste triée [(a, b)] depuis le bloc montage (ou le config.json complet)"""
    if 'montage' in mt:
        mt = mt['montage']
    c = sorted((float(a), float(b)) for a, b in mt.get('coupes', []))
    for (a1, b1), (a2, b2) in zip(c, c[1:]):
        if a2 < b1:
            raise SystemExit(f'montage.coupes : [{a1}, {b1}] et [{a2}, {b2}] se chevauchent')
    for a, b in c:
        if b <= a:
            raise SystemExit(f'montage.coupes : [{a}, {b}] vide ou à l\'envers')
    return c


def lire_projet(dossier):
    p = os.path.join(dossier, 'config.json')
    return lire(json.load(open(p))) if os.path.exists(p) else []


def vers_final(t, coupes):
    """instant d'origine -> instant de la vidéo finale (un instant DANS une coupe tombe sur le point de coupe)"""
    d = 0.0
    for a, b in coupes:
        if t >= b:
            d += b - a
        elif t > a:
            return a - d
        else:
            break
    return t - d


def vers_origine(T, coupes):
    """instant de la vidéo finale -> instant d'origine (au point de coupe exact : la fin de la coupe)"""
    t = T
    for a, b in coupes:
        if t >= a:
            t += b - a
        else:
            break
    return t


def duree_finale(mt):
    if 'montage' in mt:
        mt = mt['montage']
    return vers_final(float(mt['duree']), lire(mt))


if __name__ == '__main__':
    cfg = json.load(open(os.path.join(sys.argv[1], 'config.json')))
    C = lire(cfg)
    print('coupes', C, '; durée', cfg['montage']['duree'], '->', round(duree_finale(cfg), 3), 's')
    for x in sys.argv[2:]:
        print(f'{float(x):8.2f} (origine) -> {vers_final(float(x), C):8.2f} (finale)')
