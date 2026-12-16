"""Produit la v3 du « Référentiel de gouvernance » de l'utilisateur : corrections en suivi de modifications + preuves de test en commentaires.
Usage : python3 redline_v3.py <v2.docx> <sortie_v3.docx>"""
import os, re, shutil, subprocess, sys, tempfile, zipfile
from xml.sax.saxutils import escape
SKILL = "/mnt/skills/public/docx"
AUTEUR, DATE = "Claude (recette)", "2026-12-16T12:00:00Z"
src, out = sys.argv[1], sys.argv[2]
tmp = tempfile.mkdtemp(); un = os.path.join(tmp, "un")
zipfile.ZipFile(src).extractall(un)
subprocess.run(["python3", f"{SKILL}/scripts/merge_runs.py", un + "/"], check=True, capture_output=True)
DOC = os.path.join(un, "word", "document.xml")
_id = [9000]
def nid(): _id[0] += 1; return _id[0]
def ins_run(rpr, text): return f'<w:ins w:id="{nid()}" w:author="{AUTEUR}" w:date="{DATE}"><w:r>{rpr}<w:t xml:space="preserve">{escape(text)}</w:t></w:r></w:ins>'
def del_run(rpr, text): return f'<w:del w:id="{nid()}" w:author="{AUTEUR}" w:date="{DATE}"><w:r>{rpr}<w:delText xml:space="preserve">{escape(text)}</w:delText></w:r></w:del>'

EDITS = {}      # index de paragraphe -> liste d'opérations
def remplacer(i, ancien, nouveau): EDITS.setdefault(i, []).append(("rep", ancien, nouveau))
def ajouter(i, texte): EDITS.setdefault(i, []).append(("add", texte))
def inserer_apres(i, ancre, texte): EDITS.setdefault(i, []).append(("rep", ancre, None, texte))
COMMENTS = []   # (index, texte)
def commenter(i, texte): COMMENTS.append((i, texte))

# ------------------------------------------------------------------ corrections (suivi de modifications)
ajouter(18, " Droits : lecture pour tous les rôles, écriture pour l’équipe data.")
ajouter(55, " Ne jamais partager une analyse construite sur un brouillon personnel : les collègues ne peuvent pas l’ouvrir.")
ajouter(56, " Le Référentiel ne s’appuie jamais sur l’Atelier.")
inserer_apres(57, "préparer les synthèses", " ; il reçoit pour cela l’accès aux sources de ses services, hors sources nominatives")
remplacer(60, "Publier les questions nécessaires dans un espace lisible par les directeurs",
          "Construire les cartes de Direction sur des modèles rangés dans Direction, jamais sur un contenu de service (une copie reste liée à sa source)")
ajouter(74, " Les référents de direction reçoivent aussi les groupes BDD de leurs services (hors Paie).")
ajouter(83, " Régler aussi « Non » pour chaque groupe et chaque base : un groupe garde les droits reçus à sa création. "
            "Supprimer la base d’exemple et la collection « Examples ».")
ajouter(84, " Un nouveau service hérite de la lecture des directeurs : la retirer aussitôt.")
ajouter(86, " Une session déjà ouverte garde ses anciens droits : pour un départ, désactiver le compte dans Metabase.")

# ------------------------------------------------------------------ preuves de test (commentaires)
commenter(1, "Testé (164 comptes LDAP, Metabase OSS 0.65.9.3) : un agent voit « Service Formation » à la racine de son arbre, la Direction "
             "lui reste masquée. Conforme.")
commenter(18, "La matrice ne dit pas qui lit la Donnée de référence transversale. Hypothèse testée : lecture pour tous les rôles, "
              "écriture pour l’équipe data. Une question de service construite sur un modèle transversal n’est lisible que si ce modèle l’est.")
commenter(22, "Matrice testée à l’échelle (164 comptes, 190 000 actions) : 135 929 refus attendus obtenus sur 135 935 (liens directs, exécution, recherche, requêtes libres, écritures), "
              "0 fuite entre services ou directions. Les 6 écarts viennent d’une directrice restée dans le groupe LDAP de son ancien service : "
              "le droit le plus large l’emporte, comme écrit à l’étape 3.")
commenter(55, "Constaté : 49 analyses d’Atelier construites sur un brouillon personnel ; 1 121 lectures de collègues refusées. "
              "Un collègue peut aussi déplacer une analyse dans sa propre collection personnelle (l’auteur la perd) puis la supprimer définitivement.")
commenter(56, "Constaté dans 8 services : un agent limite le modèle de travail de l’Atelier à 10 lignes, la question « stabilisée » du Référentiel "
              "passe de 4 800 à 10 sans alerte. La référente Formation (agent simulé) l’a découvert sur son tableau de suivi.")
commenter(57, "Constaté : sans accès aux sources des services, le référent de direction ne peut ni reconstruire une carte pour la Direction, "
              "ni publier dans un service sans référent (Achats : refus « pas les autorisations pour exécuter sa requête »). "
              "Avec l’amendement (groupes BDD des services), 11 cartes sur 11 fonctionnent pour les 5 directeurs. "
              "À noter : par son droit sur le Référentiel Paie, il lit déjà le modèle nominatif des salaires.")
commenter(60, "Constaté : 9 cartes sur 10 reprises des Référentiels de service sont refusées aux directeurs. Copier la question dans Direction "
              "ne suffit pas (7 copies sur 8 refusées, la huitième ne passant que grâce aux droits en trop de la directrice : la copie reste liée au modèle du service). Les cartes construites sur un modèle de Direction "
              "fonctionnent toutes, sans droit sur les données pour le directeur.")
commenter(83, "Constaté à l’installation : All Users à « Non », mais les groupes créés ensuite avaient le SQL natif sur toutes les bases, "
              "et la base d’exemple était ouverte en SQL à tous. Autre constat : un contenu enregistré s’exécute pour quiconque lit sa collection, "
              "quels que soient ses droits sur les données (le référent de direction RH lit le modèle nominatif du Référentiel Paie).")
commenter(84, "Constaté : « Service Relations sociales » créé sous Direction RH, visible et listé dans la recherche pour la directrice ; "
              "le référent de direction peut y créer des sous-collections.")
commenter(86, "Constaté : avec une session ouverte, la personne mutée garde l’accès à son ancien service, l’ancienne référente écrit encore, "
              "3 personnes supprimées de l’annuaire exécutent encore des questions. À la reconnexion, tout est correct ; un compte supprimé ne peut plus se connecter.")

x = open(DOC, encoding="utf-8").read()
spans = [m.span() for m in re.finditer(r"<w:p[ >].*?</w:p>", x, re.S)]
def rpr_of(run): m = re.search(r"<w:rPr>.*?</w:rPr>", run, re.S); return m.group(0) if m else ""
new_par = {}
for i, ops in EDITS.items():
    p = x[spans[i][0]:spans[i][1]]
    for op in ops:
        if op[0] == "rep":
            old, nouveau = op[1], op[2]
            apres = op[3] if len(op) > 3 else None
            runs = list(re.finditer(r"<w:r>(?:(?!</w:r>).)*?<w:t(?: [^>]*)?>([^<]*)</w:t></w:r>", p, re.S))
            r = next(r for r in runs if escape(old) in r.group(1) or old in r.group(1))
            txt = r.group(1); rp = rpr_of(r.group(0))
            o = escape(old) if escape(old) in txt else old
            a, b = txt.split(o, 1)
            milieu = (f'<w:r>{rp}<w:t xml:space="preserve">{o}</w:t></w:r>' + ins_run(rp, apres)) if apres else (del_run(rp, old) + ins_run(rp, nouveau))
            piece = (f'<w:r>{rp}<w:t xml:space="preserve">{a}</w:t></w:r>' if a else "") + milieu + \
                    (f'<w:r>{rp}<w:t xml:space="preserve">{b}</w:t></w:r>' if b else "")
            p = p[:r.start()] + piece + p[r.end():]
        else:
            runs = list(re.finditer(r"<w:r>.*?</w:r>", p, re.S))
            rp = rpr_of(runs[-1].group(0)); k = p.rindex("</w:p>")
            p = p[:k] + ins_run(rp, op[1]) + p[k:]
    new_par[i] = p
# commentaires : helper du skill, puis ancrage sur tout le paragraphe
open(DOC, "w", encoding="utf-8").write(x)
cids = []
for i, t in COMMENTS:
    r = subprocess.run(["python3", f"{SKILL}/scripts/comment.py", un, t, "--author", AUTEUR, "--initials", "CR"], capture_output=True, text=True, check=True)
    cid = re.search(r'w:id="(\d+)"', r.stdout).group(1); cids.append((i, cid))
x = open(DOC, encoding="utf-8").read()   # (le helper ne touche pas document.xml)
for i, cid in cids:
    p = new_par.get(i, x[spans[i][0]:spans[i][1]])
    m = re.search(r"</w:pPr>", p); k = m.end() if m else p.index(">") + 1
    p = p[:k] + f'<w:commentRangeStart w:id="{cid}"/>' + p[k:]
    e = p.rindex("</w:p>")
    p = p[:e] + f'<w:commentRangeEnd w:id="{cid}"/><w:r><w:rPr><w:rStyle w:val="CommentReference"/></w:rPr><w:commentReference w:id="{cid}"/></w:r>' + p[e:]
    new_par[i] = p
res, last = [], 0
for i, (a, b) in enumerate(spans):
    if i in new_par: res += [x[last:a], new_par[i]]; last = b
res.append(x[last:]); open(DOC, "w", encoding="utf-8").write("".join(res))
if os.path.exists(out): os.remove(out)
subprocess.run(f"cd {un} && zip -XrDyq {os.path.abspath(out)} .", shell=True, check=True)
print("écrit", out, len(EDITS), "paragraphes modifiés,", len(COMMENTS), "commentaires")
