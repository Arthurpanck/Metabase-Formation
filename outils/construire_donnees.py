#!/usr/bin/env python3
"""Régénère les données chargées par le site, à partir des sources du dépôt.

  donnees/formation.json  (source : leçons, missions, vidéos PeerTube, phases, doc par étape)
      → donnees/formation.js   (window.FORMATION = …, chargé tel quel, marche aussi en file://)
  doc/**/*.html            (documentation française)
      → donnees/recherche.js   (window.RECHERCHE = index des pages et des sections, pour la recherche)

Usage : python3 outils/construire_donnees.py        (depuis la racine du site)
Contrôle aussi que chaque lien de doc (chemin + ancre) existe dans doc/.
"""
import html as H
import json
import os
import re
import sys
from html.parser import HTMLParser

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOC = os.path.join(RACINE, 'doc')
EXCLUS = ('embedding/sdk/api/',)  # référence TypeDoc du SDK : hors sujet pour la formation


def js(nom, obj):
    return '/* Généré par outils/construire_donnees.py : ne pas modifier à la main. */\nwindow.%s = %s;\n' % (
        nom, json.dumps(obj, ensure_ascii=False, separators=(',', ':')))


class Sections(HTMLParser):
    """Découpe une page en sections (h1, h2, h3) et garde le début du texte de chacune."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.sections, self.titre_page = [], ''
        self.cur = None
        self.en_titre = None
        self.ignore = 0
        self.dans_main = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ('script', 'style', 'nav', 'header', 'footer', 'aside', 'pre', 'svg', 'button'):
            self.ignore += 1
            return
        if tag in ('h1', 'h2', 'h3') and not self.ignore:
            self.cur = {'niv': tag, 'ancre': a.get('id'), 'titre': '', 'texte': ''}
            self.sections.append(self.cur)
            self.en_titre = tag

    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'nav', 'header', 'footer', 'aside', 'pre', 'svg', 'button'):
            self.ignore = max(0, self.ignore - 1)
            return
        if tag == self.en_titre:
            self.en_titre = None

    def handle_data(self, data):
        if self.ignore or self.cur is None:
            return
        if self.en_titre:
            self.cur['titre'] += data
        elif len(self.cur['texte']) < 400:
            self.cur['texte'] += data


def propre(s):
    s = re.sub(r'\s+', ' ', H.unescape(s or '')).strip()
    return re.sub(r'[#¶\s]+$', '', s)


def index_doc():
    pages, entrees, ancres = [], [], {}
    for base, _, fichiers in os.walk(DOC):
        for f in sorted(fichiers):
            if not f.endswith('.html'):
                continue
            p = os.path.join(base, f)
            rel = os.path.relpath(p, DOC).replace(os.sep, '/')
            src = open(p, encoding='utf-8', errors='ignore').read()
            ancres[rel] = set(re.findall(r'\sid="([^"]+)"', src))
            if rel.startswith(EXCLUS) or rel.startswith('_'):
                continue
            s = Sections()
            try:
                s.feed(src)
            except Exception:
                continue
            secs = [x for x in s.sections if propre(x['titre'])]
            if not secs:
                continue
            h1 = next((x for x in secs if x['niv'] == 'h1'), secs[0])
            titre = propre(h1['titre'])
            k = len(pages)
            pages.append(rel)
            for x in secs:
                texte = propre(x['texte'])[:200]
                if x is h1:
                    entrees.append([k, titre, '', None, texte])
                elif x['ancre']:
                    entrees.append([k, titre, propre(x['titre']), x['ancre'], texte])
    return pages, entrees, ancres


def controler(F, ancres):
    erreurs = []

    def un(d, ou):
        if not d or not d.get('chemin'):
            return
        rel = d['chemin'].replace('doc_fr/', '', 1)
        if rel not in ancres:
            erreurs.append('%s : page absente %s' % (ou, d['chemin']))
        elif d.get('ancre') and d['ancre'] not in ancres[rel]:
            erreurs.append('%s : ancre absente %s#%s' % (ou, d['chemin'], d['ancre']))

    for L in F['lecons']:
        un(L.get('doc'), L['id'])
        for d in L.get('documentation', []):
            un(d, L['id'])
        for i, m in enumerate(L['missions']):
            for d in m.get('documentation', []):
                un(d, '%s M%d' % (L['id'], i + 1))
            for j, e in enumerate(m['etapes']):
                un(e.get('doc'), '%s M%d E%d' % (L['id'], i + 1, j + 1))
    return erreurs


def main():
    F = json.load(open(os.path.join(RACINE, 'donnees', 'formation.json'), encoding='utf-8'))
    pages, entrees, ancres = index_doc()
    err = controler(F, ancres)
    if err:
        for e in err:
            print('ERREUR', e)
        print('%d lien(s) de doc introuvable(s) : rien n’a été écrit.' % len(err))
        sys.exit(1)
    open(os.path.join(RACINE, 'donnees', 'formation.js'), 'w', encoding='utf-8').write(js('FORMATION', F))
    open(os.path.join(RACINE, 'donnees', 'recherche.js'), 'w', encoding='utf-8').write(js('RECHERCHE', {'pages': pages, 'entrees': entrees}))
    n_et = sum(len(m['etapes']) for L in F['lecons'] for m in L['missions'])
    n_doc = sum(1 for L in F['lecons'] for m in L['missions'] for e in m['etapes'] if e.get('doc'))
    print('leçons %d · missions %d · étapes %d (doc par étape : %d) · pages indexées %d · sections %d' % (
        len(F['lecons']), sum(len(L['missions']) for L in F['lecons']), n_et, n_doc, len(pages), len(entrees)))


if __name__ == '__main__':
    main()
