#!/usr/bin/env python3
"""Données propres à « How to explore data in Metabase » (002).

L'original filme le contenu d'exemple de Metabase (collection « Examples », base « Sample Database ») et la collection
« Metabase analytics » (Pro/Enterprise). Metabase 0.65 OSS installe le même contenu d'exemple : on le TRADUIT (noms,
descriptions, métadonnées de la table Orders) et on RECONSTITUE la collection d'analyses d'utilisation sous forme de
collection ordinaire (tableaux de bord vides et modèles aux mêmes noms, traduits), pour que les écrans « Modèles » et
« Analyses d'utilisation » ressemblent à l'original.

  python3 preparer_donnees.py            # création (une fois, sur un Metabase neuf configuré) -> ids.json
  python3 preparer_donnees.py --reset    # avant CHAQUE prise : désépingle, retire les collections créées, remet les métadonnées
  python3 preparer_donnees.py --perso    # APRÈS nouvel_utilisateur.py : « éléments récents » du compte neuf
Nécessite ../../outils/metabase/session.txt (ou MB_SESSION_FILE).
"""
import json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
base = os.environ.get('MB_BASE', 'http://localhost:3000')
sid = open(os.environ.get('MB_SESSION_FILE', os.path.join(HERE, '../../outils/metabase/session.txt'))).read().strip()
ids_path = os.environ.get('MB_IDS', os.path.join(HERE, 'ids.json'))


def api(m, p, b=None, session=None):
    r = urllib.request.Request(base + '/api' + p, method=m, data=json.dumps(b).encode() if b is not None else None,
                               headers={'X-Metabase-Session': session or sid, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as x:
            t = x.read().decode(); return json.loads(t) if t and t[0] in '{[' else t
    except urllib.error.HTTPError as e:
        raise SystemExit(f'{m} {p} -> {e.code} {e.read().decode()[:400]}')


DB = 1
ACCOUNTS, ANALYTIC_EVENTS, FEEDBACK, INVOICES, ORDERS, PEOPLE, PRODUCTS, REVIEWS = 6, 7, 5, 8, 2, 1, 3, 4

NOMS = {  # questions d'exemple (id 0.65.5) -> nom FR (mêmes noms que projets/metabase-concepts)
    37: "Tendance Aerodynamic Copper Knife", 25: "Tous les abonnements en tableau", 22: "Note moyenne des produits",
    21: "Produits les plus vendus", 6: "Tunnel de commande", 31: "Tunnel de commande - modifié",
    3: "Satisfaction client par catégorie", 5: "Réponses à l'enquête client", 34: "Remises accordées par trimestre",
    29: "Tendance Enormous Wool Car", 26: "Tendance Heavy-Duty Silk Chair", 23: "Abonnement le plus récent",
    19: "Nombre de commandes", 16: "Nombre d'abonnements", 38: "Répartition de la valeur des commandes par catégorie",
    1: "Commandes + Personnes", 10: "Commandes par source et par trimestre", 24: "Commandes par catégorie de produit",
    36: "Commandes par source et par tranche d'âge", 35: "Commandes par source et par âge", 32: "Personnes avec âge",
    7: "Répartition des produits", 18: "Commandes par catégorie et par âge", 4: "Commandes par catégorie et par tranche d'âge",
    27: "Quantité vendue par trimestre", 9: "Chiffre d'affaires", 12: "Chiffre d'affaires et commandes dans le temps",
    13: "Chiffre d'affaires par catégorie de produit", 2: "Chiffre d'affaires par État",
    17: "Objectif de chiffre d'affaires du trimestre", 28: "Chiffre d'affaires par tranche d'âge",
    33: "Chiffre d'affaires par âge", 15: "Chiffre d'affaires par trimestre", 14: "Sièges des abonnements dans le temps",
    8: "Montant des commandes et remise accordée", 20: "Total des commandes par catégorie de produit",
    39: "Total des commandes ce trimestre", 30: "Clients uniques par mois", 11: "Parcours des utilisateurs",
}
DESCRIPTIONS = {
    21: "Liste ordonnée de nos produits les plus vendus",
    1: "Commandes d'exemple jointes aux produits",
    32: "Clients d'exemple, avec leur âge",
}

# --- métadonnées de la table Orders (page « En savoir plus sur cette table ») ---
ORDERS_META = {
    "description": "Commandes confirmées d'un produit par un client de Sample Company.",
    "points_of_interest": "Vraiment ? À vous de nous le dire !",
    "caveats": "Elle se joint aux tables Products et People grâce aux champs ID. Discount reste vide quand il n'y a pas de remise.",
}
CHAMPS_ORDERS = {  # nom de colonne -> description FR (les noms de colonnes restent en anglais)
    'ID': "Identifiant unique de la commande. Il apparaît aussi comme « numéro de facture » ou « numéro de confirmation » dans les e-mails et les écrans destinés aux clients.",
    'USER_ID': "Identifiant du client qui a passé la commande. Pour une commande passée par téléphone, il peut s'agir de l'employé qui l'a prise.",
    'PRODUCT_ID': "Identifiant du produit. C'est un identifiant interne, PAS la référence (SKU).",
    'SUBTOTAL': "Coût brut de la commande, hors taxes. Il peut différer du prix du produit à cause des promotions, avoirs, etc.",
    'TAX': "Montant des taxes locales et fédérales perçues sur l'achat. Les autres frais publics de certains produits sont comptés dans le sous-total.",
    'TOTAL': "Montant total facturé.",
    'DISCOUNT': "Montant de la remise.",
    'CREATED_AT': "Date et heure d'envoi de la commande.",
    'QUANTITY': "Nombre de produits achetés.",
}

# --- collection « Analyses d'utilisation » reconstituée (Pro/Enterprise dans l'original : « Metabase analytics ») ---
ANALYTICS_DASH = [
    ("Indicateurs Metabase", "Informations générales sur les personnes qui consultent et créent des tableaux de bord, des questions et plus encore"),
    ("Contenu le plus consulté", "Tableaux de bord, questions et tables les plus consultés de votre Metabase"),
    ("Vue d'ensemble d'une personne", "Les informations sur une personne de votre Metabase"),
    ("Vue d'ensemble d'un tableau de bord", "Performances, consultations, activité et plus encore pour un tableau de bord"),
    ("Vue d'ensemble d'une question", "Consultations, performances, activité et autres données pour une question"),
    ("Vue d'ensemble des performances", "Performances des questions, des tableaux de bord et des bases de données"),
    ("Contenu poussiéreux", "Tableaux de bord et questions que vous pourriez archiver"),
    ("Abonnements aux tableaux de bord et alertes", "Toutes vos notifications"),
]
ANALYTICS_MODELES = [  # (nom, description, table source)
    ("Journal des consultations", "Chaque ligne décrit la consultation d'une question, d'un modèle, d'une table ou d'un tableau de bord", ANALYTIC_EVENTS),
    ("Journal d'activité", "Ce qui s'est passé dans votre Metabase", ANALYTIC_EVENTS),
    ("Journal des requêtes", "Toutes les requêtes exécutées par Metabase, sur tous les tableaux de bord", ANALYTIC_EVENTS),
    ("Personnes", "Toutes les personnes qui ont un compte dans votre Metabase, y compris les comptes désactivés", PEOPLE),
    ("Contenu", "Tout le contenu de Metabase : questions, modèles, tableaux de bord, événements et collections", PRODUCTS),
    ("Abonnements aux tableaux de bord", "Les abonnements actifs, leurs créateurs et leurs destinataires", ACCOUNTS),
    ("Cartes de tableau de bord", "Toutes les cartes des tableaux de bord, y compris les cartes de texte", PRODUCTS),
    ("Alertes", "Toutes les alertes, actives et archivées", ACCOUNTS),
    ("Bases de données", "Informations sur vos bases de données connectées", PRODUCTS),
    ("Tables", "Informations sur les tables", PRODUCTS),
    ("Champs", "Informations sur les champs", PRODUCTS),
    ("Membres des groupes", "Les membres de chaque groupe d'utilisateurs", PEOPLE),
]


def q(table, **kw):
    return {"database": DB, "type": "query", "query": dict({"source-table": table}, **kw)}


def card(name, query, display='table', coll=None, typ='question', desc=None):
    b = {"name": name, "dataset_query": query, "display": display, "visualization_settings": {}, "collection_id": coll, "type": typ}
    if desc: b["description"] = desc
    return api('POST', '/card', b)['id']


def metadonnees_orders():
    api('PUT', f'/table/{ORDERS}', ORDERS_META)
    for f in api('GET', f'/table/{ORDERS}/query_metadata')['fields']:
        if f['name'] in CHAMPS_ORDERS:
            api('PUT', f"/field/{f['id']}", {"description": CHAMPS_ORDERS[f['name']], "display_name": f['display_name'],
                                            "semantic_type": f['semantic_type']})


# ------------------------------------------------------------------ --reset
if '--reset' in sys.argv:
    ids = json.load(open(ids_path))
    # « Produits les plus vendus » : épinglée puis vue en carte pendant la vidéo -> désépinglée, aperçu rétabli
    api('PUT', '/card/21', {"collection_position": None, "collection_preview": True, "archived": False})
    api('PUT', '/card/1', {"collection_position": 1})
    api('PUT', '/dashboard/1', {"collection_position": 2})
    # collections créées pendant une prise (palette « Nouvelle collection ») -> supprimées
    garder = set(ids['collections'])
    for c in api('GET', '/collection'):
        if isinstance(c['id'], int) and not c.get('personal_owner_id') and c['id'] not in garder and not c.get('type'):
            api('PUT', f"/collection/{c['id']}", {"archived": True})
    metadonnees_orders()
    print('reset ok'); sys.exit()

# ------------------------------------------------------------------ --perso (après nouvel_utilisateur.py)
if '--perso' in sys.argv:
    ids = json.load(open(ids_path))
    cfg = json.load(open(os.path.join(HERE, 'config.json')))
    email = open(os.environ.get('MB_FRESH', os.path.join(HERE, 'fresh_user.txt'))).read().strip()
    s2 = api('POST', '/session', {"username": email, "password": cfg['password']})['id']
    # modèle « Personnes » dans la collection personnelle du compte neuf (vu dans la palette et la page Modèles de l'original)
    moi = api('GET', '/user/current', session=s2)
    perso = api('GET', f"/collection/{moi['personal_collection_id']}", session=s2)['id']
    pm = api('POST', '/card', {"name": "Personnes", "dataset_query": q(PEOPLE), "display": "table", "visualization_settings": {},
                               "collection_id": perso, "type": "model", "description": "Un modèle"}, session=s2)['id']
    ids['perso_modele'] = pm
    json.dump(ids, open(ids_path, 'w'), ensure_ascii=False, indent=1)
    # « éléments récents » de la palette : ce sont des CONSULTATIONS (context=views), que l'API ne permet pas de créer ;
    # le scénario les obtient en visitant ids['recents'] dans le navigateur pendant la mise en place (avant anchor(0)).
    print('perso ok, modèle personnel', pm)
    sys.exit()

# ------------------------------------------------------------------ création (une fois)
exemples = [c for c in api('GET', '/collection') if c['name'] in ('Examples', 'Exemples')][0]['id']
api('PUT', f'/collection/{exemples}', {"name": "Exemples", "description": "Quelques exemples pour démarrer"})
for cid, nom in NOMS.items():
    api('PUT', f'/card/{cid}', {"name": nom, **({"description": DESCRIPTIONS[cid]} if cid in DESCRIPTIONS else {})})
api('PUT', '/card/32', {"type": "model"})          # « People with age » est un modèle dans l'original
api('PUT', '/dashboard/1', {"name": "Aperçu e-commerce", "description": "Vue d'ensemble des données d'exemple et de ventes fictives"})
metadonnees_orders()

ua = api('POST', '/collection', {"name": "Analyses d'utilisation", "parent_id": None,
                                 "description": "Vos données d'utilisation. Personnalisez ces questions et tableaux de bord en les dupliquant dans une autre collection."})['id']
perso_ua = api('POST', '/collection', {"name": "Rapports personnalisés", "parent_id": ua})['id']
for i, (nom, desc) in enumerate(ANALYTICS_DASH):   # épinglés : section « Tableaux de bord » de la collection
    d = api('POST', '/dashboard', {"name": nom, "description": desc, "collection_id": ua})
    api('PUT', f"/dashboard/{d['id']}", {"collection_position": i + 1})
modeles_ua = {}
for i, (nom, desc, table) in enumerate(ANALYTICS_MODELES):   # épinglés : section « Données utiles »
    modeles_ua[nom] = card(nom, q(table), coll=ua, typ='model', desc=desc)
    api('PUT', f"/card/{modeles_ua[nom]}", {"collection_position": len(ANALYTICS_DASH) + i + 1})
api('POST', '/search/force-reindex')   # sinon « Search Index not found » sur la page Modèles

ids = {"exemples": exemples, "analyses": ua, "rapports": perso_ua,
       "collections": [exemples, ua, perso_ua], "modeles_ua": modeles_ua,
       # récents de départ du compte neuf (du plus ancien au plus récent)
       "recents": [["table", FEEDBACK], ["table", INVOICES], ["card", 37], ["dataset", 32], ["card", 17]]}
json.dump(ids, open(ids_path, 'w'), ensure_ascii=False, indent=1)
print('création ok', ids)
