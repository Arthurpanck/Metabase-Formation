#!/usr/bin/env python3
"""Écrit (ou remplace) la section « ## Refonte de décembre 2026 » de RETOUCHES.md, depuis playlists.json (vidéos qui
portent un champ `refonte`) et les fiche.json / audit.md / RETEX.md de _refontes/.

Usage : python3 videos_fr_entreprise/integration/sections.py
"""
import json, os, re
from urllib.parse import quote

ICI = os.path.dirname(os.path.abspath(__file__))
DOS = os.path.abspath(os.path.join(ICI, '..'))
d = json.load(open(os.path.join(DOS, 'playlists.json'), encoding='utf-8'))
q = lambda p: quote(p, safe="/'(),")

NATURE = {
    'expressions-personnalisees': 'refonte R1 : fusion des anciennes Intermédiaire 02 et 03',
    'interactive-dashboards-in-depth': "refonte R2 : refaite, reprend l'ancienne 22 « Comportement au clic » (supprimée)",
    'events-and-timelines': 'refonte R3 : refaite entièrement',
    'customize-your-charts': 'création R4 (nouvelle vidéo)',
    'documents-metabase-debutant': 'refonte R5 : refaite, passée en Débutant',
    'models-single-source-of-truth': 'refonte R6 : refonte didactique, motion design',
    'fonction-if-et-case': 'remontage L2 : début coupé, « case » prononcé à l\'anglaise, raccourci montré avec un 2ᵉ exemple',
    'graphiques-trompeurs-et-axes': "remontage L2 : passage ajouté dans l'interface (axes, séries)",
    'importer-un-fichier-csv': 'remontage L2 : xlsx → csv, administration retirée, passée en Débutant',
    'mode-recherche-ia-partager': 'remontage L2 : partage du résultat ajouté, passée en Débutant',
    'new-in-metabase-54-custom-expression-ui-and-new-functions': 'retouche F2 : renommée, fin blanche coupée',
    'new-in-metabase-56-reference-already-defined-aggregations': 'retouche F2 : coupée après la dernière réplique',
    'from-xlookup-to-database-joins': 'retouche F2 : renommée, réplique de 0:34 refaite, coupée à 3:21',
    'new-in-metabase-56-joins-with-custom-expressions': 'retouche F2 : coupée à 1:08',
    'what-is-a-metric': 'retouche F2 : coupée à 1:07',
    'new-in-metabase-55-new-ways-to-visualize': 'retouche F2 : coupée à 2:00',
}

L = ['## Refonte de décembre 2026', '',
     "Retours de l'utilisateur sur la playlist Intermédiaire ([REFONTE_2026-12.md](REFONTE_2026-12.md) §2), traités par des",
     'sessions de refonte (R1-R6), de remontage (L2), de retouche (F2) et d\'habillage (F1), puis audités (A1-A6).',
     'Chaque livraison a son dossier `_refontes/<dossier>/` : `fiche.json` (titre, description, prérequis, écarts connus),',
     '`audit.md` (contrôles et corrections après livraison) et, pour les refontes, `RETEX.md`. Plan d\'assemblage :',
     '[_refontes/PLAN_INTEGRATION.md](_refontes/PLAN_INTEGRATION.md) ; habillage : [_refontes/HABILLAGE.md](_refontes/HABILLAGE.md) ;',
     'retouches F2 : [_refontes/RETOUCHES_F2.md](_refontes/RETOUCHES_F2.md) ; intégration : [integration/RAPPORT.md](integration/RAPPORT.md).',
     '',
     '| Vidéo (fichier actuel) | Nature | Durée livrée → habillée (s) | Fiche | Audit | RETEX |',
     '| --- | --- | --- | --- | --- | --- |']
for v in d['videos']:
    if 'refonte' not in v:
        continue
    r = v['refonte'].rstrip('/')
    f = json.load(open(os.path.join(DOS, r, 'fiche.json'), encoding='utf-8'))
    retex = f'[RETEX]({q(r)}/RETEX.md)' if os.path.exists(os.path.join(DOS, r, 'RETEX.md')) else '—'
    L.append(f"| [{v['playlist']} {v['rang']:02d} - {v['titre']}]({q(v['fichier'])}) | {NATURE[v['slug']]} | "
             f"{f['duree_s']} → {v['duree_s']} | [fiche]({q(r)}/fiche.json) | [audit]({q(r)}/audit.md) | {retex} |")
L += ['', "Supprimées : Intermédiaire 03 « Colonnes personnalisées » (fusionnée dans Expressions personnalisées) et 22",
      "« Comportement au clic » (reprise par Tableaux de bord interactifs). Déplacée : « De Power BI à Metabase » (ancienne",
      "Intermédiaire 01) devient le bonus Avancé 17. Les vidéos déjà habillées par F1 (Débutant, Avancé, Intermédiaire 01 et",
      "12-19) et auditées par A4-A6 ([audits/](audits/)) gardent leur contenu ; leur son passe de mono à stéréo (sonie",
      "inchangée). Plus haut, chaque lien renvoie au fichier actuel ; celui d'une vidéo supprimée, à la vidéo qui reprend",
      'son contenu.', '']
p = os.path.join(DOS, 'RETOUCHES.md')
t = open(p, encoding='utf-8').read()
t = re.split(r'\n## Refonte de décembre 2026\n', t)[0].rstrip() + '\n\n' + '\n'.join(L)
open(p, 'w', encoding='utf-8').write(t)
print('RETOUCHES.md : section « Refonte de décembre 2026 »,', sum(1 for v in d['videos'] if 'refonte' in v), 'vidéos')
