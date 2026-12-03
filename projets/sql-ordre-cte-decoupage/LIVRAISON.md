# Comprendre une requête SQL : ordre des clauses, CTE, découpage (création originale)

- **Fichier** : `avance-sql-ordre-cte-decoupage.mp4` (à côté de cette fiche)
- **Durée** : 6:30 (390,5 s), 1920×1080, 30 i/s, voix Clémence (ElevenLabs `eleven_v4`), ≈ -16,4 LUFS, sans sous-titres incrustés
  (sous-titres prêts : `projets/sql-ordre-cte-decoupage/sous_titres_fr.json`)
- **Playlist** : Avancé
- **Position conseillée** : juste après « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02),
  donc nouveau n° 03 ; les vidéos suivantes (Paramètres SQL…) décalées d'un rang.
- **Projet** : `projets/sql-ordre-cte-decoupage/` (README du projet pour refaire une prise)

## Titre YouTube

Requêtes SQL dans Metabase : ordre des clauses, CTE, découpage

## Description (prête à coller)

```text
Comprenez comment une requête SQL est écrite et exécutée, puis découpez vos requêtes complexes en étapes nommées (CTE) dans l'éditeur SQL de Metabase.

Dans cette vidéo :
• Du bloc de l'éditeur graphique à sa clause SQL : « Afficher le SQL »
• L'ordre d'écriture : SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT
• L'ordre d'exécution, et pourquoi un alias n'existe pas encore dans WHERE
• WHERE filtre les lignes, HAVING filtre les groupes
• Construire une requête pas à pas, en l'exécutant à chaque étape
• Les CTE (WITH … AS) face aux sous-requêtes imbriquées
• La méthode : question métier, étapes, une CTE par étape, tester chaque étape
• Réutiliser une question enregistrée comme étape avec {{#…}}

À voir avant : « Éditeur SQL de Metabase : écrire et visualiser sa première requête » (Avancé, n° 02)
Vidéo suivante conseillée : « Paramètres SQL dans Metabase : variables, listes, filtres facultatifs » (Avancé, n° 03 actuel)

Documentation Metabase (en anglais) : https://www.metabase.com/learn/sql/working-with-sql/sql-cte

#Metabase #SQL #AnalyseDeDonnées
```

## Plan minuté

| Début | Partie |
|---|---|
| 0:00 | Titre : l'ordre des clauses, les CTE, découper une requête |
| 0:13 | De l'éditeur graphique au SQL : « Afficher le SQL », chaque bloc et sa clause, « Convertir cette question en SQL » |
| 0:55 | L'ordre d'écriture (animation) : rôle de chaque clause, SELECT et FROM obligatoires |
| 1:26 | L'ordre d'exécution (animation, chiffres réels : 18 760 → 10 525 commandes → 4 → 3 catégories) ; alias et ORDER BY ; WHERE vs HAVING |
| 2:14 | Pas à pas dans l'éditeur SQL : SELECT * … LIMIT 10, JOIN, WHERE, GROUP BY, erreur de l'alias dans WHERE, HAVING, ORDER BY |
| 3:33 | Les CTE (animation) : la question métier, sous-requêtes imbriquées, WITH … AS, étapes enchaînées, réutilisation, temporaires |
| 4:25 | La méthode de découpage en 4 temps (animation) |
| 4:38 | Découpage dans l'éditeur : commentaire, étape depenses testée (1 746 clients), étape moyenne testée (865,19), requête finale (752 clients), astuce de débogage, mise en forme |
| 5:49 | Bonus : une question enregistrée (« Dépenses par client ») réutilisée comme étape avec {{#…}} |
| 6:08 | Résumé, puis fin commune (logo Metabase en points) |

## Écarts connus

- La base « Sample Database » filmée est une **copie PostgreSQL** de la base d'exemple (mêmes tables, mêmes lignes) : la base
  d'exemple de Metabase est en SQLite, qui accepte un alias du SELECT dans WHERE (pas d'erreur à montrer) et sur laquelle le
  bouton de mise en forme ne fait rien. Le SQL montré est standard ; noms de tables et colonnes en minuscules et en anglais.
- Infobulle du bouton de mise en forme : « Auto-format » (traduction officielle de Metabase) ; la voix dit « le bouton de mise en forme ».
- Dans le bonus, le numéro de la question dans `{{#…}}` est celui de notre instance ; la voix dit « son numéro ».
- La durée d'exécution sous les résultats (traduction défectueuse « 0▯9ms ») et les boutons d'IA sont masqués.
- Nombres au format français (865,19 ; 217 429,43) ; montants sans devise (la base d'exemple n'en a pas).
- ORDER BY chiffre_affaires DESC ne change pas l'ordre visible : PostgreSQL rendait déjà Gadget, Widget, Gizmo dans cet ordre.
- Mineurs (QA) : brèves bandes de fond pendant les entrées/sorties de zoom, infobulles « Masquer le SQL » et « Auto-format »,
  listes d'autocomplétion pendant la frappe, quelques blancs de voix de 2,5 à 4 s pendant une frappe ou un résultat.

## Contrôle qualité

Sous-agent QA (Opus, effort high) sur la v1 : 0 bloquant, 6 à corriger, tous corrigés en v2/v3 (flash d'une image aux
coupes animation ↔ Metabase, compteurs « 1 746 » et « 752 lignes » hors cadre, survol du bloc « Orders », frappe de COUNT et
des accolades en retard sur la voix). Contrôlé ensuite image par image sur la version livrée. Nombres dits = nombres affichés ;
aucune mention d'édition, de version, d'IA ou de YouTube ; mode clair ; -16,4 LUFS ; fin par le logo Metabase en points.
