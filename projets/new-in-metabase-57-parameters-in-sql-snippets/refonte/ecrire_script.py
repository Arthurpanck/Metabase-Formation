#!/usr/bin/env python3
"""Source unique du texte de la refonte « Extraits SQL » -> storyboard.json (contrôle glossaire) et script_fr.json.

Parties : motion (motion design d'ouverture), demo (nouvelle prise Metabase), reprise (démo des paramètres dans un extrait,
remontée depuis la vidéo livrée, voix d'origine : non générée), renvoi (carte finale).
`oral` = texte envoyé à la synthèse quand il diffère de l'écrit (nombres en toutes lettres).
`pause` = silence laissé APRÈS la réplique (gestes, résultats à lire) ; ajusté une fois les clips mesurés.
"""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))

R = [
 # ---- motion design ----
 ("m1", "motion", "anim:copies", 0.5, "Une jointure, des filtres, une définition métier : on recopie souvent les mêmes lignes de SQL d'une requête à l'autre.", None),
 ("m2", "motion", "anim:oubli", 0.7, "Si la règle change, il faut corriger chaque copie, sans en oublier une.", None),
 ("m3", "motion", "anim:extrait", 0.5, "Un extrait SQL évite ça : un morceau de SQL enregistré une fois, sous un nom.", None),
 ("m4", "motion", "anim:balise", 0.5, "On l'insère dans une requête avec cette balise : snippet, deux-points, puis son nom.", None),
 ("m5", "motion", "anim:execution", 0.5, "À l'exécution, Metabase remplace la balise par le SQL de l'extrait.", None),
 ("m6", "motion", "anim:modif", 0.9, "Corrigé à un seul endroit, il met à jour toutes les requêtes qui l'utilisent.", None),
 # ---- démo ----
 ("d1", "demo", "demo:question", 0.6, "Cette question compte les grosses commandes par catégorie. Sa condition est écrite à la main.", None),
 ("d2", "demo", "demo:selection", 0.4, "Je la sélectionne, puis clic droit : « Enregistrer comme extrait de code ».", None),
 ("d3", "demo", "demo:nommer", 2.0, "Un nom, une description, et je sauvegarde.", None),
 ("d4", "demo", "demo:balise", 0.4, "La condition devient une balise, et l'extrait apparaît dans le panneau « Extraits de code ».", None),
 ("d5", "demo", "demo:apercu", 1.6, "L'œil montre la requête complète envoyée à la base.", None),
 ("d6", "demo", "demo:remplacer", 1.4, "Même résultat : je remplace la question d'origine.", None),
 ("d7", "demo", "demo:requete2", 1.6, "Deuxième requête : le nombre de grosses commandes. J'écris le début…", None),
 ("d8", "demo", "demo:inserer", 1.3, "…et un clic sur le nom de l'extrait l'insère.", None),
 ("d9", "demo", "demo:resultat2", 2.6, "5 755. J'enregistre la question.",
  "Cinq mille sept cent cinquante-cinq. J'enregistre la question."),
 ("d10", "demo", "demo:regle", 0.3, "La règle change : une grosse commande, c'est désormais un total d'au moins 120.",
  "La règle change : une grosse commande, c'est désormais un total d'au moins cent vingt."),
 ("d11", "demo", "demo:modifier", 0.9, "Je déplie l'extrait, « Modifier », 100 devient 120, et je sauvegarde.",
  "Je déplie l'extrait, « Modifier », cent devient cent vingt, et je sauvegarde."),
 ("d12", "demo", "demo:reexecuter", 2.4, "J'exécute à nouveau : 3 326.", "J'exécute à nouveau : trois mille trois cent vingt-six."),
 ("d13", "demo", "demo:suivi", 0.6, "La première question a suivi, sans que j'y touche : chaque catégorie a baissé.", None),
 ("d14", "demo", "demo:prudence", 0.6, "Revers de la médaille : une erreur dans l'extrait casse toutes ces requêtes. Testez avant de sauvegarder.", None),
 # ---- reprise de la vidéo livrée (voix d'origine, non générée) ----
 ("p1", "reprise", "reprise:parametres", 0, "Un extrait SQL peut contenir des paramètres.", None),
 # ---- renvois ----
 ("r1", "renvoi", "anim:renvois", 0.5, "Filtres de champ, paramètres simples, filtre de tableau de bord : chacun a sa vidéo dans cette playlist.", None),
 ("r2", "renvoi", "anim:renvois", 1.0, "Prochaine vidéo : Metabot et SQL.", None),
 # ---- après la QA : remplace la dernière réplique d'origine de la reprise (« L'extrait et ses paramètres se réutilisent
 #      dans d'autres requêtes. ») : d'après la doc, les réglages des paramètres d'un extrait sont propres à chaque requête ----
 ("q1", "reprise2", "reprise:fin", 0.5, "Réutilisé ailleurs, l'extrait apporte ses paramètres ; chaque requête règle les siens.", None),
]

phrases, repl, t, total = [], [], 0.0, 0
for i, (id_, partie, image, pause, texte, oral) in enumerate(R):
    p = {"id": id_, "partie": partie, "image": image, "pause": pause, "texte": texte, "texte_en": "", "t": round(t, 2), "fin": round(t + 4, 2)}
    if oral: p["texte_oral"] = oral
    phrases.append(p)
    if partie != "reprise":
        r = {"id": id_, "t": round(t, 2), "texte": texte}
        if oral: r["texte_oral"] = oral
        repl.append(r); total += len(oral or texte)
    t += 5
json.dump({"_doc": __doc__, "phrases": phrases}, open(os.path.join(ICI, "storyboard.json"), "w"), ensure_ascii=False, indent=1)
json.dump({"_doc": "Répliques NOUVELLES de la refonte « Extraits SQL » (voix Clémence, eleven_v4). t provisoire : recalculé par voix_temps.py.", "repliques": repl},
          open(os.path.join(ICI, "script_fr.json"), "w"), ensure_ascii=False, indent=1)
for r in repl: print(f"{r['id']:4s} {len(r.get('texte_oral') or r['texte']):4d}  {r['texte']}")
print("TOTAL caractères envoyés :", total, "/ 1800")
