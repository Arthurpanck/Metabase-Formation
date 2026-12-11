#!/usr/bin/env python3
"""Source du storyboard : id STABLE, partie, plan (anim:/demo:), créneau brouillon, pause minimale laissée aux gestes,
intention anglaise (pivot du glossaire, libellés anglais officiels) et brouillon français.
Écrit storyboard.json (t/fin brouillon : temps.json les remplacera quand la voix existera)."""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))
# (id, partie, image, durée brouillon du créneau, intention EN, brouillon FR)
P = [
 ('o1', 'intro', 'anim:titre', 5.0, "Metadata is data about your data.",
  "Une métadonnée, c'est une donnée sur la donnée."),
 ('o2', 'intro', 'anim:colonne', 7.0, "Take this column: cust_seg_cd, full of codes. What does it contain? Hard to say.",
  "Prenez cette colonne : cust_seg_cd, remplie de codes. Que contient-elle ? Difficile à dire."),
 ('o3', 'intro', 'anim:fiche', 10.0, "Its metadata answers: a display name, Segment client; a description that explains the codes; and a column type, Category.",
  "Ses métadonnées répondent : un nom d'affichage, « Segment client » ; une description qui explique les codes ; et un type de colonne, « Catégorie »."),
 ('o4', 'intro', 'anim:fiche', 5.0, "Plus its formatting, and the views it should appear in.",
  "S'y ajoutent son format, et les vues où elle doit apparaître."),
 ('p1', 'pourquoi', 'anim:collegues', 7.0, "Why fill them in? First, your colleagues understand every column: the name and description show up everywhere.",
  "Pourquoi les renseigner ? D'abord, vos collègues comprennent chaque colonne : le nom et la description s'affichent partout."),
 ('p2', 'pourquoi', 'anim:metabase', 7.0, "Then, Metabase knows what to do with it: an amount in dollars, a record's details in one click, a link with readable text.",
  "Ensuite, Metabase sait quoi en faire : un montant en dollars, la fiche d'un compte en un clic, un lien au texte lisible."),
 ('p3', 'pourquoi', 'anim:sql', 8.0, "It's essential for a model written in SQL: Metabase sees text and numbers, but not what they mean.",
  "C'est indispensable pour un modèle écrit en SQL : Metabase y voit du texte et des nombres, mais pas leur sens."),
 ('p4', 'pourquoi', 'anim:heritage', 5.0, "And every question built on the model inherits them.",
  "Et chaque question construite à partir du modèle en hérite."),
 ('d1', 'demo', 'demo:modele', 5.0, "Here's Customer accounts, a SQL model with very technical column names.",
  "Voici « Comptes clients », un modèle SQL aux noms de colonnes très techniques."),
 ('d2', 'demo', 'demo:menu', 4.5, "Open the … menu, then Edit metadata.",
  "Menu « … », puis « Modifier les métadonnées »."),
 ('d3', 'demo', 'demo:acct_id', 9.5, "acct_id is the account's ID. I map it to its database column: Accounts, ID. Metabase takes its name and its type: Entity key.",
  "acct_id, c'est l'identifiant du compte. Je l'associe à sa colonne de la base : Accounts, ID. Metabase reprend son nom et son type : « Clé d'entité »."),
 ('d4', 'demo', 'demo:segment', 11.0, "cust_seg_cd becomes Segment client. I explain the codes in the description, and pick the Category type.",
  "cust_seg_cd devient « Segment client ». J'explique les codes dans la description, et je choisis le type « Catégorie »."),
 ('d5', 'demo', 'demo:ca', 7.0, "rev_tot is revenue: Currency type.",
  "rev_tot, c'est le « Chiffre d'affaires » : type « Devise »."),
 ('d6', 'demo', 'demo:url', 10.5, "crm_url: CRM record, URL type, displayed as a link with readable text. And only in detail views.",
  "crm_url : « Fiche CRM », de type « URL », affichée comme un lien au texte lisible. Et seulement dans la vue détaillée."),
 ('d7', 'demo', 'demo:enregistrer', 3.5, "I save the changes.",
  "J'enregistre."),
 ('d8', 'demo', 'demo:resultat', 7.5, "The model now speaks the business language. Hover a header: it shows the description.",
  "Le modèle parle maintenant le langage du métier. Au survol, l'en-tête affiche la description."),
 ('d9', 'demo', 'demo:fiche', 7.5, "Click an ID: the account's details open, with its link to the CRM.",
  "Un clic sur un identifiant ouvre la fiche du compte, avec son lien vers le CRM."),
 ('d10', 'demo', 'demo:question', 7.0, "And questions built from the model reuse these names and descriptions.",
  "Et les questions construites à partir du modèle reprennent ces noms et ces descriptions."),
 ('r1', 'droits', 'anim:droits', 14.0, "Who can do it? Not only admins: you need Curate access to the model's collection, and for a SQL model, the right to write SQL on its data. Table metadata stays with admins.",
  "Qui peut le faire ? Pas seulement les administrateurs : il faut l'accès « Gérer » sur la collection du modèle, et, pour un modèle SQL, le droit d'écrire du SQL sur ses données. Les métadonnées des tables, elles, restent l'affaire des administrateurs."),
 ('k1', 'recap', 'anim:recap', 10.0, "To sum up: name columns for humans, describe what they really contain, and give every column of a SQL model a type.",
  "À retenir : nommez pour un humain, décrivez ce que la colonne contient vraiment, et typez chaque colonne d'un modèle SQL."),
]
GESTE = {'d1': 4.0, 'd2': 3.6, 'd3': 8.0, 'd4': 9.5, 'd5': 5.5, 'd6': 8.5, 'd7': 2.6, 'd8': 5.0, 'd9': 5.2, 'd10': 5.2}
PAUSE = {'o3': 0.4, 'p1': 0.6, 'p2': 0.9, 'p3': 1.6}   # respiration laissée au motion design après la réplique
t = 0.5; ph = []
for i, (id_, partie, img, d, en, fr) in enumerate(P):
    if i and partie != P[i - 1][1]: t += 0.8
    ph.append({"id": id_, "partie": partie, "image": img, "t": round(t, 2), "fin": round(t + d, 2), "texte_en": en, "texte": fr, "geste": GESTE.get(id_, 0), "pause": PAUSE.get(id_, 0)})
    t += d + 0.4
json.dump({"creation": True, "titre": "Métadonnées d'un modèle Metabase", "phrases": ph}, open(os.path.join(ICI, 'storyboard.json'), 'w'), ensure_ascii=False, indent=1)
n = sum(len(p['texte']) for p in ph)
print(len(ph), 'phrases, brouillon', n, 'caractères, fin', round(t, 1), 's')
