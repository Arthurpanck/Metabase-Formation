# Avancé 01 — Comment Metabase interroge votre base (refonte de décembre 2026)

Vidéo : [`avance-01-comment-metabase-interroge.mp4`](avance-01-comment-metabase-interroge.mp4) — **6:45** (404,7 s ; avant : 7:12, 431,9 s), 1920×1080, 30 i/s, −16,3 LUFS, voix Clémence.
Remplace : `3-avance/01 - Comment Metabase interroge votre base - SQL, synchronisation, cache.mp4`.
Projet : `projets/how-metabase-works-with-your-database/` (sous-dossier `refonte/` ; retour d'expérience dans `RETEX_session.md`).

## Playlist et position conseillées

Playlist **Avancé**, position **01** (inchangée). Elle prépare maintenant aussi les n° 13 « Studio de données » et 14 « Transformations ».

## Titre YouTube

```text
Comment Metabase interroge votre base - SQL, cache, modèles et transformations
```

Nom de fichier proposé pour la playlist : `01 - Comment Metabase interroge votre base - SQL, cache, modèles et transformations.mp4`.

## Description (prête à coller)

```text
Ce qui se passe entre Metabase et votre base : requêtes SQL ou graphiques, synchronisation, analyse, base de l'application, cache, et la différence entre modèles et transformations.

Dans cette vidéo :
• Metabase envoie la requête, votre base l'exécute : vos données restent chez vous
• Pourquoi une requête SQL est une boîte noire pour Metabase
• Ce que permet l'éditeur graphique, traduit en SQL
• Synchronisation et analyse : d'où viennent les métadonnées
• La base de l'application et la mise en cache
• Modèle ou transformation : une vue recalculée dans Metabase, ou une vraie table écrite dans votre base
• Exécuter une transformation dans le Studio de données, et quand choisir l'un ou l'autre (ou les deux)

À voir avant : « Modèles Metabase : une source de données propre et réutilisable » (Intermédiaire, n° 09)
Vidéo suivante conseillée : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02)
Pour aller plus loin : « Transformations Metabase : un pipeline de données en SQL ou Python » (Avancé, n° 14)

Documentation Metabase (en anglais) : https://www.metabase.com/docs/latest/databases/sync-scan

#Metabase #SQL #BaseDeDonnées #DataEngineering
```

## Plan minuté

| Instant | Passage |
| --- | --- |
| 0:00 | Metabase, couche visuelle posée sur votre base : la requête part, les résultats reviennent |
| 0:41 | Deux façons de créer une requête : SQL et éditeur graphique |
| 0:52 | Le SQL, une boîte noire pour Metabase (éditeur SQL filmé) |
| 1:24 | L'éditeur graphique : briques, « Voir ces enregistrements », calendrier, graphique automatique, « Afficher le SQL » |
| 2:21 | Comment Metabase connaît vos colonnes : synchronisation et analyse |
| 3:11 | La base de l'application |
| 3:49 | La mise en cache |
| 4:51 | Modèles et transformations : le modèle dans Metabase (passage filmé « Orders + People ») |
| 5:08 | Sur le schéma : le modèle vit dans Metabase, ne stocke rien, est recalculé à chaque requête (une vue) |
| 5:29 | La transformation écrit une vraie table dans votre base ; à la demande, planifiée, incrémentale |
| 5:44 | Démonstration : transformation « Ventes mensuelles » dans le Studio de données, « Exécuter maintenant », table `ventes_mensuelles` lue par une question |
| 6:03 | Les questions lisent une table déjà calculée |
| 6:09 | Lequel choisir ? Tableau comparatif dessiné |
| 6:24 | Les deux ensemble : transformation → table → modèle |
| 6:32 | Conclusion, puis animation de fin commune |

## Ce qui a changé

1. **Blancs resserrés, sans précipiter** : 51 coupes sur image fixe (image identique de part et d'autre, contrôlée bloc par bloc), soit ≈ 74 s retirées avant la nouvelle partie ; pauses entre phrases ramenées à 0,6 s (médiane 0,68 s) ; après chaque élément qui apparaît, au moins 0,5 s d'image fixe est gardée pour le lire. Les tracés du schéma gardent leur tempo, sauf 4 tracés de plus de 3 s sans voix, légèrement accélérés (×1,5 au plus) ; les gestes dans Metabase ne sont jamais accélérés.
2. **Intonations** : 7 répliques régénérées (une génération chacune), voir le tableau ci-dessous.
3. **Nouvelle partie « modèles vs transformations »** (≈ 1 min 40) sur le même schéma lumineux (même page d'animation, mêmes traits et couleurs : rose = modèle, jaune = transformation), avec un passage réellement filmé en mode clair dans le Studio de données (transformation exécutée pour de vrai sur un entrepôt PostgreSQL, table produite puis ouverte dans une question), un tableau comparatif dessiné et le schéma « transformation → table → modèle ».
4. **La « persistance des modèles » est retirée** : elle brouillait justement la distinction demandée (un modèle persisté est écrit dans la base). Le modèle est présenté comme calculé à la demande, la transformation comme ce qui écrit une table.
5. **Fin** : plus de silence ; coupe 0,9 s après « À bientôt ! » puis animation commune (`ajouter_fin.py`).

### Répliques régénérées

| Id | Avant | Après | Pourquoi |
| --- | --- | --- | --- |
| R5 | « Et vous pouvez voir ce SQL avec « Afficher le SQL ». » | « Ce SQL, vous le voyez avec « Afficher le SQL ». » | débit très lent, « avec » étiré avant le libellé cité |
| R1 | « Et comme, contrairement au SQL, Metabase comprend toute la requête, il peut déployer toute sa magie. » | « Comme Metabase comprend toute la requête, il peut déployer toute sa magie. » | phrase cassée en deux, 2ᵉ moitié beaucoup plus grave |
| R2 | « Vous vous demandez sans doute : comment Metabase sait-il… s'il ne stocke pas les données ? » | « Mais alors, comment Metabase sait-il qu'une colonne est une date, ou quelles catégories elle contient, sans stocker vos données ? » | question bancale lue d'un trait |
| R3 | « Mais si vous hébergez Metabase vous-même, prévoyez une base séparée… » | « En production, prévoyez une base séparée pour l'application, de préférence Postgres. » | commençait par « Mais » (reste d'une phrase coupée sur l'offre Cloud) |
| R4 | « Une fois que Metabase a synchronisé et analysé votre base, et rangé… quand vous créez une question dans l'éditeur, [5 s] il sait… » | « Ainsi, quand vous créez une question dans l'éditeur, Metabase sait déjà qu'une colonne est une date, grâce à la base de l'application. » | phrase très longue, milieu précipité puis 5 s de silence |
| R7 | « Dernier point : la persistance des modèles. » | « Dernier point, essentiel : les modèles et les transformations. » | nouvelle fin |
| R6 | « Les modèles sont des jeux de données dérivés… déjà jointes et calculées… » | « Un modèle, c'est une question enregistrée, faite dans l'éditeur ou en SQL, qui sert de source propre et réutilisable : vos collègues bâtissent leurs questions dessus, comme sur une table. » | « déjà calculées » contredisait « recalculé à chaque requête » |

## Écarts connus

- Des pauses de 1,5 à 3 s restent là où un élément du schéma se dessine ou où le curseur agit dans Metabase (temps de lecture voulu) ; aucune coupe n'est faite pendant un mouvement.
- Passage Studio de données : les entrées marquées d'un diamant (fonctions non disponibles chez nous) et « Data actions » (non traduit) sont masquées dans la barre latérale ; dates de la table au format « avril 1, 2025 » (format de Metabase en français) ; titre « Ventes Mensuelles » (nom d'affichage généré par Metabase).
- L'exécution réelle de la transformation (≈ 5 s) est un peu resserrée au montage pour tomber sur la voix ; le chargement de la table (« Chargement… ») est retiré.
- Les tracés de la nouvelle partie ont été filmés au ralenti ×6 puis remis à vitesse normale (le navigateur ne peignait le schéma qu'à ≈ 5 i/s en temps réel).
- « Ainsi, quand vous créez une question… » suit la phrase sur Postgres : le « Ainsi » renvoie à la synchronisation expliquée juste avant (pas régénéré pour ne pas dépenser une prise de plus).
- Données de la démonstration : copie des tables Orders et Products de la base d'exemple dans un PostgreSQL local nommé « Entrepôt de données ».
- « Postgres » est prononcé à la française (« Postgrès »).

## Contrôle qualité

Sous-agent QA (Opus, effort élevé) sur la 1ʳᵉ version : aucun bloquant ; 69 coupes et 8 zones accélérées mesurées sans
saut visible, voix sans mot tronqué ni chevauchement, propos modèle / transformation jugé exact, aucune mention interdite.
Corrigé ensuite : tracés de la nouvelle partie saccadés (prise refaite au ralenti), flash vide au raccord, pauses aux
raccords du Studio, chargement de la table, pause R3 → R4, « calculée à l'avance », table reliée à la base, crêtes des
nouvelles voix (−1,4 dBFS au maximum sur toute la vidéo). Vérifié après correction : raccord net, tracés à 30 i/s,
transcription complète de la nouvelle partie, −16,4 LUFS. Puis, à la demande de la session chef (rythme trop serré avec 95 s coupées), respiration rendue : pauses 0,6 s, temps de lecture après chaque tracé, accélération limitée (6:23 → 6:45).
