# Débutant – Metabot, votre assistant pour prendre en main Metabase

- **Fichier** : `debutant-metabot-assistant.mp4` (1920×1080, 30 i/s, −16 LUFS, voix Clémence, thème clair)
- **Durée** : 2:45
- **Projet** : `projets/metabot-debutant/` (création originale, Metabot réellement connecté)
- **Playlist** : Débutant. **Position conseillée** : en fin de playlist, juste avant « Raccourcis clavier Metabase : aller
  plus vite partout » (actuel Débutant 25), une fois tous les concepts vus pour de vrai (questions, filtres, résumés,
  graphiques, tableaux de bord). Metabot y arrive « en sauveur ». La colonne personnalisée n'est enseignée qu'en
  Intermédiaire (03) : ici, elle est présentée comme « ce que Metabot écrit à votre place, que vous pouvez relire », sans
  prérequis. Si la playlist Débutant a été réordonnée depuis, garder la règle : après le dernier chapitre « concepts »,
  avant les bonus.
- **Remplace** : la partie « questions et graphiques » de l'ancienne Avancé 09 (la partie SQL part dans
  `avance-metabot-sql.mp4`).

## Titre YouTube
Metabot dans Metabase : l'assistant IA qui prend le relais

## Description (prête à coller)
```text
Vous bloquez sur une tâche dans Metabase ? Metabot, l'assistant IA intégré, prend le relais : vous décrivez ce que vous voulez avec vos mots, il le fait, là où vous êtes.

Dans cette vidéo :
• Ouvrir Metabot (Ctrl+E) depuis l'accueil
• Découvrir les données disponibles et par où commencer
• « Comment je fais pour… ? » : Metabot crée le graphique, puis l'Éditeur montre ses étapes
• Dans l'éditeur graphique : un regroupement auquel on n'aurait pas pensé, puis un filtre
• Une colonne personnalisée avec une condition sur des dates, et sa formule
• Changer de graphique en le demandant
• Le bon réflexe : vérifier les résultats

À voir avant : « Poser une question dans Metabase avec l'éditeur graphique » (Débutant, n° 05) ; « Résumer des données dans Metabase : nombre, somme, cumul, par date » (Débutant, n° 07)
Vidéo suivante conseillée : « Raccourcis clavier Metabase : aller plus vite partout » (Débutant, n° 25)
Pour le SQL : « Metabot et SQL dans Metabase : générer, corriger, expliquer » (playlist Avancé)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/ai/metabot

#Metabase #IA #Metabot #AnalyseDeDonnées
```

## Plan minuté
| Temps | Passage |
|---|---|
| 0:00 | Carte animée : titre, « Il prend le relais quand vous bloquez », 5 capacités, « Là où vous êtes » |
| 0:26 | Ouvrir Metabot : bouton à côté de la recherche, ou Ctrl + E |
| 0:33 | Q1 « Je débute… quelles données puis-je explorer ici, et par où commencer ? » |
| 0:46 | Q2 « Comment je fais pour voir le nombre de commandes par mois ? » → graphique |
| 0:56 | « Éditeur » : la table Commandes, puis Résumer : Nombre par Date de commande : Mois |
| 1:06 | Depuis l'éditeur : « ajoute un regroupement utile » → source des clients (autre table) |
| 1:21 | Filtre demandé : commandes de plus de 100 $ ; « Éditeur » : filtre et regroupement |
| 1:33 | Colonne personnalisée « Type de client » (Fidèle / Nouveau selon l'ancienneté) ; clic sur la colonne : formule |
| 2:08 | « Une courbe par type de client » |
| 2:20 | « Metabot n'est pas parfait. Vérifiez les résultats. » |
| 2:28 | Récapitulatif en 3 étapes, renvoi vers la playlist Avancé ; fondu vers le logo |

## Écarts connus
- Réponses de l'IA réelles : leur texte et certains choix (formule `datetimeAdd` ou `datetimeDiff`, sources des clients)
  varient d'une prise à l'autre ; la voix ne les cite pas mot pour mot.
- Metabot ne répond pas aux questions « comment fonctionne Metabase ? » (pas d'accès à la documentation) : la vidéo montre
  qu'il fait la tâche et que l'« Éditeur » permet d'apprendre comment. Il ne sait pas non plus empiler des barres (d'où les courbes).
- Ses réponses citent des noms techniques (ORDERS, PEOPLE, USER_ID) à côté des noms français.
- « Sample Database » (base d'exemple : l'API refuse de la renommer) et dates au format de Metabase (« janvier 2027 »).
- Le graphique du regroupement par source (5 courbes × 49 mois dans la prise livrée) est dense : il illustre l'idée, pas la lecture fine.
- Infobulle « Ctrl+clic pour ouvrir dans un nouvel onglet » au survol de la table dans l'éditeur (≈ 1 s, 1:01).
- Saut des commandes de plus de 100 $ en janvier 2027 : propriété des données d'exemple.
