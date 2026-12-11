#!/usr/bin/env python3
"""Écrit fiche.json (intégration dans la playlist Intermédiaire) avec les durées mesurées des fichiers livrés."""
import json, os, subprocess
ICI = os.path.dirname(os.path.abspath(__file__))
TITRE = "Jointures Metabase : relier plusieurs tables et choisir le bon type"
N = TITRE.replace(' : ', ' - ')
d = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(ICI, f)], capture_output=True, text=True).stdout)
dh, ds = d(N + '.mp4'), d(N + ' (sans habillage).mp4')
mmss = lambda s: f"{int(round(s)) // 60}:{int(round(s)) % 60:02d}"
fiche = {
 "titre": TITRE,
 "titre_miniature": "Les jointures\ndans Metabase",
 "playlist": "Intermédiaire",
 "rang_actuel": 5,
 "rang_propose": 5,
 "rang_justification": "Rang 5 inchangé : après les expressions personnalisées (01-04), dont la partie « Pour aller plus loin » se sert (concat), et avant « Modèles Metabase » (07 aujourd'hui), qui réutilise les jointures. La vidéo absorbe l'Intermédiaire 6 « Jointure sur une expression personnalisée dans Metabase » (sa prise et sa voix forment la partie « Pour aller plus loin ») : la 6 disparaît et les vidéos suivantes remontent d'un cran (07 → 06, 08 → 07, … 18 → 17).",
 "description": (
  "Pourquoi a-t-on si souvent besoin d'une jointure ? Parce que les données d'une entreprise sont réparties entre plusieurs outils, chacun avec sa table. "
  "Comprenez comment une jointure les relie grâce à une clé commune, faites-la dans Metabase pour obtenir un chiffre qu'aucune table ne donnait seule, puis choisissez le bon type de jointure.\n\n"
  "Dans cette vidéo :\n"
  "• Pourquoi joindre : ventes, clients, produits… chaque outil a sa propre table\n"
  "• Le principe : une clé commune, les lignes mises en correspondance, les colonnes de l'autre table ramenées à côté\n"
  "• Une bonne clé : présente des deux côtés, des valeurs qui se correspondent, idéalement un identifiant unique\n"
  "• Dans Metabase : « Joindre des données » entre Commandes et Produits, sur « ID produit »\n"
  "• Le chiffre d'affaires par catégorie de produit : impossible avec une seule des deux tables\n"
  "• Les types de jointure : externe gauche, interne, externe droite, externe complète\n"
  "• Lignes sans correspondance : ce que chaque type garde et ce qui reste vide\n"
  "• Changer le type de jointure dans l'éditeur et comparer les résultats\n"
  "• Quelle jointure choisir selon ce que vous voulez garder\n"
  "• Pour aller plus loin : sans identifiant commun, fabriquer la clé avec une expression personnalisée (concat du prénom et du nom)\n\n"
  "À voir avant : « Expressions personnalisées Metabase : colonnes, filtres, agrégations » (Intermédiaire, n° 01)\n"
  "Vidéo suivante conseillée : « Modèles Metabase : une source unique de vérité pour vos questions » (Intermédiaire, n° 06 après renumérotation)\n\n"
  "Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/questions/query-builder/join\n"
  "\n"
  "#Metabase #Jointure #AnalyseDeDonnées"),
 "hashtags": ["#Metabase", "#Jointure", "#AnalyseDeDonnées"],
 "documentation": ["https://www.metabase.com/docs/latest/questions/query-builder/join"],
 "prerequis": ["Expressions personnalisées Metabase : colonnes, filtres, agrégations"],
 "pourquoi_ici": "Après les calculs sur une seule table (01-04), on apprend à réunir plusieurs tables : la notion de base pour croiser ventes, clients et produits, que les modèles (vidéo suivante) industrialisent.",
 "version_metabase": "0.65.6.1 (fr) pour la démonstration nouvelle et celle des 4 types ; 0.65.6.2 pour la partie reprise de l'Intermédiaire 6",
 "pro_enterprise": False,
 "remplace": [
  "videos_fr_entreprise/2-intermediaire/05 - Comprendre ce qu'est une jointure - de RECHERCHEX à la base de données.mp4",
  "videos_fr_entreprise/2-intermediaire/06 - Jointure sur une expression personnalisée dans Metabase.mp4"],
 "fichier_propose": f"2-intermediaire/05 - {N}.mp4",
 "duree": mmss(dh), "duree_s": round(dh, 2), "duree_sans_habillage_s": round(ds, 2),
 "fichier_livre": N + '.mp4', "fichier_sans_habillage": N + ' (sans habillage).mp4', "miniature": N + ' - miniature.png',
}
json.dump(fiche, open(os.path.join(ICI, 'fiche.json'), 'w'), ensure_ascii=False, indent=1)
print(fiche['duree'], len(TITRE), 'caractères')
