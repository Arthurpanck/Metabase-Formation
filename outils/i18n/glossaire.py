#!/usr/bin/env python3
"""Glossaire officiel Metabase (traductions Crowdin embarquées dans l'image) + vérification du texte FR.

Sous-commandes :
  construire FRONT.json BACK.edn SORTIE.json [--version v]   (appelé par extraire_i18n.sh)
  chercher  "Show editor" "Summarize" ...  [--glossaire i18n/actuel/fr.json]
      -> traduction officielle (exacte, sinon les plus proches)
  termes    transcription.json [--glossaire ...]
      -> termes d'interface reconnus dans la voix anglaise, avec leur traduction officielle (à donner au rédacteur du script)
  verifier  script_fr.json|sous_titres_fr.json transcription.json|storyboard.json [--ecran dossier_captures] [--glossaire ...] [--sortie rapport.md]
      (storyboard.json d'une création sans vidéo d'origine : seuls les libellés cités « … » sont contrôlés contre l'écran)
      -> pour chaque réplique : les termes d'interface prononcés en anglais sont-ils rendus par le terme officiel ?
         avec --ecran (captures `moteur.js --debug --explore`, fichiers *.aria.yml) : le terme est-il VRAIMENT affiché
         à l'écran dans la version filmée ? sinon, propose le libellé visible le plus proche (l'écran fait foi).
Code retour 1 s'il reste des avertissements bloquants (utile en CI / pour un sous-agent).
"""
import argparse, difflib, glob, json, os, re, sys, unicodedata

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DEFAUT = os.path.join(RACINE, 'i18n', 'actuel', 'fr.json')
# mots anglais trop courants pour être des libellés d'interface s'ils sont seuls
STOP = set("""a an the and or of to in on at by for with from is are be it this that these those you your we our
our us can do does done more most all any some one two new data table tables chart charts value values time like just
also too here there then once over into out up down use using see show get make create add click select start right
other others own way thing things lot ton beautiful complex powerful interactive questions question sample
""".split())


def norm(s):
    s = unicodedata.normalize('NFKD', s.lower().replace('’', "'"))
    s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9+ ]+', ' ', s).strip()


# ---------- construction ----------
def lire_edn_messages(path):
    """Parseur minimal : récupère les paires "clé" -> "valeur" | ["v1" "v2"] de la section :messages."""
    txt = open(path, encoding='utf-8').read()
    i = txt.find(':messages')
    toks = re.findall(r'"((?:[^"\\]|\\.)*)"|(\[)|(\])', txt[i:])
    out, key, vec = {}, None, None
    for s, ob, cb in toks:
        if ob: vec = []; continue
        if cb:
            if key is not None and vec is not None: out[key] = vec[0] if vec else ''
            key, vec = None, None; continue
        s = bytes(s, 'utf-8').decode('unicode_escape').encode('latin-1', 'ignore').decode('utf-8', 'ignore') if '\\' in s else s
        if vec is not None: vec.append(s)
        elif key is None: key = s
        else: out[key] = s; key = None
    return out


def construire(a):
    d = json.load(open(a.front, encoding='utf-8'))
    termes, contextes = {}, {}
    for ctx, msgs in d.get('translations', {}).items():
        for msgid, m in msgs.items():
            if not msgid or not m.get('msgstr') or not m['msgstr'][0]: continue
            fr = m['msgstr'][0]
            if ctx: contextes.setdefault(msgid, {})[ctx] = fr
            termes.setdefault(msgid, fr)
    back = lire_edn_messages(a.back) if a.back and os.path.exists(a.back) else {}
    for k, v in back.items():
        if v: termes.setdefault(k, v)
    json.dump({'version': a.version, 'langue': 'fr', 'source': 'image Docker Metabase (Crowdin)',
               'nb_termes': len(termes), 'termes': termes, 'contextes': contextes},
              open(a.sortie, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(f'{len(termes)} termes ({len(back)} côté serveur) -> {a.sortie}')


# ---------- index ----------
class Glossaire:
    def __init__(self, path):
        g = json.load(open(path, encoding='utf-8'))
        self.version = g.get('version')
        self.termes = g['termes']
        self.idx = {}
        for en, fr in self.termes.items():
            if '{' in en or len(en) > 60: continue
            k = norm(en)
            if k and k not in self.idx: self.idx[k] = (en, fr)

    def chercher(self, q, n=5):
        k = norm(q)
        if k in self.idx: return [self.idx[k]]
        proches = difflib.get_close_matches(k, self.idx.keys(), n=n, cutoff=0.75)
        return [self.idx[p] for p in proches]

    def termes_dans(self, texte):
        """termes d'interface (1 à 5 mots) présents dans un texte anglais, plus longs d'abord, sans chevauchement"""
        mots = norm(texte).split()
        pris, res = [False] * len(mots), []
        for n in range(5, 0, -1):
            for i in range(len(mots) - n + 1):
                if any(pris[i:i + n]): continue
                k = ' '.join(mots[i:i + n])
                if k not in self.idx: continue
                en, fr = self.idx[k]
                if n == 1 and (k in STOP or len(k) < 4 or not en[:1].isupper()): continue
                if n > 1 and all(w in STOP for w in k.split()): continue
                res.append((en, fr)); pris[i:i + n] = [True] * n
        return res


STOP_FR = set('des les une un le la de du et ou sur dans par pour avec au aux en ce cette ces vos votre nos notre'.split())


def _mots(x):
    return [w for w in norm(x).split() if len(w) >= 3 and w not in STOP_FR]


def _present(w, t):
    return any(v[:5] == w[:5] for v in t) if len(w) >= 5 else w in t


def recouvrement(officiel, texte_fr):
    """reformulation acceptable : le mot principal (1er mot significatif, ex. le verbe « joindre ») est présent
    et au moins la moitié des mots significatifs (comparaison sur les 5 premières lettres : nouveau/nouvelle)"""
    mots, t = _mots(officiel), set(norm(texte_fr).split())
    if not mots: return 1.0 if norm(officiel) in norm(texte_fr) else 0.0
    if not _present(mots[0], t): return 0.0
    return sum(_present(w, t) for w in mots) / len(mots)


def charger_transcription(p, par_mot=False):
    """segments (début, fin, texte) ; par_mot=True -> un « segment » par mot quand Whisper fournit l'horodatage par mot"""
    t = json.load(open(p, encoding='utf-8'))
    if isinstance(t, dict) and 'phrases' in t and 'segments' not in t:
        # création originale sans vidéo d'origine : storyboard.json (phrases[{t, fin, texte_en}]) tient lieu de transcription,
        # texte_en = intention de chaque réplique en anglais (pivot vers les termes du glossaire)
        ph = t['phrases']
        return [(x['t'], x.get('fin') or (ph[i + 1]['t'] if i + 1 < len(ph) else x['t'] + 5), x.get('texte_en') or '')
                for i, x in enumerate(ph)]
    segs = t['segments'] if isinstance(t, dict) else t
    if par_mot and all(s.get('words') for s in segs):
        return [(w[0], w[1], w[2]) for s in segs for w in s['words']]
    return [(s['start'], s['end'], s['text']) for s in segs]


def texte_ecran(dossier):
    """libellés visibles d'après les arbres d'accessibilité (--explore)"""
    vus = set()
    for f in glob.glob(os.path.join(dossier, '**', '*.aria.yml'), recursive=True):
        for ligne in open(f, encoding='utf-8'):
            for s in re.findall(r'"([^"]{2,80})"', ligne): vus.add(s.strip())
            m = re.match(r'\s*-\s*(?:text|paragraph|heading[^:]*|cell|option|menuitem|button|link|tab)[^:]*:\s*(.+)$', ligne)
            if m and not m.group(1).startswith('-'): vus.add(m.group(1).strip().strip('"'))
    # libellé suivi d'un badge chiffré (« Modifier les métadonnées 26% », complétude 0.65.8) : aussi visible sans le badge
    vus |= {re.sub(r'\s+\d+\s?%$', '', v) for v in vus if re.search(r'\s\d+\s?%$', v)}
    return vus


def verifier(a, G):
    d = json.load(open(a.script, encoding='utf-8'))
    # accepte script_fr.json {repliques:[{t,texte}]} ou sous_titres_fr.json {sous_titres:[[debut,fin,texte]]}
    rep = d['repliques'] if 'repliques' in d else [{'t': x[0], 'texte': x[2]} for x in d['sous_titres']]
    segs = charger_transcription(a.transcription, par_mot=True)
    tr = json.load(open(a.transcription, encoding='utf-8'))
    if 'sous_titres' in d and isinstance(tr, dict) and 'phrases' in tr and 'segments' not in tr:
        # création (storyboard) : une phrase coupée en plusieurs blocs de sous-titres est contrôlée en entier (sinon
        # l'intention anglaise n'est rattachée qu'au 1er bloc, et un libellé du 2e bloc passe pour « absent »)
        debuts = sorted(p['t'] for p in tr['phrases'])
        grp = {}
        for x in rep:
            k = max([i for i, t in enumerate(debuts) if t - 0.3 <= x['t']] or [0])
            g = grp.setdefault(k, {'t': max(debuts[k], x['t']) if k == 0 else debuts[k], 'texte': ''})
            g['t'] = min(g['t'], x['t']); g['texte'] = (g['texte'] + ' ' + x['texte']).strip()
        rep = [grp[k] for k in sorted(grp)]
    # montage.coupes du projet (outils/montage/coupes.py) : la voix d'origine des passages coupés n'a pas d'équivalent FR
    sys.path.insert(0, os.path.join(RACINE, 'outils', 'montage'))
    from coupes import lire_projet
    coupes = lire_projet(os.path.dirname(os.path.abspath(a.script)))
    if coupes:
        segs = [x for x in segs if not any(c0 <= x[0] < c1 for c0, c1 in coupes)]
    ecran = texte_ecran(a.ecran) if a.ecran else None
    ecran_n = {norm(s): s for s in ecran} if ecran else {}
    lignes, bloquants = [f'# Vérification terminologique (glossaire Metabase {G.version})', ''], 0
    if ecran is not None: lignes += [f'Libellés captés à l\'écran : {len(ecran)} (dossier {a.ecran})', '']
    if coupes: lignes += [f'Coupes de l\'original ignorées (voix EN retirée) : {coupes}', '']
    lignes += ['| t | terme EN (voix) | officiel FR | dans le script ? | à l\'écran ? | conseil |', '|---|---|---|---|---|---|']
    for i, r in enumerate(rep):
        t0, t1 = r['t'], rep[i + 1]['t'] if i + 1 < len(rep) else 1e9
        en = ''.join(txt for s, e, txt in segs if t0 - 0.3 <= s < t1 - 0.3)
        fr_n = norm(r['texte'])
        for te, tf in G.termes_dans(en):
            multi = len(norm(te).split()) > 1
            dans_script = norm(tf) in fr_n
            reformule = not dans_script and recouvrement(tf, r['texte']) >= 0.5
            if not dans_script and not reformule and ecran is not None:
                # l'agent a cité entre « » le libellé réellement visible (ex. menu « Bases de données ») : accepté
                for q in re.findall(r'«\s*([^»]+?)\s*»', r['texte']):
                    if norm(q) in ecran_n and set(_mots(q)) & set(_mots(tf)): reformule = True
            vu, conseil, vu_ok = '', '', None
            if ecran is not None:
                vu_ok = norm(tf) in ecran_n
                if not vu_ok:
                    proche = difflib.get_close_matches(norm(tf), ecran_n.keys(), n=1, cutoff=0.6)
                    conseil = f'à l\'écran : « {ecran_n[proche[0]]} »' if proche else 'absent de l\'écran (libellé changé ?)'
                vu = 'oui' if vu_ok else 'non'
            if not multi and not vu_ok:
                continue  # mot isolé qui n'est pas un libellé visible : mot ordinaire, on ignore
            if dans_script:
                continue
            # bloquant = libellé de plusieurs mots, visible à l'écran (ou pas d'écran fourni), ni repris ni reformulé
            grave = multi and not reformule and (ecran is None or vu_ok)
            bloquants += grave
            niv = 'BLOQUANT' if grave else ('reformulé (ok)' if reformule else 'info')
            if not conseil: conseil = f'terme officiel : « {tf} »'
            lignes.append(f"| {t0:.2f} | {te} | {tf} | {'reformulé' if reformule else 'non'} | {vu} | {niv} — {conseil} |")
        # termes cités entre guillemets dans le script : doivent exister à l'écran
        if ecran is not None:
            for q in re.findall(r'«\s*([^»]+?)\s*»', r['texte']):
                if norm(q) not in ecran_n:
                    proche = difflib.get_close_matches(norm(q), ecran_n.keys(), n=1, cutoff=0.6)
                    lignes.append(f"| {t0:.2f} | — | — | « {q} » | NON | BLOQUANT — {'à l\'écran : « ' + ecran_n[proche[0]] + ' »' if proche else 'introuvable à l\'écran'} |")
                    bloquants += 1
    lignes += ['', f'Avertissements bloquants : {bloquants}']
    txt = '\n'.join(lignes)
    if a.sortie: open(a.sortie, 'w', encoding='utf-8').write(txt + '\n')
    print(txt)
    return 1 if bloquants else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    c = sp.add_parser('construire'); c.add_argument('front'); c.add_argument('back'); c.add_argument('sortie'); c.add_argument('--version', default='?')
    c = sp.add_parser('chercher'); c.add_argument('requetes', nargs='+'); c.add_argument('--glossaire', default=DEFAUT)
    c = sp.add_parser('termes'); c.add_argument('transcription'); c.add_argument('--glossaire', default=DEFAUT)
    c = sp.add_parser('verifier'); c.add_argument('script'); c.add_argument('transcription'); c.add_argument('--ecran')
    c.add_argument('--glossaire', default=DEFAUT); c.add_argument('--sortie')
    a = ap.parse_args()
    if a.cmd == 'construire': return construire(a)
    G = Glossaire(a.glossaire)
    if a.cmd == 'chercher':
        for q in a.requetes:
            r = G.chercher(q)
            print(f'{q} -> ' + (' | '.join(f'{fr}  (« {en} »)' for en, fr in r) if r else 'introuvable'))
    elif a.cmd == 'termes':
        vus = {}
        for s, e, txt in charger_transcription(a.transcription):
            for en, fr in G.termes_dans(txt): vus.setdefault(en, (fr, s))
        print(f'# Termes d\'interface reconnus dans la voix (glossaire {G.version})')
        for en, (fr, s) in sorted(vus.items(), key=lambda x: x[1][1]): print(f'{s:6.1f}  {en}  ->  {fr}')
    elif a.cmd == 'verifier':
        sys.exit(verifier(a, G))


if __name__ == '__main__':
    main()
