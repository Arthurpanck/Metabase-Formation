# Playlists YouTube : titres, miniatures et descriptions

Miniatures 1280×720 (format YouTube) dans ce dossier : `1-debutant.png`, `2-intermediaire.png`, `3-avance.png`
(versions 2560×1440 : `*_2560.png`), produites par `node generer.js`. Chaque playlist a son propre design, avec les
logos Metabase (officiel) et Métropole de Lyon (`logo_metropole_lyon.svg`, version 2022) :

- **Débutant** (fond clair, bleu) : un vrai tableau de bord Metabase FR, la bulle « Sans SQL » et le parcours en
  5 étapes de la playlist (poser une question → filtrer, résumer → choisir le graphique → tableau de bord → partager).
- **Intermédiaire** (lavande, violet) : mosaïque en perspective de 4 captures de la playlist (jointure, carte
  arborescente, graphique complexe, carte géographique) reliées par le symbole de jointure ⋈, et les thèmes en étiquettes.
- **Avancé** (fond sombre) : un éditeur SQL avec une CTE, des variables `{{…}}` et un filtre facultatif `[[ … ]]`,
  et la syntaxe Metabase en étiquettes ; logo de la Métropole sur un cartouche blanc.

Nombre de vidéos et durées : ceux de [../../PLAYLISTS.md](../../PLAYLISTS.md) au 14 décembre 2026 (28 vidéos, 1 h 37 ;
21 vidéos, 1 h 29 ; 10 vidéos, 50 min). À mettre à jour dans `generer.js` si les playlists changent.

## 1. Tutoriel Metabase débutant

Titre de la playlist : `Tutoriel Metabase débutant : les bases, sans SQL`

```text
Vous découvrez Metabase ? Cette playlist vous apprend à poser vos questions aux données, à construire des graphiques et des tableaux de bord, puis à les partager, sans écrire une ligne de SQL.

28 vidéos courtes (1 h 37 au total), à suivre dans l'ordre : chacune ne s'appuie que sur ce qui a été vu avant.

Au programme :
• Metabase en 3 minutes, puis les concepts clés : questions, tableaux de bord, collections
• Poser une question avec l'éditeur graphique, filtrer, résumer (nombre, somme, cumul, par date)
• Comprendre les types de colonnes, importer et préparer un fichier Excel ou CSV
• Choisir le bon graphique, puis créer et personnaliser barres, anneaux et camemberts, tableaux croisés et cartes d'indicateurs
• Construire un tableau de bord (cartes, texte, onglets, export PDF) et le filtrer : les 7 types de filtres, à 3 niveaux
• Partager : export Excel ou CSV, abonnement par e-mail avec PDF, alertes, collections et droits
• Rédiger un rapport avec les documents Metabase et se faire aider par Metabot, l'assistant IA
• Retrouver ses données (recherche, palette, collections) et aller plus vite avec les raccourcis clavier

Pour qui ? Toute personne qui consulte ou produit des chiffres : aucun prérequis, aucun SQL.

Ensuite : la playlist « Tutoriel Metabase intermédiaire » (expressions, jointures, modèles, métriques, tableaux de bord interactifs).

Vidéos en français, interface Metabase en français.
Documentation officielle (en anglais) : https://www.metabase.com/docs/latest/

#Metabase #TutorielMetabase #BusinessIntelligence #TableauDeBord #DataViz #Formation
```

## 2. Tutoriel Metabase intermédiaire

Titre de la playlist : `Tutoriel Metabase intermédiaire : devenir un analyste autonome`

```text
Vous savez poser une question et construire un tableau de bord dans Metabase ? Passez au niveau supérieur : calculs, jointures, modèles et métriques, visualisations avancées et tableaux de bord vraiment interactifs.

21 vidéos (1 h 29 au total), à suivre dans l'ordre, toujours sans SQL.

Au programme :
• Expressions personnalisées : colonnes calculées, filtres et agrégations, l'éditeur et ses fonctions
• Conditions avec if et case, réutiliser ses agrégations (le meilleur mois de chaque année)
• Jointures : relier plusieurs tables et choisir le bon type
• La couche sémantique : modèles (une source unique de vérité), leurs métadonnées, et les métriques (un calcul officiel, défini une fois)
• Réglages avancés : infobulles personnalisées, mettre une barre en valeur, comparer une année sur l'autre avec Offset
• Visualisations spécialisées : cartes géographiques, Sankey, carte arborescente, boîte à moustaches, graphique complexe
• Tableaux de bord interactifs : filtrage croisé, filtres liés, navigation d'une liste vers une fiche détaillée
• Expliquer les chiffres : événements sur les graphiques, mode Recherche de l'IA
• Garder l'esprit critique : 6 pièges des graphiques trompeurs et comment les corriger

Pour qui ? Les utilisateurs qui ont suivi la playlist « Tutoriel Metabase débutant », ou qui en maîtrisent déjà les bases.

Ensuite : la playlist « Tutoriel Metabase avancé » (SQL, paramètres, extraits et transformations).

Vidéos en français, interface Metabase en français.
Documentation officielle (en anglais) : https://www.metabase.com/docs/latest/

#Metabase #TutorielMetabase #AnalyseDeDonnées #BusinessIntelligence #DataViz #Formation
```

## 3. Tutoriel Metabase avancé

Titre de la playlist : `Tutoriel Metabase avancé : SQL, paramètres et transformations`

```text
Pour les analystes qui écrivent du SQL et pour l'équipe data : comprendre comment Metabase dialogue avec votre base, écrire des requêtes paramétrées, les brancher sur des tableaux de bord et produire de vraies tables avec les transformations.

10 vidéos (50 min au total), à suivre dans l'ordre.

Au programme :
• Comment Metabase interroge votre base : SQL généré, synchronisation, cache, modèles et transformations
• L'éditeur SQL : écrire et visualiser sa première requête
• Les briques du SQL (WHERE, GROUP BY, JOIN, CASE WHEN), l'ordre des clauses, les CTE et la méthode pour découper une requête
• Les variables SQL : filtres de champ, regroupement temporel, paramètres simples, listes, filtres facultatifs
• Relier un filtre de tableau de bord à une question SQL
• Les extraits SQL : écrire une fois, réutiliser partout
• Metabot et le SQL : générer, corriger et expliquer une requête
• Les transformations : créer, enchaîner, planifier et accélérer de vraies tables dans la base

Pour qui ? Les analystes à l'aise avec l'éditeur graphique (playlists débutant et intermédiaire) qui veulent passer au SQL, et les équipes data qui administrent Metabase.

Vidéos en français, interface Metabase en français.
Documentation officielle (en anglais) : https://www.metabase.com/docs/latest/

#Metabase #TutorielMetabase #SQL #BusinessIntelligence #DataEngineering #Formation
```

## Régénérer

```bash
cd videos_fr_entreprise/miniatures/playlists && node generer.js
python3 -c "from PIL import Image
for n in ['1-debutant','2-intermediaire','3-avance']:
    Image.open(n+'_2560.png').convert('RGB').resize((1280,720),Image.LANCZOS).save(n+'.png',optimize=True)"
```
