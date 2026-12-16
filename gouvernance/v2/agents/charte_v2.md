# Charte Metabase – Groupe Altaïr (référentiel de gouvernance v2)

## Organisation des collections
- Chaque **direction** a sa collection (rapports stratégiques) et accueille ses **services** en sous-collections.
- Chaque service a deux espaces : **Atelier du service** (travail partagé) et **Référentiel du service** (rapports stabilisés).
- Chaque espace (y compris Direction et « Donnée de référence transversale ») contient trois sous-collections :
  **Modèles** (jeux de données préparés), **Questions** (analyses et graphiques), **Métriques** (calculs réutilisables et documentés).
  Les tableaux de bord restent à la racine de leur espace.
- **Collection personnelle** : vos brouillons.
- **Donnée de référence transversale** : l'équipe data y publie des modèles réutilisables (ce que représente chaque ligne,
  fréquence de mise à jour, publics autorisés), et parfois des questions et métriques communes.

## Qui peut lire et modifier
| Rôle | Direction | Service | Atelier du service | Référentiel du service |
|---|---|---|---|---|
| Agent du service | Aucun | Lecture | Écriture | Lecture |
| Référent data du service | Aucun | Lecture | Écriture | Écriture |
| Directeur | Lecture | Aucun | Aucun | Aucun |
| Référent data de direction | Écriture | Lecture | Écriture | Écriture |
La collection Direction est réservée aux directeurs et aux référents data de la direction. Le rattachement administratif à une
direction ne donne aucun droit sur ses tableaux de bord.

## Responsabilités
- **Agent** : prépare ses analyses en privé et partage une copie dans l'Atelier. Tous les membres du service peuvent y modifier,
  déplacer ou supprimer un contenu.
- **Référent data du service** : organise l'Atelier avec les agents, choisit avec eux les rapports à stabiliser dans le Référentiel,
  conserve une version de travail modifiable dans l'Atelier.
- **Référent data de direction** : peut intervenir dans les deux espaces des services pour aider les équipes et préparer les synthèses ;
  publie les tableaux de bord stratégiques dans Direction. Son droit d'écriture ne crée aucune étape de validation supplémentaire.
- **Avant publication** : publier les questions nécessaires dans un espace lisible par les directeurs et tester toutes les cartes avec
  leur profil. Éviter les dépendances à un brouillon privé ou à un atelier fermé.

## Données
Vous n'interrogez que les sources de votre service (éditeur graphique). Les directions ont des vues de synthèse.
