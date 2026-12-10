#!/usr/bin/env python3
"""Source unique du texte et du minutage de « Ranger et partager son travail dans Metabase » (version doublée, resserrée).

Chaque ligne = (id, plan, texte lu, créneau minimal). Plans : M = motion design plein cadre (motion.py), L = Metabase filmé
(session de Camille, non administratrice). « » = libellés visibles à l'écran (contrôle glossaire.py, retirés à la synthèse).

  python3 plan.py                 # tempo ESTIMÉ (≈ 14,5 car./s) : storyboard.json, script_fr.json, sous_titres_fr.json, temps.json
  python3 plan.py voix <clips>    # tempo de la VOIX : <clips>/id/<id>.mp3 (une génération par réplique) -> durées utiles,
                                  # copie en <clips>/NN.mp3 (assembler_voix.py), recale script, sous-titres, temps.json, durée

Règle de placement (méthode « voix d'abord », RETEX §89 et §94) : début_i = max(fin_voix_{i-1} + écart, début_{i-1} + créneau_{i-1}) ;
écart = 0,6 s dans un même plan, 1,2 s au passage motion ↔ filmé (fondu de 0,4 s). Le créneau donne aux gestes le temps
dont ils ont besoin (scenes.js cale ensuite chaque geste sur le mot qui le nomme : mots.json).
temps.json : {"duree", "plans": [[début, fin, plan]], "lignes": {id: [début, fin_voix, plan]}} (lu par motion.py et scenes.js).
"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
LIGNES = [
    # ---- A. motion : la collection décide ; trois accès ; où ranger
    ('titre', 'M', None, 2.6),
    ('a2', 'M', "Dans Metabase, on ne règle pas les droits question par question :", 0),
    ('a3', 'M', "tout est rangé dans une collection, et c'est elle qui décide qui voit quoi.", 0),
    ('a5', 'M', "Votre groupe a l'un de ces trois accès à chaque collection :", 0),
    ('a6', 'M', "Gérer : créer, modifier, déplacer.", 0),
    ('a7', 'M', "Voir : consulter, sans rien modifier.", 0),
    ('a8', 'M', "Aucun accès : la collection n'apparaît même pas.", 0),
    ('a10', 'M', "Où ranger ? Votre collection personnelle, que vous seul voyez ;", 0),
    ('a11', 'M', "celle de votre équipe ;", 0),
    ('a12', 'M', "ou une collection commune, souvent en lecture seule.", 0),
    ('a13', 'M', "Le bon réflexe : préparer en privé, puis déplacer vers l'équipe.", 3.4),
    # ---- B. filmé : Voir et Gérer, vus par Camille
    ('b1', 'L', "Voyons-le avec Camille, du service Ventes, qui n'est pas administratrice.", 0),
    ('b2', 'L', "Elle voit sa collection personnelle, « Rapports de direction » et « Équipe Ventes »… mais pas Finance : aucun accès.", 0),
    ('b4', 'L', "Dans « Rapports de direction », accès Voir : pas de cases à cocher, et un menu réduit aux favoris et à « Dupliquer ».", 7.0),
    ('b6', 'L', "Dans « Équipe Ventes », accès Gérer : elle peut épingler, déplacer ou mettre à la corbeille.", 7.4),
    # ---- C. filmé : le piège le plus fréquent, remplacer la question d'origine
    ('c1', 'L', "Camille veut voir « Commandes par canal » en anneau, sans rien changer pour ses collègues.", 5.4),
    ('c2', 'L', "Elle change la visualisation…", 4.9),
    ('c3', 'L', "… puis sauvegarde.", 2.6),
    ('c4', 'L', "Piège : Metabase coche d'office « Remplacer la question d'origine », ce qui la changerait pour tout le service !", 0),
    ('c6', 'L', "Elle choisit « Enregistrer en tant que nouvelle question », la renomme…", 6.2),
    ('c8', 'L', "… et où la ranger : « Rapports de direction » est refusée, car avec l'accès Voir, on n'y enregistre rien.", 0),
    ('c10', 'L', "Ce sera sa collection personnelle : un essai que personne d'autre ne voit.", 6.0),
    # ---- E. filmé : partager en déplaçant vers l'équipe
    ('e1', 'L', "Pour l'instant, elle est privée : « Ajouter au tableau de bord » ne propose que sa collection personnelle.", 0),
    ('e2', 'L', "Pour la partager, elle la déplace dans « Équipe Ventes », directement dans le tableau de bord « Suivi des ventes ».", 11.0),
    ('e4', 'L', "Elle sauvegarde : la question prend les droits du tableau de bord, et tout le service la voit.", 6.0),
    # ---- H. filmé : lien et abonnement
    ('h1', 'L', "Bon à savoir : « Copier le lien » donne une adresse interne ; seuls ceux qui ont accès à la collection l'ouvriront.", 0),
    ('h4', 'L', "Et un abonnement envoie les données telles que vous les voyez, quels que soient les droits des destinataires.", 0),
    # ---- I. motion : à retenir
    ('i1', 'M', "À retenir :", 0),
    ('i2', 'M', "les brouillons, dans votre collection personnelle ;", 0),
    ('i3', 'M', "une question partagée à modifier : « Enregistrer en tant que nouvelle question » ;", 0),
    ('i4', 'M', "pour partager, déplacez vers la collection ou le tableau de bord de l'équipe ;", 0),
    ('i5', 'M', "et avant un lien ou un abonnement, vérifiez qui le reçoit.", 0),
    ('i6', 'M', "Modèles et métriques suivent les mêmes règles ; pour un autre accès, voyez votre administrateur.", 0),
    ('fin', 'M', None, 2.6),
]
CPS = 14.5          # débit estimé de la voix (car./s) pour le tempo brouillon
FIN_VOIX = 0.5      # après la dernière réplique, avant la carte de fin


def synth(txt):
    """texte réellement envoyé à la synthèse (même règle que generer_voix_api.py)"""
    t = re.sub(r'\s*(\.\.\.|…)\s*»', '»', txt)
    return re.sub(r'\s+', ' ', t.replace('«', '').replace('»', '')).strip()


def duree_utile(src):
    """durée du clip sans ses silences de début et de fin (mêmes réglages que assembler_voix.py)"""
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af',
                          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
                          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse',
                          '-ar', '44100', '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return len(out) / (44100 * 2)


def blocs(txt, maxi=84):
    """découpe une réplique en blocs de sous-titres (≤ 2 lignes de 42) à une ponctuation proche du milieu"""
    if len(txt) <= maxi: return [txt]
    coupes = [m.end() for m in re.finditer(r'(?<=[,;:…!?])\s|\s(?=…)', txt)]
    if not coupes: return [txt]
    c = min(coupes, key=lambda k: abs(k - len(txt) / 2))
    return blocs(txt[:c].strip(), maxi) + blocs(txt[c:].strip(), maxi)


VOIX = len(sys.argv) > 2 and sys.argv[1] == 'voix'
parlees = [k for k, p, txt, m in LIGNES if txt]
if VOIX:
    clips = sys.argv[2]
    import shutil
    D = {}
    for n, k in enumerate(parlees, 1):
        shutil.copy(os.path.join(clips, 'id', f'{k}.mp3'), os.path.join(clips, f'{n:02d}.mp3'))
        D[k] = duree_utile(os.path.join(clips, f'{n:02d}.mp3'))
else:
    D = {k: len(synth(txt)) / CPS for k, p, txt, m in LIGNES if txt}

temps, t = {}, 0.4
prec = None
for k, plan, txt, mini in LIGNES:
    if prec:
        kp, pp, dp, cp = prec
        ecart = 1.2 if pp != plan else 0.6
        t = max(t + dp + ecart, t + cp)
    d = D.get(k, mini)
    temps[k] = [round(t, 2), round(t + d, 2), plan]
    prec = (k, plan, d if txt else mini, mini)
DUREE = round(temps['fin'][0] + LIGNES[-1][3], 2)
plans = []
for k, (a, b, p) in temps.items():
    if plans and plans[-1][2] == p: plans[-1][1] = b
    else: plans.append([a, b, p])
# fin d'un plan = début du suivant (pas de trou entre motion et filmé)
for i in range(len(plans) - 1): plans[i][1] = plans[i + 1][0]
plans[-1][1] = DUREE


def ecrire(f, d): json.dump(d, open(os.path.join(HERE, f), 'w'), ensure_ascii=False, indent=1)


ecrire('temps.json', {"_doc": "plan.py : id -> [début, fin de la voix, plan] ; tempo " + ("de la VOIX" if VOIX else "ESTIMÉ (brouillon)"),
                      "duree": DUREE, "plans": plans, "lignes": temps})
ecrire('script_fr.json', {"_doc": "« Ranger et partager son travail dans Metabase » : texte écrit en voyant l'écran FR 0.65.9.1 "
                          "(session de Camille, non administratrice) ; « » = libellés visibles (glossaire.py), retirés à la synthèse.",
                          "repliques": [{"id": k, "t": temps[k][0], "texte": txt} for k, p, txt, m in LIGNES if txt]})
subs = []
for k, p, txt, m in LIGNES:
    if not txt: continue
    a, b = temps[k][0], temps[k][1]
    bl = blocs(txt); n = sum(len(x) for x in bl)
    for x in bl:
        e = a + (b - a) * len(x) / n
        subs.append([round(a, 2), round(e, 2), x]); a = e
ecrire('sous_titres_fr.json', {"_temps": "voix" if VOIX else "estimé", "sous_titres": subs})
ecrire('storyboard.json', {"_doc": "création originale : tempo de la voix (plan.py)", "creation": True, "source": None,
                           "duree": DUREE, "plans": plans,
                           "phrases": [{"id": k, "partie": p, "t": temps[k][0], "fin": round(max(temps[k][1], temps[k][0] + m), 2),
                                        "image": "diapo" if p == 'M' else "demo", "texte_en": "", "texte_fr": txt, "intention_fr": txt}
                                       for k, p, txt, m in LIGNES if txt]})
cfg_p = os.path.join(HERE, 'config.json'); cfg = json.load(open(cfg_p)); cfg['montage']['duree'] = DUREE
json.dump(cfg, open(cfg_p, 'w'), ensure_ascii=False, indent=1)
car = sum(len(synth(txt)) for k, p, txt, m in LIGNES if txt)
print(f"durée {DUREE} s ({int(DUREE // 60)}:{DUREE % 60:04.1f}) ; {len(parlees)} répliques ; {car} caractères lus ; {len(subs)} sous-titres")
for a, b, p in plans: print(f'  {p} {a:6.2f} -> {b:6.2f} ({b - a:5.1f} s)')
if VOIX:
    for k in parlees: print(f"  {k:4s} {temps[k][0]:7.2f}  voix {D[k]:4.1f} s")
