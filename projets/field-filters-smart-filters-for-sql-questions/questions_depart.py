"""Questions présentes au début de l'original (noms traduits), recréées à chaque --reset (voir preparer_donnees.py)."""
import uuid

SQL_BASE = """SELECT
  date_trunc ('week', created_at) AS week,
  count(*) AS ct
FROM
  products
GROUP BY
  week;"""

SQL_FILTRES = """SELECT
  date_trunc ('week', created_at) AS week,
  count(*) AS ct
FROM
  products
WHERE
  {{category}} AND {{date_range}}
GROUP BY
  week;"""

VIS = {"graph.dimensions": ["week"], "graph.metrics": ["ct"], "line.marker_enabled": False, "version": 2}


def tag(nom, libelle, champ, widget):
    return {"id": str(uuid.uuid4()), "name": nom, "display-name": libelle, "type": "dimension",
            "dimension": ["field", champ, None], "widget-type": widget, "default": None, "options": None}


def carte(api, ids, nom, sql, tags=None):
    tags = tags or {}
    params = [{"id": t["id"], "type": t["widget-type"], "target": ["dimension", ["template-tag", t["name"]]],
               "name": t["display-name"], "slug": t["name"]} for t in tags.values()]
    return api('POST', '/card', {"name": nom, "display": "line", "visualization_settings": VIS, "collection_id": None,
                                 "parameters": params,
                                 "dataset_query": {"database": ids['db'], "type": "native",
                                                   "native": {"query": sql, "template-tags": tags}}})['id']


def creer(api, ids):
    ch = ids['champs']
    tags = {"category": tag("category", "Catégorie de produit", ch['PRODUCTS.CATEGORY'], "string/="),
            "date_range": tag("date_range", "Plage de dates", ch['PRODUCTS.CREATED_AT'], "date/all-options")}
    q_filtres = carte(api, ids, "Question SQL avec filtres - Nombre de produits créés par semaine", SQL_FILTRES, tags)
    q_base = carte(api, ids, "Exemple SQL - Produits créés par semaine", SQL_BASE)
    return {"q_filtres": q_filtres, "q_base": q_base}
