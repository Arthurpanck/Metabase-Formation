# Avancé – Metabot et SQL

- **Fichier** : `avance-metabot-sql.mp4` (1920×1080, 30 i/s, −16 LUFS, voix Clémence, thème clair)
- **Durée** : 3:00
- **Projet** : `projets/metabot-sql-avance/` (création originale, Metabot réellement connecté)
- **Playlist** : Avancé. **Position conseillée** : à la place des actuelles Avancé 09 (« Metabot, l'assistant IA de
  Metabase : questions, graphiques et SQL ») et 10 (« Générer du SQL avec l'IA dans Metabase, même en auto-hébergé »), qu'elle
  fusionne et remplace : rang 09, les suivantes remontent d'un cran. Prérequis : l'éditeur SQL et les variables SQL (Avancé 02 et 03).
- **Retiré par rapport aux anciennes 09 et 10** : toute la section Admin (connexion du fournisseur d'IA, choix du modèle),
  la partie « questions et graphiques » (passée dans `debutant-metabot-assistant.mp4`), toute mention d'édition ou d'hébergement.

## Titre YouTube
Metabot et SQL dans Metabase : générer, corriger, expliquer

## Description (prête à coller)
```text
Dans l'éditeur SQL de Metabase, Metabot écrit, modifie, corrige et explique vos requêtes. Rien n'est exécuté sans vous : vous relisez les différences, puis vous acceptez.

Dans cette vidéo :
• Générer une requête depuis une invite (Ctrl + Shift + i) en citant une table avec @
• Relire la proposition, l'accepter et l'exécuter
• Modifier une requête existante : ajouter le panier moyen, différences en rouge et vert
• Faire expliquer une requête étape par étape dans le chat (Ctrl+E)
• Transformer une valeur fixe en variable SQL, puis changer d'année
• Corriger une erreur avec « Laissez Metabot le corriger »

À voir avant : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02) ; « Paramètres SQL dans Metabase : variables, listes, filtres facultatifs » (Avancé, n° 03)
Pour débuter avec Metabot sans SQL : « Metabot dans Metabase : l'assistant IA qui prend le relais » (playlist Débutant)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/ai/metabot

#Metabase #SQL #IA #Metabot
```

## Plan minuté
| Temps | Passage |
|---|---|
| 0:00 | Carte animée : « Metabot et SQL », 4 verbes, deux façons de lui parler (Ctrl + Shift + I, Ctrl + E), « Rien n'est exécuté sans vous » |
| 0:27 | « Nouveau » → « Requête SQL » ; Ctrl + Shift + I ; « @ » → table Commandes |
| 0:45 | Invite : chiffre d'affaires et nombre de commandes par catégorie de produit en 2026 → proposition en vert (jointure Produits) → accepter, exécuter |
| 1:13 | Modifier : « ajoute le panier moyen » → différences rouge/vert → accepter, exécuter |
| 1:34 | Chat : « Explique cette requête simplement, étape par étape » |
| 1:51 | Chat : année remplacée par la variable `{{annee}}` → type « Nombre » → champ « Annee » → 2027 → exécuter |
| 2:13 | Requête fautive (catégorie absente de la table des commandes) → erreur → « Laissez Metabot le corriger » → jointure ajoutée → exécuter |
| 2:39 | Récapitulatif ; fondu vers le logo |

## Écarts connus
- SQL proposé par l'IA réelle : alias, mise en forme et façon d'écrire la variable varient d'une prise à l'autre (prise
  livrée : `CAST(STRFTIME('%Y', o."CREATED_AT") AS INTEGER) = {{annee}}` ; le type de la variable est réglé sur « Nombre »,
  comme le conseille sa réponse).
- La requête fautive remplace la précédente dans le même éditeur (« je remplace la requête ») ; le message d'erreur SQLite
  est en anglais (« no such column: CATEGORY »).
- Le panneau « Variables et paramètres » s'ouvre de lui-même quand la variable apparaît.
- « Sample Database » et noms physiques des tables (ORDERS, PRODUCTS) dans le code et le panneau de référence.
- Le chat cite des noms techniques (ORDERS, CREATED_AT) : texte de l'IA, non repris par la voix.
- Raccourci « (Ctrl + enter) » sous l'éditeur et x-rays anglais de la base d'exemple : textes de Metabase.
