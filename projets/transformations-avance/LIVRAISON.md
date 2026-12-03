# Avancé - Transformations Metabase (fusion des vidéos 14 et 15)

Fichier : `avance-transformations.mp4` (3:02, 182,2 s, 1920×1080, 30 i/s, voix Clémence, sans sous-titres incrustés ;
sous-titres prêts dans `projets/transformations-avance/sous_titres_fr.json`), −16,3 LUFS. Projet : `projets/transformations-avance/`.

## Titre YouTube

Transformations Metabase - créer, enchaîner, planifier, accélérer

## Playlist et position conseillées

Playlist **Avancé**, **n° 11** (après « Générer du SQL avec l'IA dans Metabase, même en auto-hébergé », n° 10), en
remplacement des deux vidéos actuelles 14 (« Transformations Metabase : un pipeline de données en SQL ou Python ») et
15 (« Transformations Metabase : index, données en retard, réexécution »), qui sont à retirer de la playlist.
C'est désormais la vidéo de référence sur les transformations (la vidéo « Studio de données » n'est plus dans la playlist).

## Description (prête à coller)

```text
Les transformations Metabase de A à Z : une requête SQL que Metabase exécute pour écrire une vraie table dans votre base, puis l'enchaîner, la planifier et l'accélérer.

Dans cette vidéo :
• Ce qu'est une transformation, et la différence avec une question ou un modèle
• Créer une transformation SQL dans le Studio de données, avec une variable de type « Table »
• L'exécuter, ouvrir la table produite et l'utiliser dans une question
• Enchaîner deux transformations : Metabase repère la dépendance et les exécute dans le bon ordre
• Planifier avec un tag et le « Job quotidien »
• Accélérer : créer un index, rendre la transformation incrémentale (fenêtre de lookback, clé de fusion)

À voir avant : « Paramètres SQL dans Metabase : variables, listes, filtres facultatifs » (Avancé, n° 03)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/data-modeling/transforms/transforms-overview

#Metabase #DataEngineering #SQL #ETL
```

## Plan minuté

| Début | Partie |
| --- | --- |
| 0:00 | Carte de titre : une requête que Metabase exécute et qui écrit une vraie table ; différence avec une question ou un modèle |
| 0:16 | Studio de données → « Transformation des données » → « Nouveau » → « Requête SQL » |
| 0:27 | Requête collée, source `{{orders}}` déclarée comme variable de type « Table », aperçu |
| 0:46 | « Sauvegarder » : nom « Commandes nettoyées », table `commandes_nettoyees` |
| 0:53 | « Exécuter maintenant », puis la table produite ouverte depuis « Paramètres » |
| 1:11 | Utilisée dans une question : « Résumer » par catégorie |
| 1:19 | Enchaîner : « Ventes par jour » lit `commandes_nettoyees` ; exécuter aussi les transformations en amont, dans le bon ordre |
| 1:40 | Planifier : tag « quotidien », onglet « Exécutions », « Job quotidien » à 6:00, ordre des dépendances |
| 1:58 | Index : « Créer un index » (B-Tree, date de commande), « En attente » puis « Réussi » après exécution |
| 2:21 | Transformation incrémentale : champ à vérifier, fenêtre de lookback de 3 jours, clé de fusion |
| 2:50 | Carte « En résumé », puis logo Metabase |

## Écarts connus

- Thème clair, Metabase actuel (v0.65.8) : refilmé entièrement ; données = commandes et produits de la base d'exemple
  (au lieu des comptes/événements de la 14 et des pizzas de la 15).
- Retirés (sans mention) : transformations Python, graphe de dépendances, Metabot, pages « Passer à Pro », outils du Studio
  marqués d'une gemme, outils du Studio et écran de fin de l'ancienne 14 (au-delà de 2:15), interrupteur « Transformations »
  des réglages du Studio (fin de l'ancienne 15).
- « Commandes nettoyées » reçoit le tag « quotidien » hors champ ; la voix le dit.
- Interface : deux onglets s'appellent « Exécutions » (traduction officielle des jobs et de l'historique) ; libellés de
  Metabase en anglais ou mal traduits laissés tels quels : en-têtes de colonnes des données (Created At, Category…),
  « Nombre par Category », dates « décembre 2, 2026, 6:05 PM », « Affichage des 2,000 lignes premiers », heure « 6:00 AM GMT ».
- Le nom de table proposé par Metabase à partir du nom (encodé, « commandes_nettoy%C3%A9es ») est masqué jusqu'à la saisie.
- La voix dit « la date de commande » quand l'écran affiche « Created At ».
- Quelques blancs entre répliques de 0,6 à 0,75 s (silences de fin des clips).
