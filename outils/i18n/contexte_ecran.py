#!/usr/bin/env python3
"""Dossier « traducteur voyant » : pour chaque phrase de la voix d'origine, ce que l'écran FRANÇAIS affiche à ce moment.

Entrées :
  - captures horodatées du test à vide : `moteur.js projets/<slug> --debug --explore --dbg travail/<slug>/ecran`
    (travail/<slug>/ecran/captures.json + PNG + .aria.yml, une capture après chaque clic/survol)
  - phrases d'origine : storyboard.json (phrases[{t,fin,texte_en}]) ou transcription Whisper ; pour une création sans
    vidéo d'origine, storyboard.json avec "creation": true et phrases[{t,fin,intention}]
  - glossaire officiel de la version filmée (i18n/actuel/fr.json)
Sorties (dossier --sortie) :
  - contexte.md   : par phrase -> créneau et longueur max, texte EN, termes d'interface officiels, libellés visibles à l'écran,
                    planche d'images à regarder
  - planche_NN.png: 1 à 3 captures FR du passage (à lire en vision par le traducteur)
  - contexte.json : la même chose pour un programme
Usage : python3 contexte_ecran.py --captures travail/<slug>/ecran --phrases projets/<slug>/storyboard.json --sortie travail/<slug>/contexte
"""
import argparse, json, os, re, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glossaire import Glossaire, DEFAUT, charger_transcription, norm

ROLES = ('button', 'link', 'menuitem', 'option', 'tab', 'checkbox', 'radio', 'heading', 'textbox', 'combobox', 'dialog', 'switch', 'tooltip')
CPS_MAX = 14  # caractères par seconde parlés en français, au-delà ça ne tient pas dans le créneau


def libelles(aria_path):
    out = []
    if not aria_path or not os.path.exists(aria_path): return out
    for ligne in open(aria_path, encoding='utf-8'):
        m = re.match(r'\s*-\s*(\w+)\s+"([^"]{2,70})"', ligne)
        if m and m.group(1) in ROLES and not re.fullmatch(r'[\d\s.,:%$€/-]+', m.group(2)):
            lab = re.sub(r'\b[\w_]+ icon\b', '', m.group(2)).strip()  # « pencil_lines icon Éditeur » -> « Éditeur »
            if len(lab) >= 2: out.append((m.group(1), lab))
    return out


def phrases_depuis(p):
    d = json.load(open(p, encoding='utf-8'))
    if isinstance(d, dict) and d.get('phrases'):
        # création originale (pas de vidéo d'origine) : « intention » = ce que la réplique doit dire
        return [(x['t'], x.get('fin'), x.get('texte_en') or x.get('texte') or x.get('intention')) for x in d['phrases']]
    return [(s, e, t.strip()) for s, e, t in charger_transcription(p)]


def planche(fichiers, dossier, sortie, legendes):
    ims = []
    for f, lg in zip(fichiers, legendes):
        im = cv2.imread(os.path.join(dossier, f))
        if im is None: continue
        im = cv2.resize(im, (640, int(im.shape[0] * 640 / im.shape[1])))
        cv2.rectangle(im, (0, 0), (640, 26), (255, 255, 255), -1)
        cv2.putText(im, lg[:60], (6, 19), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 200), 1, cv2.LINE_AA)
        ims.append(im)
    if not ims: return False
    h = max(i.shape[0] for i in ims)
    ims = [np.vstack([i, np.full((h - i.shape[0], 640, 3), 255, np.uint8)]) for i in ims]
    cv2.imwrite(sortie, np.hstack(ims)); return True


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--captures', required=True); ap.add_argument('--phrases', required=True)
    ap.add_argument('--sortie', required=True); ap.add_argument('--glossaire', default=DEFAUT)
    ap.add_argument('--max-images', type=int, default=3)
    a = ap.parse_args()
    os.makedirs(a.sortie, exist_ok=True)
    caps = json.load(open(os.path.join(a.captures, 'captures.json'), encoding='utf-8'))
    G = Glossaire(a.glossaire)
    ph = phrases_depuis(a.phrases)
    _d = json.load(open(a.phrases, encoding='utf-8'))
    creation = isinstance(_d, dict) and bool(_d.get('creation'))   # storyboard d'une création : intention, pas de texte EN
    md = [f'# Contexte écran pour la traduction (Metabase {G.version})', '',
          'Pour chaque phrase : regarder la planche (écran FR réel à ce moment), utiliser **les libellés tels qu\'affichés**,',
          f'rester sous la longueur max (≈ {CPS_MAX} caractères/s), adapter plutôt que traduire mot à mot.', '']
    js, deja_vus = [], set()
    for k, (t, fin, en) in enumerate(ph):
        t_next = ph[k + 1][0] if k + 1 < len(ph) else (fin or t + 4) + 1.5
        creneau = max(0.8, t_next - t - 0.2)
        sel = [c for c in caps if t - 0.4 <= c['t'] < t_next]
        if not sel:  # passage sans action : dernière capture avant
            avant = [c for c in caps if c['t'] < t]
            sel = avant[-1:] if avant else []
        # libellés visibles : on ne montre que ce qui APPARAÎT pendant ce passage (le menu et la barre du haut sont toujours là)
        vus, labels = set(), []
        for c in sel:
            for role, lab in libelles(os.path.join(a.captures, c['aria']) if c.get('aria') else None):
                if norm(lab) not in vus: vus.add(norm(lab)); labels.append((role, lab))
        nouveaux = [f'{lab} ({role})' for role, lab in labels if norm(lab) not in deja_vus]
        deja_vus |= vus
        cibles = []
        for c in sel:
            if c.get('cible') and c['cible'] not in cibles: cibles.append(f"{c['cible']}")
        termes = [] if creation else G.termes_dans(en or '')
        # garder 1re, milieu, dernière capture du passage
        idx = sorted(set([0, len(sel) // 2, len(sel) - 1])) if sel else []
        choisies = [sel[i] for i in idx][:a.max_images]
        nom_pl = f'planche_{k + 1:02d}.png'
        ok = planche([c['fichier'] for c in choisies], a.captures, os.path.join(a.sortie, nom_pl),
                     [f"t={c['t']} {c['scene']}/{c['nom']}" for c in choisies])
        md += [f'## {k + 1:02d} — t = {t:.2f} s (créneau {creneau:.1f} s → ≤ {int(creneau * CPS_MAX)} caractères)',
               (f'**Intention (création, pas de voix d\'origine) :** {en}' if creation else f'**EN :** {en}'), '',
               '**Termes d\'interface (glossaire officiel) :** ' + (', '.join(f'{e} → **{f}**' for e, f in termes) or '—'), '',
               '**Éléments cliqués / survolés (libellés exacts) :** ' + (' → '.join(f'« {x} »' for x in cibles) or '—'), '',
               '**Nouveaux libellés à l\'écran :** ' + ('; '.join(nouveaux[:30]) or '—'), '',
               f'**À regarder :** `{nom_pl}`' if ok else '_(aucune capture pour ce passage)_', '']
        js.append({'t': t, 'creneau': round(creneau, 2), 'max_caracteres': int(creneau * CPS_MAX), 'texte_en': en,
                   'termes': [{'en': e, 'fr': f} for e, f in termes], 'cibles': cibles, 'nouveaux_libelles': nouveaux, 'planche': nom_pl if ok else None})
    open(os.path.join(a.sortie, 'contexte.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')
    json.dump(js, open(os.path.join(a.sortie, 'contexte.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'{len(js)} phrases, {sum(1 for x in js if x["planche"])} planches -> {a.sortie}/contexte.md')


if __name__ == '__main__':
    main()
